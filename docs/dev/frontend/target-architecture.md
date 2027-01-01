# Target Frontend Architecture

상태: 2026-11-29 사용자 합의 기반의 목표 정책. 구현 또는 라이브러리 호환성 검증 완료를 의미하지 않는다. 상위 [Target Architecture](../target-architecture.md)의 Repository/Runtime 경계를 따른다.

## 1. 구조화 원칙

Public Web은 Feature-first를 기반으로 FSD(Feature-Sliced Design)의 계층 및 단방향 의존성 규칙을 차용한다. 엄격한 FSD 전체 구조를 강제하지 않는다. 필요한 계층만 구성하며 별도의 실행 Framework를 도입하지 않는다.

| 계층 | 책임 |
|---|---|
| App | 초기화, Routing, Provider, 전역 Shell 조립 |
| Pages | 페이지 구성 및 데이터/기능 연결 |
| Widgets | 독립적인 복합 UI 영역 |
| Features | 검색, 편집, 발행 등 사용자 행동 |
| Entities | 도메인별 표현과 데이터 모델 |
| Shared | 범용 기술 자산, API Client, Layout, 공통 UI |

```mermaid
flowchart TD
    A[App] --> P[Pages]
    P --> W[Widgets]
    W --> F[Features]
    F --> E[Entities]
    E --> S[Shared]
    S --> Y[YamangDesign]
```

화살표는 허용되는 의존 방향을 나타낸다. 상위에서 하위로 직접 참조할 수 있으며 모든 중간 계층을 통과할 필요는 없다. 역방향 의존을 금지한다. 독립 Slice 간 결합을 최소화하고 상위 Composition에서 조합한다. Shared는 제품 도메인 정책을 소유하지 않는다. Profile은 기존 독립 정적 사이트의 복잡도에 맞춰 구성한다.

## 2. Routing / Rendering

| 영역 | Public Web | Profile |
|---|---|---|
| Routing | Next.js App Router | React Router (필요한 경로) |
| Rendering | SSR 중심 / Server Component 기본 | 기존 정적/사전 렌더링 유지 |
| 초기 조회 | Server Fetch / Public API | 기존 정적 데이터 |
| 상호작용 | 필요한 Client Component | React Component |
| Metadata | 서버 생성 | 정적/사전 렌더링 |
| Loading / Error | Route 및 Component Boundary | 필요에 따라 |

Next.js app/은 Routing과 Rendering 진입점이다. Feature-first 내부 페이지 모듈은 Next.js의 Pages Router로 취급되지 않도록 별도 위치를 사용한다. 실제 디렉터리 명칭은 구현 단계에서 정한다. 공개 데이터는 Public API를 통해 조회하며 Next.js에 Domain/DB 접근을 중복 구현하지 않는다. 반응형 Layout만을 이유로 Client Component로 전환하지 않는다. 콘텐츠 변경에 재빌드가 필요하지 않아야 한다. API 및 Next.js Cache의 정합성은 상위 Target Architecture와 Redis 후속 설계에 따른다.

## 3. Responsive Architecture

Profile 및 Public Web은 Mobile First를 기본으로 한다. Public은 모든 지원 화면에서 동일한 콘텐츠에 접근 가능해야 한다. Admin의 Desktop First 및 모바일 지원은 Admin 소유다.

| 책임 계층 | 책임 |
|---|---|
| YamangDesign | Breakpoint Token, Layout Primitive, 기본 반응형 규칙 |
| App Shell | Navigation, Header, Footer, 화면 구조 |
| Page Layout | 콘텐츠 너비, Grid, Sidebar |
| Domain Component | Card, Metadata, Timeline 등의 배치 |
| Content Renderer | Markdown, Table, Code, 이미지, Mermaid의 화면 대응 |

CSS Media Query는 화면 수준 전환, Container Query는 Component 컨테이너 수준 전환에 우선 활용한다. Fluid Layout으로 여백·너비·Typography를 조정한다. Desktop/Mobile 전용 Component Tree 중복을 지양하고 CSS 기반 전환을 우선한다. Touch/Mouse/Keyboard 접근성을 지원한다. Breakpoint 수치와 지원 범위는 제품 및 YamangDesign의 실제 계약을 확인한 후 정한다.

