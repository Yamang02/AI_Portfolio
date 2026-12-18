# E23 — Public Web 리디자인 구현

> Status: 종료(2026-12-18 `/co`, 사용자 검증·P08 미완료를 남기고 아카이브)
> Date: 2026-12-16
> 같은 번호의 Portfolio_Admin E23과는 다른 저장소의 다른 Epic이다.

## 실행 표

| Phase | Blocked by | Mode | Owned files / scope | Continuation candidate |
|---|---|---|---|---|
| [P00](./P00.foundation.md) 앱 골격·결정 | 없음 | sequential(첫 단계) | `public-web/` 골격, Vitest·Playwright 설정, 루트 `package.json` 스크립트, 잠금 파일, `docs/dev/development.md`, AGENTS.md 명령 목록, IA·Flow 문서 | — |
| [P01](./P01.tokens-and-fonts.md) 토큰·글꼴 | P00 | parallel(P02와) | `public-web/src/shared/styles/**`, 루트 레이아웃의 글꼴·전역 스타일 연결, `public-web/package.json`(글꼴 패키지) | — |
| [P02](./P02.view-model-and-fixtures.md) 데이터 계약·예시 데이터 | P00 | parallel(P01과) | `public-web/src/entities/**`(타입·조회 함수·예시 데이터), `public-web/src/shared/config/**`(서버 환경 변수 읽기), `public-web/src/shared/lib/format/**` | P04(목록 조건 타입 공유) |
| [P03](./P03.shell-and-components.md) Shell·공용 컴포넌트 | P01, P02(통합), P00 결정(아이콘) | sequential | `public-web/src/shared/ui/**`, `public-web/src/widgets/shell/**`, 루트 레이아웃의 Shell 연결, 개발용 견본 라우트 | P04(컴포넌트 소비) |
| [P04](./P04.list-pages.md) 목록 3개·URL 상태 | P02, P03, P00 결정(URL) | sequential | `public-web/src/features/list-query/**`, `public-web/src/views/{projects,teaching,writing}-list/**`, 해당 `app/` 라우트, 공개 Surface·Flow 문서 | P05 |
| [P05](./P05.detail-pages-and-event.md) 상세·Event 모달 | P04, P00 결정(Event URL·Activity Back) | sequential | `public-web/src/features/event/**`, `public-web/src/features/markdown/**`, `public-web/src/views/*-detail/**`, 해당 `app/` 라우트 | P06(Event 모달 공유) |
| [P06](./P06.resume-pages.md) Resume 4페이지 | P05 | sequential | `public-web/src/views/resume/**`, `app/resume/**` | — |
| [P07](./P07.motion-404-metadata.md) 모션·404·메타데이터 | P04, P05, P06 | sequential | `public-web/src/features/jamo-motion/**`, `app/not-found.*`, 각 라우트의 메타데이터, `/` 리다이렉트 | — |
| [P08](./P08.public-api-integration.md) API 연결 | P07, Public API Epic, Admin Gate | conditional(보류) | `public-web/src/shared/api/**`(생성 OpenAPI Client·범용 통신), `public-web/src/entities/*/api/**`의 API 어댑터 | — |
| [P09](./P09.visual-polish.md) 시각 정비 | P07 | sequential | `public-web/src/shared/styles/**`, `src/shared/ui/**`, `src/widgets/shell/**`, `src/features/{list-query,markdown,event}/**`·`src/views/**`의 CSS·마크업, `app/not-found.*`, `e2e/visual-layout.spec.ts` | — |
| [P10](./P10.filter-and-panel-header.md) 필터·패널 머리 줄 | P09 | sequential | `public-web/src/shared/ui/**`, `src/features/list-query/**`, 목록·상세 views의 패널 연결과 CSS, fixture 선택지 정렬, `e2e/filter-panel.spec.ts` | — |
| [P11](./P11.popover-and-list-states.md) 팝오버 위치·고르는 목록 상태 | P10 | sequential | `public-web/src/shared/ui/**`, `src/features/list-query/**`, `e2e/list-states.spec.ts` | — |
| [P12](./P12.option-group-alignment.md) 선택지 묶음 정렬·건수 | P11 | sequential | `src/features/list-query/**`, `src/shared/ui/**`, `e2e/option-groups.spec.ts` | — |
| [P13](./P13.resume-title-and-legend.md) 이력 제목·유형 범례 | P12 | sequential | `src/views/resume/**`, `src/features/jamo-motion/**`(경로 표), `e2e/resume-pages.spec.ts` | — |
| [P14](./P14.list-header-legend-and-controls.md) 목록 헤더 범례·정렬 버튼·교육 표 머리·목록 상태 정비 | P13 | sequential | `src/shared/ui/**`, `src/features/list-query/**`, `src/views/{projects,teaching,writing}-list/**`, `global.css`(링크 올림), `e2e/list-header.spec.ts` | — |
| [P15](./P15.design-system-conformance.md) 디자인 시스템 정합: 글자 단계·상세·모달·이력·모션 | P14 | sequential | `src/shared/{styles,ui}/**`, `src/features/{markdown,event,jamo-motion}/**`, `src/views/**`, `e2e/conformance.spec.ts` | — |
| [P16](./P16.project-card-and-filter-divider.md) 프로젝트 카드 압축·필터 묶음 구분선 | P15 | sequential | `src/features/list-query/**`(CSS·필터 묶음 마크업), `src/views/projects-list/**`(카드·마퀴 클라이언트 컴포넌트), `e2e/project-card.spec.ts` | — |
| [P17](./P17.resume-pinned-sections.md) 활동 이력 경력·주요 프로젝트 고정, Developer 주요 프로젝트 확대 | P16 | sequential | `src/entities/resume/**`, `src/views/resume/**`, `e2e/resume-pinned.spec.ts` | — |
| [P18](./P18.list-endings-and-sticky-footer.md) 목록 끝 처리(전부·더 보기·번호 페이지)와 스티키 푸터 | P17 | sequential | `src/features/list-query/**`, `src/views/{projects,teaching,writing}-list/**`, `src/entities/{project,teaching,writing}/api/**`(페이지 범위만), `src/widgets/shell/**`, `app/layout.tsx`(높이만), `src/entities/common/model/list.ts`, `e2e/list-endings.spec.ts` | — |
| [P19](./P19.search-input-and-dot-badge.md) 검색 입력(아이콘·지우기·초점)과 조건 점 표시 | P18 | sequential | `src/shared/ui/{Panels,Primitives}.tsx`·`panels.module.css`·`ui.module.css`(컨트롤·배지만), `src/features/list-query/ListControls.tsx`(지우기 연결만), `e2e/search-input.spec.ts` | — |
| [P20](./P20.remove-section-rules.md) 섹션·본문 제목 위 굵은 선 제거 | P19 | sequential | `src/shared/ui/layout/**`, `src/features/markdown/markdown.module.css`, `src/views/**` CSS(섹션 선만), 영향받는 e2e 기대값 | — |
| [P21](./P21.profile-links-and-fixture-images.md) 사이트별 링크 아이콘, 예시 캐릭터·대표 이미지 | P20 | sequential | `src/shared/ui/**`(사이트 아이콘), `views/resume`·Project 상세 머리 링크, resume·project fixture, `public/fixtures/**`, `package.json`(`simple-icons`) | — |
| [P22](./P22.brand-name-and-profile-button.md) 야망록 이름, 탭 제목, 프로필 버튼 이동 | P21 | sequential | `widgets/shell`, `app/layout.tsx`, 페이지 metadata, `shared/styles`(브랜드 글꼴), `public/fonts/brand`, `views/resume` 머리 | — |
| [P23](./P23.header-and-event-modal.md) Profile 느낌 셸 머리, 행사 모달 정리, 프로필 아이콘 | P22 | sequential | `widgets/shell`, `shared/styles`, `shared/ui/Overlays`, `views/event`, `views/resume` 머리, 브랜드 글꼴 제거 | — |
| [P24](./P24.filter-dot-and-chips.md) 빨간 조건 점, 묶음 지우기 제거, 초기화 아이콘, 값만 보이는 칩 | P23 | sequential | `shared/styles`(토큰 1개), `shared/ui/Panels`·`panels.module.css`, `features/list-query` | — |
| [P25](./P25.resume-contact-and-certifications.md) 이력 연락처 줄, 메일 모달 UI, 활동 이력 자격 섹션 | P24 | sequential | `views/resume`, `entities/resume`(fixture·모델 선택 필드), 새 `features/contact` | — |
| [P26](./P26.event-direct-entry-modal.md) Event 직접 진입을 활동 이력 위 모달로 | P25 | sequential | `app/events`, `features/event`, `views/event` | — |
| [P27](./P27.resume-head-grid-and-nav-line.md) Resume 머리 열 맞춤, 내비 선 간격 | P26 | sequential | `views/resume`, `features/contact`, `widgets/shell` | — |
| [P28](./P28.detail-head-and-toc.md) 상세 머리·메타·섹션·목차, 이력 카드 글자 | P27 | sequential | `views/*-detail`, `shared/ui` 상세 장치, `views/resume` 카드 | — |
| [P29](./P29.list-results-row-stability.md) 목록 결과 줄과 그리드 흔들림 분리 | P28 | sequential | `features/list-query`, `shared/ui` `ListHeader`·`LoadingContent`, `views/projects-list`, `views/resume` 회사 줄·학력, `entities/resume` | — |
| [P30](./P30.teaching-detail-structure.md) 교육 상세 실적 띠·회차 표 행, 첫 섹션 간격, 상세 행 밑줄 | P29 | sequential | `views/teaching-detail`, 상세 공용 간격, `shared/ui` 연재·관련 행 | — |
| [P31](./P31.teaching-activity-cover.md) 교육·활동 대표 이미지(Public 모델·상세) | P30 | sequential | `entities/teaching`·`entities/activity`, `views/teaching-detail`·`views/activity-detail` | — |
| [P32](./P32.teaching-and-writing-list-rows.md) 교육 목록 두 보기·펼침, 글 목록 행 위계 | P31 | sequential | `views/teaching-list`, `views/writing-list`, `features/list-query`, `shared/ui` 목록 행·세그먼트 | — |
| [P33](./P33.teaching-row-subjects-and-tools.md) 교육 행 재배치: 썸네일 제거, 주제·도구 분리 | P32 | sequential | `views/teaching-list`, `shared/ui` 목록 행(썸네일 선택), `views/teaching-detail` 정보 열 | — |
| [P34](./P34.technology-chips.md) 기술 칩 색 구분, 교육 "도구" → "기술" | P33 | sequential | `shared/ui` 칩, 기술 칩 쓰는 views(project·writing·teaching detail, teaching-list, resume) | — |
| [P35](./P35.teaching-row-title-first.md) 교육 행 제목 먼저, 유형·역할·기관 한 줄 | P34 | sequential | `views/teaching-list` | — |

