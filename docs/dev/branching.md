# Branch and merge policy

User decision of 2026-12-19. Portfolio_Admin follows the same policy.

## Branches

| Branch | Role | Receives |
|---|---|---|
| `main` | Production release base. Railway deploys it | `dev` promotion PRs (merge commit), `hotfix/*` PRs (squash) |
| `dev` | Integration | Work-branch PRs (squash), `main` back-merge PRs after a hotfix (merge commit) |
| Work branches | One change each | `feat/*`, `fix/*`, `docs/*`, `chore/*`, `refactor/*`, `test/*`, `ci/*`, and branches created by agents |
| `hotfix/*` | Urgent production fix | Branched from `main` |

## Rules

1. Work branch → `dev`: **squash merge** of a PR only. One PR becomes one commit. The squash commit title is the PR title in Conventional Commits form (`type(scope): subject`). The head branch is deleted after the merge.
2. `dev` → `main` promotion: PR with **Create a merge commit** only. Do not squash or rebase promotions. The two branches must keep the same commits, or the next promotion PR conflicts.
3. Nobody, person or agent, pushes directly to `main` or `dev`. No force pushes and no history rewrites on them.
4. Hotfix: branch `hotfix/*` from `main` and squash-merge it into `main`. Then merge `main` → `dev` through a PR with a merge commit.
5. Stacked work branches (a PR whose base is another work branch): after the lower branch is squash-merged, rebase the upper branch onto the new `dev` and change its PR base to `dev`. The lower branch's original commits are not in `dev` after a squash.

## Enforcement

The repository owner sets these in GitHub settings. A repository ruleset covers `main` and `dev`: pull request required, force pushes blocked, deletion blocked. Repository settings:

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

## Staging

Retired on 2026-12-20 (JJ): there is no staging environment yet, so the `staging` branch was removed. The Profile staging deploy (`profile-staging-aws.yml`) now runs only by hand (workflow_dispatch). If a staging environment is added later, add the branch back between `dev` and `main` with its own deploy.

## Adoption state

As of 2026-12-19, `redesign/portfolio-v2` has been squash-merged into `main` (#78), and `dev` and `staging` are fully contained in `main` but behind it. This policy PR is also squash-merged into `main` once. After it, `main` is merged into `dev` and `staging` through PRs with a merge commit to realign them, and later work targets `dev`. `redesign/portfolio-v2` is retired: after the squash its commits are not in `main`, so new work starts from `dev`. Commits pushed directly to `main` before this policy stay in history and are not rewritten.
