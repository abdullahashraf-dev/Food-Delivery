# Food Delivery API

Express + TypeScript API for a food delivery app. Layered MVC: routes → controllers → services → repositories → models.

## Stack

- Node.js 20+, Express, TypeScript
- pnpm
- PostgreSQL + TypeORM
- Joi for environment validation (fails fast on boot)
- Docker Compose for the API and Postgres

## Project structure

```
src/
  app.ts              Express app (middleware + routes)
  server.ts           Process entry: env → database → listen
  config/             Joi-validated env
  controllers/
  database/           TypeORM DataSource + migrations
  dtos/
  enums/
  errors/
  middlewares/
  models/             TypeORM entities
  repositories/
  routes/
  services/
  shared/
```

## Setup

Copy env, then start the whole stack in Docker:

```bash
cp .env.example .env
docker compose up --build
```

Published on the host:

- API: [http://localhost:3000](http://localhost:3000)
- Postgres: `localhost:5433` (host `5432` is often already taken)

The API container talks to Postgres on the Compose network (`postgres:5432`).

Without Docker (API on the host, still needs Postgres):

```bash
pnpm install
pnpm dev
```

Health checks:

- `GET /api/v1/health` — process is up
- `GET /api/v1/health/ready` — process + database

The process **exits on startup** if `.env` is missing or invalid. JWT secrets are validated now so auth can be added later without changing the env contract.
