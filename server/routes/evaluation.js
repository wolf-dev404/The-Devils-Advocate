import { Router } from "express";
import { evaluateConversation } from "../services/evaluationService.js";

const router = Router();

function sendError(res, error) {
  const status = Number.isInteger(error?.status) ? error.status : 500;
  const code = error?.code || "INTERNAL_ERROR";
  const message = error?.publicMessage || "Something went wrong while generating the evaluation. Please try again.";
  res.status(status).json({ error: message, code });
}

router.post("/", async (req, res) => {
  try {
    const { sessionId } = req.body || {};
    const result = await evaluateConversation({ sessionId });
    res.json(result);
  } catch (error) {
    sendError(res, error);
  }
});

export default router;