- 먼저 시작할 위험 조사: P00의 결정 제안(T03)은 다른 일과 무관하게 바로 시작한다. URL·아이콘 결정이 늦으면 P03 이후가 멈춘다.
- 단독 소유 자원:
  - 루트 `package.json`과 잠금 파일은 P00이 소유한다.
  - `public-web/package.json`은 P01·P02가 병렬로 도는 동안 P01만 바꾼다. P02는 의존성이 필요하면 Handoff record에 요청으로 적는다.
  - `app/layout.*`은 P01(글꼴·전역 스타일)과 P03(Shell)이 차례로 바꾼다.
  - Product 문서(IA·Flow·공개 Surface)는 그 Phase만 바꾼다(P00, P04). P00 결정 기록의 항목(URL, 페이지네이션, Event URL, Back fallback)은 P00 T04가 정본 위치에 한 번 반영하고, P04는 P04에서 새로 정한 사항만 반영한다.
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
- 데이터 계층 배치([Target Frontend §1](../../dev/frontend/target-architecture.md): Shared는 제품 도메인 정책을 소유하지 않는다):
  - `src/entities/<slice>/model`: 화면 타입. `src/entities/<slice>/api`: Surface 조회 함수, 응답 → 화면 타입 변환, 예시 데이터 어댑터와 예시 데이터.
  - `src/shared/api`: 생성 OpenAPI Client와 범용 통신만(P08). `src/shared/config`: 서버 전용 환경 변수 읽기(도메인 지식 없음).
  - Slice 사이 참조는 각 Slice `index`의 타입 export만 쓴다. 여러 Slice를 합치는 화면(Resume, Event 관련 활동)은 조회 함수가 요약 타입을 돌려주고 `views`에서 조합한다.
