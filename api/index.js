import { createApp } from "../server/app.js";

const app = createApp({ serveStatic: false });

export const config = { maxDuration: 60 };

export default function handler(req, res) {
  return app(req, res);
}
