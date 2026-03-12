export const config = {
  rabbitmq: {
    url: process.env.RABBITMQ_URL ?? "amqp://guest:guest@rabbitmq:5672",
  },
  queue: {
    name: "demo-queue",
  },
  server: {
    port: parseInt(process.env.PORT ?? "3000", 10),
  },
};