## 4. YamangDesign 공급 경계

YamangDesign은 범용 Design System의 SSOT 및 배포 자산 공급자다. 아래는 목표 공급 계약이며 실제 패키지 구현 또는 특정 Headless UI 라이브러리 번들 제공을 확정하지 않는다. 외부 인터랙션 라이브러리의 통합 및 행동 구현은 소비 제품의 책임이며 YamangDesign은 재사용 가능한 스타일과 규칙을 제공한다.

| YamangDesign 공급 목표 | Portfolio 소유 |
|---|---|
| Color/Typography/Spacing/Radius/Shadow/Z-index Token | 제품 Theme 선택 및 적용 |
| Palette/Style/Theme 적용 규칙 및 Provider | 제품별 Shell/Navigation |
| Breakpoint/Container/Grid/Layout Primitive | 페이지별 구성 및 배치 |
| Button/Input 등 Primitive, Modal/Dropdown/Table 등 범용 UI 자산 | Domain Component 및 Feature |
| Admin Shell/Filter/Pagination/Form 등 범용 Pattern | 제품별 Pattern 조합 |
| Markdown/Code/Callout/Mermaid 범용 표현 자산 | 제품별 공개 Renderer 및 콘텐츠 조합 |
| Focus/Hover/Transition/접근성 규칙 | 제품별 행동·상태·데이터 |

