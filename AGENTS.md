# AI_Portfolio Agent Rules

## Scope and safety
- Read and write UTF-8.
- Inspect current code, affected consumers, and authoritative documents before changing behavior.
- Never create/switch branches or worktrees without explicit user authorization. Commit/push/merge only when requested.
- Load a skill from `.agents/skills/<name>/SKILL.md` only when its description matches the task; do not preload all skills.
- Never claim completion without inspecting the diff and actual verification output.
- Preserve unrelated changes and existing deployment credentials.

## Branches and merges
- Follow the [branch and merge policy](docs/dev/branching.md). The branch, commit and push authorization rules above still apply.
- Never push, force-push or rewrite history on `main`, `staging` or `dev`. Deliver changes only as a PR from a work branch with `dev` as the base.
- Squash-merge work-branch PRs; merge `dev` → `staging` → `main` promotions and hotfix back-merges with a merge commit.

## Skill authority
- `.agents/skills/` is the canonical skill location. Do not use retired `.cursor/skills/` routing.
- Review: `request-code-review`, `receive-code-review-rigor`.
- Design/plan: `creative-design-brainstorm`, `implementation-plan-authoring`, `epic-lifecycle`.
- Execution: `plan-execution-checkpoints`, `evidence-before-completion`.
- Language: `react-stack`, `typescript-stack` where applicable.
- Debugging/refactoring: `systematic-debugging`, `refactoring-workflow`.
- SQL schema: `database-schema-design`.
- Apply project-specific paths, stages, commands, and runtime constraints from `docs/dev/development.md` over stale ClipTagger examples in imported skills. Unknown policy is unresolved, not implied.

## Documentation authority
- `docs/README.md` routes active product, development, and workflow documents.
- `docs/product/`: product meaning/behavior/experience.
- `docs/dev/`: durable technical ownership and implementation contracts.
- `docs/workflow/` and `docs/epic/`: active planning/execution context.
- `docs/dev/conventions.md`: cross-stack conventions; `docs/dev/frontend/` and `docs/dev/backend/` own stack-specific conventions. Skills govern when/how to work, not the coding rules themselves.
- Code is authoritative for current implementation; historic epics are not present-day technical authority.
- Active work discovery: enumerate files in `docs/workflow/briefs/` and top-level `E##.*` folders in `docs/epic/`. Root `README.md` files contain writing rules, never manually maintained status indexes.
- Do not search or read `docs/epic/archive/` unless the user explicitly requests past records, recovery, comparison, or archival. Archived work is not current execution context.
- `docs/technical/` remains a reference library, not an automatic migration target. Legacy issues and backlog archives are historical, not default work context.

## Verified repository commands
- Install: `pnpm install` at the repository root (pnpm workspace `apps/*`; pnpm 12.17.0, Node >=24).
- Local Public Web: `pnpm dev:frontend` defaults to API mode on `127.0.0.1:43100`, using `PUBLIC_API_BASE_URL` (development default `http://127.0.0.1:43101`). `pnpm dev:mock` explicitly selects fixtures on the same Web port; run one mode at a time.
- Local Public API: `pnpm dev:api` (default 43101); `apps/public-api/.env` connects as `portfolio_public_api` to Admin PostgreSQL at `127.0.0.1:55432/portfolio`. Keep passwords and `.env` untracked. See `docs/dev/development.md` for setup and readiness.
- Profile (`apps/profile`): `npm run typecheck:profile`, `npm run test:profile`, `npm run build:profile`.
- Public Web (`apps/public-web`): `npm run check:frontend`, `npm run build:frontend`, `npm run test:frontend`, `npm run test:e2e:frontend` (Playwright; run `pnpm --filter public-web exec playwright install chromium` once).
- Public API (`apps/public-api`): `npm run check:api`, `npm run test:api`, `npm run test:api:integration`, `npm run build:api`, `npm run openapi:api`.
- Public Web API types (`apps/public-web`): `npm run generate:api:frontend`; generated types are not hand-edited.
- A passing build alone does not establish UI behavior or test coverage.

## Repository split ownership
- Public owns Profile, Public Web/API, public meaning/IA/Flow/Surface/URL/SEO/Renderer and read-only query/Drizzle contracts.
- Portfolio_Admin owns source Domain/mutations, private operations, full physical Schema/Migration and Role/GRANT/View creation. Public uses local docs/contracts without requiring Private internal access.
- The legacy integrated Spring backend, Vite frontend and knowledge base were removed from this repository in E24 (2026-12-18); recover them only from Git history. Do not infer that Admin extraction, Public API implementation or infrastructure migration is complete.
- docs/workflow/repository-split contains transfer evidence. Historical records never override current Product/Dev scope.
