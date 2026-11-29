# Target Backend Architecture

상태: 2026-11-29 사용자 합의 기반의 목표 정책. 구현 완료 또는 물리 Schema 확정을 의미하지 않는다. [Target Architecture](../target-architecture.md), [Product Domain](../../product/domain.md), [공통 명명 규칙](../conventions.md)을 따른다.

## 1. Architecture 및 Framework 활용

Public API와 Admin API는 각각 독립적인 NestJS Modular Monolith다. Hexagonal Architecture의 의존 방향을 계승하고 DDD의 Bounded Context 개념을 도메인 경계에 활용한다. 모듈의 복잡도에 따라 필요한 계층만 구성한다. 표준 기능을 중복하는 자체 Framework를 구축하지 않는다.

| 계층 | 책임 |
|---|---|
| Domain | 도메인 모델, Value Object, 불변 조건 및 정책 |
| Application | Use Case, Query, Port, 협력 및 Transaction 조율 |
| Inbound Adapter | HTTP Controller, 요청 검증, DTO 변환 |
| Outbound Adapter | Drizzle Persistence, Redis/Cloudinary/GA4 연동 |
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
    I --> EXT[Redis / Cloudinary / GA4]
    M[NestJS Module / DI] -.-> C
    M -.-> U
    M -.-> R
    M -.-> I
```

Domain은 NestJS/Drizzle/HTTP 구현에 의존하지 않는다. Application은 필요한 Port를 통해 외부 구현과 분리하며 NestJS의 DI를 활용한다. Public은 Query 중심의 경량 구조를 사용하고 Mutation/Aggregate/Domain Event/Command Handler를 선제 도입하지 않는다. Domain Model과 Persistence Model을 구분한다.

| 기술 책임 | 표준 메커니즘 |
|---|---|
| Module / DI | NestJS Module / Provider |
| HTTP / 검증 | Controller / Validation Pipe |
| 인증·인가 | Guard |
| 오류 | Exception Filter |
| 횡단 관심사 | Interceptor |
| Persistence / Transaction | Drizzle |
| API 명세 | NestJS Swagger / OpenAPI |

## 2. Module Boundary 및 소유권

도메인 생명주기, 데이터 소유권, 불변 조건을 기준으로 분리한다. 아래 도메인 그룹은 논리적 분류이며 Admin IA나 별도 상위 NestJS Module을 강제하지 않는다.

| 그룹 | Admin Module | 소유 책임 |
|---|---|---|
| Content | Project | 프로젝트, Metadata, Overview, 관련 콘텐츠 |
| Content | Writing | 글, 발행, 관련 콘텐츠 |
| Content | Series | 글 구성 및 순서 |
| Career | Career | Work Experience, Education, Certification (독립 모델) |
| Activities | Teaching | 교육 활동, Session, Performance |
| Activities | Activity | 비교육 활동, Session, Performance |
| Activities | Event | 행사 및 관계 |
| Business | Organization | 기관, Contact Person, 사용처 및 미사용 삭제 |
| Business | Settlement | 예상 금액, Payment Receipt, 배분 |
| Resources | Asset | 등록, 외부 자산 연동, 전역 사용처, 삭제 보호 |
| Resources | Classification | Skill, Technology, Tag, Teaching Type, Activity Type |
| Presentation | Home | 소개, Featured 구성 |
| Presentation | Resume | 공개 Resume, Resume Preset |
| Operations | Analytics | GA4 조회 |
| Operations | Cost | 운영비 기록 및 집계 |
| Settings | PersonalInformation | 공통 인적 정보 및 공개/비공개 분리 |
| Security | Authentication | 관리자 인증 및 AuthSession |
| Security | Account | 관리자 계정 관리 |

Public Module은 Home, Resume, Project, Teaching, Activity, Event, Writing, Series, Classification의 공개 조회 책임을 중심으로 구성한다. Admin의 전체 도메인 및 Persistence 구조를 복제하지 않는다. Career/Organization 등 공개 조회에 필요한 원본 정보는 허용된 Table/Column 및 조회 계약 내에서 조합한다. Public에 관리자 인증, 비공개 운영 정책, 콘텐츠 Mutation을 포함하지 않는다.

```mermaid
flowchart TD
    H[Home] --> P[Project]
    H --> T[Teaching]
    H --> W[Writing]
    R[Resume] --> C[Career]
    R --> P
    R --> T
    R --> A[Activity]
    R --> PI[PersonalInformation]
    SR[Series] --> W
    T --> O[Organization]
    A --> O
    E[Event] --> O
    ST[Settlement] --> O
    ST --> T
    ST --> A
    P --> CL[Classification]
    T --> CL
    A --> CL
    W --> CL
    P --> AS[Asset]
    W --> AS
    T --> AS
    A --> AS
    AU[Authentication] --> AC[Account]
