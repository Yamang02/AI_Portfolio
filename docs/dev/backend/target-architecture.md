# Target Public Backend Architecture

상태: 기존 합의의 Public API 소유 범위. 목표 NestJS 구현은 아직 없다. 통합 Spring backend는 E24(2026-12-18)에 제거했으며, 관련 conventions 및 실행 기록은 역사 참고로 유지한다. Public API는 아직 구현되지 않았다.

## 1. Architecture 및 Framework 활용

Public API는 독립적인 NestJS Modular Monolith다. Hexagonal Architecture의 의존 방향을 계승하고 DDD의 Bounded Context 개념을 도메인 경계에 활용한다. 모듈의 복잡도에 따라 필요한 계층만 구성한다. 표준 기능을 중복하는 자체 Framework를 구축하지 않는다.

| 계층 | 책임 |
|---|---|
| Domain | 도메인 모델, Value Object, 불변 조건 및 정책 |
| Application | Use Case, Query, Port, 협력 및 Transaction 조율 |
| Inbound Adapter | HTTP Controller, 요청 검증, DTO 변환 |
| Outbound Adapter | Drizzle Persistence, 허용된 조회 및 외부 서비스 연동 |
| Composition | NestJS Module 및 DI 조립 |

```mermaid
flowchart TD
    C[HTTP Controller] --> U[Application Use Case / Query]
    C --> DTO[Request / Response DTO]
    U --> D[Domain Model / Policy]
    U --> P[Outbound Port]
    R[Persistence Adapter] -.->|implements| P
    I[External Service Adapter] -.->|implements| P
    R --> DB[(PostgreSQL)]
    I --> EXT[허용된 외부 서비스]
    M[NestJS Module / DI] -.-> C
    M -.-> U
    M -.-> R
    M -.-> I
```

Domain은 NestJS/Drizzle/HTTP 구현에 의존하지 않는다. Application은 필요한 Port를 통해 외부 구현과 분리하며 NestJS의 DI를 활용한다. Public은 Query 중심의 경량 구조를 사용하고 Mutation/Aggregate/Domain Event/Command Handler를 선제 도입하지 않는다. Query–Projection을 사용한다. Query Input, Application Read Model, Persistence Schema, Response DTO의 책임을 분리한다. 목적별 Summary/Detail/Reference/Statistics Projection을 사용하고 CQRS의 읽기·쓰기 모델 분리 원칙만 계승한다. Query/Command Bus, 영속 Read Model 저장소는 도입하지 않는다. 구체 규칙은 [Public API conventions](./public-api-conventions.md)를 따른다.

| 기술 책임 | 표준 메커니즘 |
|---|---|
| Module / DI | NestJS Module / Provider |
| HTTP / 검증 | Controller / Validation Pipe |
| 인증·인가 | Guard |
| 오류 | Exception Filter |
| 횡단 관심사 | Interceptor |
| Persistence / Transaction | Drizzle |
| API 명세 | NestJS Swagger / OpenAPI |

## 2. Public Module 경계

Public Module은 물리 Group `presentation/resume`, `content/project|writing|series`, `activities/teaching|activity|event`, `resources/classification`으로 구성한다. Group 자체 Nest Module은 만들지 않는다. Organization/Career/Session/Asset은 독립 공개 모듈을 만들지 않는다. 공개 계약이 실제 필요할 때만 Module의 `public/` 계약과 `index.ts` 선별 export를 사용한다. Classification은 공개 필터 후보를 조회하는 내부 책임이며 초기 독립 HTTP Endpoint를 강제하지 않는다. Admin의 전체 도메인 및 Persistence 구조를 복제하지 않는다. Career/Organization 등 공개 조회에 필요한 원본 정보는 허용된 Table/Column 및 조회 계약 내에서 조합한다. Public에 관리자 인증, 비공개 운영 정책, 콘텐츠 Mutation을 포함하지 않는다.

순환 Module 의존 및 다른 Module Repository 직접 호출을 금지한다. 공개 Application Interface로 협력하고 공통 모델을 무분별하게 Shared로 이동하지 않는다. 실제 Query/Port 구성은 복잡도에 맞춰 단순화한다.

복합 조회 및 집계에는 전용 Query와 SQL Join을 사용할 수 있다. Query Adapter의 허용된 조합은 다른 Module의 Repository를 직접 호출하거나 데이터 소유권을 가져오는 것을 의미하지 않는다. 조회 계약과 쓰기 권한은 분리한다.

## 3. Session / Performance 소비

Product 표시 용어 Session과 코드상의 PerformedSession을 구분한다. Public은 공개 가능한 상위 Teaching/Activity 및 개별 Session 조건을 적용하고 비공개 개별 기록을 반환하지 않는다. 횟수·시간별 Manual/From Sessions와 누락 시간의 불완전 합계는 Product 계약대로 표현한다. Session 생성·귀속·실적 계산의 정본과 Transaction은 Admin 소유다. Teaching/Activity의 공개 실적 View를 소비하고 공개 Teaching 집계만 Public에서 합산한다. Session 공개 여부로 실적을 다시 계산하지 않는다.

## 4. 읽기 모델 및 외부 경계

Public Classification은 공개 필터 옵션을 조회한다. Writing Type/Education Type은 고정 유형이며 관리형 분류가 아니다. 공개 Query 모델은 전체 Admin 모델을 복제하지 않는다. Asset 등록·삭제, 분류 병합, 인증, GA4 운영 통계와 비용 수집은 Admin 소유이며 Public에 포함하지 않는다.

## 5. Cache / 공개 일관성

초기 동적 공개 콘텐츠 API 응답 및 Next.js 렌더링/데이터의 요청 간 영속 캐싱은 적용하지 않는다. Redis 인증 Session, 정적 JS/CSS 및 공개 가능한 Cloudinary 미디어의 CDN 캐싱은 유지하고 동일 요청 내 메모이제이션은 허용한다. 브라우저/공유 캐시에서도 동적 공개 콘텐츠의 오래된 응답 재사용을 방지한다. 성능 측정 후 캐싱 도입 시 비공개 전환·삭제 및 Invalidation 실패/경쟁 검증을 요구한다. 이미 전달된 복사본의 회수는 보장하지 않는다.

## 6. 계약 및 후속 검증

[Public DB 계약](../database-schema-contract.md), [Repository 계약](../../contracts/README.md) 및 [목표 Architecture](../target-architecture.md)를 따른다. 실제 조회 Table/Column allowlist, Drizzle 모델, DTO, 비공개 전환·삭제/참조 조건, Preset/개인정보 차단 및 Schema Contract Test를 검증해야 한다. 전체 Schema/Migration/GRANT/View 생성과 내부 무결성은 Admin이 공급한다.
