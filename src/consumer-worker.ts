import { Channel } from "amqplib";
import { connectRabbitMQ, closeRabbitMQ } from "./rabbitmq";
import { startConsumer } from "./consumer";

async function main() {
  let retries = 10;
  let ch: Channel | null = null;
  while (retries > 0) {
    try {
      ch = await connectRabbitMQ();
      break;
    } catch (err) {
      retries--;
      console.warn("[Consumer] RabbitMQ not ready, retrying...", retries);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  if (!ch) {
    console.error("[Consumer] Could not connect to RabbitMQ after retries");
    process.exit(1);
  }

  startConsumer(ch);
  console.log("[Consumer] Service running");
}

function gracefulShutdown() {
  console.log("[Consumer] Shutting down gracefully...");
  closeRabbitMQ().then(() => {
    console.log("[Consumer] Done");
    process.exit(0);
  });
}

process.on("SIGTERM", gracefulShutdown);
process.on("SIGINT", gracefulShutdown);

main().catch((err) => {
  console.error("[Consumer] Fatal error:", err);
  process.exit(1);
});
