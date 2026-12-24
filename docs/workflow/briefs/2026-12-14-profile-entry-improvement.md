# Brief — Profile 진입 개선 (Hero · 연락 · Portfolio 직접 연결)

> Status: draft
> Owner: profile
> Date: 2026-12-14
> Updated: 2026-12-19
> Baseline: redesign/portfolio-v2 @ 4b73edd2

## 문제와 목표

- 기존 Hero는 오프닝과 인물 소개에 집중한다. 연락 버튼은 현재 고정 Nav와 맨 아래 Connect에 있으나 첫인상에서 연락할 수 있는 경로가 명확하게 인지되지 않는다.
- Hero 자체에 연락 진입점을 두고, 오프닝 종료 후에는 이름·짧은 소개·연락 CTA·Portfolio 링크를 제공하는 에디토리얼 Hero로 전환한다. 오프닝과 상세 탐색의 역할을 분리한다.
- Profile은 개인 소개 및 연결 허브, Portfolio는 상세 기록 탐색을 소유한다. 역할과 이력에서 대응하는 Portfolio 공개 페이지에 직접 연결한다.
- 최종 인물 사진의 기존 3단 편집 구성을 보존하고 손과 스마트폰이 구분선 앞으로 나오는 미세한 깊이감을 추가한다.
- 범위: `apps/profile` Hero, GNB 노출, 연락·언어 진입, 최종 포스터 레이어, 역할 및 History 링크·관련 콘텐츠 정비, 접근성·반응형·연결 검증.
- 제외: 명화 찢김 연출 자체의 재설계, 얼굴 복원/재생성, Live2D 모델·눈동자 추적, Intro·History·Connect 전면 재배치, Portfolio Header/Footer 개편, API·Admin·배포 인프라 변경, 새 언어 추가.

## 근거 및 경계

- Product: [IA 및 물리 URL](../../product/experience/ia.md), [Portfolio 공개 Surface](../../product/experience/public-surfaces.md), [Portfolio 리디자인 Brief](./2026-12-13-public-portfolio-redesign.md).
- Dev: [Frontend conventions](../../dev/frontend/conventions.md), [Development](../../dev/development.md).
- 기존 Profile 설계 맥락: [E22](../../epic/E22.2026-11-01_profile-redesign/Readme.md)(명함·3단 띠·모션·원본 Asset 정책), [Profile 다국어 Brief](./2026-11-05-profile-i18n.md)(URL·프리렌더·반응형 토글). 이번 Hero/GNB 변경은 사용자 승인에 따른 후속 레이아웃 변경이다. 로케일 계약과 다른 섹션의 스타일은 유지한다.
- 현재 코드:
  - [App.tsx](../../../apps/profile/src/App.tsx): Nav → Opening → Intro → History → Connect → Footer. ContactModal 지연 로드 및 열기/닫기 상태 소유.
  - [Nav.tsx](../../../apps/profile/src/components/Nav.tsx): 고정 GNB, 섹션·언어·연락 제어.
  - [OpeningScene.tsx](../../../apps/profile/src/components/opening/OpeningScene.tsx): `static → webgl → columns(fallback) → done`의 분기 기반 오프닝, 이미지 로딩, Replay, ScrollHint. 기존 `done`은 찢김 종료 시점이다. [FinalTitleBands.tsx](../../../apps/profile/src/components/opening/FinalTitleBands.tsx)의 제목은 그 이후 지연 표시된다.
  - [bandLayout.json](../../../apps/profile/src/components/opening/bandLayout.json): 정사각 프레임·3단 띠·2개 구분선의 공통 정규화 좌표. [build-opening-assets.mjs](../../../apps/profile/scripts/build-opening-assets.mjs): 기존 밴드 이미지와 상·하단 제목 합성 이미지 생성.
  - [콘텐츠 타입](../../../apps/profile/src/content/types.ts), [KO 콘텐츠](../../../apps/profile/src/content/content.ko.json), [EN 콘텐츠](../../../apps/profile/src/content/content.en.json): `site.connect`, `site.contact`, `intro.roles`, `history` 계약.
  - [IntroSection.tsx](../../../apps/profile/src/components/intro/IntroSection.tsx): 역할 탭/패널·자동 순환. [HistoryCard.tsx](../../../apps/profile/src/components/history/HistoryCard.tsx): 선택적 카드 링크. `kind: work`는 타입상 `href` 필수.
