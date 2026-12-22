# AI_Portfolio development and verification

> Status: maintained (E24 repository structure, 2026-12-18)

## Repository areas

- `apps/profile/`: React, TypeScript, and Vite profile application; static and prerendered output.
- `apps/public-web/`: Next.js App Router public portfolio application.
- `apps/*`: pnpm workspace members managed by the root `pnpm-workspace.yaml` and single `pnpm-lock.yaml`.
- `infrastructure/`: retained deployment and infrastructure references. Hosting and migration decisions remain follow-up work.
- `docs/`: Product, technical, and active workflow documentation.

The legacy integrated Spring backend, Vite frontend, and knowledge base were removed in E24 (2026-12-18). Recover their source only from Git history. The read-only Public API and Web API adapters consume Admin-owned public database contracts.

## Local runtime boundaries

- Use Node.js >=24.0.0 and pnpm 12.17.0, pinned by the root package manifest.
- Install all workspace dependencies from the repository root with `pnpm install`.
- Start Profile, Public Web, and Public API independently with the root scripts. App-specific local environment files, when needed, belong to the relevant app and remain untracked.
- `pnpm dev:frontend` starts Public Web at `http://127.0.0.1:43100` in API mode by default. Next.js loads app-local environment files first; `next.config.ts` supplies development-only defaults for missing `PUBLIC_WEB_DATA_ADAPTER=api` and `PUBLIC_API_BASE_URL=http://127.0.0.1:43101`. Explicit environment values override these defaults. API failures never fall back to fixtures.
- `pnpm dev:mock` explicitly injects `PUBLIC_WEB_DATA_ADAPTER=fixture`, including when the local `.env` selects API mode. It needs no API or DB and uses the same Web address. Stop one development mode before starting the other; both use `.next/dev`. Both commands accept `--port <port>`; Next's listen port is a CLI setting, not a `.env` key.
- Public API development defaults to port 43101. `GET /api/v1/health/ready` returns HTTP 200 only when the database readiness query succeeds; HTTP 503 indicates an unavailable database. It is a connection probe, so verify public View access and rendered content separately.
- The fixture E2E lane builds and serves on port 3110; `apps/public-web/e2e/` contains those Playwright flows. The separate API-mode E2E lane uses a built API on port 3201 and built Web on port 3120; it requires the disposable Public contract database and is not part of default CI. These test ports are independent of development ports.

| Local service | Address | Configuration owner |
|---|---|---|
| Public Web / mock | `http://127.0.0.1:43100` | Public Web development commands |
| Public API | `http://127.0.0.1:43101` | `PUBLIC_API_PORT` (platform `PORT` takes precedence) |
| Admin Web | `http://127.0.0.1:43200` | Admin root `.env`: `ADMIN_WEB_PORT=43200` |
| Admin API | `http://127.0.0.1:43201` | Admin root `.env`: `PORT=43201` |
| Admin PostgreSQL | `127.0.0.1:55432/portfolio` | Admin Compose host port; container port is 5432 |
| Admin Redis | `127.0.0.1:56379` | Admin Compose host port |

The Admin application ports above are local `.env` overrides, not changes to Admin's tracked defaults. Restart running Admin Web/API processes after changing them. Admin Vite reads `PORT` for its API proxy. Public Web calls Public API from its server; neither the database URL nor the API base URL belongs in `NEXT_PUBLIC_*` or Next's client-inlined `env` config.

### Connect to Admin local data

1. In Portfolio_Admin, preserve the existing `.env`, then run `pnpm dev:up` and `pnpm db:migrate` (Windows: `pnpm.cmd`). Admin owns roles, grants, Views and migrations; Public does not create them. Do not reset the working DB or replace it with contract fixtures.
2. Copy [the API example](../../apps/public-api/.env.example) to `apps/public-api/.env` if it does not exist. Set `PUBLIC_API_DATABASE_URL` to host `127.0.0.1`, port `55432`, DB `portfolio`, user `portfolio_public_api`, and the URL-encoded `PORTFOLIO_PUBLIC_API_PASSWORD` from Admin `.env`. Keep both `.env` files untracked and never print the password or connection URL. An existing database volume retains its original role passwords; changing Admin `.env` alone does not rotate them.
3. Optionally copy [the Web example](../../apps/public-web/.env.example) to `apps/public-web/.env` for overrides. Web needs no database credentials. Start `pnpm dev:api` and confirm `http://127.0.0.1:43101/api/v1/health/ready` returns HTTP 200.
4. In another terminal, start `pnpm dev:frontend`. Verify a published Admin title on `/projects` against the API response and the Public-role database query. Empty categories can be real DB state; fixture content should appear only after switching to `pnpm dev:mock`.

## Tracked commands

Run commands from the repository root:

