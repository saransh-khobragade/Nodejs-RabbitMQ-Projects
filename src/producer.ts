import { Channel } from "amqplib";
import { config } from "./config";

export interface PublishPayload {
  message?: string;
  timestamp?: string;
}

export async function publishMessage(
  ch: Channel,
  payload: PublishPayload
): Promise<void> {
  const content = JSON.stringify({
    ...payload,
    timestamp: payload.timestamp ?? new Date().toISOString(),
  });

  ch.sendToQueue(config.queue.name, Buffer.from(content), {
    persistent: true,
  });

  console.log("[Producer] Published:", content);
}