- [E26](../../epic/E26.2026-12-19_public-api-integration/Readme.md)은 Public API 및 실데이터 연동을 소유한다. 이 Brief는 Profile의 정적 콘텐츠·표현·직접 진입만 소유한다. E26의 공급이나 배포가 완료되었다고 가정하지 않는다.
- 미확정: 손/스마트폰 보정 Asset의 실제 정합성, 최종 카피·포스터 반응 강도/시간 및 세부 레이아웃 수치, 실제 History 공개 ID 대응표, 기존 외부 링크와 상세 링크가 모두 유효한 카드의 우선 진입 대상, 기존 챗봇 카드의 대체 제목·이미지·연결 및 최신 이력의 반영 범위. 임의 생성하거나 확정하지 않는다.

## 설계

### 1. Hero와 GNB의 역할 분담

| Surface | 역할 | 진입점 |
|---|---|---|
| Hero — 오프닝 재생 중 | 첫인상 | 상단 우측 연락 아이콘 · 언어 전환 |
| Hero — 최종 상태 | 간결한 소개 및 주요 행동 | 연락하기(Primary) · Portfolio(Secondary) · 언어 전환 |
| GNB | 페이지 내 탐색 및 상시 제어 | 기존 섹션 링크 · 연락 · 언어 |
| Connect | 전체 연결 | 기존 Portfolio · GitHub · Threads · 회사 · 이메일 |
| Portfolio Resume | Profile로 복귀 | 기존 외부 링크 모음의 Profile 링크 |

- Hero가 화면에 일부라도 남아 있는 동안 GNB를 숨긴다. Hero를 완전히 벗어나면 기존 고정 GNB를 노출한다. 위로 돌아오면 다시 숨긴다. 스크롤 방향이 아니라 Hero의 viewport 교차 여부가 기준이다.
- Hero는 일반 문서 흐름의 첫 섹션이다. 스크롤을 차단하거나 재생 종료를 기다리게 하지 않는다. 별도의 전면 화면/스플래시 라우트나 두 번째 Hero를 만들지 않는다.
- `#identity`, `#history`, `#connect` 등 직접 진입 및 스크롤 위치 복원 시 실제 위치에 맞춰 초기 표시를 보정한다. 프리렌더/hydration 직후 GNB가 잠깐 겹치거나 연락 진입점이 사라지지 않아야 한다. 미시적인 경계 흔들림 및 focus 손실을 방지한다.
- 숨긴 GNB는 `inert` 등으로 Tab 순서·보조기기 탐색·포인터 대상에서 제외한다. 숨김 전환 중 포커스가 안에 있으면 사용 가능한 적절한 대상에 복원한다.
- Hero에 GNB나 Connect의 링크 모음을 복제하지 않는다. Portfolio는 상세 탐색을 위한 주요 연결로만 노출한다.
- Portfolio에서 Profile로 돌아가는 경로는 Resume의 기존 외부 링크 모음에 유지한다. Header나 Footer에 별도 복귀 링크를 추가하지 않는다. 기존 Footer 사업자 표기는 유지한다.

### 2. 오프닝 → 최종 Hero

기존 찢김과 최종 제목 연출을 그대로 사용한다. 제목 표시까지 종료된 뒤 같은 Hero 내부에서 포스터를 축소·재배치하고 소개 및 CTA를 나타낸다. 단순히 `phase === 'done'`을 새 레이아웃 표시 시점으로 간주하지 않는다. 실제 제목 완료 상태의 기존 소유자를 재사용하거나 그 완료 신호를 연결한다.

