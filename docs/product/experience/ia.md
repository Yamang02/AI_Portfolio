# Information Architecture

상태: 2026-11-29 합의를 [Portfolio 리디자인 Brief](../../workflow/briefs/2026-12-13-public-portfolio-redesign.md)(2026-12-13~14 결정)로 개정했다. 컴포넌트와 화면 배치는 미확정이다. 물리 URL은 2026-12-16 확정했다(아래 "물리 URL"). 기존 공개 URL 보존과 리다이렉트는 [Product Review](../../workflow/product-review.md) 공개 후속 Gate다.

## 공개 Portfolio

실선은 탐색 위계, 점선은 보조 진입을 나타낸다. 노드는 논리 Surface다.

```mermaid
flowchart TD
    Profile["Profile · Personal Hub"] --> Portfolio["Portfolio"]
    Portfolio --> Resume["Resume"]
    Portfolio --> Projects["Projects · List"]
    Portfolio --> Teaching["Teaching · List"]
    Portfolio --> Writing["Writing · List"]
    Resume --> RT["활동 이력 (기본)"]
    Resume --> RR["역할별 페이지 · Developer / Educator / Entrepreneur"]
    Projects --> PD["Project Detail"]
    Teaching --> TD["Teaching Detail"]
    TD --> Sessions["Sessions · Inline Accordion"]
    Writing --> WD["Writing Detail"]
    Writing -. 연재 선택 .-> SD["Series Detail · 연재를 고른 목록"]
    SD --> WD
    Profile -. Connect .-> RT
    Profile -. 역할 .-> RR
    Profile -. History .-> PD
    Profile -. History .-> TD
    Resume -.-> AD["Activity Detail"]
    Resume -.-> EM["Event · 모달"]
    TD -.-> EM
    AD -.-> EM
    EM -.-> TD
    EM -.-> AD
```

Portfolio에는 Home을 두지 않는다. 첫 주소 `/`는 `/resume`(활동 이력)으로 영구 리다이렉트한다. Profile은 목적별 페이지에 직접 연결한다. Profile의 역할은 역할별 Resume로, History 카드는 같은 기록의 상세로, Connect의 Portfolio 링크는 `/`로 간다. 구체 연결은 [Profile 진입 개선 Brief](../../workflow/briefs/2026-12-14-profile-entry-improvement.md)를 따른다.

| L1 | 하위 탐색 및 역할 |
|---|---|
| Resume | 활동 이력(기본, `/resume`), 역할별 페이지(`/resume/developer`·`/resume/educator`·`/resume/entrepreneur`) |
| Projects | List → Detail |
| Teaching | List → Detail → 공개 Session 펼쳐 보기 |
| Writing | List(연재·유형 분류) → Detail. 연재를 고른 목록이 Series Detail이다. 별도 탭은 없다. |

역할 이름은 Profile 사이트의 역할 이름을 따른다. Profile의 Artist에 해당하는 Portfolio 페이지는 없다.

### 물리 URL

2026-12-16 확정. `publicId`는 [조회 계약](../../dev/database-schema-contract.md)의 text `public_id`다.

| Surface | URL |
|---|---|
| Resume | `/resume`, `/resume/developer`, `/resume/educator`, `/resume/entrepreneur` |
| Projects | `/projects`, `/projects/[publicId]` |
| Teaching | `/teaching`, `/teaching/[publicId]` |
| Activity | `/activities/[publicId]`(목록 없음) |
| Writing | `/writing`, `/writing/[publicId]`. Series Detail은 `/writing?series=<publicId>` |
| Event | `/events/[publicId]`. 앱 안에서 열면 현재 페이지 위 모달, 직접 진입은 단독 페이지 |

Activity Detail은 Resume와 관련 콘텐츠에서 접근하며 독립 목록/L1은 없다. Event는 페이지가 아니라 URL을 가진 모달로 연다. 진입점은 Teaching·Activity 상세 머리의 행사명과 Resume의 행사 묶음 제목이다. 링크로 직접 들어오면 같은 내용을 단독 페이지로 보인다. 명시적으로 연결된 공개 콘텐츠는 양방향 탐색을 지원하며 관계가 없으면 관련 영역을 생략한다. 상세 직접 진입을 지원한다.

| 출발 | 관련 탐색 |
|---|---|
| Project | Project, Writing |
| Teaching / Activity | Project, Writing (Event는 머리의 행사명으로 연결) |
| Event 모달 | Teaching, Activity, 관련 Event |
| Writing | Project, Writing, 소속 Series |
| Resume | 선택된 원본 이력·콘텐츠, 행사 묶음 → Event 모달 |

## 목록 탐색

| 목록 | 분류 패널 | 필터 | 기본 정렬 | 추가 정렬 |
|---|---|---|---|---|
| Projects | 없음 | 참여 형태, 진행 상태, Technology | 관리자 지정 | 최근 수행, 최근 발행 |
| Teaching | Teaching Type(여러 개 선택) | 수행 연도, Organization, 역할 | 최근 수행 | 오래된 수행 |
| Writing | Series(하나 선택), Writing Type(여러 개 선택) | 발행 연도, Technology, Tag | 최근 발행. Series를 고르면 Series 내 지정 순서 | 오래된 발행 |
| Resume | — | — | 관리자 구성 | 없음 |

목록 끝 처리는 쌓이는 양에 따라 다르다(2026-12-17 사용자 결정, 2026-12-16의 "세 목록 더 보기" 결정을 바꾼다). Projects는 조건에 맞는 전부를 한 번에 보인다. Teaching은 "더 보기"로 24건씩 이어 붙인다. Writing은 페이지당 12건의 번호 페이지다. 무한 스크롤은 두지 않는다(푸터의 사업자 정보에 언제나 닿아야 한다). 동작은 [Flow](./flow.md).

분류 독립 페이지는 제공하지 않는다. 상세의 분류를 선택하면 해당 조건이 적용된 목록으로 이동한다. Public은 Featured를 쓰지 않는다. Projects의 대표 작업은 관리자 지정 기본 정렬로 드러난다.