- 토큰은 [디자인 시스템](../../dev/frontend/design-system.md)의 이름과 값을 그대로 쓴다. 단계 밖 글자 크기·간격은 쓰지 않는다.
- 리틱체 파일은 커밋하지 않는다. 배포 경로가 정해지기 전에는 Pretendard 대체로 동작한다.
- 기존 공개 URL·ID 보존과 리다이렉트는 [Product Review](../../workflow/product-review.md) 공개 후속 Gate이며 P08 전에 확정하지 않는다. canonical·sitemap·robots와 공개 조회 오류 처리도 이 Epic의 P07 범위(제목·설명 메타데이터)를 넘으며 P08 재작성 조건이다.
- Markdown Renderer는 [Behavior](../../product/behavior.md)대로 CommonMark + GFM과 Mermaid·Callout·Collapsible을 지원한다(P05, 2026-12-16 사용자 결정). 기존 원문과의 호환 대조는 실제 데이터가 필요하므로 P08에서 한다.
- 검증:
  - Phase마다 `npm run check:public-web`(타입·린트), `npm run build:public-web`, `npm run test:public-web`(순수 로직 단위 테스트)로 닫는다. 명령은 P00이 만든다.
  - 화면 동작이 있는 Phase(P03–P07)는 `npm run test:e2e:public-web`(Playwright, Chromium, 넓음 1280·좁음 375)도 통과해야 닫는다. 각 Phase의 `## 브라우저 흐름 테스트`에 적힌 흐름이 완료 조건이다: URL 재현, 복귀·스크롤 복원, Back/Esc, 직접 진입, 포커스 이동·복귀, 좁은 폭 배치 전환, reduced-motion.
  - 시각 일치(캔버스 대조, 테마 색, 모션의 느낌)는 각 Phase의 `## 사용자 검증`에 두고 완료 조건으로 삼지 않는다. 완료 보고는 브라우저 흐름 테스트와 사용자 검증을 구분해 적는다.
  - 2026-12-16 사용자 결정: 외부 리뷰 반영으로 Playwright 흐름 테스트를 완료 조건에 추가.

