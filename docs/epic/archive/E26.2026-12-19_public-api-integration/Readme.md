# E26 — Public API 및 Public Web 실데이터 연동

> Status: 아카이브(2026-12-19 `/co`). P00–P10 완료, P11 T01·T03·T04 완료, T02의 데이터·운영 검증은 미완(아래 종료 기록)
> Date: 2026-12-19
> Baseline: redesign/portfolio-v2 @ d0302b20 (원격 리뷰 기준; Public/ Admin 로컬 HEAD·worktree 각각 재확인)

## 실행 표

| Phase | Blocked by | Mode | Owned files / scope | Continuation candidate |
|---|---|---|---|---|
| [P00](./P00.inventory-and-contract-gate.md) — 현행·공급 계약 Gate | 없음 | sequential | 읽기 전용 조사·P00 기록·승인된 소비 계약 수정 제안 |  |
| [P01](./P01.runtime-foundation.md) — Public API Runtime Foundation | P00 기준선/호환성 조사 | conditional; Admin 공급과 독립 | apps/public-api runtime, root manifest/lock/install, runtime 문서 | P00 |
| [P02](./P02.database-query-foundation.md) — DB 및 Query 기반 | P01 + P00 모듈별 공급 Gate | sequential | database, shared Query/HTTP/types, DB contract test harness | P01 |
| [P03](./P03.content-query-modules.md) — Project·Writing·Series Query | P02 content base (cover 별도) | parallel | modules/content/{project,writing,series}, 해당 tests |  |
| [P04](./P04.activity-query-modules.md) — Teaching·Activity·Event Query | P02 activities 공급 | parallel | modules/activities/{teaching,activity,event}, 해당 tests |  |
| [P05](./P05.resume-classification-query.md) — Resume Query | P02 resume 공급 | parallel | modules/presentation/resume, 해당 tests |  |
| [P06](./P06.api-integration-openapi.md) — API 통합·OpenAPI 계약 | P03–P05 + Writing cover 공급/재검증 | sequential join | app.module, 전체 API test/OpenAPI, generated artifact, Web generator manifest/lock | P01/P02 |
| [P07](./P07.web-client-foundation.md) — Public Web Client 기반 | P06 + E25 변경 종료 확인 | sequential | Web shared api/config/lib, entities/common, features/{list-query,event,markdown}, related helper 및 Frontend Dev SSOT | P06 |
| [P08](./P08.web-content-integration.md) — 프로젝트·글 Web 연동 | P07 | parallel | Web Project/Writing/Series entities/views/routes 전용 |  |
| [P09](./P09.web-activity-integration.md) — 교육·활동·행사 Web 연동 | P07 | parallel | Web Teaching/Activity/Event entities/views/routes 전용 |  |
| [P10](./P10.web-resume-integration.md) — Resume Web 연동 | P07 | parallel | Web Resume entities/views/routes 전용 |  |
| [P11](./P11.integration-verification.md) — 통합·회귀 검증 | P08–P10 | sequential join | adapter mode, 통합 E2E, SEO/legacy URL, SSOT·검증·상태 | P07 |

- 먼저 시작할 위험 조사: P00에서 Admin 공급 계약(공개 Resume/실적 View, cover, 기관 순서 등), 실제 Public Role, Runtime 버전/테스트 호환성 및 E24/E25 local HEAD를 확인한다. 공급 미완료는 명시 BLOCKED이며 P01 Runtime은 공급 없이 진행 가능하다. P02는 모듈별 공급을 판정한다. P03 base는 Writing cover 없이 착수 가능하며 P04/P05는 각 공급을 기다린다. 중앙 schema의 후속 보완은 P02 소유로 PM이 순차 조정한다. P07 이후 웹 변경은 E25의 로컬 변경 종료 및 통합을 확인한다.
- 독점 자원: P01만 backend manifest, root workspace/lock/install, runtime shell·명령; P02만 중앙 database definitions/shared/harness; P06만 API 조립, OpenAPI artifact 및 Web client 생성 의존성과 lock; P07만 Web shared/common/query 기반; P11만 최종 모드 전환·SEO 공통 파일·최종 문서. 병렬 Phase는 해당 자원의 수정 요청을 Handoff에 기록한다. 생성 산출물/빌드/설치 경합을 피하기 위해 PM이 승인된 격리 환경 또는 순차 실행을 선택하며 브랜치/Worktree를 자동 생성하지 않는다.
- 통합 지점: P06 첫 Task에서 P03–P05 diff를 합쳐 검증하고, P11 첫 Task에서 P08–P10 combined diff 통합·검증. 공유 코드 충돌이나 공급 계약 변경은 PM이 조율하며 에이전트가 임의 추측하지 않는다. Phase별 Handoff 기록은 코드·증거를 직접 확인한 뒤 작성한다.