```

위 관계도는 주요 논리 협력 관계의 예시다. 모든 관계의 전수 목록이나 실제 NestJS Import 방향이 아니다. Product의 관계 허용 범위(예: Project Tag 미지원)를 따른다. 순환 Module 의존을 금지한다. 다른 Module의 Repository 직접 참조를 금지하고 공개 Application Interface를 통해 협력한다. 공통 모델을 무분별하게 Shared로 이동하지 않는다.

## 3. Module 내부 구조

Project Module의 예시이며 복잡도에 맞춰 단순화한다. 디렉터리 이름과 실제 Port 구성은 구현 시 구체화한다.

```text
project/
  domain/
    project.ts
    project-status.ts
  application/
    use-cases/
      create-project.use-case.ts
      publish-project.use-case.ts
      delete-project.use-case.ts
    ports/
      project.repository.ts
  adapters/
    inbound/http/
      project.controller.ts
      dto/
    outbound/persistence/
      drizzle-project.repository.ts
      project.schema.ts
  project.module.ts
```

복합 조회 및 집계에는 전용 Query와 SQL Join을 사용할 수 있다. Query Adapter의 허용된 조합은 다른 Module의 Repository를 직접 호출하거나 데이터 소유권을 가져오는 것을 의미하지 않는다. 조회 계약과 쓰기 권한은 분리한다.

## 4. PerformedSession / AuthSession

Product 표시 용어 Session을 유지한다. 코드상 교육·활동의 공통 모델은 PerformedSession, 구체 참조는 TeachingSession/ActivitySession, 인증은 AuthSession으로 구분한다.

```mermaid
flowchart TD
    T[Teaching Module] --> TS[TeachingSession]
    A[Activity Module] --> AS[ActivitySession]
    TS --> S[PerformedSession common model]
    AS --> S
    AU[Authentication] --> AUTH[AuthSession]
    AUTH --> REDIS[(Redis)]
```

PerformedSession은 실제 수행 기록의 공통 속성과 불변 조건을 재사용하는 모델이다. Teaching/Activity가 생성·수정·삭제, 순서, 실적 계산 및 공개 조건을 소유한다. 정확히 하나의 상위 활동에 귀속하며 독립 Session Module/Controller는 만들지 않는다. 물리 Table의 통합/분리는 Schema 설계에서 결정한다. Performance의 횟수·시간별 직접 기록/Session 집계 및 부분 기록 정책은 Product를 따른다.

## 5. Asset 및 Classification

Asset Module이 자산 자체, Metadata, Cloudinary 연동 및 삭제 가능 여부를 소유한다. 콘텐츠 Module은 자신이 사용하는 참조 관계를 소유한다. 별도 AssetReferenceModule을 만들지 않는다.

```mermaid
flowchart LR
    P[Project Cover] --> R1[Project reference]
    W[Writing Markdown] --> R2[Writing reference]
    T[Teaching Material] --> R3[Teaching reference]
    R1 --> A[Asset]
    R2 --> A
    R3 --> A
    A --> C[Cloudinary original]
```

동일 Asset ID를 여러 Module에서 재사용한다. 재사용은 복제 또는 원본 소유권 이전이 아니다. 콘텐츠 삭제 또는 연결 해제는 해당 참조만 제거한다. 등록과 연결은 독립적이며 업로드 후 미저장/취소된 자산도 Library에서 재사용할 수 있다. Asset Module은 Draft/Unpublished, Markdown, 비콘텐츠 사용처 및 진행 중 편집 보호까지 고려한다. 삭제 요청은 전역 참조·소유권·경쟁 조건 검증을 거쳐야 한다. 참조가 없는 경우에도 자동 물리 삭제하지 않는다. 참조 저장 방식, Markdown 참조 추출, 동시 편집 보호 및 외부 삭제 복구는 물리 Schema/Asset 상세 설계로 남긴다.

Classification Module은 Skill, Technology, Tag, TeachingType, ActivityType을 독립적인 의미의 모델로 유지하면서 생성·수정·삭제·병합 및 전역 사용처 확인을 담당한다. 범용 Classification Entity 하나로 의미를 통합하지 않는다. 각 콘텐츠 Module이 자기 분류 연결을 소유한다. Public Classification은 공개 필터 옵션을 조회한다. 사용 중 삭제 차단, 병합 시 중복 관계 정리 및 충돌 정책은 Product 요구에 따른다. Writing Type/Education Type은 고정 유형이며 관리형 분류가 아니다.

## 6. Cross-Module Transaction

Application Use Case가 Transaction Boundary를 설정하고 Drizzle 표준 Transaction을 사용한다. 참여 Module은 동일 DB Transaction Context로 협력한다. 다른 Module의 Repository를 직접 호출하지 않는다. 실패하면 관련 DB 변경 전체를 Rollback한다.

```mermaid
flowchart TD
    C[Controller] --> U[Application Use Case / Orchestration]
    U --> TX[Drizzle Transaction]
    TX --> A[Module A Application Interface]
    TX --> B[Module B Application Interface]
    A --> RA[Repository A]
    B --> RB[Repository B]
    RA --> DB[(PostgreSQL)]
    RB --> DB