| 화면 | 오프닝 | 최종 Hero |
|---|---|---|
| 넓은 화면 | 중앙 정사각 포스터, 우측 상단 연락·언어 | 좌측 포스터, 우측 이름·짧은 소개·연락하기·Portfolio, 언어 제어 유지 |
| 좁은 화면 | 중앙 포스터, 상단 연락·언어 | 포스터 → 이름·짧은 소개 → 연락 CTA·Portfolio 순서, 언어 제어 유지 |

- 이름/닉네임과 짧은 소개는 기존 로케일 콘텐츠를 우선 재사용한다. 상세 역할 소개는 Intro가 소유한다. 확정되지 않은 카피를 새로운 사실이나 고정 소개로 만들지 않는다.
- 연락 진입점은 모든 단계에서 즉시 사용 가능해야 한다. 재생 중에는 기존 메일 아이콘·접근성 이름을 사용한다. 최종 상태에서는 텍스트 `연락하기` CTA(EN 현지화)를 주 행동으로 배치한다. 동일한 기존 `App.openContact` 및 ContactModal을 호출한다. 전환 전 연락 아이콘은 최종 CTA로 인계하며 중복 노출·공백·초점 손실이 없어야 한다. 모달을 열었을 때 진입점이 바뀌어도 닫은 후 유효한 연락 진입점 또는 원래 제어로 포커스를 돌린다.
- Portfolio는 `site.connect.portfolioHref`, 라벨은 해당 로케일 콘텐츠를 재사용한다. 새 탭 정책은 기존 Connect와 일관되게 적용한다.
- 언어 전환은 처음부터 사용 가능하다. 기존 링크 `/` · `/en/`, 데스크톱 KO / EN, 모바일 반대 언어 표시 및 접근성 속성을 재사용한다.
- 높이는 정상 화면에서 기존 화면 높이 기반 배치를 유지한다. 전환으로 후속 섹션의 위치가 밀리지 않도록 두 상태의 공간을 확보한다. 좁거나 짧은 화면에서는 콘텐츠에 맞춰 최소 높이를 늘려 일반 스크롤로 접근할 수 있게 한다. 고정 높이와 overflow clip 때문에 연락·문구·Replay·ScrollHint가 잘리거나 겹치지 않아야 한다. 지원 최소 폭은 320px이다.
- Replay로 기존 연출을 다시 재생할 수 있다. 다시 재생할 때도 연락/언어 사용 가능, 종료 시 동일한 최종 Hero, 반복 재생 시 중복 타이머·리스너 없음. Replay에 키보드 포커스가 있을 때 사라지지 않도록 유지 또는 명시적으로 인계한다.
- 빠른 스크롤 이탈, 이미지 디코드 실패, WebGL 불가/컨텍스트 손실 등에서도 정상적인 최종 Hero와 연락 기능에 도달한다. `prefers-reduced-motion`에서는 불필요한 재생·제목 지연·레이아웃 이동 없이 최종 상태를 제공한다. 이미지 로딩은 CTA를 차단하지 않는다.
- ScrollHint는 별도 스크롤 안내로 유지한다. 컨트롤은 기존 Profile 시각 토큰을 사용하고 접근 가능한 이름·focus-visible·충분한 터치 영역을 제공한다. 최종 콘텐츠 및 링크는 양쪽 로케일 프리렌더의 본문에서도 의미 있게 유지한다.

### 3. 최종 포스터 — 3단 편집 및 포인터 반응

**기존 인물 사진의 정체성과 편집선이 우선이다.** 전체 사진을 재생성하거나 띠를 제거하지 않는다. 중단의 컬러 눈, 상·하단 흑백, 흰 프레임/구분선 두 개, 상단 머리 뒤 YAMANG과 하단 LEE JEONGJUN의 합성 관계를 보존한다.

| 레이어 (뒤 → 앞) | 역할 |
|---|---|
| 프레임 및 3개 사진 띠 | 기존 `hero-*` 자산 및 `bandLayout.json`. 각 띠의 고정 마스크와 좌표를 유지한다. |
| 상·하단 타이틀 | 기존 `hero-final-top.webp`, `hero-final-bottom.webp` 합성 이미지와 `FinalTitleBands`. 사진과 이미 합성된 제목을 별도 평면으로 가정하지 않는다. |
| 흰 구분선 | 기존 두 띠 사이의 여백/프레임. 두 번째 구분선의 스마트폰이 지나는 일부분만 전경이 겹친다. |
| 전경 | 손 + 스마트폰 투명 컷아웃을 마스킹하여 하단 띠와 중단 사이의 편집선 위에 필요한 영역만 드러낸다. |

