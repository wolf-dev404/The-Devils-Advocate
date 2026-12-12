import { getChatSystemInstruction } from "./promptService.js";
import { generateChatReply, hasApiKey } from "../ai/gemini.js";
import {
  createSession,
  getSession,
  appendMessage,
  getHistory,
  restoreSession,
  MAX_HISTORY_MESSAGES,
} from "../sessions/sessionManager.js";

const MAX_MESSAGE_LENGTH = 2000;
const MAX_RESTORE_MESSAGES = MAX_HISTORY_MESSAGES;
const ALLOWED_ROLES = new Set(["user", "assistant"]);

function makeError(code, status, message) {
  const error = new Error(message);
  error.code = code;
  error.status = status;
  error.publicMessage = message;
  return error;
}

function normalizeMessage(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function validateMessage(message) {
  if (!message) throw makeError("EMPTY_MESSAGE", 400, "Please enter a message before sending.");
  if (message.length > MAX_MESSAGE_LENGTH) {
    throw makeError("MESSAGE_TOO_LONG", 400, `Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
  }
}

function ensureSession(sessionId) {
  const session = getSession(sessionId);
  if (!session) throw makeError("SESSION_NOT_FOUND", 404, "This chat session was not found. Please start a new chat and try again.");
  return session;
}

function validateSessionId(value) {
  if (typeof value !== "string" || !value.trim()) {
    throw makeError("INVALID_SESSION_ID", 400, "A valid session ID is required.");
  }
  const sessionId = value.trim();
  if (sessionId.length > 120) {
    throw makeError("INVALID_SESSION_ID", 400, "The session ID is not valid.");
  }
  return sessionId;
}

function normalizeHistoryForRestore(messages) {
  if (!Array.isArray(messages)) {
    throw makeError("INVALID_HISTORY", 400, "Conversation history must be a list of messages.");
  }
  if (messages.length === 0) {
    throw makeError("INVALID_HISTORY", 400, "Conversation history cannot be empty.");
  }
  // Enforce a reasonable limit by keeping only the most recent messages.
  const trimmed = messages.length > MAX_RESTORE_MESSAGES
    ? messages.slice(-MAX_RESTORE_MESSAGES)
    : messages;

  const normalized = [];
  for (const item of trimmed) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw makeError("INVALID_HISTORY", 400, "Conversation history contains an invalid message.");
    }
    const role = typeof item.role === "string" ? item.role.trim().toLowerCase() : "";
    if (!ALLOWED_ROLES.has(role)) {
      throw makeError("INVALID_HISTORY_ROLE", 400, "Conversation history contains an invalid message role.");
    }
    const content = typeof item.content === "string" ? item.content.trim() : "";
    if (!content) {
      throw makeError("INVALID_HISTORY_MESSAGE", 400, "Conversation history contains an empty message.");
    }
    if (content.length > MAX_MESSAGE_LENGTH) {
      throw makeError("MESSAGE_TOO_LONG", 400, `Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
    }
    normalized.push({ role, content, createdAt: new Date().toISOString() });
  }
  return normalized;
}

function startChatSession() {
  const session = createSession();
  return { sessionId: session.id };
}

function toGeminiContents(history) {
  return history
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
}

function restoreChatSession({ sessionId, messages }) {
  const safeSessionId = validateSessionId(sessionId);
  const safeMessages = normalizeHistoryForRestore(messages);
  const result = restoreSession(safeSessionId, safeMessages);
  if (!result) {
    throw makeError("INVALID_SESSION_ID", 400, "A valid session ID is required.");
  }
  if (result.error === "SESSION_ALREADY_EXISTS") {
    return { sessionId: safeSessionId, restored: false, alreadyExists: true, messageCount: result.session.messages.length };
  }
  return { sessionId: safeSessionId, restored: true, messageCount: result.session.messages.length };
}

async function handleChatMessage({ sessionId, message }) {
  const cleanMessage = normalizeMessage(message);
  validateMessage(cleanMessage);

  if (!hasApiKey()) {
    throw makeError("MISSING_API_KEY", 503, "The AI service is not configured yet. Please add the server API key and try again.");
  }

  let activeSessionId = typeof sessionId === "string" && sessionId.trim() ? sessionId.trim() : "";
  if (activeSessionId) {
    ensureSession(activeSessionId);
  } else {
    activeSessionId = createSession().id;
  }

  const existingHistory = getHistory(activeSessionId);
  const lastMessage = existingHistory[existingHistory.length - 1];
  const isDuplicateRetry =
    lastMessage &&
    lastMessage.role === "user" &&
    lastMessage.content === cleanMessage;

  if (!isDuplicateRetry) {
    appendMessage(activeSessionId, "user", cleanMessage);
  }

  const history = getHistory(activeSessionId);
  const contents = toGeminiContents(history);

  try {
    const result = await generateChatReply({
      systemInstruction: getChatSystemInstruction(),
      contents,
    });
    appendMessage(activeSessionId, "assistant", result.text);
    return { sessionId: activeSessionId, reply: result.text };
  } catch (error) {
    // keep the user message in history so the user can retry in same session; surface safe error
    if (error && error.publicMessage) throw error;
    throw makeError("AI_REQUEST_FAILED", 502, "Something went wrong while contacting the AI service. Please try again.");
  }
}

export { startChatSession, handleChatMessage, restoreChatSession, MAX_MESSAGE_LENGTH, MAX_RESTORE_MESSAGES };