```

분류 병합, 콘텐츠 삭제, 관계 변경, 저장과 발행의 원자적 처리에 적용한다. 표준 DB 제약과 Transaction을 우선 사용한다. 범용 Saga, Message Broker, Event Bus, 자체 Unit of Work Framework는 선제 도입하지 않는다. 실제 Transaction Context 전달 계약은 후속 상세 설계한다. 기본 READ COMMITTED에서 교차 행 불변식은 상위 행 SELECT FOR UPDATE를 우선 사용한다. Settlement, Teaching/Activity, Series, Resume 등 해당 Mutation의 상위 행을 먼저 잠그고 모든 쓰기 경로에서 동일 규칙과 일관된 잠금 순서를 적용한다. 분류 병합은 원본/대상 행 잠금 후 참조 이전·중복 제거·원본 삭제를 한 Transaction으로 처리한다. 기관 병합은 초기 범위에서 제외한다.

## 7. 외부 서비스 및 실패 정합성

| 서비스 | 처리 정책 |
|---|---|
| Redis Cache | 초기 동적 공개 콘텐츠 영속 캐싱 보류; 추후 성능 측정 후 도입 |
| Redis AuthSession | 인증 생명주기에 따라 독립 처리 |
| Cloudinary Upload | 업로드 성공 후 Asset 등록 |
| Cloudinary Delete | 참조·소유권 검증 및 삭제 보호 후 실행 |
| GA4 | 조회 전용; 장애 시 해당 기능만 제한 |

외부 네트워크 호출은 DB Transaction 내부에서 실행하지 않는다. 외부 호출 실패의 영향을 해당 기능으로 제한하고 재시도 가능한 작업은 Idempotency를 보장한다. 부분 실패 시의 복구 정책을 명시한다. 범용 Queue/Worker는 선제 도입하지 않는다.

초기 동적 공개 콘텐츠 API 응답 및 Next.js 렌더링/데이터의 요청 간 영속 캐싱은 적용하지 않는다. Redis 인증 Session, 정적 JS/CSS 및 공개 가능한 Cloudinary 미디어의 CDN 캐싱은 유지하고 동일 요청 내 메모이제이션은 허용한다. 브라우저/공유 캐시에서도 동적 공개 콘텐츠의 오래된 응답 재사용을 방지한다. 성능 측정 후 캐싱 도입 시 비공개 전환·삭제 및 Invalidation 실패/경쟁 검증을 요구한다. 이미 전달된 복사본의 회수는 보장하지 않는다.

Asset은 내부 기술 상태 active/deleting을 유지한다. 삭제 시작은 Asset 행 잠금 아래 저장 참조 및 편집 보호·관리 권한 검증 후 deleting으로 전환하고 Commit한다. 신규 참조 및 편집 보호 획득 경로는 동일한 직렬화 규칙에서 active 여부를 검증한다. Cloudinary 삭제는 Transaction 밖에서 수행한다. 외부 삭제 확인 후 DB 행을 제거하고, 실패/불확실 시 deleting을 유지하며 재확인 후 완료 또는 외부 자산이 정상이고 삭제가 더 이상 진행되지 않음을 확인한 경우에만 active로 복구한다. Redis TTL 편집 보호는 후보이며 장애 시 삭제 차단 및 잠금 연동을 검증한다. 업로드 후 등록 실패 복구, 구체적인 재시도/동시 요청 처리 및 외부 결과 판별은 상세 설계·구현 검증 대상이다. 별도 Queue/Worker/삭제 이력 Table은 도입하지 않는다.

## 8. 다음 단계

물리 PostgreSQL Schema를 Product의 논리 모델 및 본 문서의 소유권 기준으로 설계한다. ID/URL 보존, 관계 Cardinality, 시간 정밀도, 공개/비공개 정보, Asset/Classification 참조, Session 귀속, Settlement 배분, Resume 구성 및 DB 권한을 포함한다. 전체 Admin Schema/Migration은 Private Repository에서 관리한다. Public Repository에 비공개 Schema 구현이나 운영 데이터를 게시하지 않는다. 실제 Private Repository 생성 및 물리 Schema 구현은 별도 승인에 따른다. Public에 남길 설계 문서의 공개 범위도 검토한다.
