import { Channel } from "amqplib";
import { config } from "./config";

export function startConsumer(ch: Channel): void {
  ch.consume(
    config.queue.name,
    (msg) => {
      if (!msg) return;

      try {
        const content = msg.content.toString();
        const payload = JSON.parse(content);
        console.log("[Consumer] Received:", payload);
        ch.ack(msg);
      } catch (err) {
        console.error("[Consumer] Error processing message:", err);
        ch.nack(msg, false, true);
      }
    },
    { noAck: false }
  );

  console.log("[Consumer] Started consuming from", config.queue.name);
}
