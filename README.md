# Node + Express + TypeScript + RabbitMQ Demo

Demo project with Node.js, Express, TypeScript, Yarn, and RabbitMQ orchestrated via Docker Compose.

## Quick Start

```bash
docker compose up --build
```

- **API**: http://localhost:3000
- **RabbitMQ Management**: http://localhost:15672 (guest/guest)

## API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/publish` | POST | Publish message. Body: `{ "message": "optional text" }` |

```bash
curl -X POST http://localhost:3000/publish -H "Content-Type: application/json" -d '{"message":"Hello"}'
```

## Local Development

```bash
# RabbitMQ only
docker compose up rabbitmq -d

# App
RABBITMQ_URL=amqp://localhost:5672 yarn dev

# Consumer (separate terminal)
RABBITMQ_URL=amqp://localhost:5672 yarn dev:consumer
```

## Scripts

| Script | Description |
|--------|-------------|
| `yarn build` | Compile TypeScript |
| `yarn start` | Run API |
| `yarn start:consumer` | Run consumer |
| `yarn dev` | Run API with hot reload |
| `yarn dev:consumer` | Run consumer with hot reload |
