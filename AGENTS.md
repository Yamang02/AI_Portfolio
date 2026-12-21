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

## Agent skills
- `agent-workflow/` and the copies in `.agents/skills/` and `.claude/skills/` are installed from the private YamangAgentSkill repository. `yamang-agent-skill.json` in each folder records the source revision and the installed skills. Never edit the installed copies; change the source and reinstall. Skills not listed there are project-specific and are edited here. `node agent-workflow/scripts/install-skills.mjs --check` detects edits.
- `ep`, `br`, `rv`, `imp`, `pm` and `co` come from `agent-workflow/` and run only on explicit invocation. `agent-workflow.config.json` owns this project's paths, check commands, policies and role skills for them.
- An explicit `/imp` request includes committing its verified changes through `gc`. Push, merge and branch creation still need separate authorization.
- Skills own when and how to work. Project paths, stages, commands and coding rules come from `docs/dev/`, which takes precedence. When a skill's workflow conflicts with this document, report it instead of choosing silently. Unknown policy is unresolved, not implied.
- Verification policy (test authoring timing, running-app observation): [Development](docs/dev/development.md#verification-policy).

## Documentation authority
- `docs/README.md` routes active product, development, and workflow documents.
- `docs/product/`: product meaning/behavior/experience.
- `docs/dev/`: durable technical ownership and implementation contracts.
- `docs/workflow/` and `docs/epic/`: active planning/execution context.
- `docs/dev/conventions.md`: cross-stack conventions; `docs/dev/frontend/` and `docs/dev/backend/` own stack-specific conventions. Skills govern when/how to work, not the coding rules themselves.
- Code is authoritative for current implementation; historic epics are not present-day technical authority.
- Active work discovery: enumerate Brief files and directories in `docs/workflow/briefs/` and top-level `E##.*` folders in `docs/epic/`. Root `README.md` files contain writing rules, never manually maintained status indexes.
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
