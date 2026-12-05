import { createApp } from "./app.ts";
import http from "node:http";
import { attachWebSocket } from "./ws.ts";

const app = createApp();
const PORT = Number(process.env.PORT) || 3000;

const httpServer = http.createServer(app);
attachWebSocket(httpServer);

httpServer.listen(PORT, () => {
  console.log(`Flashcards server running at http://localhost:${PORT}`);
});