- 새 입력 Asset은 사용자가 제공할 손과 스마트폰 투명 PNG 한 장(스마트폰 상단 금속 가장자리 직선 보정본)이다. 원본은 기존 정책에 맞춰 `asset/opening/hero-hand-phone.png`에 보관한다. 런타임 결과물의 계획 경로는 `apps/profile/src/assets/opening/hero-hand-phone.png`(또는 기존 생성 방식에 맞춘 알파 보존 최적화 포맷)이다. 실행 시 실제 제공 파일·파일명·기존 생성기의 삭제/재생성 범위를 확인한다. 빌드에 별도 원본 폴더가 필요하지 않도록 한다. 제공되지 않은 Asset을 임의 생성하지 않는다.
- 배경은 원본의 흰 구분선 그대로 둔다. 정규화된 프레임 좌표로 컷아웃 위치·앵커·스케일을 보정한다. 두 번째 구분선(`bandLayout.json`의 `second`)에서 이어져야 할 일부분만 CSS `clip-path` 또는 `mask-image`로 노출하고, 나머지 하단 사진의 손/폰과 타이틀은 기존 합성을 유지한다. 중단 얼굴을 침범하지 않는다.
- 검수: 스마트폰 상단 금속 테두리가 기존 사진의 기울기와 곧게 연결되어야 한다. 모서리·손가락·그립·명암·경계 및 투명도의 정합성을 원본과 대조한다. 수정본과 원본의 손/폰이 겹쳐 두 겹으로 보이거나 폰의 각도가 꺾이면 실패다. 전체 전경을 덮어씌워 인물 외형을 바꾸지 않는다. 정합이 되지 않으면 효과를 비활성화하고 기존 포스터를 유지한 채 보정 사항을 기록한다.
- 커서 반응은 최종 Hero에서만 동작한다. 프레임의 좌표를 기준으로 제한된 미세 평행이동/깊이 표현을 적용한다. 구분선과 프레임은 고정하며 상·하단의 합성 타이틀과 사진은 서로 어긋나지 않게 움직인다. 필요한 범위에서 밴드 내부 이미지를 이동시킬 수 있으나 빈 가장자리가 노출되면 범위를 줄인다.
- 손/폰과 하단 사진의 움직임은 정합을 유지하도록 같은 좌표/변환을 사용한다. 구분선 영역의 마스크는 프레임 좌표를 기준으로 유지한다. 별도의 손 움직임·관절 애니메이션·눈동자 추적·얼굴 변형은 구현하지 않는다.
- 기존 Motion과 CSS transform을 활용한다. 포인터 이동마다 앱 전체 React render를 유발하지 않는다. 포인터 이탈 후 중립 상태로 복귀, Hero 밖/숨은 문서/Replay 시 중지 또는 정리. 터치·coarse pointer·reduced motion에서는 정적 포스터. WebGL/Live2D 등 새 런타임을 추가하지 않는다.

### 4. 역할 → Portfolio 역할별 Resume

`intro.roles`의 선택 링크(예: `portfolioHref`)로 실제 대응하는 페이지를 표시하며, 현재 역할의 패널에 텍스트 링크 또는 소형 CTA를 둔다.

| Profile 역할 | Portfolio 경로 |
|---|---|
| Developer | `/resume/developer` |
| Educator | `/resume/educator` |
| Entrepreneur | `/resume/entrepreneur` |
| Artist | 없음 |

- 두 로케일에서 동일한 역할 ID와 URL 의미를 유지한다. Portfolio는 단일 언어다.
- 현재 역할 탭/자동 순환 구조를 유지하되 링크의 hover·focus 상태에서 활성 역할 및 연결 목적지가 클릭 도중 바뀌지 않게 한다. 탭과 링크의 접근성 역할을 섞지 않는다.
- Portfolio의 실제 역할 페이지 및 root → `/resume` 동작을 확인한 뒤 공개한다. Hero/GNB 정비를 그 배포에 종속시키지 않는다.

