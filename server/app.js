import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import healthRouter from "./routes/health.js";
import chatRouter from "./routes/chat.js";
import evaluationRouter from "./routes/evaluation.js";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(currentDir, "..", "public");

function createApp({ serveStatic = true } = {}) {
  const app = express();

  app.use(express.json({ limit: "32kb" }));
  if (serveStatic) app.use(express.static(publicDir));

  app.use("/api/health", healthRouter);
  app.use("/api/chat", chatRouter);
  app.use("/api/evaluate", evaluationRouter);

  app.use("/api", (req, res) => {
    res.status(404).json({ error: "API route not found.", code: "NOT_FOUND" });
  });

  app.use((err, req, res, next) => {
    if (err?.type === "entity.parse.failed") {
      return res.status(400).json({ error: "The request body was not valid JSON.", code: "INVALID_JSON" });
    }
    if (err) {
      console.error("[server] Unhandled error", { code: err.code || "INTERNAL_ERROR" });
      const status = Number.isInteger(err.status) ? err.status : 500;
      return res.status(status).json({ error: "Something went wrong. Please try again.", code: "INTERNAL_ERROR" });
    }
    return next();
  });

  return app;
}

export { createApp };
export default createApp;