## 목표

- 현재 Public Web은 fixture adapter만 제공하며 Public API는 미구현이다. E24 workspace migration 및 E25 화면 문법을 보존한다.
- Public API를 apps/public-api의 NestJS Modular Monolith/경량 Hexagonal/Query–Projection으로 구현하고 PostgreSQL 공개 조회와 OpenAPI Client를 연결한다.
- Profile 및 화면 문법을 변경하지 않고 기존 탐색/Renderer/URL과 공개 조건을 실제 조회로 검증한다. Backlog #15/#16을 이 Epic으로 승격하되 완료 처리하지 않는다.

## Authority

- Product: [공개 Surface](../../../product/experience/public-surfaces.md) 및 [Product Domain](../../../product/domain.md), [Behavior](../../../product/behavior.md), [Constraints](../../../product/constraints.md).
- Dev: [Backend Architecture](../../../dev/backend/target-architecture.md), [Public API conventions](../../../dev/backend/public-api-conventions.md), [DB Query Contract](../../../dev/database-schema-contract.md), [Read Model / HTTP Contract](../../../contracts/public-read-model.md), [Repository 계약](../../../contracts/README.md), [Frontend Architecture](../../../dev/frontend/target-architecture.md), [Identity 호환성](../../../dev/database-migration-mapping.md), [Development](../../../dev/development.md).
- 코드: apps/public-web의 실제 entities/views/app/fixture/tests, apps/profile은 회귀 보호. Admin DB 공급은 Admin 소유이며 Public 빌드가 Private 저장소 접근을 요구하지 않는다.

## 비목표

- Admin code/DDL/Role/또는 Migration 실행·운영 인프라·배포 변경, Profile 기능/스타일 변경, Public Web 리디자인 수정, 댓글/좋아요/인증/Mutation, 새 Asset 서비스·Cloudinary 관리 SDK/Secret, Redis Cloud 초기 도입, 새 공용 Package 및 물리 DB 복제/RLS/MV.
- E24/E25 상태·완료를 임의 수정/아카이브하지 않는다. EmailJS 연결, 폰트 라이선스 배포, SSR 배포 환경은 별도 후속이다.

## Epic 전체 결정과 계약

- 이미 승인된 결정은 위 SSOT를 따른다. 초기 공개 API의 직접 외부 Runtime 의존성은 PostgreSQL. Cloudinary는 기존 공개 URL 소비 및 Web CDN 로드만. Query 조건, Facet, Summary/Detail/Statistics, API Envelope와 Endpoint는 Read Model/Conventions에 정의한다.
- 목표 의존성: P00/P01 → P02 모듈별 Gate → 공급된 P03/P04/P05 병렬 → P06 → P07 → P08/P09/P10 병렬 → P11. P00의 공급 미검증은 미완료로 기록한다. 공급 없이 실데이터 구현/완료를 주장하지 않는다.
- Review 대상 가정: Admin과 같은 NestJS CJS/Node 24 계열 및 Jest, openapi-typescript/openapi-fetch 후보의 실제 호환 버전, provider가 공급할 View의 실제 명칭·열/타입·공개 ID와 Resume 섹션 ID, 목록 excerpt 길이/legacy 미기록 날짜, 공개 글 0건인 Series detail 처리, 기존 URL 대응, Rate Limit/SSR ingress 수치. P00/01에서 근거와 결정/차이를 Handoff에 남기고 사용자 판단이 필요한 변경은 PM에게 올린다.
- Agent handoff: 작업 범위 외 리팩터링 금지. Phase를 한 구현 에이전트의 작업 단위로 사용하고 선행 결과를 확인한다. 간결한 결과 기록: 변경 경로, 계약/증거, 명령·exit code, BLOCKED/후속 요청. 검증 없는 완료 및 사용자 관찰을 자동 체크하지 않는다.