## Decisions
- 2026-12-16 (PM, P01 BLOCKED 응답): 개발 전용 견본 라우트는 `page.dev.tsx`로 만들고, `next.config.ts`가 `NODE_ENV !== 'production'` 또는 `PUBLIC_WEB_DEV_ROUTES=1`일 때만 `pageExtensions`에 `dev.tsx`를 더한다. `build:public-web`(플래그 없음)은 견본을 빼고, Playwright `webServer`는 `PUBLIC_WEB_DEV_ROUTES=1`로 빌드해 견본 흐름을 검사한다. P01이 장치를 만들고 P03이 같은 장치를 쓴다.
- 2026-12-16 (PM, P02 BLOCKED 응답): 예시 데이터는 캔버스 시안을 옮기지 않고 Brief·공개 Surface 설명을 따른 가상 데이터로 만든다. 디자인 시스템이 "시안 속 내용은 예시"라고 정하고, 예시 데이터의 목적은 구조·조건·빈 값 사례 검증이기 때문이다. 캔버스 예시가 필요하면 사용자가 내용을 주고 예시 데이터만 바꾼다.
- 2026-12-16 (사용자 결정): `public-web/`의 패키지 관리자를 npm에서 pnpm으로 바꾼다(`frontend/`와 같음). `package-lock.json`을 `pnpm-lock.yaml`로 바꾸고, 루트 `package.json`(npm 유지)의 Public Web 스크립트는 `pnpm --dir public-web <script>`로 부른다. 저장소 전체 전환은 범위 밖이다. P00 결정 기록 보정으로 처리한다.
- 2026-12-16 (PM, P03 BLOCKED 응답): 브라우저 흐름 테스트가 완료 조건인 P03–P07은 각자 `public-web/e2e/` 아래 자기 흐름 테스트 파일을 소유한다. 다른 Phase의 테스트는 결함일 때만 고치고 Handoff record에 적는다. 각 Phase의 소유 파일 목록에 반영했다.
- 2026-12-16 (PM, P04 BLOCKED 응답): 상세 라우트는 P05 소유이므로, P04는 복원 계약(`features/list-query`)을 구현하고 다른 목록으로 갔다가 Back하는 흐름으로 복원을 검증한다. 상세를 거친 복귀("← 목록"·Back)와 상세 직접 진입 검증은 P05 브라우저 흐름 테스트로 옮겼다. 테스트 전용 상세 대역은 만들지 않는다.
- 2026-12-16 (PM, P05 BLOCKED 응답): P03 이후 Phase는 순차 실행이므로, 의존성이 필요한 Phase는 `pnpm --dir public-web add`로 `public-web/package.json`과 `public-web/pnpm-lock.yaml`을 함께 갱신할 수 있다. 추가한 패키지와 이유는 Handoff record에 적는다. 루트 `package.json`·잠금 파일은 여전히 P00 소유다.
- 2026-12-16 (PM, P05 BLOCKED 응답): `/resume`은 P06 소유이므로 Resume → Activity 복귀와 Resume의 Event 모달 검증은 P06으로 옮긴다. Event intercepting 슬롯은 공통 루트 레이아웃이 아니라 Event를 여는 각 라우트(P05: Teaching·Activity 상세, P06: `app/resume/**`)에 설치한다.
- 2026-12-16 (사용자 결정): "활동" 유형 아이콘은 Lucide `calendar-check`(PM 추천). Footer에는 이메일을 공개하지 않고 Profile Footer와 같은 사업자 표기 문구(`profile/src/content/content.ko.json`의 `footer.text`)만 쓴다. P03 Shell 보정으로 처리한다.
- 2026-12-16 (사용자 결정): 실제 데이터 연결(P08)은 E23에서 하지 않고 새 Public API Epic(NestJS + Drizzle 읽기 모델, OpenAPI, 로컬 DB 검증, public-web 어댑터 교체)으로 옮긴다. 이 Epic은 원격 세션에서 기획한다. P08 문서는 재작성 조건 기록으로 남기고 E23 종료 대상에서 뺀다. PM 권고(미결정): 기존 Java 코드 정리는 새 Public API가 운영에서 대체한 뒤 별도 Epic으로 하고, 새 Epic에는 대체하는 Java 공개 엔드포인트 목록만 둔다.
- 2026-12-16 (사용자 결정): Closeout 전에 디자인을 정비한다. PM이 1440·375px 전 화면 촬영으로 찾은 결함(브라우저 기본 링크·버튼 모양, 목록 컨트롤·간격, 상세 섹션 문법, Mermaid 테마, Resume 탭, 404·Footer 기준선)을 P04 REVISE가 아니라 P09 한 Phase로 묶는다. 원인이 P01·P03 전역 규칙에 걸쳐 있기 때문이다. 위치 검사 e2e를 더해 재발을 막는다.
- 2026-12-17 (사용자 결정): 리틱체는 git에 넣지 않고 결과물에서만 쓴다. 로컬은 git 제외 `public-web/public/fonts/reatic/`(원본 OTF Regular·Bold), 운영(Railway)은 AWS S3(CloudFront)에 두고 Next rewrite로 같은 경로를 넘긴다. 운영 rewrite·업로드는 배포 설정 작업으로 넘긴다. PM 보정: 목록 h1·404 한 줄(`MotionTitle`)에 `--ds-font-point`가 빠져 있어 함께 고쳤다.
- 2026-12-17 (사용자 결정): 리틱체 자리의 숫자는 Pretendard로 보인다. 고정폭 리틱체에서 "1"이 넓은 칸을 차지해 이력 연도가 "202 1"처럼 벌어졌기 때문이다. `@font-face` `unicode-range`에서 0–9를 빼서 처리하고 글꼴 파일은 바꾸지 않는다.
- 2026-12-17 (사용자 결정): 필터는 오른쪽 사이드바로 만들지 않는다. 양쪽 패널이면 본문이 약 750px로 줄고, 오른쪽 패널은 상세의 목차와 뜻이 겹치기 때문이다. 대신 컨트롤 행 아래 본문 전체 폭 아코디언으로 펼치고, 묶음을 가로 칸으로 나란히 둔다. 좁은 화면은 바텀시트로 연다. 사이드 패널 접기 버튼은 패널 머리 줄(패널 이름 + 본문 쪽 끝 버튼)에 둔다. 공개 Surface와 디자인 시스템 §6·§9를 고쳤고, 구현은 P10이 맡는다.
- 2026-12-17 (사용자 결정): 고르는 목록(분류의 하나 고르는 묶음, 목차, 정렬 메뉴)의 현재 항목은 왼쪽 회색 1px 레일 위 녹색 2px 구간과 녹색 굵은 글자로 보인다. 켜진 항목에만 테두리를 붙여 글자를 밀던 방식을 버린다. 고르는 목록에 올림(녹색 글자)을 더하고, 팝오버는 여는 버튼 아래 8에 오른쪽 끝을 맞춰 연다. 디자인 시스템 §7을 고쳤고, 구현은 P11이 맡는다.
- 2026-12-17 (사용자 결정): 마우스 환경의 선택지 행은 32, 터치 환경은 44로 둔다. 옆 패널·시트 머리 줄 이름은 리틱체, 그 아래 묶음 이름은 label 보조색으로 낮춘다. 아이콘 버튼은 아이콘 18에 평소 연한 색, 올림 먹색, 누름 녹색으로 아이콘 색만 바꾸고 바탕은 바꾸지 않는다. 디자인 시스템 §4·§5·§7을 고쳤고, P11 T06–T08이 구현했다.
- 2026-12-17 (사용자 결정): 여러 개 고르는 묶음에는 "전체" 항목을 두지 않고, 체크가 있을 때만 묶음 이름 줄 오른쪽에 "지우기"를 보인다. 하나만 고르는 묶음은 레일의 "전체"를 유지한다. 건수는 연한 Mono로 낮추고 분류 패널은 오른쪽 끝, 필터는 이름 뒤에 둔다. PM 측정으로 찾은 시작선 여섯 개와 묶음 소속 간격도 함께 고친다. 공개 Surface §12와 디자인 시스템 §6을 고쳤고, 구현은 P12가 맡는다.
- 2026-12-17 (사용자 결정): 이력 네 페이지에도 h1 "이력"을 두고 이름은 h2로 내린다. 연표 행의 유형은 아이콘만 보이고, 페이지 전환 줄 오른쪽 끝에 그 페이지의 유형 범례를 한 번 둔다(범례 위치는 PM 판단: 역할 페이지 섹션 헤더 오른쪽은 "전체 보기" 자리라 피했다). 이력 첫 섹션 위 2px 선은 없앤다. 공개 Surface §3과 디자인 시스템 §4·§6을 고쳤고, 구현은 P13이 맡는다.
- 2026-12-17 (사용자 결정): 프로젝트 카드의 참여 형태는 아이콘만 두고 건수 줄 오른쪽 끝에 범례를 둔다. 이 때문에 목록 헤더의 조건 칩·초기화는 건수 바로 뒤로 옮긴다(PM 판단). 정렬·필터 버튼은 둘 다 아이콘 + 글자, 640 미만은 아이콘만. 교육 표와 이력 연표에 열 머리 줄을 둔다(교육 표 머리는 디자인 시스템에 있었으나 구현 누락). 공개 Surface §3·§4·§6·§12와 디자인 시스템 §6을 고쳤고, 구현은 P13 T07과 P14가 맡는다.
- 2026-12-17 (사용자 요청·결정): 사용자 리뷰 전에 디자인 시스템·공개 Surface 대비 감사를 PM이 돌려 누락을 먼저 고친다. 확인된 어긋남은 목록 범위를 P14 T07–T09, 나머지(글자 단계 상속, 상세 간격·목차, Event, 이력, dev 모션)를 P15로 묶었다. 사용자 결정: 행사 아이콘 `ticket`, 유형 아이콘 보조색(디자인 시스템 §3의 "유형 표시 녹색" 삭제), 연재 선택 시 정렬 버튼은 "연재 순서" 비활성, 상세 목차에 섹션 제목 포함. PM 판단: 0건 선택지는 §7 비활성 열대로 누를 수 없게, 상세 메타 아이콘 `building-2`·`id-card`·`calendar-range`. 문서 정리: Footer 사업자 문구, 좁은 화면 컨트롤 두 줄, Flow의 "전체" 문구, §11 상태 단계.
- 2026-12-17 (사용자 결정): 이력 연표와 교육 표를 같은 "연도별 표" 문법으로 맞춘다. 연도 위 2px 선과 64 간격을 없애고(연도는 섹션이 아닌 표 안 묶음), 열 머리 줄은 32 높이에 글자 세로 가운데, 선 → 첫 연도 24, 연도 → 첫 행 12, 연도 사이 40, 행 사이에만 회색 1px. 디자인 시스템 §6에 정의했고 교육은 P14 T04, 이력은 P15 T11이 맡는다. PM 결정: 목록 h1 → 컨트롤 24는 검색 입력에 위 선이 없으므로 컨트롤 행의 보이는 위 끝(아이콘·글자)까지 잰다(P14 BLOCKED 해소).
- 2026-12-17 (사용자 결정): 화면 글꼴은 Pretendard와 리틱체 두 가지로 줄인다. 숫자용 IBM Plex Mono는 실제로 불러오지 않아 시스템 고정폭으로 보이고 있었다. 숫자는 Pretendard `tabular-nums`, 고정폭은 코드에만. 리틱체는 h1·헤더 내비·404 한 줄에만 쓰고 섹션 제목·패널 이름·본문 제목은 Pretendard 700(P11 T07의 패널 이름 리틱체를 대체). 디자인 시스템 §4를 고쳤고 P15 T01이 맡는다.
- 2026-12-17 (사용자 결정): 필터 묶음 사이 얇은 구분선(위아래 8 짧게, 좁은 시트는 가로선). 프로젝트 카드는 참여 형태를 썸네일 왼쪽 아래 아이콘 배지(글자 없음, 범례 유지)로 옮기고, 넓은 화면은 기간을 제목 줄 오른쪽에 두며 긴 제목은 호버·초점 마퀴, 좁은 화면·호버 없는 기기는 지금처럼 기간 줄과 제목 줄을 따로 둔다. 기간을 배지로 묶는 안은 기간이 정보이고 썸네일을 가려 채택하지 않았다. 구현은 P16.
- 2026-12-17 (사용자 결정): 활동 이력 맨 위에 경력(공개 경력 전체)과 주요 프로젝트(Admin 주요 프로젝트 섹션 선택 중 최근 발행 최대 3건, Developer와 같은 카드·기술 칩, 한 행)를 고정하고, 연표는 그대로 두되 섹션 제목 "전체 이력"을 단다. 주요 프로젝트에서 Project List로 가는 링크는 활동 이력·Developer 모두 빼고 카드만 상세로 연결한다. Developer 주요 프로젝트는 설정한 전체를 큰 썸네일 2열로 보인다. 구현은 P17.
- 2026-12-17 (사용자 결정): 행사 묶음 바탕은 열 시작선 밖으로 좌우 12 넓히고 글자는 열 선에 둔다. 640 이상 하위 행은 기록 열만 16 들여쓰고, 640 미만은 하위 행 전체 12 들여쓰기 + `border-strong` 왼쪽 선. 구현은 P17 T06.
- 2026-12-17 (사용자 결정): 무한 스크롤은 두지 않는다(푸터 사업자 정보 접근). 목록 끝은 Projects 전부 표시, Teaching 더 보기 24건, Writing 번호 페이지 12건으로 나눈다(2026-12-16 "세 목록 더 보기 12건" 결정 변경). 셸은 최소 높이로 푸터를 화면 바닥에 붙인다. 구현은 P18.
- 2026-12-17 (사용자 결정): 프로젝트 썸네일 참여 형태 배지는 검정 64% 반투명 바탕(`--ds-color-overlay-scrim`)에 흰 아이콘(`--ds-color-overlay-on`), 테두리 없음. 이미지 위 표시라 테마와 무관하며 유형 아이콘 보조색 규칙의 예외다. P16 REVISE로 반영.
- 2026-12-17 (사용자 결정): 필터·분류 버튼의 조건 수 배지를 아이콘 위 녹색 점으로 바꾸고 수는 접근성 이름에만 둔다. 검색 입력은 초점 시 아래 선만 녹색 2px(상자 바깥선 없음), 왼쪽 돋보기 아이콘, 내용이 있으면 오른쪽 끝 × 고스트 지우기. 구현은 P19.
- 2026-12-17 (사용자 결정): 섹션 제목 행 위 먹색 2px 선과 Markdown h2 위 2px 선을 모든 곳에서 없앤다(프로젝트 톤과 맞지 않음). 섹션 사이는 간격 64만 둔다. 표 머리 줄 아래 먹색 1px, 행 사이 회색 1px, 현재 위치 밑줄·callout 선·포커스는 유지. 구현은 P20.
- 2026-12-17 (사용자 결정): 참여 배지가 Placeholder 위에서는 너무 튀므로, Placeholder 위에서만 바탕 없이 `text-primary` 아이콘(밝음 검정, 어두움 흰색)으로 둔다. 이미지 위는 검정 64% 바탕·흰 아이콘 유지. 구현은 P20 T05.
- 2026-12-17 (사용자 결정): Developer 주요 프로젝트는 2열 대신 1열 큰 썸네일 카드. 넓은 화면은 왼쪽 썸네일(약 60%)·오른쪽 인포, 좁은 화면은 썸네일 아래 인포. 오버레이·좌우 교차 없음. P17의 2열은 P20 T06에서 바꾼다.
- 2026-12-17 (사용자 결정): 외부 링크 아이콘은 사이트별로 다르게 보인다(주소 호스트로 판별, 링크 데이터 형식은 그대로). 이력 머리가 빈 것은 예시 데이터가 비어서이므로 P21에서 가상 캐릭터 이미지·링크와 대표 이미지 Project를 fixture에 채운다.
- 2026-12-17 (사용자 결정): 제품 공개 이름은 YamangLog(야망록). 셸 머리 이름은 한글 "야망록"만, Profile의 "야망솔루션"과 같은 Griun PolSensibility(브랜드 글꼴)로 보인다. 탭 제목은 루트 레이아웃 한 곳의 형식 `… | YamangLog`로 모은다. 원본은 `frontend/public/Griun_PolSensibility-Rg.ttf`(읽기만)에서 "야망록"만 부분 글꼴로 만든다. 구현은 P22. 저장소·내부 문서 이름은 바꾸지 않는다.
- 2026-12-17 (사용자 결정): 머리의 "프로필 ↗"을 없애고 Resume 머리 링크 줄 맨 앞 프로필 버튼(Lucide `user` 재사용)으로 옮긴다. 이 사이트가 블로그 역할도 하므로 개인 블로그 링크 자리를 대신한다. 구현은 P22.
- 2026-12-17 (사용자 결정): 셸 머리를 Profile과 비슷하게 한다: 이름 "야망록" ↔ "YamangLog" 번갈아(Pretendard 700), 현재 위치 아래 얇은 1px 선, 반투명 흐림 바탕. Griun 붓글씨는 가독성이 낮아 빼고 P22의 부분 글꼴·스크립트·의존성을 지운다. 프로필 버튼은 `circle-user`. 영문 글꼴은 Pretendard 유지(Manrope 안 씀). 행사 모달은 PM 제안대로 머리 합치기·소개 제목 없애기·연표 순서 행·반복 기간 생략·링크 밑줄·초점 테두리 버그 수정. 구현은 P23.
- 2026-12-17 (사용자 결정): 조건 점은 녹색에서 톤 맞춘 빨강(`--ds-color-attention`, 밝음 `#C2553F`/어두움 `#E07A63`)으로, 지름 7·아이콘 모서리 바깥·`bg-base` 2px 테두리. 필터 묶음별 "지우기"를 없앤다. 초기화는 건수 바로 뒤 고정 자리의 아이콘 버튼. 조건 칩은 값 이름만(검색어는 따옴표), 접근성 이름에는 분류 포함. 구현은 P24.
- 2026-12-17 (사용자 결정): 셸 이름의 번갈아 보이기를 없앤다. "야망록" 한 가지, 리틱체: "야망" Bold, "록"만 WideBold(원본 `REATICFixed-WideBold.otf`, git 제외 로컬 폴더에 둠, 운영 S3 업로드 대상 3개로 늘어남). 올림·초점 때만 "록"이 0.4초 늘었다 돌아온다. 내비 밑줄: 올림 밑줄 없음, 현재 위치 2px·글자와 간격 2. 구현은 P24.
- 2026-12-17 (사용자 결정): 이력 연락처는 이름 아래 아이콘 + 이름 텍스트 링크 줄로 모은다(주소는 인쇄에서만). 메일은 Profile처럼 바로 보내는 모달(주소 복사 포함)로 하되 지금은 UI만 만들고 EmailJS 발송·Admin 메일 필드는 Profile 템플릿과 함께 나중에 정리한다. 활동 이력에 경력 다음 "자격" 섹션을 둔다. 구현은 P25.
- 2026-12-17 (사용자 결정): 셸 이름 "록"의 WideBold는 가독성이 낮아 빼고 "야망록" 세 글자 모두 리틱체 Bold, 움직임 없음. `REATICFixedWide` 글꼴 선언과 로컬 WideBold 파일을 지우고 운영 업로드 대상은 다시 2개. 구현은 P25 T08.
- 2026-12-17 (사용자 결정): 조건 점은 필터 버튼에만 둔다. 분류 패널 버튼(접기·펼치기·좁은 화면)에는 두지 않고, 선택된 분류는 목록 헤더 칩으로 충분하다. 구현은 P25 T10.
- 2026-12-17 (사용자 결정): 내비 현재 위치 선은 글자 아래 4(2에서 늘림). 목차 패널은 접지 않는다(넓은 화면 늘 펼침, 1024 미만은 상단 고정 줄 오른쪽 버튼). 목록 헤더 초기화 아이콘은 14·`text-secondary`로 낮춘다. 구현은 P25 T11–T13.
- 2026-12-17 (사용자 결정, 앞 줄 일부 대체): 넓은 화면 상세는 [본문 열 | 정보 열 240] 두 열이다. 정보 열은 정보 묶음(속성 한 줄 → 외부 링크 버튼 → 기술 칩, 스크롤과 함께 올라감)과 그 아래 목차 묶음(제목 3개 이상일 때, 셸 아래에 sticky)이다. 머리는 시리즈명 → 제목 줄 → 늘 있는 줄만, 요약은 대표 이미지 아래 도입 문단. 쉐브론은 1360 이상에서 본문 선 바깥에 건다. 스크롤 때 셸 아래 붙는 둘째 반투명 줄은 경계선이 없다. 구현은 P28.
- 2026-12-17 (사용자 결정): 목록 결과 줄(건수·조건·범례)은 그리드와 분리한 고정 줄이며 검색어 입력으로 결과 줄·그리드가 흔들리지 않는다. 구현은 P29.
- 2026-12-17 (사용자 결정): 이력 창업 탭 맨 아래 회사 링크 줄(회사명 ↗ · 소개)은 그리지 않는다. `company` 데이터 계약은 유지. 구현은 P29 T06.
- 2026-12-17 (사용자 결정): 페이지네이션 현재 표시는 내비와 같은 글자 폭·획 아래 4 녹색 선, 쉐브론은 숫자보다 가볍게(P29 T07). 제목형 링크(목록 카드·행, 연표, 모달 행, 연재·관련 행, 이력 프로젝트)는 모두 밑줄 없이 올림 때 녹색이고 문장 속 링크만 밑줄(P29 T08). 창업 프로젝트 행은 이력 카드 글자 위계로(P29 T10).
- 2026-12-17 (사용자 결정): 활동 이력 고정 영역에 학력(정규 학력만, 경력 다음)을 두고 Educator 페이지도 교직 경력 다음에 둔다. 과정은 연표·학습에만. 구현은 P29 T09.
- 2026-12-17 (사용자 결정): 교육 요약 띠 숫자는 녹색(`action-primary-default`), 단위 글자는 그대로. 구현은 P29 T11.
- 2026-12-17 (사용자 결정): 교육 상세는 실적(그 Teaching의 회차·시간, 기관 2곳 이상이면 기관 수)을 정보 열에서 본문 맨 위 실적 띠로 옮기고, 회차는 연표와 같은 표 행으로 내용 있는 행만 펼친다. "모두 펼치기"는 펼칠 행 2개 이상일 때만. 구현은 P30.
- 2026-12-18 (사용자 결정): 교육·활동은 선택 대표 이미지를 가진다(상세 머리 아래 16:9, 없으면 자리 없음). Admin 원본은 Portfolio_Admin `feat/teaching-activity-cover`, Public은 P31.
- 2026-12-18 (사용자 결정): 교육 목록은 "목록 | 표" 세그먼트(목록 헤더 오른쪽 끝, 기본 목록, `view=table`, 좁은 화면은 목록만)로 두 보기를 두고, 둘 다 행 전체 펼침(1차)과 패널 우하단 "상세 보기 ›"(2차)다. 이동 링크 표시는 화살표 대신 쉐브론. 글·교육 목록 행은 썸네일 + 위첨자(분류·날짜) → 제목 한 줄 → 보조 줄의 같은 뼈대. 구현은 P32.
- 2026-12-18 (사용자 결정): 교육 목록 행에서 썸네일을 빼고(대표 이미지는 펼친 패널 왼쪽 240과 상세에만), 위첨자(유형·역할) → 제목 → 기관 → 주제 배지 네 줄, 오른쪽 끝은 펼침 쉐브론 하나. 주제(`skills`, 옮겨 쓰는 역량)는 행 배지, 도구(`technologies`, 강의에서 쓴 서비스)는 패널 글자 목록으로 나누고 화면에서 "기술"·"분야" 이름을 쓰지 않는다. "+N"은 글자이며 펼치면 그 자리에서 풀린다. 구현은 P33.
- 2026-12-18 (사용자 결정): `technologies`는 화면 어디서나 "기술"이다(교육의 "도구" 이름을 되돌림, 주제가 `skills`를 맡아 헷갈림이 사라짐). 기술 칩은 `surface-brand` 바탕 + 녹색 글자로 주제·태그 일반 칩(회색 테두리)과 구별하고, 교육 패널의 기술도 글자 목록 대신 기술 칩이다. 구현은 P34.
- 2026-12-18 (사용자 결정): 교육 목록 행은 제목을 맨 위에 두고, 그 아래 한 줄에 "유형 · 역할 · 기관"(아이콘 + 글자, 가운뎃점 구분)을 모은 뒤 주제 배지를 둔다. 위첨자 줄은 없다. 글 행은 위첨자를 유지한다. 구현은 P35.
- 2026-12-17 (사용자 결정): 상세 머리는 늘 있는 값(늘 있는 줄)과 선택 값(값 있는 행만 그리는 세로 메타)을 나눈다. 제목 위에는 시리즈명만. 돌아가기는 쉐브론 아이콘 버튼만(글자·밑줄 없음)이고 넓음·좁음 모두 스크롤 때 붙는 줄이며 h1이 사라지면 제목이 붙는다. 제목 없는 메모는 h1 "메모". 목차는 섹션 3개 미만이면 숨긴다. 이력 프로젝트 카드 제목은 밑줄 없이 올림 때 녹색, 제목·요약 위계를 벌리고 위 여백을 줄인다. 구현은 P28.
- 2026-12-17 (사용자 결정): Resume 머리 연락처 열은 오른쪽 끝 붙임 대신 연표 "기관·역할" 열과 같은 시작선에서 왼쪽 정렬한다. 내비 현재 위치 선의 4 간격은 보이는 글자 획 기준이다(P25의 줄 상자 기준 측정은 실제로 거의 붙어 보였다). 구현은 P27.
- 2026-12-17 (사용자 결정): Event 단독 페이지를 없앤다. `/events/[id]` 직접 진입은 활동 이력을 뒤에 그리고 같은 모달을 연 상태이며, 닫으면 `/resume`으로 교체 이동한다. 구현은 P26.