### 5. History → Portfolio 상세

- 현재 공개된 동일 기록이 존재하는 경우에만 IA의 실제 `publicId` 기반 `/projects/[publicId]`, `/teaching/[publicId]`, 필요 시 `/activities/[publicId]` 등 해당 원본의 상세로 연결한다. fixture ID나 제목 기반 추측으로 URL을 만들지 않는다.
- 현재 History의 GBSA AI 교육은 교육활동 대응 후보이다. SeSAC 강동지점은 참여 교육(`kind: course`) 기록이므로 Teaching 수행 기록으로 자동 분류하지 않는다.
- 먼저 카드 ID, 대상 공개 기록의 종류·publicId·URL 및 기존 href를 대응표로 확정한다. 기존 산출물 사이트 링크가 유효하면 보존하며, 상세와 외부 사이트 양쪽이 필요한 카드의 진입점/우선순위는 사용자 확인 후 결정한다. 기존 `work`의 필수 href 계약 보존 여부를 함께 확인한다.
- 폐기된 AI 챗봇을 나타내는 `portfolio-chatbot` 카드 및 최신 이력은 사실·시점·이미지·연결 대상이 확인된 범위만 정비한다. 미확정 항목은 기존 동작을 유지하고 결정 대기로 남긴다.
- 링크 검사: 로케일 간 ID 대응, URL 형식·목표 도메인·허용된 공개 경로를 정적 검증한다. 배포 대상에서 예상 상세 콘텐츠를 열어 publicId와 공개 여부를 확인한다. HTTP 200만으로 성공으로 보지 않는다. 미공개·삭제·404·점검 페이지인 경우 대상 링크를 활성화하지 않는다. 외부 네트워크 검사 때문에 Profile의 일반 빌드가 불안정해지지 않도록 배포/검수 Gate로 분리한다.

## Ownership & Boundaries

| Responsibility / guarantee | Owner (dimension) | Authority / public contract | Consumer / adapter boundary |
|---|---|---|---|
| Hero 관찰 및 GNB 표시 | `App` 합성 + 공통 viewport 관찰 메커니즘(기존 `useInView` 활용 여부는 실행 시 확인) | Frontend conventions, 기존 `#opening` ID | `Nav`는 표시 상태 소비, Opening은 대상 제공; 독립 스크롤 상태 중복 금지 |
| 오프닝 완료/Replay 및 최종 표시 | `OpeningScene`(상태), `FinalTitleBands`(제목 표시), 최종 Hero(표현) | 기존 opening phase/timeline 및 제목 완료 계약 | App/GNB는 오프닝 세부 타이밍을 알지 않음 |
| 연락/언어 | `App`(기존 모달 상태), `src/content` 및 entry(URL/locale) | ContactModal, `ProfileContent`, 기존 KO·EN 경로 | Hero·Nav·Connect가 같은 연락 콜백과 언어 계약을 소비; 별도 모달/번역 저장 없음 |
| 포스터 좌표/전경 정합 | `bandLayout`(좌표), `OpeningScene`의 최종 포스터 표현, Asset 생성 경계 | 기존 사진 합성 및 3단 배치 | 포인터 입력은 표현에만 전달; 이미지가 없는 경우 정적 fallback |
| 역할별 및 상세 링크 | `src/content`(Profile 정적 링크), Portfolio(공개 URL·ID·공개 상태) | IA·공개 Surface, `ProfileContent` | Intro/History는 승인된 링크 소비; Profile이 Portfolio 조회·ID 생성 책임을 갖지 않음 |

Open ownership questions: viewport 관찰의 기존 훅 적합성, 제목 종료 신호의 API, 새 Asset을 기존 생성기에 포함할 방식, History에서 두 진입점이 필요한 경우 카드 표현 계약은 실제 코드/Asset 및 승인된 대응표로 확인한다.

## Tasks

