# Dashboard & Reports — Handover

For the next engineer picking up this feature. Planning pack: [sprints.md](./sprints.md) · [implementation.md](./implementation.md) · [test.md](./test.md).

## What’s done (as of docs + feat branch)

Sprints **1–4** are on `feat/108-dashboard-reports`: admin auth, system/restaurant metrics, CSV reports, OpenAPI, seed platform admin, and unit tests. Manual API smoke against a live stack still worth doing once (see [test.md](./test.md)).

| Capability | Status | Issue |
|---|---|---|
| Planning docs (`docs/dashboard-reports/*`) | Done | [#107](https://github.com/abdullahashraf-dev/Food-Delivery/issues/107) |
| Admin login/refresh/logout + `requireAdminAuth` | Implemented | [#108](https://github.com/abdullahashraf-dev/Food-Delivery/issues/108) |
| `GET /dashboard/system` | Implemented | [#108](https://github.com/abdullahashraf-dev/Food-Delivery/issues/108) |
| Seed admin `+970599000000` / `password` | Implemented | [#108](https://github.com/abdullahashraf-dev/Food-Delivery/issues/108) |
| `GET /dashboard/restaurants/:id` + ownership | Implemented | [#109](https://github.com/abdullahashraf-dev/Food-Delivery/issues/109) |
| System + restaurant daily/monthly CSV | Implemented | [#110](https://github.com/abdullahashraf-dev/Food-Delivery/issues/110) |
| Unit tests (admin auth, middleware, dashboard service) | Implemented on feat branch | [#111](https://github.com/abdullahashraf-dev/Food-Delivery/issues/111) |

Locked defaults match code comments/types in `src/types/dashboard` and `DashboardRepository` (active customers, canceled status, UTC windows, order-based transactions, `IN_PROGRESS_ORDER_STATUSES` for not-delivered).

## What’s left

1. Open PRs into **`develop`** (team practice):
   - `docs/107-dashboard-reports-planning` → `Closes #107`
   - `feat/108-dashboard-reports` → `Closes #108` (and reference #109 #110 #111 in body / additional closes as the team prefers)
2. Manual curl checklist in [test.md](./test.md) against Docker/seed once before merge if not already run.
3. Optional: use-case flowchart/sequence under `src/docs/use-cases/` (other features have them; dashboard does not yet).
4. Optional: seed sample orders on “today” if you want non-empty CSV demos without placing orders manually.

## How to run locally

### Docker (preferred)

```bash
cp .env.example .env
docker compose up --build
```

- API: `http://localhost:3000`
- Postgres on **host** port **5433** (container internal 5432)
- Apply migrations/seed per Compose setup / README (`pnpm migration:run`, `pnpm seed` if not auto-run)

### Host API against Compose Postgres

`.env.example` ships `DATABASE_PORT=5432`. For host-run API use **`DATABASE_PORT=5433`**.

```bash
pnpm install
pnpm migration:run
pnpm seed
pnpm dev
```

Do not mix Compose hostnames: inside Compose use `DATABASE_HOST=postgres` + port `5432`; from the host use `localhost:5433`.

Verify before committing:

```bash
pnpm lint && pnpm lint:arch && pnpm typecheck && pnpm test
```

## How to authenticate

### Platform admin (system dashboard + system CSVs)

```http
POST /api/v1/admin/login
Content-Type: application/json

{ "phoneNumber": "+970599000000", "password": "password" }
```

Use `accessToken` as `Authorization: Bearer …` on `/api/v1/dashboard/system` and system report routes.

### Restaurant admin (restaurant dashboard + restaurant CSVs)

```http
POST /api/v1/restaurants/login
Content-Type: application/json

{ "phoneNumber": "+970599000010", "password": "password" }
```

(`+970599000020` for Napoli.) Session includes `restaurantId`. Call `/api/v1/dashboard/restaurants/{restaurantId}/…` with that token only for owned restaurants.

### Customer (for placing orders to generate report rows)

```http
POST /api/v1/customers/login
{ "phoneNumber": "+970599000001", "password": "password" }
```

Seed log line after `pnpm seed` also prints a place-order hint (addressId / paymentMethodId / cart).

## Key files

- Routes: `src/routes/admin.routes.ts`, `src/routes/dashboard.routes.ts`
- Service/repo: `src/services/dashboard.service.ts`, `src/repositories/dashboard.repository.ts`
- Admin auth: `src/services/admin-auth.service.ts`, `src/middlewares/require-admin.middleware.ts`
- Types/DTOs: `src/types/dashboard/`, `src/dtos/dashboard/`
- Seed: `src/database/seeds/restaurant.seed.ts` (`ADMIN` constant)

## Known gaps

| Gap | Detail |
|---|---|
| No `PAID` payment transactions | Product decision: metrics/reports use **orders** + `totalAmount`, not `payment_transaction` |
| No platform admin UI | API + Swagger only |
| Manual live API smoke | Unit tests exist; still run seed curl checklist before merge |
| CONTRIBUTING vs practice | CONTRIBUTING says branch from `main`; recent PRs target **`develop`** (prefer `develop` until the team rebases Flow onto `main`) |
| `.superpowers/` | Gitignored brainstorm/mockup throwaways — do not commit |

## Sync note for parallel agents

Another agent may still be touching the same `src/` dashboard/admin-auth files. Before amending:

1. `git status` / `git diff` — do not overwrite uncommitted work you did not author without integrating.
2. Prefer additive fixes (tests, seed, OpenAPI) on top of the existing module layout.
3. Brainstorm HTML under `.superpowers/brainstorm/` is intentionally ignored.

## Issue links (quick)

- [#107](https://github.com/abdullahashraf-dev/Food-Delivery/issues/107) — docs pack  
- [#108](https://github.com/abdullahashraf-dev/Food-Delivery/issues/108) — admin + system metrics  
- [#109](https://github.com/abdullahashraf-dev/Food-Delivery/issues/109) — restaurant metrics  
- [#110](https://github.com/abdullahashraf-dev/Food-Delivery/issues/110) — CSV reports  
- [#111](https://github.com/abdullahashraf-dev/Food-Delivery/issues/111) — tests / polish  
