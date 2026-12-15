# Brief — Profile 진입 개선 (Hero 바로가기 · Portfolio 직접 연결)

> Status: draft
> Owner: profile
> Date: 2026-12-14

## 문제와 목표
- 현재 문제:
  - 외부 링크(Portfolio, GitHub, Threads, 회사, 이메일)가 맨 아래 Connect 섹션에만 있어 첫 화면에서 보이지 않는다.
  - 섹션 이동은 처음부터 고정된 상단 Nav에 의존한다. Nav가 Hero(오프닝 장면) 위에 겹친다.
  - Portfolio로 가는 링크는 Connect의 하나뿐이고 Portfolio 첫 주소로 간다. Portfolio 리디자인에서 Home을 없애고 역할별 Resume를 두므로([Portfolio 리디자인 Brief](./2026-12-13-public-portfolio-redesign.md) 결정 4·6), Profile에서 목적별 페이지로 바로 가는 길이 필요하다.
- 기대 결과:
  - Hero에서 섹션 이동, 외부 링크, 연락, 언어 전환을 바로 쓸 수 있다. Hero가 보이는 동안 상단 Nav는 숨는다.
  - Profile의 역할에서 Portfolio의 역할별 Resume로, History 카드에서 같은 기록의 Portfolio 상세로 한 번에 간다.
- 범위: Nav 표시 규칙, Hero 바로가기 줄, 역할 → 역할별 Resume 연결, History 카드 → Portfolio 상세 연결, 연결 링크 검사.
- 제외 범위: 오프닝 장면 연출 자체, Intro·History·Connect 섹션의 레이아웃 변경, Portfolio 구현, 새 언어 추가.

## 근거 및 경계
- 관련 Product/Dev authority:
  - [E22 profile-redesign](../../epic/E22.2026-11-01_profile-redesign/Readme.md)(모션 원칙: 가장 강한 연출은 오프닝, `prefers-reduced-motion` 대체)
  - [Profile 다국어 Brief](./2026-11-05-profile-i18n.md)(언어는 URL로만 결정, `KO | EN` 토글)
  - [IA](../../product/experience/ia.md)("Profile은 목적별 콘텐츠에 직접 연결하며 Portfolio Home을 강제 경유하지 않는다")
- 현재 구현 근거:
  - `profile/src/App.tsx`: Nav → Opening → Intro → History → Connect → Footer
  - `profile/src/components/Nav.tsx`: 고정(fixed) Nav, 섹션 링크, 언어 전환, 연락 버튼
  - `profile/src/components/opening/OpeningScene.tsx`: 화면 높이 Hero, 다시 보기 버튼, ScrollHint
  - `profile/src/components/ConnectSection.tsx`와 `content.*.json`의 `site.connect`: 외부 링크 데이터
  - `content.*.json`의 `intro.roles`(artist·educator·developer·entrepreneur, 링크 없음), `history`의 카드(`href` 선택)
- 영향을 받는 소유자/계약: `ProfileContent` 타입(`intro.roles`에 선택 링크 추가), 로케일별 콘텐츠 JSON, 프리렌더 출력. Portfolio의 URL(`/resume/<role>`, 상세 공개 ID)은 Portfolio가 소유하고 Profile은 소비한다.
- 미해결 결정:
  - Hero 바로가기 줄을 처음부터 보일지, 오프닝 후에 나타나게 할지. 추천은 처음부터 보이기다. 늦게 나타나게 하면 나타나기 전까지 초점을 받지 않게 막아야 한다.
  - History 카드 중 Portfolio 상세로 연결할 목록(예: GBSA AI 교육, SeSAC 강동 → Teaching 상세). Portfolio 공개 콘텐츠가 정해진 뒤 확정한다.
  - "개인 포트폴리오 사이트 (AI 챗봇)" 카드의 새 제목과 연결 대상(챗봇은 폐기됨).
  - Artist의 한국어 역할 이름(T05).

## 설계
### 1. Nav 표시 규칙
- Hero(`#opening`)가 화면에 보이는 동안 Nav를 숨기고, Hero가 화면에서 벗어나면 보인다. 스크롤 방향으로 정하지 않는다.
- 숨긴 동안 Nav는 `inert`로 키보드 순서와 보조기기에서 빠진다.
- `prefers-reduced-motion`에서는 전환 효과 없이 바로 바뀐다.
- 페이지 안 링크(`#history` 등)로 Hero 밖에서 시작하면 Nav가 처음부터 보인다.

### 2. Hero 바로가기 줄
- 위치: 오프닝 그림 바깥, Hero 아래쪽 한 줄. 가운데 연출을 가리지 않고 ScrollHint와 겹치지 않게 둔다.
- `<nav aria-label="바로가기">`(로케일별 문구)로 묶는다. 구성:
  - 섹션 이동: 소개 · 이력 · 연결. 아이콘만으로는 뜻이 모호해 짧은 글자 링크로 둔다.
  - 외부 링크와 연락: Portfolio · GitHub · Threads · 회사 · 이메일(연락 모달). 고스트 아이콘 버튼으로 두고, Portfolio는 아이콘 옆에 글자를 함께 둔다.
  - 언어 전환(KO/EN). Nav를 숨기면 첫 화면의 유일한 언어 전환이다.
