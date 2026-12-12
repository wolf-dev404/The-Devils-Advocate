import { Router } from "express";
import { startChatSession, handleChatMessage, restoreChatSession } from "../services/chatService.js";

const router = Router();

function sendError(res, error) {
  const status = Number.isInteger(error?.status) ? error.status : 500;
  const code = error?.code || "INTERNAL_ERROR";
  const message = error?.publicMessage || "Something went wrong. Please try again.";
  res.status(status).json({ error: message, code });
}

router.post("/session", (req, res) => {
  try {
    const result = startChatSession();
    res.status(201).json(result);
  } catch (error) {
    sendError(res, error);
  }
});

router.post("/session/restore", (req, res) => {
  try {
    const { sessionId, messages } = req.body || {};
    const result = restoreChatSession({ sessionId, messages });
    res.status(result.restored ? 201 : 200).json(result);
  } catch (error) {
    sendError(res, error);
  }
});

router.post("/", async (req, res) => {
  try {
    const { sessionId, message } = req.body || {};
    const result = await handleChatMessage({ sessionId, message });
    res.json(result);
  } catch (error) {
    sendError(res, error);
  }
});

export default router;
