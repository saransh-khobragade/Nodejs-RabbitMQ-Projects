import amqp, { Channel, ChannelModel } from "amqplib";
import { config } from "./config";

let connection: ChannelModel | null = null;
let channel: Channel | null = null;

export async function connectRabbitMQ(): Promise<Channel> {
  if (channel) return channel;

  connection = await amqp.connect(config.rabbitmq.url);
  channel = await connection.createChannel();

  await channel.assertQueue(config.queue.name, { durable: true });

  const conn = connection.connection;
  conn.on("error", (err) => {
    console.error("[RabbitMQ] Connection error:", err);
  });

  conn.on("close", () => {
    console.warn("[RabbitMQ] Connection closed");
    connection = null;
    channel = null;
  });

  return channel;
}

export async function closeRabbitMQ(): Promise<void> {
  try {
    if (channel) {
      await channel.close();
      channel = null;
    }
    if (connection) {
      await connection.close();
      connection = null;
    }
  } catch (err) {
    console.error("[RabbitMQ] Error closing connection:", err);
  }
}

export function getChannel(): Channel | null {
  return channel;
}