## Acceptance

- [ ] 실제 공개 Role로 모든 승인 Endpoint/조회 모델·권한 및 공개 전환/참조 차단 검증.
- [x] API/DB 통합·OpenAPI/생성 Client 및 웹 어댑터 테스트, 페이지/검색/Facet/정렬 및 legacy URL·SEO 확인.
- [x] Public Web API mode는 fixture 자동 fallback 없이 정상 동작; 명시적 fixture 모드의 기존 테스트 유지; E24/E25/Profile 회귀 보존.
- [x] API/Frontend/Profile 해당 명령 결과 및 실제 공급/운영 미검증 범위를 구분. 사용자 시각 관찰은 별도 lane.
- [x] SSOT·Backlog (#15/#16) 정합성 및 통합 결과 확인; 원격 배포/DB Mutation은 수행하지 않음.

## 후속

- Admin 공급 변경 요청 및 실제 적용 증거는 P00/P02 Handoff로 관리. 호스팅/운영 DNS·배포·복구·Cloudinary URL 철회/실제 접근 테스트는 별도 승인 및 인프라 작업.
- UI 리뷰는 사용자 lane. 새로운 Product 정책은 Epic 범위를 확장하지 말고 PM에게 결정 요청.

## 종료 기록 (2026-12-19)

- 결과: `apps/public-api`(NestJS + Drizzle, `portfolio_public_api` 역할만 사용)가 GET 14개(프로젝트·글·시리즈·교육·통계·활동·행사·Resume·health)를 제공한다. OpenAPI는 DB 없이 결정적으로 생성되고 Web 생성 타입과 일치한다. Public Web은 기본 `api` 모드로 서버 전용 client를 쓰며 404만 notFound, 그 외 오류는 그대로 드러난다(fixture·빈 결과 fallback 없음). 목록 요청 상한, canonical·robots·sitemap, Resume 역할 섹션과 교육 대표 기관은 Admin 섹션 안정 키(`section_key`, Admin P12 `9d78dd1`)로 고른다.
- 검증: Admin contract DB(`portfolio_public_contract`, manifest 81)에서 API 단위·HTTP·integration, Web 단위, fixture E2E, 실제 API 모드 E2E, API 중지 E2E, Profile 명령까지 PM이 직접 재실행해 모두 통과(P11 PM review).
- 사용자 결정: Admin 섹션 안정 키 요청, `features/contact` 소유 범위 추가와 Resume email 제거, 페이지마다 readiness를 호출하는 `proxy.ts` 제거(API 장애는 서버 오류 화면).
- 미완(통과로 보지 않음): Acceptance 1(공개 전환·참조 차단의 실제 상태 전이 검증)과 P11 T02의 데이터·운영 lane — Admin 상태 전이, Project overview·비공개 asset·다른 owner Markdown fixture, Production·Cloudinary 직접 접근, 사용자 시각 확인. Overview legacy redirect는 정확한 ID 쌍이 없어 만들지 않았다.
- Backlog: #16은 읽기 모델이 구현·검증되어 삭제. #15는 위 미완 범위로 다시 썼다. 배포 순서(Admin migration 0008–0026 선행), throttle·trust proxy, Web 환경 변수는 #19에 더했다.
- 외부 상태: Admin `9d78dd1`은 `feat/teaching-activity-cover` 브랜치에 있고 main 머지 전이다. 로컬 dev DB에는 공개 Resume이 없어 운영 키는 Admin 표준값을 Composer에서 입력해야 한다.