- [ ] **T01 — Hero/GNB 경계 및 연락·언어 제어**
  - 결과: Hero 교차 여부 기반 GNB, 첫 화면 즉시 연락/언어, 기존 App 모달·로케일 계약 공유.
  - 범위: `App.tsx`, `Nav.tsx`, viewport 관찰, 접근성/접촉 제어. 기존 Nav 디자인·scroll spy 유지.
  - 선행 조건: 없음. Ownership & Boundaries에 맞게 상태의 단일 소유와 소비 경계 확인.
  - 검증: 아래 Profile 공통 검사 + 브라우저에서 초기 진입·앵커·스크롤 복원·상하 왕복·Tab·연락 모달·언어·reduced motion.
- [ ] **T02 — 오프닝 이후 편집형 Hero 레이아웃**
  - 결과: 기존 오프닝·제목 종료 → 반응형 Hero 전환, 연락 주 CTA와 Portfolio 연결, Replay/ScrollHint 및 예외 상태 유지.
  - 범위: `OpeningScene`, `FinalTitleBands` 완료 경계, Hero 레이아웃 및 콘텐츠 ko/en. T01의 연락·언어를 재사용한다.
  - 선행 조건: T01 제어/상태 계약. 전경 Asset 없이 기존 포스터로 진행 가능.
  - 검증: Profile 공통 검사 + 320/390/768/1280px 이상, 짧은 높이와 가로 화면, 정상/실패/축소 모션/Replay/빠른 스크롤, 포커스 복원, 프리렌더·hydration.
- [ ] **T03 — 역할별 Resume 직접 진입**
  - 결과: 역할별 선택 링크, Artist 생략, 자동 순환 중 안정적 조작.
  - 범위: `ProfileIntroRole`, ko/en JSON, Intro 역할 패널/순환 제어 및 검증.
  - 선행 조건: 실제 대응 역할 URL 확인; 공개 활성화는 Portfolio 배포 이후. T01/T02/T05와 UI 작업은 분리 가능하나 공유 콘텐츠 파일의 수정은 조율한다.
  - 검증: Profile 공통 검사 + 역할 매핑 및 Artist 미노출, hover/focus·키보드 조작, 양쪽 로케일 및 실제 대상 화면.
- [ ] **T04 — History 직접 진입 및 콘텐츠 정비**
  - 결과: 동일한 공개 기록으로 연결, 기존 외부 링크 보존, 확인된 챗봇 카드/이력 정비 및 배포 링크 검증.
  - 범위: ko/en History, 필요한 경우 카드 링크 계약, 로케일/링크 검증.
  - 선행 조건: 사용자 검수된 대응표 및 챗봇/최신 이력 내용·Asset; 실제 공개 상세 배포. T03과 공유 콘텐츠 수정 조율.
  - 검증: Profile 공통 검사 + 정적 링크 계약, 공개 대상 실데이터·정확한 상세 및 404/비공개 처리.
- [ ] **T05 — 최종 포스터 전경 및 포인터 반응**
  - 결과: 원본 3단 구성과 얼굴 보존, 구분선 앞 스마트폰의 자연스러운 연속, 제한된 parallax 및 정적 fallback.
  - 범위: 최종 포스터 표현, 마스크·변환, 제공된 투명 Asset과 필요한 생성 처리. 오프닝 찢김 렌더러 및 눈동자에는 변경 없음.
  - 선행 조건: T02 최종 포스터/레이아웃 계약, 제공 Asset 검수. 필요 시 효과 없이 T02 공개 가능.
  - 검증: Profile 공통 검사 + 원본/중립/커서 극점/리사이즈/이탈의 실제 스크린샷 비교, 경계·기울기·고스트·프레임·타이틀 확인, touch/reduced motion 및 이벤트 정리.