- 아이콘 버튼은 접근성 이름과 툴팁을 갖는다(현재 Nav·Connect와 같은 방식). 새 탭으로 열리는 링크는 그렇다고 알린다. 누르는 영역은 44px 이상이다.
- 링크 데이터는 Connect 섹션과 같은 `site.connect`를 쓴다. 한 곳만 고치면 두 곳이 바뀐다.
- Connect 섹션은 그대로 둔다.

### 3. 역할 → Portfolio 역할별 Resume
- `intro.roles` 항목에 선택 링크(예: `portfolioHref`)를 추가하고 역할 패널에 작은 링크를 둔다.

| Profile 역할 | 연결 |
|---|---|
| Developer | `/resume/developer` |
| Educator | `/resume/educator` |
| Entrepreneur | `/resume/entrepreneur` |
| Artist | 연결 없음(Portfolio에 페이지 없음) |

- 역할 이름은 Profile과 Portfolio가 같다. 한국어 화면 이름은 개발·교육·창업으로 바꾼다(Portfolio Brief 결정 13, 2026-12-15). 영어 로케일은 Developer·Educator·Entrepreneur 그대로다. Artist 한국어 이름은 미정이다.
- 영어 로케일도 같은 경로로 간다(Portfolio는 단일 언어).

### 4. History 카드 → Portfolio 상세
- Portfolio에 같은 기록이 있는 카드만 기존 `href`를 Portfolio 상세 URL로 바꾼다. Portfolio 상세 URL은 공개 ID 기반이다.
- 위험: 정적 JSON에 상세 URL을 적으므로 Portfolio에서 비공개로 돌리면 링크가 깨진다. 빌드 또는 테스트에서 Portfolio 링크를 검사한다(방법은 구현 계획에서 정한다).

### 대안과 위험
- Nav를 투명하게만 두는 안: Hero 연출 위에 링크가 겹치는 문제가 남아 기각했다.
- 바로가기 줄을 애니메이션 뒤에 띄우는 안: 기다리는 동안 링크를 쓸 수 없고 초점 관리가 복잡해진다(미해결로 남김).
- Portfolio 연결(설계 3·4)은 Portfolio의 해당 URL이 배포된 뒤에만 켤 수 있다.

## Tasks
- [ ] **T01** — Nav 표시 규칙
  - 결과: Hero가 보이는 동안 Nav가 숨고 `inert`이며, 벗어나면 보인다.
  - 범위: `Nav.tsx`, Hero 관찰 훅, 스타일.
  - 선행 조건: 없음.
  - 검증: `npm run build:profile`, `cd profile && npm run typecheck && npm test`, 브라우저에서 키보드 Tab 순서와 `prefers-reduced-motion` 확인.
- [ ] **T02** — Hero 바로가기 줄
  - 결과: Hero에서 섹션 이동, 외부 링크, 연락, 언어 전환을 쓸 수 있다. 데이터는 `site.connect`를 공유한다.
  - 범위: `OpeningScene.tsx` 또는 새 컴포넌트, 콘텐츠 타입·JSON(ko/en) 문구.
  - 선행 조건: 미해결 결정 1(표시 시점).
  - 검증: T01과 같은 명령, ko·en 두 로케일과 320px 폭 확인.
- [ ] **T03** — 역할 → 역할별 Resume 연결
  - 결과: Developer·Educator·Entrepreneur 패널에서 Portfolio 역할별 Resume로 간다.
  - 범위: `ProfileContent` 타입, `content.*.json`, 역할 패널 컴포넌트.
  - 선행 조건: Portfolio `/resume/<role>` 배포.
  - 검증: T01과 같은 명령, 링크 대상 응답 확인.
- [ ] **T04** — History 카드 → Portfolio 상세
  - 결과: 연결 대상 카드가 Portfolio 상세로 가고, 챗봇 카드가 정리되며, Portfolio 링크 검사가 있다.
  - 범위: `content.*.json`, 링크 검사 스크립트 또는 테스트.
  - 선행 조건: Portfolio 상세 배포, 미해결 결정 2·3.
  - 검증: 링크 검사 통과, T01과 같은 명령.
- [ ] **T05** — 한국어 역할 이름 변경
  - 결과: `content.ko.json`의 `intro.roles` 이름이 개발·교육·창업(Artist는 결정한 이름)으로 보인다. 영어 로케일은 그대로다.
  - 범위: `profile/src/content/content.ko.json`, 역할 이름을 쓰는 다른 한국어 문구.
  - 선행 조건: 미해결 결정 4(Artist 이름).
  - 검증: T01과 같은 명령, ko 프리렌더 출력 확인.

## Acceptance
- [ ] 첫 화면에서 Nav 없이 섹션 이동, 외부 링크, 연락, 언어 전환을 키보드만으로 쓸 수 있다.
- [ ] Hero를 벗어나면 Nav가 보이고, Hero에 있는 동안 숨은 Nav에는 초점이 가지 않는다.
- [ ] Profile의 역할 세 개와 연결 대상 History 카드에서 Portfolio의 해당 페이지로 한 번에 간다.
- [ ] ko·en 프리렌더 출력이 모두 위 동작을 따른다.

## 증거 및 잔여 작업
- 실행한 명령/결과: 없음(Brief 작성만). 근거는 위 현재 구현 파일을 읽어서 확인했다.
- 확인하지 못한 사항: Hero 바로가기 줄과 오프닝 연출·ScrollHint의 실제 겹침(브라우저 확인 필요).
- 후속 작업: Portfolio 배포 일정에 맞춰 T03·T04 진행.