## 후속
- Public API Epic 작성, Admin 공개 View·Role 검증, 기존 URL 보존 Gate, 리틱체 배포 경로
- 상세·역할·모달의 좁은 화면과 다크 시안은 그리지 않았다. 구현은 디자인 시스템 규칙으로 하고, 결과는 사용자 검증에서 본다.

## Closeout (2026-12-18)
- 결과: `public-web/`(Next.js) Public Web이 예시 데이터 어댑터로 모든 공개 Surface를 디자인 시스템대로 그린다. P00–P07, P09–P35 완료. 마감 검증(PM 재실행, `be2009cc`): `npm run check:public-web` 0, `npm run test:public-web` 66 passed, `npm run build:public-web` 0, `npm run test:e2e:public-web` 204 passed / 2 skipped.
- 미완료: P08(Public API 연결)은 Public API가 없어 보류다. P04–P35의 `## 사용자 검증`은 사용자 차선으로 대부분 미체크이며 완료로 주장하지 않는다.
- SSOT: 디자인 시스템(§색 칩 두 가지, §6 목록 행·펼치는 목록 행·연도별 표 위계), 공개 Surface(§6·§7 교육 목록·상세, 주제와 기술), [Public 읽기 모델 초안](../../../contracts/public-read-model.md)은 각 결정과 같은 커밋에서 갱신했다.
- 남긴 일과 행선지: [backlog](../../../backlog.md) #13 사용자 시각 검증, #14 운영 연결(EmailJS·리틱체·배포), #15 실데이터 연결(P08, Public API Epic 승격 대상), #16 읽기 모델 열린 질문, #17 아이콘 짝 규칙 전역 적용, #18 레이아웃 잔여 보정. 감사 결과는 `findings.json`.
