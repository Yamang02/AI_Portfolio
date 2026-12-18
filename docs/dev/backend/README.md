# Backend development

Backend documentation router. The integrated Java 17/Spring/Maven `backend/` was removed in E24 (2026-12-18). Public API is not implemented; its agreed target and conventions are linked below.

Redesign의 목표 Public API 정책은 [Target Backend Architecture](./target-architecture.md)와 [Public API conventions](./public-api-conventions.md)가 소유한다. [Public Read Model](../../contracts/public-read-model.md)은 API 조회 계약이다. 아래 Java/Spring 규칙은 제거된 통합 backend의 역사 참고다.

## Reading route
1. [Common conventions](../conventions.md)
2. [Backend conventions](./conventions.md)
3. Existing [backend architecture](../../technical/architecture/backend-architecture-guide.md), [backend coding principles](../../technical/guides/backend/coding-principles.md), [identifier guide](../../technical/guides/identifier-usage-guide.md), and [API specification](../../technical/api-spec.yml) as needed.
4. Actual domain/application/infrastructure Java code, Maven configuration, schema and migrations.
5. [Repository commands](../development.md).

## Responsibilities
- Domain, application and infrastructure dependency boundaries
- Ports/use cases, persistence, transactions, API and DTO contracts
- Auth/session, integration and cache invariants
- Migration and compatibility rules

Do not treat dated implementation examples in legacy guides as code truth. In particular, verify caching behavior from code and active project decisions before endorsing a Spring Cache annotation pattern.
