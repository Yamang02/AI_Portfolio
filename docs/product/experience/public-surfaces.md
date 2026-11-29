# Public Portfolio — Surface Definition

상태: 2026-11-29 합의 기반. Series List/Detail의 세부 구성은 제안 상태로 구분한다. 정보 영역 및 사용자 동작을 정의하며 구체적인 화면 배치, 디자인 토큰, 반응형 breakpoint, 컴포넌트, 노출 개수 및 물리 URL은 확정하지 않는다.

탐색 위계는 [IA](./ia.md), Navigation 및 복귀 정책은 [Flow](./flow.md), 공개 및 발행 기준은 [Behavior](../behavior.md)와 [Constraints](../constraints.md)를 따른다.

## 1. Public Shell

| 영역 | 정보 및 동작 |
|---|---|
| Header | Portfolio Identity, Home / Resume / Projects / Teaching / Writing, 별도 Profile 진입점 |
| Main | 현재 Surface |
| Footer | 저작권, 주요 외부 링크 |

모든 공개 Surface에 동일한 Header를 제공한다. Sticky 방식으로 유지하고 스크롤 방향에 따른 자동 숨김은 제공하지 않는다. 현재 탐색 영역을 표시하며 상세에서도 상위 영역 활성 상태를 유지한다. 모바일은 동일한 탐색 위계를 갖는다. 전역 검색은 제공하지 않는다. Activity/Event의 독립 L1은 없다.

## 2. Home

고정 정보 영역 순서: Summary → Featured Projects → Featured Teaching → Featured Writing → Recent.

- Summary: 전문 분야, 주요 소개 및 Resume 진입점. Resume Summary와 독립.
- Featured: 유형별 수동 선정·정렬. 항목이 없는 영역은 숨기며 해당 콘텐츠 전체 목록 및 상세로 연결한다.
- Recent: 공개 Project/Teaching/Writing을 최초 발행일 내림차순으로 혼합 표시하며 상세로 연결한다.
- Admin Settings는 Summary와 Featured 구성만 관리한다. Recent는 자동 집계한다.

## 3. Resume

| 영역 | 정보 및 동작 |
|---|---|
| Fixed Region | 이름, 캐릭터 이미지, 전문 분야·직함, Summary, 선택된 외부 링크 |
| Configurable Region | 관리자가 구성한 이력·역량 섹션, 그룹 및 표시 항목 |
| Anchor Navigation | 실제 노출된 섹션명과 순서를 자동 반영 |