| Purpose | Profile (`apps/profile`) | Public Web (`apps/public-web`) | Public API (`apps/public-api`) |
|---|---|---|---|
| Development | `npm run dev:profile` | `npm run dev:frontend` (API, 43100) | `npm run dev:api` (port 43101) |
| Mock development | — | `npm run dev:mock` (fixture, 43100) | — |
| Type/check | `npm run typecheck:profile` | `npm run check:frontend` | `npm run check:api` |
| Unit / HTTP tests | `npm run test:profile` | `npm run test:frontend` | `npm run test:api` (DB-free) |
| DB integration tests | — | — | `npm run test:api:integration` |
| Production build | `npm run build:profile` | `npm run build:frontend` | `npm run build:api` |
| OpenAPI / generated client types | — | `npm run generate:api:frontend` | `npm run openapi:api` |
| Browser flows | — | `npm run test:e2e:frontend` | — |
| API-mode browser flows | — | `npm run test:e2e:frontend:api` (contract API on 3201, Web on 3120) | — |

Public API resolves its listen port from platform-injected `PORT` first, then `PUBLIC_API_PORT`, then the default 43101. It reads `apps/public-api/.env` when present. Runtime environment keys are `PUBLIC_API_DATABASE_URL` (required, Public-role connection only), `PUBLIC_API_DB_POOL_MAX` (default 5; 1–20), `PUBLIC_API_DB_CONNECTION_TIMEOUT_MS` (default 2000; 100–30000), `PUBLIC_API_DB_IDLE_TIMEOUT_MS` (default 10000; 1000–60000), `PUBLIC_API_DB_STATEMENT_TIMEOUT_MS` (default 5000; 100–60000), `PUBLIC_API_ASSET_MANAGED_CLOUD_NAME` (required in production; optional elsewhere and used to identify managed Cloudinary URLs), `PUBLIC_API_PORT`, `PUBLIC_API_CORS_ORIGINS`, `PUBLIC_API_THROTTLE_TTL_MS`, `PUBLIC_API_THROTTLE_LIMIT`, and `PUBLIC_API_TRUST_PROXY`; see the app's `.env.example` for local placeholders. The connection URL is validated without logging its value. An origin allowlist is required in production. Forwarded client headers are ignored unless `PUBLIC_API_TRUST_PROXY=true`. Throttling uses in-memory per-instance state. Production ingress configuration and production rate limits remain unverified.

`dev:api` builds once at startup and restarts the process when `dist` changes. To recompile on source changes, run `pnpm --filter public-api exec tsc -p tsconfig.build.json --watch` in a second terminal.

`test:api:integration` requires the separate `PUBLIC_API_TEST_DATABASE_URL` for a local disposable database. The integration runner emits BLOCKED and exits 2 when the key is absent (or when the integration project is empty); the root Pnpm filter currently reports exit 1 for that child status. Runtime code reads only `PUBLIC_API_DATABASE_URL`; it does not use the test key. Never point the integration lane at a production database.

`npm run openapi:api` builds the Public API and writes the deterministic, checked-in `apps/public-api/openapi/public-api.openapi.json`. It initializes the Nest application for document creation without opening a database connection or listening on a port; it needs no database or secret. `npm run generate:api:frontend` creates `apps/public-web/src/shared/api/generated/public-api.d.ts` from that artifact. Do not hand-edit generated types; regenerate them after API contract changes. `openapi-fetch` is used by the server-only Web adapter; see [Frontend architecture](./frontend/target-architecture.md) for the configuration and error boundary.

The Public Web E2E commands use Playwright and Chromium. Unit tests and the regular E2E lane explicitly select fixture mode. API mode is the runtime default; outside the development server it requires an explicit `PUBLIC_API_BASE_URL`, and missing or invalid configuration is surfaced as a server error without falling back to fixtures. `next build` does not require API, database, or secret environment values. One-time browser setup: `pnpm --filter public-web exec playwright install chromium`. Profile typecheck, tests, and build require Node.js >=24.0.0. Profile tests use Node's built-in test runner and TypeScript stripping; the fixture E2E flow builds and starts the production server on port 3110, then uses Chromium at wide and narrow viewports. The API-mode flow requires separately started contract services and runs against port 3120.

These are declared commands, not evidence that they passed. A passing build does not establish browser rendering, visual match, or animation performance. Playwright flow tests cover behavior such as URL state, Back/Esc, focus, restoration, layout switching, and reduced motion.

## Verification policy

- Prefer targeted checks for changed files, then affected module build/test, then broader integration checks as appropriate.
- A task may claim only the checks actually executed. Never treat tests as equivalent to actual browser and deployed behavior.
- The policy inherited from ClipTagger to author all tests only at merge-hardening is **not adopted** for AI_Portfolio. Add regression tests during implementation where behavior risk warrants it; do not impose universal TDD.
- Running-app observation: agents may run the declared Playwright E2E commands and local HTTP checks when the environment is available, and record an unavailable environment as unverified. Visual judgment in the running app (design comparison, theme, motion, viewport appearance) belongs to the user under the document's `## 사용자 검증` section. It does not gate completion.
- Store secrets outside tracked files and confirm CI/deployment contracts before infrastructure changes.

## Agent rules

See [AGENTS.md](../../AGENTS.md) and the task-specific skills. If an installed skill conflicts with this repository contract, this document governs repository-specific commands and verification policy; correct the skill in its source repository, not in the installed copy.
