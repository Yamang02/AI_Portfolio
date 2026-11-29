# Information Architecture

상태: 2026-11-29 사용자 합의 기준. 물리 URL, 컴포넌트, 화면 배치 미확정.

## 공개 Portfolio

실선은 탐색 위계, 점선은 보조 진입을 나타낸다. 노드는 논리 Surface이며 URL 구조를 확정하지 않는다.

```mermaid
flowchart TD
    Profile["Profile · Personal Hub"] --> Portfolio["Portfolio"]
    Portfolio --> Home["Home"]
    Portfolio --> Resume["Resume"]
    Portfolio --> Projects["Projects · List"]
    Portfolio --> Teaching["Teaching · List"]
    Portfolio --> Writing["Writing"]
    Projects --> PD["Project Detail"]
    Teaching --> TD["Teaching Detail"]
    TD --> Sessions["Sessions · Inline Timeline"]
    Writing --> All["All Writings"]
    Writing --> SL["Series List"]
    All --> WD["Writing Detail"]
    SL --> SD["Series Detail"]
    SD --> WD
    Profile -. 목적별 직접 진입 .-> Resume
    Profile -.-> Projects
    Profile -.-> Teaching
    Profile -.-> Writing
    Resume -.-> AD["Activity Detail"]
    Resume -.-> ED["Event Detail"]
    TD -.-> ED
    AD -.-> ED
    ED -.-> TD
    ED -.-> AD
```


Profile은 목적별 콘텐츠에 직접 연결하며 Portfolio Home을 강제 경유하지 않는다.

| L1 | 하위 탐색 및 역할 |
|---|---|
| Home | 독립 Summary, Featured Projects/Teaching/Writing, Recent |
| Resume | 선별 이력 및 역량 열람 |
| Projects | List → Detail |
| Teaching | List → Detail → 공개 Session 탐색 |
| Writing | All Writings / Series 탭; Writing Detail 및 Series Detail |

Activity Detail 및 Event Detail은 Resume와 관련 콘텐츠에서 접근하며 독립 목록/L1은 없다. 명시적으로 연결된 공개 콘텐츠는 양방향 탐색을 지원하며 관계가 없으면 관련 영역을 생략한다. 상세 직접 진입을 지원한다.

| 출발 | 관련 탐색 |
|---|---|
| Project | Project, Writing |
| Teaching / Activity | Project, Writing, Event |
| Event | Teaching, Activity |
| Writing | Project, Writing, Series |
| Resume | 선택된 원본 이력·콘텐츠 |

## 목록 탐색

| 목록 | 필터 | 기본 정렬 | 추가 정렬 |
|---|---|---|---|
| Projects | Skill, Technology | 관리자 지정 | 최근 수행, 최근 발행 |
| Teaching | Skill, Technology, Tag, Teaching Type, 수행 연도, Organization | 최근 수행 | 오래된 수행 |
| Writing | Technology, Tag, Writing Type, Series | 최근 발행 | 오래된 발행 |
| Series | — | 관리자 지정 | 없음 |
| Resume | — | 관리자 구성 | 없음 |

분류 독립 페이지는 제공하지 않는다. 상세의 분류를 선택하면 해당 조건이 적용된 목록으로 이동한다. Featured는 Home 전용이며 목록 상단 고정에 사용하지 않는다.

## Admin

```mermaid
flowchart LR
    A["Admin"] --> D["Dashboard"]
    A --> C["Content"]
    C --> P["Project"]
    C --> W["Writing"]
    C --> S["Series"]
    A --> K["Career"]
    K --> WE["Work Experience"]
    K --> E["Education"]
    K --> CE["Certification"]
    A --> AC["Activities"]
    AC --> T["Teaching"]
    AC --> AT["Activity"]
    AC --> EV["Event"]
    T --> TS["Sessions"]
    AT --> AS["Sessions"]
    A --> B["Business"]
    B --> O["Organization"]
    O --> CP["Contact Persons"]
    B --> ST["Settlement"]
    T -.-> ST
    AT -.-> ST
    A --> R["Resume"]
    R --> PR["Public Resume"]
    R --> RP["Resume Presets"]
    A --> RE["Resources"]
    RE --> AL["Asset Library"]
    RE --> CL["Skill / Technology / Tag / Teaching Type / Activity Type"]
    A --> AN["Analytics"]
    A --> OP["Operations"]
    A --> SE["Settings"]
    SE --> H["Home"]
    SE --> PI["Personal Information"]
    SE --> ACC["Account"]
```


| L1 | 관리 대상 |
|---|---|
| Dashboard | 최근 콘텐츠·Draft, 최근 활동·월별 수행 횟수/시간, 당월 수령액, 방문자·주요 콘텐츠 조회수, 당월 운영비·전월 대비, 미사용 Asset 개수 및 Library 진입 |
| Content | Project, Writing, Series |
| Career | Work Experience, Education, Certification |
| Activities | Teaching, Activity, Event |
| Business | Organization, Settlement |
| Resume | Public Resume, Resume Presets |
| Resources | Asset, Skill, Technology, Tag, Teaching Type, Activity Type |
| Analytics | GA4 기반 통계 |
| Operations | 운영 비용 |
| Settings | Home 구성, Personal Information, Account/비밀번호 변경 |

Dashboard는 요약과 직접 진입만 제공한다. Session과 담당자는 상위 도메인에서 관리한다. Settlement는 Business와 Teaching/Activity에서 접근한다. Home Summary 및 Featured 선택·정렬은 Settings에서 관리하며 Recent는 자동 집계한다. 공개 Resume 및 Preset 구성은 Resume에서 관리한다.
