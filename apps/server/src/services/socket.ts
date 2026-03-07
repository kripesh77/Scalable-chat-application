import { Server } from "socket.io";
import Redis from "ioredis";
import dotenv from "dotenv";
import { prisma } from "./prisma.js";
dotenv.config();

const { host, redis_port, password } = process.env;

const connectionConfig = {
  host,
  port: Number(redis_port),
  username: "default",
  password,
};

const pub = new Redis.default(connectionConfig);
const sub = new Redis.default(connectionConfig);

class SocketService {
  private _io: Server;
  constructor() {
    console.log("Init socket server");
    this._io = new Server({
      cors: {
        allowedHeaders: ["*"],
        origin: "*",
      },
    });

    sub.subscribe("MESSAGES");
  }

  // initializing all socket.io events listeners
  public initListeners() {
    const io = this.io;
    console.log("Init socket listeners...");
    io.on("connect", (socket: any) => {
      console.log(`New socket connected`, socket.id);

      socket.on("event:message", async ({ message }: { message: string }) => {
        console.log("Message received:", message);
        // publishing this message to redis
        await pub.publish("MESSAGES", JSON.stringify(message));
      });
    });

    sub.on("message", async (channel: string, message: string) => {
      console.log("new message from redis", message);
      if (channel === "MESSAGES") {
        const parsed = JSON.parse(message);
        io.emit("message", parsed);
        await prisma.message.create({
          data: {
            text: typeof parsed === "string" ? parsed : JSON.stringify(parsed),
          },
        });
      }
    });
  }

  get io() {
    return this._io;
  }
}

export default SocketService;