패키지가 준비되기 전에는 Portfolio가 YamangDesign 이름 규칙을 따른 로컬 토큰을 먼저 쓰고 나중에 패키지로 교체한다(2026-12-16 합의, [디자인 시스템 §1](./design-system.md#1-공급-경로)). 공개/Admin Theme 및 Preview 내부 별도 Theme Scope를 지원해야 한다. SSR/Hydration 호환성, React Server/Client 경계, 범용 Renderer 제공 및 패키지 API는 YamangDesign 별도 설계/검증 대상이다. 공개 경험과 Admin Preview에서 동일 제품별 Renderer를 재사용하는 정책은 유지한다.

## 5. State Ownership

| 상태 | 관리 방식 |
|---|---|
| Server State (Public 초기 조회) | Next.js Server Fetch |
| Server State (필요한 Public Client 조회) | TanStack Query |
| Navigation / 목록 검색·필터·정렬 | URL / Search Params |
| Form State | React Hook Form (해당 Form이 있는 경우) |
| Local UI State | React State |
| 여러 Feature에 걸친 Client State | Zustand (필요한 경우) |
| Theme State | YamangDesign Provider |

서버 데이터, Form State 또는 URL State를 전역 Store에 중복 보관하지 않는다. 공개 목록 복귀 시 URL 조건 및 스크롤/로드 범위 복원 요구는 Product Experience를 따른다. Admin 미저장 편집/Preview/발행 내부 구현은 Admin 소유이며 Public Renderer 계약만 제공한다. TanStack Query 및 Next.js의 표준 기능을 우선 사용하고 별도의 범용 상태 실행 체계를 구축하지 않는다.

## 6. API / 구현 원칙

각 Web은 대응 API의 OpenAPI 기반 TypeScript Client를 사용한다. 생성 Client를 수정하거나 모든 호출을 일률적인 자체 Wrapper로 감싸지 않는다. 필요한 도메인 변환, 오류 처리, 인증 및 실행 경계만 명시적으로 구성한다. 서버 전용 설정은 Client 번들에 노출하지 않는다.

### Public API / Fixture 경계

- `shared/api`는 생성 OpenAPI 타입/`openapi-fetch` Client와 server-only 실행·오류 경계를 소유한다. `shared/config`의 `PUBLIC_WEB_DATA_ADAPTER`는 `fixture | api`를 명시하고 기본값은 `api`다. Unit test, fixture Playwright, `dev:mock`은 `fixture`를 명시한다. `dev:frontend`의 로컬 API 연결 기본값과 설정 순서는 [개발 안내](../development.md#local-runtime-boundaries)를 따른다. API mode는 server-only `PUBLIC_API_BASE_URL`의 origin/root URL을 사용하며 `/api/v1`은 요청 경로에 포함한다. `NEXT_PUBLIC_*`로 설정을 공개하지 않고, 생성 파일은 수동 편집하지 않는다.
- 성공 응답은 `code === "SUCCESS"`인 envelope의 `data`만 소비한다. API 오류는 HTTP 상태와 오류 코드를 함께 검증하며, validation/404/rate limit/service unavailable/internal/network/timeout/malformed-envelope를 실제 오류로 전달한다. 404 `NOT_FOUND`만 notFound 경계로 변환한다. API 오류·네트워크 실패를 fixture나 빈 결과로 대체하지 않는다. 
- 서버 조회의 캐시 정책은 `shared/api/client-core.ts` 어댑터만 정한다. 모든 GET은 `shared/cache`의 태그와 300초 수명을 붙여 Next.js fetch 캐시에 저장하고, Admin이 저장·발행 후 `/api/revalidate`로 태그를 만료시킨다. entity와 화면은 `freshness`(`cached | latest`)로 필요만 밝히고 `cache`·`next` 옵션을 직접 쓰지 않는다.
  - `next`는 반드시 `fetch`의 두 번째 인자로 넘긴다. `new Request()`에 넣으면 오류 없이 버려지고, Next.js가 전역 `RequestInit`에 `next`를 선언해 타입 검사로도 드러나지 않는다.
  - 태그는 응답을 소유한 도메인뿐 아니라 응답이 담은 모든 도메인을 포함한다. 새 Public API 경로나 교차 참조를 추가하면 `cache-tags.ts`도 함께 고친다.
  - Admin의 `cache_revalidated` 로그는 신호가 적용됐다는 뜻이며 화면이 갱신됐다는 증거가 아니다. Next.js 버전이나 이 어댑터를 바꾼 배포 뒤에는 글을 수정하고 목록 반영을 직접 확인한다.
- 각 entity adapter는 API DTO를 기존 UI view model에 변환한다. UI에는 생성 타입을 직접 전파하지 않는다. NamedReference는 표시 이름과 필터 ID를 분리하고 ContentReference.publicId로 기존 route를 생성한다. Link label·Period start 누락은 실제 정보만 보이게 변환하고 날짜/ID를 생성하지 않는다. 공용 formatter 및 fixture 호환을 유지한다.
- 목록 query는 문법 검증 후 API에 전달한다. 같은 facet 값은 반복 Query Parameter로 보내고 같은 facet 안은 OR, 서로 다른 facet은 AND로 유지한다. 첫 응답의 total로 화면 page를 clamp하며 요청 하나당 데이터 조회는 최대 10회/1000행, 전체 metadata는 필요 시 `limit=1`로 최대 한 번이다. 테스트에서 이 예산을 확인할 request counter를 노출한다. 필터 없는 metadata는 첫 응답을 재사용한다. partial page나 조회 중 total 변경은 캐시를 건너뛰고 한 번만 다시 읽으며, 그래도 어긋나거나 cap을 초과하면 정상 완료처럼 축약하지 않고 제어된 오류로 처리한다. legacy 이름 링크는 공개 선택지에서 유일하게 일치할 때만 ID로 변환한다. 상한/페이지 제한은 [Read Model](../../contracts/public-read-model.md)을 따른다.
- 역할별 Resume section key 및 대표 Teaching 기관 section key는 Web 설정 한 곳에서 관리한다. TeachingStatistics의 전체 공개 기관과 지정 Resume section을 교집합하여 Resume 저장 순서로 표시한다. 응답에 지정 key가 없으면 대표 기관을 표시하지 않는다. API는 Web 섹션 지정의 소유자가 아니다.

검증된 Framework/Library와 CSS 표준을 우선한다. 실제 요구에 필요한 추상화만 도입한다. 세부 라우트·Slice 목록, 패키지 버전, Breakpoint, 생성 Client 도구, Preview 패키지 및 테스트 구성은 후속 설계와 호환성 검증에서 결정한다.
