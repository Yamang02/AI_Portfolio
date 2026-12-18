# AI_Portfolio development and verification

> Status: maintained (E24 repository structure, 2026-12-18)

## Repository areas

- `apps/profile/`: React, TypeScript, and Vite profile application; static and prerendered output.
- `apps/public-web/`: Next.js App Router public portfolio application.
- `apps/*`: pnpm workspace members managed by the root `pnpm-workspace.yaml` and single `pnpm-lock.yaml`.
- `infrastructure/`: retained deployment and infrastructure references. Hosting and migration decisions remain follow-up work.
- `docs/`: Product, technical, and active workflow documentation.

The legacy integrated Spring backend, Vite frontend, and knowledge base were removed in E24 (2026-12-18). Recover their source only from Git history. Public API is not implemented and belongs to follow-up work.

## Local runtime boundaries

- Use Node.js >=24.0.0 and pnpm 12.17.0, pinned by the root package manifest.
- Install all workspace dependencies from the repository root with `pnpm install`.
- Start Profile and Public Web independently with the root scripts. App-specific local environment files, when needed, belong to the relevant app and remain untracked.
- Public Web development uses port 3100. E2E verification builds and serves on port 3110; `apps/public-web/e2e/` contains its Playwright flows.
- There is no local backend or Compose startup path in this repository. Public API integration is a follow-up.

## Tracked commands

Run commands from the repository root:

| Purpose | Profile (`apps/profile`) | Public Web (`apps/public-web`) |
|---|---|---|
| Development | `npm run dev:profile` | `npm run dev:public-web` |
| Type/check | `npm run typecheck:profile` | `npm run check:public-web` |
| Unit tests | `npm run test:profile` | `npm run test:public-web` |
| Production build | `npm run build:profile` | `npm run build:public-web` |
| Browser flows | — | `npm run test:e2e:public-web` |

The Public Web E2E command uses Playwright and Chromium. One-time browser setup: `pnpm --filter public-web exec playwright install chromium`. Profile typecheck, tests, and build require Node.js >=24.0.0. Profile tests use Node's built-in test runner and TypeScript stripping; the public-web E2E flows build and start the production server on port 3110, then use Chromium at wide and narrow viewports.

These are declared commands, not evidence that they passed. A passing build does not establish browser rendering, visual match, or animation performance. Playwright flow tests cover behavior such as URL state, Back/Esc, focus, restoration, layout switching, and reduced motion.

## Verification policy

- Prefer targeted checks for changed files, then affected module build/test, then broader integration checks as appropriate.
- A task may claim only the checks actually executed. Never treat tests as equivalent to actual browser and deployed behavior.
- The policy inherited from ClipTagger to author all tests only at merge-hardening is **not adopted** for AI_Portfolio. Add regression tests during implementation where behavior risk warrants it; do not impose universal TDD.
- A change affecting frontend or profile presentation may require browser-level user-facing validation; record it separately from static/build evidence.
- Store secrets outside tracked files and confirm CI/deployment contracts before infrastructure changes.

## Agent rules

See [AGENTS.md](../../AGENTS.md) and the task-specific `.agents/skills/` files. If an imported skill conflicts with this repository contract, this document governs repository-specific commands and verification policy while the skill is corrected.
