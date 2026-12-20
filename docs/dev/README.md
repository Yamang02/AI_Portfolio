# Development documentation

Own durable technical responsibility, technical boundaries, contracts, conventions, and verification guidance.

## Find the owner

| Subject | Canonical route |
|---|---|
| Target Architecture (redesign; approved decisions) | [target-architecture.md](./target-architecture.md) |
| Cross-stack coding rules | [conventions.md](./conventions.md) |
| Public read model conventions | [database-schema-conventions.md](./database-schema-conventions.md) |
| Public query/access contract (review) | [database-schema-contract.md](./database-schema-contract.md) |
| Public identity/migration compatibility | [database-migration-mapping.md](./database-migration-mapping.md) |
| Public Web / Profile frontend rules | [frontend/README.md](./frontend/README.md) → [frontend conventions](./frontend/conventions.md) |
| Public Portfolio 시각 체계 (토큰, 글자 단계, 레이아웃 문법) | [frontend/design-system.md](./frontend/design-system.md) |
| Public API target / retired Spring reference | [backend/target-architecture.md](./backend/target-architecture.md) · [Public API conventions](./backend/public-api-conventions.md); legacy Java/Spring notes are historical only |
| Commands, verification, runtime setup | [development.md](./development.md) |
| Branches, PRs, merge methods | [branching.md](./branching.md) |
| Deploy settings / first production deploy process | [deploy.md](./deploy.md) · [deploy-process.md](./deploy-process.md) |
| Technical references and historical material | [technical/](../technical/README.md) |

## Reading and authority

Target Architecture owns approved future-state Public decisions. Full physical Schema/Migration and Admin internals belong to Portfolio_Admin; local [contracts](../contracts/README.md) preserve independent consumer requirements. The integrated Spring backend and Vite frontend were removed in E24 (2026-12-18); their stack-specific notes are historical references. The read-only Public API is implemented in `apps/public-api`; current local setup belongs to [development.md](./development.md). Resolve conflicts by distinguishing current code from target policy.

1. Relevant [Product](../product/README.md) meaning or approved workflow design.
2. This router → relevant Frontend/Backend subject authority.
3. [Technical references](../technical/README.md) for context, examples, past designs, and operational records; do not treat them as current normative policy.
4. Actual implementation, consumers, configuration and test evidence.

Product owns user-visible meaning, Dev owns durable technical rules, Workflow owns active changes, and code shows what is implemented. Do not reproduce the same requirement in several authorities.

## Technical references

`docs/technical/` is a retained reference library, not a migration queue. Keep its technical explanations, past proposals, snapshots, and operations notes in place. [Technical README](../technical/README.md) classifies the material. Current conventions live in `docs/dev/`; verify implemented behavior and subsystem contracts against code rather than inferring them from historic examples.

No new template-writing or convention-enforcement skill is required solely because `docs/technical/` exists.
