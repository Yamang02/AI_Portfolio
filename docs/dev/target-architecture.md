# Target Architecture

상태: 2026-11-29 사용자 합의 기반의 목표 아키텍처. 구현 완료를 의미하지 않는다. 이 문서는 확정된 기술 결정의 정본이며 세부 설계 및 검증 항목을 구분한다. 기존 Spring Boot/React Vite 구현과 과거 감사 문서는 As-Is 근거로 유지한다.

## 1. 결정 근거와 변경 이력

- 2026-11-27 [인프라 감사](../technical/infrastructure/audits/2026-11-27/README.md)는 당시 실측 및 후보 비교이며 목표 아키텍처 확정 문서가 아니다.
- 2026-11-28 사용자 합의: Railway Backend/PostgreSQL, Redis Cloud 무료 플랜(Session/Cache), AWS 정적 호스팅/DNS 유지, Production Backend/DB 상시 실행, Staging 필요 시 실행, Admin Cookie Session 인증, NestJS/Drizzle 방향. 당시 프론트엔드 방향은 Profile SSG 및 Portfolio/Admin CSR이었다.
- 2026-11-29 사용자 합의: Public/Admin의 독립 Repository 및 Frontend/API 분리, 단일 DB 권한 분리, Public Web Next.js SSR 중심으로 변경, Admin React/Vite 유지, DB Table 직접 조회, Drizzle Schema 독립 정의, REST/OpenAPI. 이전 Public CSR/정적 호스팅 방향 중 Public Web 실행 모델은 이 결정으로 대체한다.
- 2026-11-29 사용자 보고: GCP 기존 인프라 종료 및 DB 백업 완료. 복원은 미검증. 실제 이관 Gate는 [Product Review](../workflow/product-review.md)를 따른다.

제품 의미 및 공개 정책은 [Product](../product/README.md), IA/Flow 및 Surface는 [Experience](../product/experience/README.md)가 소유한다.

## 공통 Engineering Principle

검증된 Framework, Library 및 플랫폼 표준 기능을 우선 사용한다. 자체 구현은 제품 고유의 비즈니스 로직과 경험에 집중한다. 기존 라이브러리의 기능을 중복하는 Wrapper, 자체 Framework, 범용 Utility 및 추상화 계층을 선제 도입하지 않는다. 추상화는 실제 반복, 교체 경계, 정책 또는 검증 필요성이 있을 때 적용한다.

## 2. Repository 및 Application Boundary

| Repository | 공개 범위 | 책임 |
|---|---|---|
| AI_Portfolio | Public | Profile, Public Web, Public API, 공개 콘텐츠 경험 및 조회 계약 |
| Admin Repository (명칭 미확정) | Private | Admin Web, Admin API, 전체 DB Schema/Migration, Mutation, 인증, 개인 운영 기능 |
| YamangDesign | 독립 관리 | 범용 Design System 및 배포 Package; 내부 구조는 별도 Architecture Review |
| Company | 별도 제품 | 교육 사업 및 공식 교육자산; Portfolio의 내부 도메인 의존 대상 아님 |

각 Portfolio Repository 내부의 다중 Application은 독립 빌드·배포한다. Public Repository는 Private Repository에 의존하지 않는다. Admin이 공개 Renderer를 재사용하는 단방향 의존을 허용한다. 실제 배포 단위 및 공개 Surface Package 경계는 후속 설계한다. Repository 간 전체 도메인·Persistence 모델 공유를 강제하지 않는다.

```mermaid
flowchart TD
    Y[YamangDesign packages] --> Profile[Profile]
    Y --> PW[Public Web]
    Y --> AW[Admin Web]
    subgraph Public Repository
        Profile --> PW
        PW --> PA[Public API]
    end
    subgraph Private Repository
        AW --> AA[Admin API]
        M[Schema / Migration]
    end
    PA -->|Restricted SELECT| DB[(PostgreSQL)]
    AA -->|DML| DB
    M -->|DDL| DB
    PA --> RC[Redis Cloud · Cache]
    AA --> RC
    AA --> CL[Cloudinary]
    AA --> GA[GA4 Data API]
    PW -->|Public asset delivery| CL
    PW -.->|Analytics events| GA
    Profile -.-> Company[Company]
```

Redis의 논리적 Cache/Session 영역과 권한 구체화는 후속 설계 대상이다. Public API와 Admin API 사이의 직접 호출을 최소화한다.

## 3. 기술 스택 및 Rendering

| Application | 확정 기술 및 역할 |
|---|---|
| Profile | React + TypeScript + Vite; 기존 정적/사전 렌더링 경험 유지 |
| Public Web | Next.js + TypeScript; SSR 중심, SEO·Metadata·공개 경험 |
| Admin Web | React + TypeScript + Vite; CSR |
| Public API | Node.js + NestJS + TypeScript; 공개 Query |
| Admin API | Node.js + NestJS + TypeScript; Mutation/Query 및 운영 |
| Persistence | PostgreSQL + Drizzle ORM, node-postgres, Drizzle Kit |
| Design System | YamangDesign 배포 Package 소비 |

