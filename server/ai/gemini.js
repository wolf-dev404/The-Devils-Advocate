import { GoogleGenAI } from "@google/genai";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const REQUEST_TIMEOUT_MS = 30000;

let client;
let clientKey = "";

function getApiKey() {
  const key = process.env.GEMINI_API_KEY;
  return typeof key === "string" ? key.trim() : "";
}

function getModel() {
  const model = process.env.GEMINI_MODEL;
  if (typeof model === "string" && model.trim()) return model.trim();
  return DEFAULT_MODEL;
}

function hasApiKey() {
  const key = getApiKey();
  return Boolean(key) && key !== "your_gemini_api_key_here";
}

function getClient() {
  if (!hasApiKey()) {
    const error = new Error("Missing Gemini API key.");
    error.code = "MISSING_API_KEY";
    throw error;
  }
  const apiKey = getApiKey();
  if (!client || clientKey !== apiKey) {
    client = new GoogleGenAI({ apiKey });
    clientKey = apiKey;
  }
  return client;
}

function withTimeout(promise, ms, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(label || "Gemini request timed out.");
      error.code = "TIMEOUT";
      reject(error);
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function normalizeError(error) {
  const status = error?.status || error?.httpStatus || error?.cause?.status;
  const message = String(error?.message || "").toLowerCase();

  if (error?.code === "MISSING_API_KEY") {
    return { code: "MISSING_API_KEY", status: 503, publicMessage: "The AI service is not configured yet. Please add the server API key and try again." };
  }
  if (error?.code === "TIMEOUT") {
    return { code: "TIMEOUT", status: 504, publicMessage: "The AI service took too long to respond. Please try again." };
  }
  if (status === 429 || message.includes("rate") || message.includes("quota") || message.includes("resource_exhausted")) {
    return { code: "RATE_LIMIT", status: 429, publicMessage: "The AI service is busy right now. Please wait a moment and try again." };
  }
  if (status === 401 || status === 403 || message.includes("api key") || message.includes("permission") || message.includes("unauth")) {
    return { code: "AI_AUTH_ERROR", status: 502, publicMessage: "The AI service could not authenticate this request. Please check the server configuration." };
  }
  if (status === 400 || status === 404 || message.includes("model") || message.includes("not found") || message.includes("invalid")) {
    return { code: "AI_REQUEST_FAILED", status: 502, publicMessage: "The AI service could not process this request right now. Please try again later." };
  }
  return { code: "AI_REQUEST_FAILED", status: 502, publicMessage: "Something went wrong while contacting the AI service. Please try again." };
}

function logSafe(label, error, extra = {}) {
  const normalized = normalizeError(error);
  const safe = { code: normalized.code, status: normalized.status, ...extra };
  if (error?.status) safe.providerStatus = error.status;
  if (error?.name) safe.name = error.name;
  console.error(label, safe);
}

function wrapError(error, extra = {}) {
  const normalized = normalizeError(error);
  const wrapped = new Error(normalized.publicMessage);
  wrapped.code = normalized.code;
  wrapped.status = normalized.status;
  wrapped.publicMessage = normalized.publicMessage;
  wrapped.safe = { code: normalized.code, status: normalized.status, ...extra };
  return wrapped;
}

function extractText(response) {
  if (response && typeof response.text === "string" && response.text.trim()) {
    return response.text.trim();
  }
  const candidates = Array.isArray(response?.candidates) ? response.candidates : [];
  const parts = [];
  for (const candidate of candidates) {
    const contentParts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
    for (const part of contentParts) {
      if (typeof part?.text === "string") parts.push(part.text);
    }
  }
  return parts.join("\n").trim();
}

function cleanJsonText(text) {
  const trimmed = String(text || "").trim();
  if (!trimmed) return "";
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

async function generateChatReply({ systemInstruction, contents }) {
  const model = getModel();
  try {
    const ai = getClient();
    const response = await withTimeout(
      ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
          maxOutputTokens: 900,
        },
      }),
      REQUEST_TIMEOUT_MS,
      "Gemini chat request timed out."
    );

    const text = extractText(response);
    if (!text) {
      const error = new Error("Empty AI response.");
      error.code = "EMPTY_RESPONSE";
      throw error;
    }
    return { text, model };
  } catch (error) {
    logSafe("[ai] Gemini chat request failed", error, { model });
    throw wrapError(error, { model });
  }
}

async function generateStructuredEvaluation({ systemInstruction, contents, responseSchema }) {
  const model = getModel();
  try {
    const ai = getClient();
    const response = await withTimeout(
      ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          temperature: 0.2,
          maxOutputTokens: 1800,
          responseMimeType: "application/json",
          responseJsonSchema: responseSchema,
        },
      }),
      REQUEST_TIMEOUT_MS,
      "Gemini evaluation request timed out."
    );

    const text = cleanJsonText(extractText(response));
    if (!text) {
      const error = new Error("Empty evaluation response.");
      error.code = "EMPTY_RESPONSE";
      throw error;
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      const error = new Error("Malformed evaluation JSON.");
      error.code = "MALFORMED_RESPONSE";
      throw error;
    }

    return { data: parsed, model };
  } catch (error) {
    logSafe("[ai] Gemini evaluation request failed", error, { model });
    throw wrapError(error, { model });
  }
}

export { generateChatReply, generateStructuredEvaluation, getModel, hasApiKey };
