import http from "http";
import SocketService from "./services/socket.js";
import { startMessageConsumer } from "./services/kafka.js";
import dotenv from "dotenv";
dotenv.config();

async function init() {
  startMessageConsumer();

  const socketService = new SocketService();

  const httpServer = http.createServer();
  const PORT = process.env.PORT || 8000;

  socketService.io.attach(httpServer);

  httpServer.listen(PORT, () => console.log(`Server started at port ${PORT}`));

  socketService.initListeners();
}

init();
