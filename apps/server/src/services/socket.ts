import { Server } from "socket.io";
import Redis from "ioredis";
import dotenv from "dotenv";
import { prisma } from "./prisma.js";
import { produceMessage } from "./kafka.js";
dotenv.config();

const { redis_host, redis_port, redis_password } = process.env;

const connectionConfig = {
  host: redis_host,
  port: Number(redis_port),
  username: "default",
  password: redis_password,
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
        // while publishing to the redis, simultaneously producing message for the kafka as well for the message to be stored in DB
        /* directly writing messages in the database is bad because it won't scale well due to low throughput of databases
        Imagine, we've 1000 messages per second. If all messages are written with individual write operation, our database will die
        await prisma.message.create({
          data: {
            text: typeof parsed === "string" ? parsed : JSON.stringify(parsed),
            },
            });
            
            To solve this problem, we should first produce the messages in kafka as it has high throughput
            And then we create a consumer node js process that will gracefully insert all the messages to the database
            
            So, from our node.js servers, we first produce the message received from redis to kafka */

        await Promise.all([
          pub.publish("MESSAGES", JSON.stringify(message)),
          produceMessage(message),
        ]);
        console.log("Message produced to kafka broker");
      });
    });

    sub.on("message", async (channel: string, message: string) => {
      console.log("new message from redis", message);
      if (channel === "MESSAGES") {
        const parsed = JSON.parse(message);
        io.emit("message", parsed);
      }
    });
  }

  get io() {
    return this._io;
  }
}

export default SocketService;
