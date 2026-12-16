# E23 — Public Web 리디자인 구현

> Status: draft
> Date: 2026-12-16
> 같은 번호의 Portfolio_Admin E23과는 다른 저장소의 다른 Epic이다.

## 실행 표

| Phase | Blocked by | Mode | Owned files / scope | Continuation candidate |
|---|---|---|---|---|
| [P00](./P00.foundation.md) 앱 골격·결정 | 없음 | sequential(첫 단계) | `public-web/` 골격, 루트 `package.json` 스크립트, 잠금 파일, `docs/dev/development.md`, AGENTS.md 명령 목록, IA·Flow 문서 | — |
| [P01](./P01.tokens-and-fonts.md) 토큰·글꼴 | P00 | parallel(P02와) | `public-web/src/shared/styles/**`, 루트 레이아웃의 글꼴·전역 스타일 연결, `public-web/package.json`(글꼴 패키지) | — |
| [P02](./P02.view-model-and-fixtures.md) 데이터 계약·예시 데이터 | P00 | parallel(P01과) | `public-web/src/entities/**`, `public-web/src/shared/api/**`, `public-web/src/shared/lib/format/**`, `public-web/src/fixtures/**` | P04(목록 조건 타입 공유) |
| [P03](./P03.shell-and-components.md) Shell·공용 컴포넌트 | P01, P00 결정(아이콘) | sequential | `public-web/src/shared/ui/**`, `public-web/src/widgets/shell/**`, 루트 레이아웃의 Shell 연결, 개발용 견본 라우트 | P04(컴포넌트 소비) |
| [P04](./P04.list-pages.md) 목록 3개·URL 상태 | P02, P03, P00 결정(URL) | sequential | `public-web/src/features/list-query/**`, `public-web/src/views/{projects,teaching,writing}-list/**`, 해당 `app/` 라우트, 공개 Surface·Flow 문서 | P05 |
| [P05](./P05.detail-pages-and-event.md) 상세·Event 모달 | P04, P00 결정(Event URL·Activity Back) | sequential | `public-web/src/features/event/**`, `public-web/src/features/markdown/**`, `public-web/src/views/*-detail/**`, 해당 `app/` 라우트 | P06(Event 모달 공유) |
| [P06](./P06.resume-pages.md) Resume 4페이지 | P05 | sequential | `public-web/src/views/resume/**`, `app/resume/**` | — |
| [P07](./P07.motion-404-metadata.md) 모션·404·메타데이터 | P04, P05, P06 | sequential | `public-web/src/features/jamo-motion/**`, `app/not-found.*`, 각 라우트의 메타데이터, `/` 리다이렉트 | — |
| [P08](./P08.public-api-integration.md) API 연결 | P07, Public API Epic, Admin Gate | conditional(보류) | `public-web/src/shared/api/**` 구현 교체, OpenAPI Client | — |

- 먼저 시작할 위험 조사: P00의 결정 제안(T03)은 다른 일과 무관하게 바로 시작한다. URL·아이콘 결정이 늦으면 P03 이후가 멈춘다.
- 단독 소유 자원:
  - 루트 `package.json`과 잠금 파일은 P00이 소유한다.
  - `public-web/package.json`은 P01·P02가 병렬로 도는 동안 P01만 바꾼다. P02는 의존성이 필요하면 Handoff record에 요청으로 적는다.
  - `app/layout.*`은 P01(글꼴·전역 스타일)과 P03(Shell)이 차례로 바꾼다.
  - Product 문서(IA·Flow·공개 Surface)는 그 Phase만 바꾼다(P00, P04).
- 통합 지점: P03의 첫 Task가 P01·P02 결과를 합친다. P03을 맡은 에이전트가 합친 diff를 보고 `check`·`build`·`test`를 돌린 뒤 상태를 바꾼다. 하위 에이전트의 완료 보고는 증거가 아니다.

## 목표
- 현재 문제: 리디자인 설계([Brief](../../workflow/briefs/2026-12-13-public-portfolio-redesign.md))와 시각 체계([디자인 시스템](../../dev/frontend/design-system.md))는 확정했지만, 목표 구조의 Public Web(Next.js)과 Public API(NestJS·Drizzle)는 저장소에 없다. 기존 `frontend/`(Vite·antd)는 As-Is 구현이다.
- 목표: Next.js Public Web을 새로 만들어 리디자인의 모든 공개 Surface를 디자인 시스템대로 구현한다. 데이터는 Public 조회 계약 모양의 타입과 예시 데이터 어댑터로 먼저 완성하고, Public API가 준비되면 어댑터만 바꾼다.

## Authority
- Product: [IA](../../product/experience/ia.md), [Flow](../../product/experience/flow.md), [공개 Surface](../../product/experience/public-surfaces.md), [Behavior](../../product/behavior.md)
- Dev: [Target Architecture](../../dev/target-architecture.md), [Target Frontend Architecture](../../dev/frontend/target-architecture.md), [디자인 시스템](../../dev/frontend/design-system.md), [Frontend conventions](../../dev/frontend/conventions.md), [조회 계약](../../dev/database-schema-contract.md)
- 시각 기준: 비공개 디자인 캔버스의 "시안", "컴포넌트", "상태 단계", "빈 상태", "좁은 화면", "다크", "모달 검토(A)", "토큰" 보드. Brief의 시각 원칙 절이 결정 경위를 담는다.

## 비목표
- Public API(NestJS·Drizzle) 구현은 별도 Epic이다.
- YamangDesign 수정과 토큰 패키지 교체는 [backlog #12](../../backlog.md)에 있다.
- 배포·호스팅, 기존 `frontend/` 공개 화면의 제거·전환, Profile, Admin은 다루지 않는다.

## Epic 전체 결정과 계약
- 앱 위치는 루트 `public-web/`이다(P00에서 확정, 바뀌면 이 표와 모든 Phase 경로를 함께 고친다).
- 스택: Next.js App Router, TypeScript strict, CSS Modules + CSS 변수. Tailwind와 antd는 쓰지 않는다(YamangDesign 편입 호환).
- 내부 구조는 Feature-first다: `app/`(라우팅) → `src/views`(페이지 모듈) → `src/widgets` → `src/features` → `src/entities` → `src/shared`. 역방향 의존을 금지한다.
- 화면은 P02의 조회 인터페이스만으로 데이터를 받는다. 기본값은 예시 데이터 어댑터이고, 서버 환경 변수 하나로 바꾼다.
- 토큰은 [디자인 시스템](../../dev/frontend/design-system.md)의 이름과 값을 그대로 쓴다. 단계 밖 글자 크기·간격은 쓰지 않는다.
- 리틱체 파일은 커밋하지 않는다. 배포 경로가 정해지기 전에는 Pretendard 대체로 동작한다.
- 기존 공개 URL·ID 보존과 리다이렉트는 [Product Review](../../workflow/product-review.md) 공개 후속 Gate이며 P08 전에 확정하지 않는다.
- 검증:
  - Phase마다 `npm run check:public-web`(타입·린트), `npm run build:public-web`, `npm run test:public-web`(순수 로직 단위 테스트)로 닫는다. 명령은 P00이 만든다.
  - 실행 중인 화면 관찰(폭·테마·키보드·모션)은 각 Phase의 `## 사용자 검증`에 두고 완료 조건으로 삼지 않는다.

## 후속
- Public API Epic 작성, Admin 공개 View·Role 검증, 기존 URL 보존 Gate, 리틱체 배포 경로
- 상세·역할·모달의 좁은 화면과 다크 시안은 그리지 않았다. 구현은 디자인 시스템 규칙으로 하고, 결과는 사용자 검증에서 본다.
