# Public API conventions

> Status: 2026-12-19 agreed target; implementation/compatibility pending
> Scope: apps/public-api (NestJS)

## Runtime and composition

- pnpm root workspace, single lockfile, Node 24 계열. Admin의 NestJS/Express, Config, Swagger, class-validator/class-transformer, Drizzle + node-postgres 및 Jest 검증 방식에서 공통 규칙을 계승한다. 패키지 버전·CommonJS/ESM·Node 세부 최소값은 실제 호환성 검증으로 확정한다. Admin 전체 manifest/코드·private imports를 복사하거나 런타임을 의존하지 않는다.
- 설정은 ConfigModule + 시작 시 타입/필수값 검증. DB URL, pool 한도/연결 대기·idle·query timeout, port, origin allowlist, throttle 설정은 환경별 명시 설정. 하나의 pg Pool과 Drizzle provider를 재사용하고 종료 시 pool을 닫는다. DB 접근은 Public Role만; Admin/Migration 자격 증명, 자동 Migration, DDL, bootstrap/seed를 Runtime에 넣지 않는다.
- health는 liveness와 DB readiness를 구분한다. 장애는 안전한 503 또는 500으로 매핑하고 원본 연결 문자열/SQL/Stack을 응답하지 않는다. 구조화 로그와 Request ID, HTTP method/path/status/duration을 남긴다. Secret, 원문 요청/비공개 데이터는 기록하지 않는다.
- 앱별 Group은 물리 디렉터리이며 DI Module은 기능 책임 단위에만 둔다. Domain은 실제 정책 필요 시만 구성하며 Nest/HTTP/Drizzle에 의존하지 않는다. Application은 Query 및 Read Port; Node/Nest DI는 허용한다. Adapter 및 DTO는 내부 모델을 의존하고 DI Composition에서 결합한다. 타 Module의 Repository/내부 구현 직접 import, cycles, forwardRef, 전역 provider로 우회 금지. 공유 책임만 shared에 둔다.

## Query and mapping

- 명명: <domain>.queries.ts, <domain>.read-port.ts, <domain>.read-model.ts, drizzle-<domain>-query.adapter.ts, <domain>.controller.ts 및 request/response DTO; 의미 있는 예외 허용. DI Token은 명시적으로 정의하며 Port에 ORM 타입을 노출하지 않는다.
- Query Adapter는 Projection/Join/Batch/검색/정렬/Pagination/집계를 소유한다. Application은 조회 흐름과 계약, HTTP Adapter는 입력/응답 변환을 소유한다. 필요 시 Domain 정책을 호출한다. 전체 Domain Aggregate 복원, BaseRepository, generic CRUD/Scope/Specification/Query Builder, QueryBus/CommandBus/Domain Event를 선제 도입하지 않는다.
- Drizzle 기본 조건/Join/집계 API와 실제 재사용되는 명시적 SQL Predicate를 이용한다. Published/개별 공개/참조 공개 조건을 각 쿼리와 facet/count에 포함한다. SELECT * 금지. Relation을 읽을 때 양쪽 공개 조건 검증, Asset은 공개 전달 및 active/참조 공개 조건을 적용한다. 누락/비공개 필드는 허용 Projection에서 제거한다. Markdown 원문은 아래 관리형 자산 URL projection을 적용한다. Asset 관리 서비스를 변경하지 않는다.
- 목록/상세 목적별 Projection. 다대다 관계로 인한 row 증폭과 잘못된 total을 방지한다. Join/Batch로 N+1 방지. SQL에서 논리적 root 집합을 계산하고 보조 고유 ID 정렬을 사용한다. facet 자신의 선택만 제외하고 나머지 필터를 적용한다. 전체 count와 목록은 동일 필터 집합 기준; 동시 변경 순간의 snapshot 차이는 API 계약에서 허용하되 공개 조건을 누락하지 않는다. 여러 SQL 사이 비공개 전환이 있더라도 이후 요청의 신선성을 보장하고 세부 노출 회귀를 검증한다.
- DTO는 명시 whitelist mapping. 객체 spread로 무선별 노출 금지. 단순 변환은 Adapter에서, 독립 역할이 있을 때 pure Mapper 분리. Domain/Persistence Model을 그대로 반환하지 않는다. null/0/선택 필드/부분 날짜의 의미를 보존한다.

### Markdown 관리형 자산 URL