Public Web의 콘텐츠 변경은 재빌드 또는 재배포를 요구하지 않는다. SSR 및 클라이언트 상호작용을 활용하고 정적 콘텐츠 재생성에 의존하지 않는다. 저장·발행 이후 다음 공개 조회에 반영되어야 하며 초기 동적 공개 콘텐츠의 Redis 및 Next.js 영속 캐싱을 적용하지 않으며 브라우저/공유 캐시도 오래된 동적 응답을 재사용하지 않도록 검증한다. Next.js는 웹 렌더링 책임에 한정하며 도메인 로직과 DB 접근은 NestJS API에 둔다. Next.js 실행 환경은 아직 미확정이다.

YamangDesign에 SSR/Hydration, Server/Client Component 경계, 복수 Theme Scope 및 Preview 일치성을 요구한다. 기존 Workbench의 패키지화 및 토큰/테마 내부 설계는 별도 검토 대상이다. 범용 Markdown 및 Content Renderer는 YamangDesign 공급 목표에 포함한다. 제품별 콘텐츠 조합과 공개 Renderer는 Portfolio가 소유한다. 실제 Package 경계 및 제공 가능성은 별도 검증한다.

Frontend의 상세 기술 정책은 [Target Frontend Architecture](./frontend/target-architecture.md)를 따른다.

## 4. Backend Architecture

두 API는 NestJS 기반 Modular Architecture 및 기존 Hexagonal Architecture의 의존성 방향을 계승한다. 모듈 내부 추상화는 실제 책임과 복잡도에 맞춘다.

- Domain: 모델, 불변 조건, 비즈니스 정책.
- Application: Use Case, Query/Command 흐름 및 Port.
- Inbound Adapter: HTTP, 검증, DTO 변환.
- Outbound Adapter: Persistence 및 외부 서비스 구현.
- Bootstrap/Composition: NestJS 모듈 및 의존성 조립.

Public은 Query 중심의 경량 계층을 사용한다. 불필요한 Aggregate/Domain Event/Command Handler를 선제 도입하지 않는다. Admin은 Domain Mutation, 관계 변경, 병합, 삭제, 트랜잭션, 인증 및 외부 연동을 담당한다. Domain Model과 Persistence Model은 분리한다. ORM 및 외부 Framework에 Domain의 비즈니스 의미를 종속시키지 않는다.

현재 AI Chatbot은 Product 범위에서 제외한다. 향후 독립 Module로 확장할 수 있으나 선제 구현하지 않는다. Public의 원본 콘텐츠 접근은 Read Only이며 향후 별도 쓰기 영역이 필요해지면 권한과 소유권을 별도로 설계한다.

Backend 상세 정책은 [Target Backend Architecture](./backend/target-architecture.md), 공통 명명 규칙은 [Development Conventions](./conventions.md)를 따른다.

## 5. Database 및 Schema

단일 PostgreSQL을 Public/Admin이 공유하며 데이터 복제·동기화 구조를 선제 도입하지 않는다.

| 계정 | 접근 권한 |
|---|---|
| Public API | 공개 조회에 필요한 Table/Column SELECT; 비공개 운영 Table 및 개인정보 Column 접근 제한 |
| Admin API | 필요한 SELECT/INSERT/UPDATE/DELETE |
| Migration | 명시적인 Schema 변경 DDL |

Public Query는 발행 상태와 공개 조건을 적용하고 명시적 Response DTO로 반환한다. Read Only만으로 공개 범위가 보장되지는 않으므로 DB 권한 및 공개 노출 방지 테스트를 요구한다. 일반 Table 직접 조회를 기본으로 유지한다. 공개 Resume 구성의 행 단위 격리를 위해 일반 View를 예외적으로 허용하고 원본 구성 Table의 Public 접근을 금지한다. RLS, Materialized View, Read Replica는 도입하지 않는다. 상세 권한은 Database Schema Conventions를 따른다.

전체 Schema SSOT 및 Drizzle Kit Migration은 Private Repository가 소유한다. Public은 필요한 조회용 Table/Column 모델만 독립적으로 정의한다. Public이 전체 Admin Schema Package를 소비하지 않는다. 애플리케이션 시작 시 자동 Schema 변경은 금지하고 Migration은 명시적인 배포 단계로 실행한다. 독립 Schema 정합성은 CI DB Contract Test로 검증한다. 테스트 실행 위치, 안전한 공개 계약 제공 방식 및 배포 순서는 후속 설계한다. 복잡 조회·집계에서 명시적 SQL 사용을 허용한다.

물리 Schema 공통 규칙은 [Database Schema Conventions](./database-schema-conventions.md)를 따른다. 전체 물리 Table/Column 정의와 Admin 전용 관계·권한 구현은 Private Repository 소유다.

## 6. API Contract

