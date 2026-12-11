import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import healthRouter from "./routes/health.js";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(currentDir, "..", "public");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(publicDir));

app.use("/api/health", healthRouter);

app.listen(port, () => {
  console.log(`The Devil's Advocate server is running at http://localhost:${port}`);
});
