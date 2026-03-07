import { Kafka, type Producer } from "kafkajs";
import fs from "fs";
import dotenv from "dotenv";
import { prisma } from "./prisma.js";
dotenv.config();

const { KAFKA_HOST, KAFKA_PORT, KAFKA_USERNAME, KAFKA_PASSWORD } = process.env;

// This is the way to connect kafka through ssl
// const kafka = new Kafka({
//   clientId: "my-app",
//   brokers: [`${KAFKA_HOST}:${KAFKA_PORT}`],
//   ssl: {
//     rejectUnauthorized: true,
//     ca: [fs.readFileSync("../kafka_credentials/ca.pem", "utf-8")],
//     key: fs.readFileSync("../kafka_credentials/service.key", "utf-8"),
//     cert: fs.readFileSync("../kafka_credentials/service.cert", "utf-8"),
//   },
// });

// This is the way to connect kafka through sasl
const kafka = new Kafka({
  brokers: [`${KAFKA_HOST}:${KAFKA_PORT}`],
  ssl: {
    ca: [fs.readFileSync("./src/kafka_credentials/ca.pem", "utf-8")],
  },
  sasl: {
    username: KAFKA_USERNAME as string,
    password: KAFKA_PASSWORD as string,
    mechanism: "plain",
  },
});

// caching the producer so that we won't create a new producer each time the producer is requested
let producer: Producer | null = null;

export async function createProducer() {
  if (producer) return producer;

  const _producer = kafka.producer();
  await _producer.connect();

  producer = _producer;
  return producer;
}

export async function produceMessage(message: String) {
  const producer = await createProducer();
  await producer.send({
    messages: [
      {
        partition: 0,
        key: `message-${Date.now()}`,
        value: JSON.stringify(message),
      },
    ],
    topic: "MESSAGES",
  });
}

export async function startMessageConsumer() {
  console.log("Consumer is running");
  const consumer = kafka.consumer({ groupId: "default" });
  await consumer.connect();
  await consumer.subscribe({
    topic: "MESSAGES",
    fromBeginning: true,
  });

  await consumer.run({
    autoCommit: true,
    autoCommitInterval: 5,
    eachMessage: async ({ message, pause }) => {
      console.log("New message received");
      if (!message.value) return;
      try {
        await prisma.message.create({
          data: {
            text: message.value?.toString(),
          },
        });
      } catch (e) {
        console.log("Something went wrong");
        pause();
        setTimeout(() => {
          consumer.resume([{ topic: "MESSAGES" }]);
        }, 60 * 1000);
      }
    },
  });
}

export default kafka;
