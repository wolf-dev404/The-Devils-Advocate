import crypto from "node:crypto";

const sessions = new Map();
const MAX_HISTORY_MESSAGES = 20;
const SESSION_TTL_MS = 1000 * 60 * 60 * 6;

function now() {
  return Date.now();
}

function makeId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return crypto.randomBytes(16).toString("hex");
}

function cleanupExpired() {
  const cutoff = now() - SESSION_TTL_MS;
  for (const [id, session] of sessions.entries()) {
    if (!session || session.updatedAt < cutoff) sessions.delete(id);
  }
}

function createSession() {
  cleanupExpired();
  const id = makeId();
  const session = {
    id,
    createdAt: now(),
    updatedAt: now(),
    messages: [],
  };
  sessions.set(id, session);
  return session;
}

function getSession(sessionId) {
  if (typeof sessionId !== "string" || !sessionId.trim()) return null;
  const session = sessions.get(sessionId);
  if (!session) return null;
  if (session.updatedAt < now() - SESSION_TTL_MS) {
    sessions.delete(sessionId);
    return null;
  }
  return session;
}

function touchSession(session) {
  session.updatedAt = now();
}

function normalizeStoredMessage(message) {
  return {
    role: message.role,
    content: String(message.content || ""),
    createdAt: typeof message.createdAt === "string" ? message.createdAt : new Date().toISOString(),
  };
}

function appendMessage(sessionId, role, content) {
  const session = getSession(sessionId);
  if (!session) return null;
  const message = normalizeStoredMessage({ role, content, createdAt: new Date().toISOString() });
  session.messages.push(message);
  if (session.messages.length > MAX_HISTORY_MESSAGES) {
    session.messages = session.messages.slice(-MAX_HISTORY_MESSAGES);
  }
  touchSession(session);
  return message;
}

function getHistory(sessionId) {
  const session = getSession(sessionId);
  if (!session) return [];
  return session.messages.map((m) => ({ role: m.role, content: m.content, createdAt: m.createdAt }));
}

function getMessageCount(sessionId) {
  const session = getSession(sessionId);
  return session ? session.messages.length : 0;
}

function restoreSession(sessionId, messages) {
  if (typeof sessionId !== "string" || !sessionId.trim()) return null;
  const id = sessionId.trim();
  const existing = getSession(id);
  if (existing) {
    return { error: "SESSION_ALREADY_EXISTS", session: existing };
  }

  cleanupExpired();
  const safeMessages = Array.isArray(messages) ? messages.slice(-MAX_HISTORY_MESSAGES) : [];
  const session = {
    id,
    createdAt: now(),
    updatedAt: now(),
    messages: safeMessages.map(normalizeStoredMessage),
  };
  sessions.set(id, session);
  return { session };
}

export {
  createSession,
  getSession,
  appendMessage,
  getHistory,
  getMessageCount,
  restoreSession,
  MAX_HISTORY_MESSAGES,
};