- REST, OpenAPI, /api/v1.
- DTO 기반 요청 검증과 명시적 Response DTO.
- Public/Admin 각각의 API 계약은 해당 Repository가 소유한다.
- 각 Web은 해당 OpenAPI에서 생성한 TypeScript Client를 사용한다.
- Domain/Persistence Model을 직접 노출하지 않는다.
- 공통 오류 응답 규격 및 Offset 기반 Pagination을 적용한다. 구체 Envelope와 예외 규격은 후속 설계한다.

## 7. Authentication / Redis / Security

Admin 전용 Cookie 기반 서버 Session 및 Redis Cloud Session Store를 사용한다. 단일 관리자이며 공개 서비스의 회원 인증 및 JWT Access/Refresh Token은 도입하지 않는다. Public API에는 관리자 인증·Mutation을 포함하지 않는다. Redis Cloud 무료 티어를 인증 Session에 유지한다. 동적 공개 콘텐츠의 Redis 및 Next.js 요청 간 영속 캐싱은 초기 범위에서 보류하고 성능 측정 후 검토한다. 정적 자원/CDN 및 요청 내 메모이제이션은 허용한다. Rate Limiting 정책은 별도 유지하며 폐기된 Chatbot 전용 기능은 제외한다.

Session/Cache 키 격리, TTL, Invalidation, 연결·메모리·eviction 한도, Redis 장애 시 동작, Rate Limiting 대상 및 구체 보안 설정은 후속 검증·설계한다. 특히 공개/비공개 전환과 삭제의 Cache 일관성을 보장해야 한다. Cookie 속성, CORS, CSRF, 비밀번호 해싱 및 인증 엔드포인트 계약은 구체적으로 확정되지 않았다.

## 8. Infrastructure 및 Environment

| 영역 | 확정 방향 |
|---|---|
| Backend / PostgreSQL | Railway; Production 상시 실행 |
| Staging | 필요 시 실행; 상시 유지하지 않음 |
| Static Hosting / CDN | AWS S3 + CloudFront 유지 (정적 산출물 대상) |
| DNS | AWS Route 53 유지 |
| Session / Cache | Redis Cloud 무료 티어 |
| Asset | Cloudinary 무료 플랜 |
| Analytics | GA4 |
| Legacy GCP | 사용자 보고 기준 기존 인프라 종료 |

기존 정적 호스팅 정책을 Next.js SSR 실행 환경에 그대로 적용하지 않는다. SSR 호스팅 위치와 CDN 연동은 미확정이다. Railway 리전·자원·연결 수·백업/복구·비용·응답 성능은 실제 검증이 필요하다. 과거 AWS 비용이나 무료 플랜을 미래 비용·용량 보장으로 해석하지 않는다. 기존 비용 조회용 GCP 연동 및 폐기된 Infrastructure Monitoring은 Target 제품 기능에 포함하지 않는다.

## 9. 후속 설계 및 검증

아래는 기존 결정을 다시 선정하는 목록이 아니라 세부 계약 또는 실현 가능성 검증의 범위다. 진행 상태는 Workflow가 소유한다.

| 영역 | 후속 설계 |
|---|---|
| Frontend | 기본 구조·상태·Routing 정책 확정; 실제 Slice, Breakpoint 수치 및 Admin 모바일 범위, Package/SSR 호환성 검증 |
| Backend | Module 경계·소유권·Transaction·외부 연동 원칙 확정; 실제 Use Case 및 Port 계약, 물리 Schema와 실패 복구 세부 설계 |
| Redis | Session/Cache 분리, 키/TTL/Invalidation, 실패 및 보안 |
| Security | Cookie/CORS/CSRF, 인증 상세, DB 접근 권한 |
| Asset | 다중 유형 업로드/전달, 참조 추적, 삭제 보호 및 경쟁 조건 |
| Preview | 공개 Renderer의 Repository 간 재사용, PDF 및 Web 일치성 |
| Deployment | Next.js SSR 실행 환경, Railway 서비스 구성, AWS 정적 호스팅 및 DNS |
| Environment / CI | Local/Staging/Production 실행, 독립 배포, Schema 계약 테스트 |
| Data | 물리 Schema, 기존 ID/URL 및 데이터 매핑, 복원/이관 검증 |
| Testing | 단위/통합/Contract/E2E 및 공개 노출 방지 검증 |

Cloudinary Folder Mode/지원 형식·비공개 전달, GA4 본인 방문 제외, 무료 티어 실제 한도, Railway 비용·성능, DB 백업 복원, YamangDesign SSR/Theme Scope는 검증 전 완료로 간주하지 않는다.

## 10. 문서 전환

기존 Dev 문서 및 실행 명령은 As-Is를 설명한다. Target 구현 전 이를 임의로 NestJS/Next.js 명령으로 교체하지 않는다. Private Repository 생성 및 문서 이관은 별도 승인과 공개 범위 검토를 거친다. 인증 정보, 개인 운영 데이터, Admin 전체 Schema 등 비공개 정보는 Public Repository에 저장하지 않는다.
