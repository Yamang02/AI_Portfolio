# AI_Portfolio development and verification

> Status: maintained (E24 repository structure, 2026-12-18)

## Repository areas

- `apps/profile/`: React, TypeScript, and Vite profile application; static and prerendered output.
- `apps/public-web/`: Next.js App Router public portfolio application.
- `apps/*`: pnpm workspace members managed by the root `pnpm-workspace.yaml` and single `pnpm-lock.yaml`.
- `infrastructure/`: retained deployment and infrastructure references. Hosting and migration decisions remain follow-up work.
- `docs/`: Product, technical, and active workflow documentation.

The legacy integrated Spring backend, Vite frontend, and knowledge base were removed in E24 (2026-12-18). Recover their source only from Git history. The Public API runtime foundation is in `apps/public-api`; database query modules and web integration remain follow-up work.

## Local runtime boundaries

- Use Node.js >=24.0.0 and pnpm 12.17.0, pinned by the root package manifest.
- Install all workspace dependencies from the repository root with `pnpm install`.
- Start Profile, Public Web, and Public API independently with the root scripts. App-specific local environment files, when needed, belong to the relevant app and remain untracked.
- Public Web's `dev:frontend` command explicitly selects fixture mode and uses port 3100. The fixture E2E lane builds and serves on port 3110; `apps/public-web/e2e/` contains those Playwright flows. The separate API-mode E2E lane uses a built API on port 3201 and built Web on port 3120; it requires the disposable Public contract database and is not part of default CI.
- Public API development uses port 3200. P01 has no database pool or query modules; readiness returns 503 until P02 binds a real readiness check. There is no Compose startup path.

## Tracked commands

Run commands from the repository root:

| Purpose | Profile (`apps/profile`) | Public Web (`apps/public-web`) | Public API (`apps/public-api`) |
|---|---|---|---|
| Development | `npm run dev:profile` | `npm run dev:frontend` | `npm run dev:api` (port 3200) |
| Type/check | `npm run typecheck:profile` | `npm run check:frontend` | `npm run check:api` |
| Unit / HTTP tests | `npm run test:profile` | `npm run test:frontend` | `npm run test:api` (DB-free) |
| DB integration tests | — | — | `npm run test:api:integration` |
| Production build | `npm run build:profile` | `npm run build:frontend` | `npm run build:api` |
| OpenAPI / generated client types | — | `npm run generate:api:frontend` | `npm run openapi:api` |
| Browser flows | — | `npm run test:e2e:frontend` | — |
| API-mode browser flows | — | `npm run test:e2e:frontend:api` (contract API on 3201, Web on 3120) | — |

Public API resolves its listen port from platform-injected `PORT` first, then `PUBLIC_API_PORT`, then the default 3200. It reads `apps/public-api/.env` when present. Runtime environment keys are `PUBLIC_API_DATABASE_URL` (required, Public-role connection only), `PUBLIC_API_DB_POOL_MAX` (default 5; 1–20), `PUBLIC_API_DB_CONNECTION_TIMEOUT_MS` (default 2000; 100–30000), `PUBLIC_API_DB_IDLE_TIMEOUT_MS` (default 10000; 1000–60000), `PUBLIC_API_DB_STATEMENT_TIMEOUT_MS` (default 5000; 100–60000), `PUBLIC_API_ASSET_MANAGED_CLOUD_NAME` (required in production; optional elsewhere and used to identify managed Cloudinary URLs), `PUBLIC_API_PORT`, `PUBLIC_API_CORS_ORIGINS`, `PUBLIC_API_THROTTLE_TTL_MS`, `PUBLIC_API_THROTTLE_LIMIT`, and `PUBLIC_API_TRUST_PROXY`; see the app's `.env.example` for local placeholders. The connection URL is validated without logging its value. An origin allowlist is required in production. Forwarded client headers are ignored unless `PUBLIC_API_TRUST_PROXY=true`. Throttling uses in-memory per-instance state. SSR aggregation, trusted ingress configuration, and production rate limits remain unverified.

`dev:api` builds once at startup and restarts the process when `dist` changes. To recompile on source changes, run `pnpm --filter public-api exec tsc -p tsconfig.build.json --watch` in a second terminal.

`test:api:integration` requires the separate `PUBLIC_API_TEST_DATABASE_URL` for a local disposable database. The integration runner emits BLOCKED and exits 2 when the key is absent (or when the integration project is empty); the root Pnpm filter currently reports exit 1 for that child status. Runtime code reads only `PUBLIC_API_DATABASE_URL`; it does not use the test key. Never point the integration lane at a production database.

`npm run openapi:api` builds the Public API and writes the deterministic, checked-in `apps/public-api/openapi/public-api.openapi.json`. It initializes the Nest application for document creation without opening a database connection or listening on a port; it needs no database or secret. `npm run generate:api:frontend` creates `apps/public-web/src/shared/api/generated/public-api.d.ts` from that artifact. Do not hand-edit generated types; regenerate them after API contract changes. `openapi-fetch` is available to the Web adapter, whose server-only base URL and envelope/error mapping are specified in the E26 P06 handoff.

The Public Web E2E commands use Playwright and Chromium. Unit tests and the regular E2E lane explicitly select fixture mode. API mode is the runtime default; it requires `PUBLIC_API_BASE_URL`, and missing or invalid configuration is surfaced as a server error without falling back to fixtures. `next build` does not require API, database, or secret environment values. One-time browser setup: `pnpm --filter public-web exec playwright install chromium`. Profile typecheck, tests, and build require Node.js >=24.0.0. Profile tests use Node's built-in test runner and TypeScript stripping; the fixture E2E flow builds and starts the production server on port 3110, then uses Chromium at wide and narrow viewports. The API-mode flow requires separately started contract services and runs against port 3120.

These are declared commands, not evidence that they passed. A passing build does not establish browser rendering, visual match, or animation performance. Playwright flow tests cover behavior such as URL state, Back/Esc, focus, restoration, layout switching, and reduced motion.

## Verification policy

- Prefer targeted checks for changed files, then affected module build/test, then broader integration checks as appropriate.
- A task may claim only the checks actually executed. Never treat tests as equivalent to actual browser and deployed behavior.
- The policy inherited from ClipTagger to author all tests only at merge-hardening is **not adopted** for AI_Portfolio. Add regression tests during implementation where behavior risk warrants it; do not impose universal TDD.
- A change affecting frontend or profile presentation may require browser-level user-facing validation; record it separately from static/build evidence.
- Store secrets outside tracked files and confirm CI/deployment contracts before infrastructure changes.

## Agent rules

See [AGENTS.md](../../AGENTS.md) and the task-specific `.agents/skills/` files. If an imported skill conflicts with this repository contract, this document governs repository-specific commands and verification policy while the skill is corrected.