- [ ] **T06 — 통합 검증 및 문서 정합**
  - 결과: 각 착수 가능한 Task의 통합 회귀 확인 및 잔여 Gate 기록. 확정된 Hero/Portfolio 보조 진입과 History 실제 상세 유형은 IA에 필요한 범위만 반영한다. 새로운 소유/지속 규칙이 생기면 해당 Product/Dev SSOT를 코드와 함께 정비한다.
  - 범위: Profile 통합, 기존 Portfolio 복귀 링크 확인(Resume 외부 링크 모음; Header/Footer 추가 없음), 두 로케일 출력·접근성·성능, 변경된 문서.
  - 선행 조건: T01/T02, 해당 배포에 포함되는 T03~T05. 미완료된 공급/Asset Gate는 별도 기록하고 Task를 완료로 표시하지 않는다.
  - 검증: 전체 Profile 공통 검사, 아래 통합 Acceptance, 실제 Profile/Portfolio 연결 확인, 변경 Markdown 링크·SSOT 일치 검증.

### Profile 공통 검사

저장소 루트에서 현행 명령을 실행한다. 필요 시 `pnpm install`(Development의 Node/pnpm 조건 준수).

- `npm run typecheck:profile`
- `npm run test:profile`
- `npm run build:profile`
- 실제 브라우저 확인: KO/EN 프리렌더→hydration, 위 Task별 UI/키보드/포인터 조건. 기존 `apps/profile/tests`의 localization/contactLoading/openingImages/finalTitleImages/historyRender 등 관련 회귀는 뒷받침하되 시각 합성·레이아웃은 테스트 결과만으로 통과 판정하지 않는다.

## Acceptance

- [ ] 첫 화면에서 애니메이션 종료나 스크롤 없이 연락 모달을 열 수 있다. 최종 Hero에서도 명시적 텍스트 CTA로 연락할 수 있고 동일한 모달/포커스 계약을 지킨다.
- [ ] Hero가 보이는 동안 GNB가 숨고 조작되지 않는다. 벗어나면 다시 접근 가능하다. 직접 섹션 진입, 되돌아오기, 키보드 이용이 정상이다.
- [ ] 기존 명화 찢김과 3단 포스터·타이틀이 유지되고, 제목 연출 종료 후 좌우 또는 상하의 최종 Hero가 나타난다. 좁고 낮은 화면에서 연락·Portfolio·언어·Replay·ScrollHint가 잘리지 않는다.
- [ ] 최초/최종/Replay/예외 상태에서 연락·언어를 이용할 수 있다. 양측 로케일의 프리렌더 출력·hydration에 문제가 없다.
- [ ] Connect의 전체 링크 및 Footer는 기존 역할을 유지한다. Portfolio의 Profile 복귀는 기존 Resume 링크로 제공한다.
- [ ] 새 전경을 적용한 상태에서 원본 얼굴·3단 비율·타이틀 순서·편집선이 보존되며, 폰과 손의 경계·각도가 자연스럽게 이어진다. 움직임 중에도 중복·변형이 없고 이탈·터치·reduced motion·Asset 실패에서는 적절한 정적 상태를 제공한다.
- [ ] 역할 세 개와 대응이 확인된 History 카드의 링크가 실제 공개 Portfolio 페이지로 이동한다. Artist 및 미확정 링크는 노출하지 않는다. 기존 유효 링크를 잃지 않는다.
- [ ] 해당 교체·추가 Asset의 전송 크기와 디코드/렌더 부담을 측정하고 기존 오프닝 및 모바일 성능에 유의미한 회귀가 없음을 확인한다. 부족한 증거를 명시한다.
- [ ] 실행된 검사·브라우저 증거·공개 링크 검증 결과와 미충족 항목을 기록한다. 완료 판정은 실행 이후에 한다.

## 증거 및 잔여 작업