- 기존 Asset 서비스는 변경하지 않는다. 현재 전달 host/cloud 경로(비밀값 아님)와 실제 등록된 외부 Asset의 URL 식별 규칙을 P00/P02에서 Admin 증거로 확인한다. 다른 Cloudinary tenant를 임의로 같은 관리 범위로 판단하지 않는다.
- 해당 공개 콘텐츠/Session 소유의 markdown asset_reference 중 is_public, active 및 공개 전달 가능한 Asset의 확인된 URL만 allowlist에 넣는다. private Asset은 delivery locator가 없을 수 있으므로 private URL 목록과의 대조만으로 허용하지 않는다. 다른 소유자의 참조, 미등록 관리형 URL, 비공개/삭제/비활성 참조 및 검증되지 않은 URL 변형은 차단한다. 정확히 확인된 identity 규칙 외 변환/쿼리/fragment 동등성을 가정하지 않는다.
- 기존 Markdown 문법을 파싱하여 link/image, reference definition, autolink, media directive, plain URL 등 실제 renderer가 소비하거나 응답에 남기는 관리형 URL을 검사한다. 허용되지 않은 URL 자체가 API 본문에 남지 않게 제거하며 안전하게 판별할 수 없는 부분 또는 본문은 실패 시 안전하게 제외한다. excerpt도 차단된 URL이 남지 않는 안전한 원문 projection에서 생성한다. 일반 외부 링크는 기존 URL 정책을 유지한다. URL을 새로 조작하거나 다운로드하지 않는다. direct/definition/media/plain/private/cross-owner/변형 URL 및 일반 외부 링크 회귀 테스트를 작성한다. 이미 전달된 CDN URL의 외부 회수는 범위 밖이다.

### 검증 lane

- 기본 `test:api`는 DB·Private 저장소 없이 실행한다. `test:api:integration`은 명시적인 로컬 disposable DB 설정에서만 실행한다. Admin 담당자가 Admin 역할로 synthetic fixtures를 준비·상태 전이하고 Public runtime은 실제 Public Role로 조회만 한다. DB 미제공/skip은 실제 검증 BLOCKED이며 CI의 기본 통과와 구분한다.

## HTTP convention

- REST /api/v1, Nest URI Versioning과 global prefix 사용. 리소스 복수 명사, singleton /resume. Path parameter publicId, camelCase query, repeated query parameter(technologyIds=1&technologyIds=2). search, offset=0, limit=20(1..100), sortBy/sortOrder(asc/desc); 모듈별 허용 필드·값만 사용. 유효 숫자·enum·array·길이 등은 경계 검증. 임의 SQL column, 무제한 요청, 상태 변경 GET 금지.
- class-validator/class-transformer + Global ValidationPipe(whitelist/forbidNonWhitelisted, 명시 변환). Request/Response DTO를 분리하고 Application은 HTTP Decorator에 의존하지 않는다.
- JSON envelope: 성공 code SUCCESS, message 선택, data 필수. 실패는 구체 code, 안전한 message 필수, data는 null 또는 안전한 구조화 오류. 실제 HTTP status 사용; success/status를 body에 중복하지 않는다. 200 빈 목록, 400 invalid input, 404 미존재/비공개 동일, 429 throttle, 500 unknown, 503 unavailable.
- Global Exception Filter가 마지막 경계에서 HttpException 및 Domain/Application 오류를 응답 계약으로 변환한다. 구체 오류는 소유 Module에서 정의하고 message 문자열 기반 분기 금지. Controller마다 try-catch 금지. 알려진 기술 실패 변환/복구/정리에 필요한 좁은 범위만 catch하며 cause를 보존한다.
- OpenAPI는 실제 Controller/DTO로 생성한다. generated TS Client는 수동 편집 금지; OpenAPI diff 및 재생성 일치성을 검증한다. Web adapter가 URL/UI 모델을 API와 변환한다. API Major URI version/앱 release/Schema migration을 강제 동기화하지 않는다.

## Security and operational limits

- 관리자/회원 인증 및 CSRF, Redis, Cloudinary 관리 SDK를 초기 Public API에 넣지 않는다. GET/필요 preflight만, Helmet, 환경별 Public Web origin allowlist, credentials 미사용. CORS는 인증/접근권한을 대신하지 않는다.
- NestJS Throttler 인메모리 storage(단일 instance 초기). 정상 SSR 요청 burst와 브라우저 직접 요청을 측정해 설정을 정한다. 신뢰 프록시가 명시적으로 검증된 환경에서만 forwarded client IP를 사용하며 임의 header로 제한을 우회할 수 없어야 한다. SSR 집계 출발지의 모든 방문자가 동일 quota에 갇히지 않도록 배포 ingress/호출 경계를 검증한다. 다중 인스턴스의 공유 quota가 필요한 경우 Redis 별도 설계. 배포 설정, 실제 제한 수치와 proxy 신뢰 경계는 미검증.
- 동적 API 응답 Cache-Control: no-store 및 Next.js 요청 간/브라우저 캐싱 미적용. 동일 요청 내 메모이제이션 허용. 공개 미디어 CDN 및 정적 자원 캐싱 유지. Public API의 공개 URL 제거가 Cloudinary 직접 접근 자체를 철회하지는 않는다.
- Public의 직접 외부 Runtime 의존성은 PostgreSQL; 기존 Cloudinary CDN은 Web이 소비한다. 배포 호스팅/운영 DB 변경은 별도 승인.

## Verification

[DB 소비 계약](../database-schema-contract.md), [Read Model](../../contracts/public-read-model.md), [Target Architecture](./target-architecture.md), [Development](../development.md)의 명령/검증 기준을 따른다. 테스트는 권한, 공개/비공개 전환, 투영, 조인/페이지, 오류, OpenAPI 생성 및 Web 소비를 검증한다. 실제 Admin DB contract는 최소 권한 Public Role로 검증하며 Private repo 코드나 전체 Schema를 Public에 vendoring하지 않는다.
