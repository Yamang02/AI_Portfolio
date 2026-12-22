# Branch and merge policy

User decision of 2026-12-19. Portfolio_Admin follows the same policy.

## Branches

| Branch | Role | Receives |
|---|---|---|
| `main` | Production release base | `staging` promotion PRs (merge commit), `hotfix/*` PRs (squash) |
| `staging` | Pre-release verification; a push here triggers the Profile staging deploy | `dev` promotion PRs (merge commit), `main` back-merge PRs after a hotfix (merge commit) |
| `dev` | Integration | Work-branch PRs (squash), `main` back-merge PRs after a hotfix (merge commit) |
| Work branches | One change each | `feat/*`, `fix/*`, `docs/*`, `chore/*`, `refactor/*`, `test/*`, `ci/*`, and branches created by agents |
| `hotfix/*` | Urgent production fix | Branched from `main` |

## Rules

1. Work branch → `dev`: **squash merge** of a PR only. One PR becomes one commit. The squash commit title is the PR title in Conventional Commits form (`type(scope): subject`). The head branch is deleted after the merge.
2. `dev` → `staging` → `main` promotion: PR with **Create a merge commit** only. Do not squash or rebase promotions. The three branches must keep the same commits, or the next promotion PR conflicts.
3. Nobody, person or agent, pushes directly to `main`, `staging` or `dev`. No force pushes and no history rewrites on them.
4. Hotfix: branch `hotfix/*` from `main` and squash-merge it into `main`. Then merge `main` → `staging` and `main` → `dev` through PRs with a merge commit.
5. Stacked work branches (a PR whose base is another work branch): after the lower branch is squash-merged, rebase the upper branch onto the new `dev` and change its PR base to `dev`. The lower branch's original commits are not in `dev` after a squash.

## Enforcement

The repository owner sets these in GitHub settings. A repository ruleset covers `main`, `staging` and `dev`: pull request required, force pushes blocked, deletion blocked. Repository settings:

- Pull Requests: allow merge commits (promotions), allow squash merging (work branches), disallow rebase merging.
- Default squash message: pull request title and description.
- Automatically delete head branches: on.

## Tags and versions

User decision of 2026-12-19. Portfolio_Admin follows the same rules; each repository keeps its own version.

- A tag marks what is deployed to production. At each production deploy, tag the deployed `main` commit `vX.Y.Z`. Commits that have not gone to production get no tag.
- MAJOR: a change that breaks a contract the other repository relies on. For AI_Portfolio, a full site overhaul; for Portfolio_Admin, a change to the public View structure.
- MINOR: a new feature or section, or a migration that keeps existing contracts.
- PATCH: a bug fix, or a copy or content fix.
- Starting versions: AI_Portfolio gets `v2.0.0` on the first commit whose deploy is stable. Portfolio_Admin gets `v0.1.0` at its first production deploy and `v1.0.0` once its deploy is stable. As of 2026-12-19 neither repository has a tag.
- Tags are added by hand for now. Automation such as release-please may be considered once deploys are stable.

## Adoption state

Since 2026-12-23 the `dev` → `staging` → `main` flow is in actual use. `staging` is the promotion candidate: it receives `dev` through promotion PRs (merge commit), and the Railway staging environment (admin, public-api, public-web) deploys this branch. Fixes found during staging verification land through work-branch PRs into `dev` and are promoted again; an urgent cherry-pick to `staging` must be reflected in `dev` as well so history stays aligned. After verification, `staging` → `main` promotion PRs (merge commit) release to production. Commits pushed directly before this policy stay in history and are not rewritten.