공개 Resume에는 실제 사진 및 이메일·전화번호를 노출하지 않는다. 출력용 Preset의 이미지 유형과 연락처 정책은 [Behavior](../behavior.md#resume)를 따른다. Project, Teaching, Activity 등의 공개 상세로 이동할 수 있다. Skill/Technology 선택은 관련 필터 목록으로 연결한다(대상 목록 선택 규칙은 후속 설계). 공개 항목 없는 섹션은 숨긴다. Session, 검색, 필터, 사용자 정렬, PDF 다운로드를 제공하지 않는다.

## 4. Project List

| 영역 | 정보 및 동작 |
|---|---|
| Header | 페이지 제목 및 소개 |
| Search | 프로젝트명, Summary |
| Filter | Skill, Technology |
| Sort | 관리자 지정(기본), 최근 수행, 최근 발행 |
| Project Card | 대표 이미지, 제목, Summary, 수행 기간, 진행 상태, 주요 Technology |

Grid 기반 Card View만 제공한다. 대표 이미지가 없으면 공통 Placeholder를 사용한다. 카드 전체는 상세 진입점이다. 복수 필터 및 해제는 공통 Flow를 따른다. 선택적 정보가 없으면 숨기며 Featured 여부는 표시하지 않는다.

## 5. Project Detail

연속적인 문서형 Surface이며 정보 영역을 탭으로 분리하지 않는다.

| 영역 | 정보 |
|---|---|
| Header | 제목, Summary, 대표 이미지 |
| Metadata | 수행 기간, 진행 상태, 참여 형태, 역할, 개인 기여 |
| Skill & Technology | 발휘한 역량 및 사용 기술 |
| Links | Repository, 배포 사이트, 기타 결과물 |
| Overview | Markdown 소개 |
| Related Content | 관련 Project, Writing (유형별 구분) |

선택적 정보가 없는 영역은 숨긴다. Skill/Technology는 필터가 적용된 Project List로 연결한다. 외부 링크는 새 탭에서 열며 Overview 이미지 확대 및 Heading 기반 자동 목차를 제공한다. Back to List는 공통 Flow를 따른다.

## 6. Teaching List

| 영역 | 정보 및 동작 |
|---|---|
| Header | 페이지 제목만 표시 |
| Search | 활동명, Summary, 기관명 |
| Filter | Skill, Technology, Tag, Teaching Type, 수행 연도, Organization |
| Sort | 최근 수행(기본), 오래된 수행 |
| Teaching Card | 활동명, 교육 유형, 기관, 수행 기간, 역할, 주요 수행 실적 |

교육 철학·활동 소개 전용 영역은 두지 않는다. 이미지에 의존하지 않는 세로형 Card List로 구성한다. 카드 전체는 상세 진입점이다. 검색 및 필터 조작은 Project List와 동일하다. 공개 설정 및 기록 여부에 따라 수행 횟수·누적 시간을 표시한다. 개별 Session은 노출하지 않고 선택적 정보는 없으면 숨긴다.

## 7. Teaching Detail

| 영역 | 정보 |
|---|---|
| Header | 활동명, Teaching Type, Summary |
| Metadata | 관련 기관, 수행 기간, 참여 역할 |
| Performance | 수행 횟수, 누적 수행 시간 |
| Skill & Technology | 활용 역량 및 기술 |
| Overview | 교육 내용, 수행 방식, 주요 성과 |
| Sessions | 실제 수행 기록의 커리큘럼형 Timeline |
| Related Content | 관련 Project, Writing, Event |

공개 가능한 정보와 기록된 실적만 표시하며 정보 없는 영역은 숨긴다. 담당자 및 정산은 노출하지 않는다.

Sessions는 수행일 오름차순으로 표시하고 회차 번호를 자동 부여한다. 수행일, 주제 및 간략한 수행 내용을 기본 표시한다. Accordion 확장 시 상세 내용, 결과, 회고 및 공개 가능한 관련 자료를 제공한다. 단일 Session에도 동일한 표현을 사용하며 독립 상세 페이지는 없다. 공개 목록의 회차 번호와 비공개 Session 처리의 세부 방식은 후속 설계한다. 실제 수행 사실만 표현하며 예정 커리큘럼, 계획 대비 비교는 제공하지 않는다.

## 8. Activity Detail / Event Detail

| 영역 | Activity Detail | Event Detail |
|---|---|---|
| Header | 활동명, 활동 유형 | 행사명 |
| Metadata | 기관, 기간, 역할 | 기관, 개최 기간 |
| Overview | 활동 내용 및 성과 | 행사 소개 |
| Performance | 수행 횟수, 누적 시간 | 없음 |
| Sessions | 일반 수행 기록 Timeline | 없음 |
| Related Content | Project, Writing, Event | Teaching, Activity, 관련 Event |

Activity는 Teaching과 공통 정보 구조를 사용한다. Event의 관련 활동은 유형별 구분하며 자체 실적은 집계하지 않는다. 정보가 없는 영역은 숨긴다. 독립 목록은 없으며 기존 진입 문맥으로 복귀하는 Back을 제공한다.

## 9. Writing List

| 영역 | 정보 및 동작 |
|---|---|
| Header | 페이지 제목 |
| Tabs | All Writings / Series |
| Search | 제목, 본문 |
| Filter | Writing Type, Technology, Tag, Series |
| Sort | 최근 발행(기본), 오래된 발행 |
| Writing Card | 유형, 제목, Summary, 최초 발행일, 주요 분류, Series 소속 여부 |

텍스트 중심 세로형 List View를 사용한다. Article, Dev Log, Essay, Note는 공통 목록에서 탐색하며 유형은 텍스트 라벨로 표시한다. 제목 없는 Note는 본문 일부를 대표 정보로 사용한다. Summary 없는 글은 본문 일부를 표시한다. 대표 이미지와 조회수는 목록에서 제외한다.

## 10. Writing Detail

| 영역 | 정보 및 동작 |
|---|---|
| Header | Writing Type, 제목, 최초 발행일 |
| Classification | Technology, Tag; 필터 목록으로 연결 |
| Body | Markdown 본문, 이미지 확대, 코드 복사 |
| Table of Contents | Heading 기반 자동 목차; Heading 없으면 숨김 |
| Series Navigation | 소속 Series, 진입 Series 문맥의 이전/다음 글 |
| Related Content | 관련 Project, Writing |

Writing Type과 무관하게 공통 문서형 Surface를 사용한다. 제목 없는 Note는 본문부터 표시한다. 직접 진입 시 소속 Series만 표시하고 임의의 이전/다음 글은 정하지 않는다. 댓글, 좋아요, 공개 조회수는 제공하지 않는다.

## 11. Series List / Detail — 세부 제안

Series 탭, 상세 탐색, 관리자 지정 순서, 복수 Series 소속 및 Series 문맥 유지 자체는 이미 합의된 IA/Domain을 따른다. 아래 추가 표현 정책은 최종 제안으로 기록하며 별도 명시 승인 전까지 확정 정책으로 간주하지 않는다.

| 영역 | Series List | Series Detail |
|---|---|---|
| Header | Series 탭 | Series 제목 및 소개 |
| 대표 이미지 | 선택 | 선택 |
| 정보 | 제목, Summary, 공개 글 수 | 소속 Writing 목록 |
| 정렬 | 관리자 지정 | Series 내 지정 순서 |
| 표현 | Grid Card View | 순서 번호가 있는 세로형 List |

공개 Writing만 표시·집계한다. 공개 글 없는 Series는 공개 목록에서 숨긴다. Series 자체의 검색·필터·정렬 조작은 제공하지 않는다. Writing 선택 시 해당 Series 문맥을 유지한다.

## 12. 후속 설계

Admin의 상세 Surface 및 Flow, 구체적인 레이아웃과 시각적 표현은 별도 문서에서 다룬다. 본 문서는 기존 제품 구현 상태를 기술하지 않는다.
