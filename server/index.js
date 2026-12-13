import "dotenv/config";
import { createApp } from "./app.js";

const port = process.env.PORT || 3000;
const app = createApp();

app.listen(port, () => {
  console.log(`The Devil's Advocate server is running at http://localhost:${port}`);
});
