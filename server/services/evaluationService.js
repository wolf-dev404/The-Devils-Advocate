import { getEvaluationSystemInstruction } from "./promptService.js";
import { generateStructuredEvaluation, hasApiKey } from "../ai/gemini.js";
import { getSession, getHistory } from "../sessions/sessionManager.js";

const MIN_MESSAGES_FOR_EVALUATION = 2;
const MIN_USER_MESSAGES_FOR_EVALUATION = 1;

const evaluationSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    strongest_argument: {
      type: "object",
      additionalProperties: false,
      properties: {
        content: { type: "string" },
        reason: { type: "string" },
        evidence_basis: { type: "string" },
      },
      required: ["content", "reason", "evidence_basis"],
    },
    weakest_argument: {
      type: "object",
      additionalProperties: false,
      properties: {
        content: { type: "string" },
        reason: { type: "string" },
        evidence_basis: { type: "string" },
      },
      required: ["content", "reason", "evidence_basis"],
    },
    unsupported_assumptions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          assumption: { type: "string" },
          why_unsupported: { type: "string" },
        },
        required: ["assumption", "why_unsupported"],
      },
    },
    ai_concessions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          point: { type: "string" },
          context: { type: "string" },
          evidence_basis: { type: "string" },
        },
        required: ["point", "context", "evidence_basis"],
      },
    },
    improvement_suggestions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          suggestion: { type: "string" },
          rationale: { type: "string" },
        },
        required: ["suggestion", "rationale"],
      },
    },
    final_assessment: {
      type: "object",
      additionalProperties: false,
      properties: {
        conclusion: { type: "string" },
        reasoning: { type: "string" },
        confidence_note: { type: "string" },
      },
      required: ["conclusion", "reasoning", "confidence_note"],
    },
  },
  required: [
    "strongest_argument",
    "weakest_argument",
    "unsupported_assumptions",
    "ai_concessions",
    "improvement_suggestions",
    "final_assessment",
  ],
};

function makeError(code, status, message) {
  const error = new Error(message);
  error.code = code;
  error.status = status;
  error.publicMessage = message;
  return error;
}

function ensureSession(sessionId) {
  if (typeof sessionId !== "string" || !sessionId.trim()) {
    throw makeError("INVALID_SESSION_ID", 400, "A valid session ID is required for evaluation.");
  }
  const session = getSession(sessionId.trim());
  if (!session) {
    throw makeError("SESSION_NOT_FOUND", 404, "This chat session was not found. Please start a new chat and try again.");
  }
  return session;
}

function formatTranscript(messages) {
  return messages
    .map((m, index) => {
      const speaker = m.role === "assistant" ? "Assistant" : "User";
      return `${index + 1}. ${speaker}: ${m.content}`;
    })
    .join("\n\n");
}

function hasSufficientHistory(messages) {
  if (!Array.isArray(messages) || messages.length < MIN_MESSAGES_FOR_EVALUATION) return false;
  const userCount = messages.filter((m) => m.role === "user" && String(m.content || "").trim()).length;
  const assistantCount = messages.filter((m) => m.role === "assistant" && String(m.content || "").trim()).length;
  return userCount >= MIN_USER_MESSAGES_FOR_EVALUATION && assistantCount >= 1;
}

function asString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function ensureObject(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw makeError("INVALID_EVALUATION_RESPONSE", 502, `The AI returned an incomplete ${label}. Please try again.`);
  }
  return value;
}

function normalizeTextObject(value, fields, label) {
  const obj = ensureObject(value, label);
  const out = {};
  for (const field of fields) {
    out[field] = asString(obj[field]);
    if (!out[field]) {
      out[field] = "Insufficient evidence from the conversation.";
    }
  }
  return out;
}

function normalizeArray(value) {
  return Array.isArray(value) ? value : [];
}

function validateAndNormalizeEvaluation(raw) {
  const root = ensureObject(raw, "evaluation response");

  const strongest = normalizeTextObject(root.strongest_argument, ["content", "reason", "evidence_basis"], "strongest argument");
  const weakest = normalizeTextObject(root.weakest_argument, ["content", "reason", "evidence_basis"], "weakest argument");

  const unsupported_assumptions = normalizeArray(root.unsupported_assumptions)
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const assumption = asString(item.assumption);
      const why_unsupported = asString(item.why_unsupported);
      if (!assumption && !why_unsupported) return null;
      return {
        assumption: assumption || "Insufficient evidence from the conversation.",
        why_unsupported: why_unsupported || "Insufficient evidence from the conversation.",
      };
    })
    .filter(Boolean);

  const ai_concessions = normalizeArray(root.ai_concessions)
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const point = asString(item.point);
      const context = asString(item.context);
      const evidence_basis = asString(item.evidence_basis);
      if (!point && !context && !evidence_basis) return null;
      // Do not fabricate concessions: keep only explicit items; evidence_basis must exist or be marked insufficient.
      return {
        point: point || "Insufficient evidence from the conversation.",
        context: context || "Insufficient evidence from the conversation.",
        evidence_basis: evidence_basis || "Insufficient evidence from the conversation.",
      };
    })
    .filter(Boolean);

  const improvement_suggestions = normalizeArray(root.improvement_suggestions)
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const suggestion = asString(item.suggestion);
      const rationale = asString(item.rationale);
      if (!suggestion && !rationale) return null;
      return {
        suggestion: suggestion || "Insufficient evidence from the conversation.",
        rationale: rationale || "Insufficient evidence from the conversation.",
      };
    })
    .filter(Boolean);

  const final_assessment = normalizeTextObject(root.final_assessment, ["conclusion", "reasoning", "confidence_note"], "final assessment");

  return {
    strongest_argument: strongest,
    weakest_argument: weakest,
    unsupported_assumptions,
    ai_concessions,
    improvement_suggestions,
    final_assessment,
  };
}

function buildEvaluationPrompt(transcript) {
  return [
    "Evaluate the following conversation transcript.",
    "Use only what appears in the transcript.",
    "If there is not enough evidence for strongest/weakest argument, unsupported assumptions, or AI concessions, say 'Insufficient evidence from the conversation.' in the relevant field(s).",
    "For ai_concessions, include an item only when the assistant clearly acknowledges the user's point was convincing, corrects its earlier position, or explicitly concedes. Otherwise return an empty array.",
    "Do not invent quotes or arguments. Do not determine objective truth. Evaluate reasoning quality.",
    "",
    "Transcript:",
    transcript,
  ].join("\n");
}

async function evaluateConversation({ sessionId }) {
  if (!hasApiKey()) {
    throw makeError("MISSING_API_KEY", 503, "The AI service is not configured yet. Please add the server API key and try again.");
  }

  const session = ensureSession(sessionId);
  const messages = getHistory(session.id);
  if (!hasSufficientHistory(messages)) {
    throw makeError(
      "INSUFFICIENT_CONVERSATION",
      400,
      "There isn't enough conversation to evaluate yet. Exchange a few messages first, then request an evaluation."
    );
  }

  const transcript = formatTranscript(messages);
  const prompt = buildEvaluationPrompt(transcript);

  const result = await generateStructuredEvaluation({
    systemInstruction: getEvaluationSystemInstruction(),
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    responseSchema: evaluationSchema,
  });

  const evaluation = validateAndNormalizeEvaluation(result.data);
  return {
    sessionId: session.id,
    evaluatedAt: new Date().toISOString(),
    messageCount: messages.length,
    evaluation,
  };
}

export { evaluateConversation };