- 2026-12-19: 원격 기준선 `4b73edd2`의 관련 Profile 코드, 기존 Brief, IA/Surface, E22/E26, Dev 및 루트 명령을 읽어 설계·작업 범위를 갱신했다.
- 실행한 구현/테스트/빌드/브라우저 검증: 없음(Brief 작성 단계). Tasks와 Acceptance는 모두 미완료이다.
- 실제 컷아웃 Asset은 이번 Brief 커밋에 포함하지 않는다. 적용 전 원본과 보정본의 알파·각도·정규화 좌표·합성 결과를 검증한다.
- Portfolio 상세 연결과 최신 이력 및 폐기 챗봇 카드의 구체 내용은 공개 데이터·사용자 확인을 기다린다. Hero/GNB 개선은 해당 Gate와 무관하게 진행할 수 있다.
- 2026-12-24 (`feat/profile-hero-entry`, 기준 dev `aa9eb17`): T01·T02·T05 구현.
  - T01: `useElementInViewport('opening')`로 Hero 교차 여부를 보고 `Nav`에 `isHidden`(이동·`inert`)을 넘긴다. 초기값은 숨김이며 hydration 직전 측정으로 앵커·복원 위치에서 바로 보인다. 숨김 시 Nav 안의 포커스는 `[data-contact-entry]` 중 사용 가능한 Hero 진입점으로 옮긴다. Hero 상단에 `LanguageSwitch`·`ContactIconButton`(Nav와 공용)을 둔다. 연락 모달을 닫으면 연 제어로, 사라졌으면 사용 가능한 연락 진입점으로 포커스를 돌린다.
  - T02: `FinalTitleBands`의 `onComplete`(하단 제목 표시 시점)를 최종 Hero 신호로 쓴다. 넓은 화면(`hero-wide`: 가로 방향, 폭 640px 이상)은 포스터를 왼쪽으로 옮기고(Motion `layout`) 오른쪽에 역할 라벨·이름·기존 소개 문장·연락하기·Portfolio를 둔다. 좁은 화면은 처음부터 소개 공간을 확보한 채 위아래로 쌓는다. 오프닝을 스크롤로 벗어나면 제목 지연 없이, reduced motion은 처음부터 최종 배치다. 최종 상태에서 상단 메일 아이콘은 연락하기 CTA로 넘긴다.
  - T05: 사용자가 준 `hero-hand-phone.png`(1254², 알파 있음, 레포의 파일과 동일)에서 두 번째 구분선 주변 행만 `hero-foreground-strip.webp`(3.7 kB, `scripts/build-hero-foreground.mjs`)로 잘라 구분선 영역에만 보인다. 전체를 덮으면 소매가 하단 제목 `JUN`을 가려 쓰지 않는다. 최종 Hero·마우스에서만 커서 위치를 CSS 변수로 넘겨 밴드 내부와 전경을 cqw 단위로 이동한다. 전경은 하단 밴드와 같은 이동·배율·기준점을 쓴다. 터치·reduced motion·최종 전·Replay에서는 정지.
  - 실행: `npm run typecheck:profile`, `npm run test:profile`(51 통과, `tests/heroEntry.test.mjs` 추가), `npm run build:profile` 통과. sharp 합성으로 커서 양 끝(±1)에서 빈 가장자리 없음과 전경·하단 밴드 정합을 확인했다.
  - 미검증: 실제 브라우저(작업 환경에서 브라우저를 띄울 수 없었다). 320/390/768/1280px 이상·짧은 높이·가로 화면 배치, 전환 애니메이션, 키보드·포커스, 커서 반응의 실제 모습은 사용자 확인이 필요하다. 그 전까지 T01·T02·T05 체크박스는 열어 둔다.
- 2026-12-24 사용자 피드백 반영(`fix/profile-hero-depth-single-plane`): 띠마다 다른 양으로 움직여 세 조각으로 보이던 커서 반응을, 사진·합성 타이틀·손/폰 전경이 한 장처럼 같은 양으로 좌우 이동하도록 바꿨다(흰 구분선·프레임 고정). 가운데 띠는 위아래 여백 행이 없어 세로 이동은 넣지 않았다. 사용자가 의도한 분리 레이어(YAMANG 글자 → 인물 → 흰 선 → 손 → 이정준 글자)는 인물 컷아웃·인물 없는 배경판·두 글자 투명 이미지가 준비되면 진행한다. 같은 소개(인사말과 "저는 …" 문장)가 Hero와 Intro에 두 번 나와 Intro의 인사말을 없앴고, Hero 이름을 페이지의 유일한 `h1`로 삼았다(`intro.greeting`, `intro.nameSuffix` 콘텐츠 제거).
