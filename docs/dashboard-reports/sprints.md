# Dashboard & Reports — Sprint plan

Feature: **System + restaurant metrics APIs** and **daily/monthly CSV transaction reports**.

Repo workflow: [CONTRIBUTING.md](../../CONTRIBUTING.md) (GitHub Flow; PRs target `develop` in current practice). Architecture gates: [AGENTS.md](../../AGENTS.md).

## Locked product defaults

| Concern | Rule |
|---|---|
| Active customers | `Customer.isActive === true` |
| Cancelled | Order status `canceled`; window uses `cancelledAt` when set, else placed/created |
| Not delivered | Status **NOT IN** (`delivered`, `canceled`, `failed`) for orders **placed today** (UTC) |
| Transactions (count / money) | Orders in period: **count** + **sum(`totalAmount`)** — do **not** use `payment_transaction` (never reaches `PAID`) |
| Daily / monthly | UTC calendar windows; optional `?date=YYYY-MM-DD` / `?month=YYYY-MM` |
| Reports | CSV downloads (`text/csv` + `Content-Disposition`) |
| Auth | System endpoints: platform `admin` / `super_admin`. Restaurant endpoints: `requireRestaurantAdminAuth` + ownership |
| Shape | Aggregated dashboard endpoints **plus** separate report endpoints |

## Issue map

| Sprint | Issue | Branch (suggested) |
|---|---|---|
| Docs pack | [#107](https://github.com/abdullahashraf-dev/Food-Delivery/issues/107) | `docs/107-dashboard-reports-planning` |
| Sprint 1 — Admin auth + system metrics | [#108](https://github.com/abdullahashraf-dev/Food-Delivery/issues/108) | `feat/108-admin-system-dashboard` (may land on shared `feat/108-dashboard-reports`) |
| Sprint 2 — Restaurant metrics | [#109](https://github.com/abdullahashraf-dev/Food-Delivery/issues/109) | shared feat branch OK if atomic |
| Sprint 3 — CSV reports | [#110](https://github.com/abdullahashraf-dev/Food-Delivery/issues/110) | shared feat branch OK if atomic |
| Sprint 4 — Tests + polish | [#111](https://github.com/abdullahashraf-dev/Food-Delivery/issues/111) | `test/111-dashboard-reports-tests` |

---

## Sprint 1 — Admin auth + system metrics

**Goal:** Platform admins can authenticate and read system-wide dashboard aggregates.

**Scope**

- `POST /api/v1/admin/login`, `/admin/refresh`, `/admin/logout`
- `requireAdminAuth` (JWT role `admin` \| `super_admin` + user type admin)
- `GET /api/v1/dashboard/system?date=&month=`
- Seed platform admin: phone `+970599000000`, password `password`, email `admin@food.local`
- OpenAPI: Admin Auth + Dashboard tags

**Out of scope:** Restaurant-scoped metrics, CSV reports, admin UI.

**Acceptance criteria**

- [ ] Non-admin / missing token → `401` on system dashboard
- [ ] Valid admin token returns restaurant/customer/active/order/cancel/transaction aggregates
- [ ] `activeCustomerCount` uses `Customer.isActive === true`
- [ ] Cancelled counts use status `canceled` and cancel-at window
- [ ] `dailyTransactions` / `monthlyTransactions` = order count + sum `totalAmount` for UTC day/month
- [ ] Seeded admin can log in after `pnpm seed`
- [ ] Layering and `pnpm lint:arch` pass

**Depends on:** Existing JWT / refresh-token / user / order / customer models (already on `develop`).

**Ordering:** First — unblocks manual verification of all later endpoints.

---

## Sprint 2 — Restaurant metrics

**Goal:** Restaurant admins see metrics for **their** restaurant only.

**Scope**

- `GET /api/v1/dashboard/restaurants/:restaurantId?date=&month=`
- Auth: `requireRestaurantAdminAuth` + ownership (`restaurant.userId === req.userId`)
- Metrics include `dailyOrdersNotDeliveredCount` (in-progress statuses for today’s placements)

**Acceptance criteria**

- [ ] Owner → `200` with scoped aggregates
- [ ] Other restaurant’s token → `403`
- [ ] Unknown `restaurantId` → `404`
- [ ] Not-delivered definition matches locked default (via `IN_PROGRESS_ORDER_STATUSES`)
- [ ] Transactions still order-based (not payment rows)

**Depends on:** Sprint 1 patterns (period parsing, repository aggregates) and existing restaurant auth.

---

## Sprint 3 — CSV transaction reports

**Goal:** Downloadable daily/monthly transaction CSVs for system and restaurant scopes.

**Scope**

- System: `GET /dashboard/system/reports/transactions/daily|monthly`
- Restaurant: `GET /dashboard/restaurants/:restaurantId/reports/transactions/daily|monthly`
- Same auth rules as matching dashboard endpoints
- Filenames include period label (e.g. `system-transactions-daily-2026-11-15.csv`)

**CSV columns**

- System: `orderId,restaurantId,customerId,status,totalAmount,serviceFees,placedAt,createdAt,cancelledAt`
- Restaurant: `orderId,customerId,status,totalAmount,serviceFees,placedAt,createdAt,cancelledAt`

**Acceptance criteria**

- [ ] Responses are CSV attachments (not JSON envelopes)
- [ ] Empty period still returns header row
- [ ] Ownership / admin rules enforced identically to metrics
- [ ] OpenAPI documents CSV content type

**Depends on:** Sprints 1–2 (auth + period helpers + order query builders).

---

## Sprint 4 — Tests, docs polish, OpenAPI

**Goal:** Confidence for merge; next engineer can verify without rediscovering edge cases.

**Scope**

- Unit tests for dashboard service (periods, CSV, ownership)
- Admin auth / middleware tests as needed
- Manual curl checklist in [test.md](./test.md)
- Confirm OpenAPI descriptions match behavior
- Keep [implementation.md](./implementation.md) / [handover.md](./handover.md) accurate

**Acceptance criteria**

- [x] `pnpm lint && pnpm lint:arch && pnpm typecheck && pnpm test` green (on `feat/108-dashboard-reports`)
- [x] Edge cases covered in unit tests: empty day, invalid `date`/`month`, ownership `403`, admin-only `401`
- [ ] Manual API checklist still recommended once against seed/Docker
- [x] Handover lists remaining gaps (no PAID payments, no platform admin UI)

**Depends on:** Sprints 1–3 code on the feature branch. Landed together on `feat/108-dashboard-reports`.

---

## Suggested ordering & parallelization

```text
Sprint 1 (admin + system) ──► Sprint 2 (restaurant) ──► Sprint 3 (CSV)
                                                              │
                                                              ▼
                                                         Sprint 4 (tests)
Docs pack (#107) can land in parallel with Sprint 1.
```

Implementation on disk may already combine Sprints 1–3 in one working tree; prefer **one feat branch with logical commits** referencing #108–#110 rather than rewriting history into three artificial branches mid-flight.
