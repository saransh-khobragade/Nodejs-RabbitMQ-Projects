import express, { Request, Response } from "express";
import { config } from "./config";
import { connectRabbitMQ, closeRabbitMQ, getChannel } from "./rabbitmq";
import { publishMessage } from "./producer";

const app = express();
app.use(express.json());

let server: ReturnType<typeof app.listen> | null = null;

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.post("/publish", async (req: Request, res: Response) => {
  const ch = getChannel();
  if (!ch) {
    res.status(503).json({ error: "RabbitMQ not connected" });
    return;
  }

  try {
    const message = (req.body?.message as string) ?? "Hello from demo!";
    await publishMessage(ch, { message });
    res.json({ success: true, message: "Published" });
  } catch (err) {
    console.error("[API] Publish error:", err);
    res.status(500).json({ error: "Failed to publish" });
  }
});

async function main() {
  let retries = 10;
  while (retries > 0) {
    try {
      await connectRabbitMQ();
      break;
    } catch (err) {
      retries--;
      console.warn("[Startup] RabbitMQ not ready, retrying...", retries);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  if (!getChannel()) {
    console.error("[Startup] Could not connect to RabbitMQ after retries");
    process.exit(1);
  }

  server = app.listen(config.server.port, () => {
    console.log(`[Server] Listening on port ${config.server.port}`);
  });
}

function gracefulShutdown() {
  console.log("[Shutdown] Shutting down gracefully...");
  server?.close(() => {
    closeRabbitMQ().then(() => {
      console.log("[Shutdown] Done");
      process.exit(0);
    });
  });
}

process.on("SIGTERM", gracefulShutdown);
process.on("SIGINT", gracefulShutdown);

main().catch((err) => {
  console.error("[Startup] Fatal error:", err);
  process.exit(1);
});
