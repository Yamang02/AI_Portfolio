# Public Portfolio — Surface Definition

상태: 2026-11-29 합의를 [Portfolio 리디자인 Brief](../../workflow/briefs/2026-12-13-public-portfolio-redesign.md)(2026-12-13~14 결정)로 개정했다. 정보 영역 및 사용자 동작을 정의하며 화면 배치의 세부, 디자인 토큰, 반응형 breakpoint, 컴포넌트, 노출 개수는 확정하지 않는다. 시각 확인은 Brief가 링크하는 와이어프레임 캔버스를 따른다.

탐색 위계는 [IA](./ia.md), Navigation 및 복귀 정책은 [Flow](./flow.md), 공개 및 발행 기준은 [Behavior](../behavior.md)와 [Constraints](../constraints.md)를 따른다.

화면에는 설명하는 문구(집계 기준, 정렬 방식, 안내 문장 등)를 두지 않고 구조와 배치로 의미를 전달한다.

## 1. Public Shell

| 영역 | 정보 및 동작 |
|---|---|
| Header | Portfolio Identity(`/resume`으로 이동), Resume / Projects / Teaching / Writing, 별도 Profile 진입점 |
| Main | 현재 Surface |
| Footer | 저작권, 주요 외부 링크 |

모든 공개 Surface에 동일한 Header를 제공한다. Sticky 방식으로 유지하고 스크롤 방향에 따른 자동 숨김은 제공하지 않는다. 현재 탐색 영역을 표시하며 상세에서도 상위 영역 활성 상태를 유지한다. 모바일은 동일한 탐색 위계를 갖는다. 전역 검색은 제공하지 않는다. Activity의 독립 L1은 없다.

## 2. Home

Home을 두지 않는다. `/`는 `/resume`(활동 이력)으로 영구 리다이렉트한다. 첫인상과 목적별 안내는 Profile 사이트가, 영역 이동은 Header가, 대표 작업 노출은 Projects의 관리자 지정 기본 정렬이 맡는다.

## 3. Resume

공개 Resume 하나를 Public이 재조합해 네 페이지로 보인다. 처음 들어오면 활동 이력을 보인다.

| 페이지 | 경로 | 구성 |
|---|---|---|
| 활동 이력 | `/resume` | 머리, 공개된 원본 전체를 시작 시점 최신순·연도별로 쌓은 연표 |
| Developer | `/resume/developer` | 머리, 개발 경력, 주요 프로젝트(3건, 사용 기술 표시, 전체 보기 → Projects), 학습, 자격·인증 |
| Educator | `/resume/educator` | 머리, 교육 활동(Admin Teaching 섹션의 Group·Event 묶음 그대로, 전체 보기 → Teaching), 교직 경력, 자격·인증 |
| Entrepreneur | `/resume/entrepreneur` | 머리, 프로젝트 목록(왼쪽 썸네일, 이름, Summary), 회사 한 줄과 회사 사이트 연결 |

| 공통 영역 | 정보 및 동작 |
|---|---|
| 머리 | 한 덩어리로 둔다. 캐릭터 이미지, 이름(페이지 h1), 한 줄, 소개 문장, 주요 링크(고스트 아이콘 버튼), 페이지 전환("활동 이력" 링크와 역할 버튼을 구분선으로 나눔). 한 줄·소개 문장은 활동 이력에서 Admin 공개 Resume `headline`·`summary`, 역할 페이지에서 직함(Public 코드)·역할별 고정 소개 문구(Admin)다. 핵심 수치·키워드는 두지 않는다. |
| 연표 행 | 기간, 기록 유형 표시(경력·교육·활동·프로젝트·과정·자격·학력)와 제목(상세가 있으면 링크), 기관·역할 |

- 역할 페이지는 Public 코드의 섹션 ID 연결 표로 공개 Resume 섹션을 골라 담는다. 역할 이름은 Profile 사이트의 역할 이름을 따른다.
- 역량·기술 목록 섹션은 어느 페이지에도 두지 않는다. 기술은 Developer 페이지 프로젝트 기록의 사용 기술로만 보인다.
- 활동 이력에서는 기록마다 어느 역할 페이지에 실렸는지 표시하지 않는다. 특정 역할에 속하지 않는 기록(정규 학력, Activity 등)은 활동 이력에만 나온다.
- 기간은 `YYYY.MM – YYYY.MM`으로 보인다. 종료일이 없으면 `YYYY.MM – 현재`, 시점 하나뿐인 기록(자격 등)은 `YYYY.MM`만 보인다. 정렬은 시작 시점 기준이며, 진행 중인 기록을 따로 모으지 않는다. 역할 페이지의 행도 같은 기간 표기를 쓴다.
- 연표는 연도 제목 아래 행을 쌓으며, 연표 자체의 섹션 제목이나 정렬 규칙 안내 문구를 화면에 두지 않는다.
- 같은 Event에 연결된 활동은 해당 연도 안에서 행사 행 하나(기간, 행사 표시, 행사명) 아래 들여 묶어 보이고, 묶음 제목(행사명)을 선택하면 Event 모달이 열린다. 묶음 규칙은 Admin Resume 구성 규칙을 따른다.
- 공개 Resume에는 실제 사진 및 이메일·전화번호를 노출하지 않는다. 출력용 Preset의 이미지 유형과 연락처 정책은 [Behavior](../behavior.md#resume)를 따른다. Project, Teaching, Activity 등의 공개 상세로 이동할 수 있다. 공개 항목 없는 섹션은 숨긴다. Session, 검색, 필터, 사용자 정렬, PDF 다운로드를 제공하지 않는다.

## 4. Project List

| 영역 | 정보 및 동작 |
|---|---|
| Header | 페이지 제목(h1)만 표시 |
| 컨트롤 상자 | 검색(프로젝트명, Summary), 정렬 팝오버, 필터 아코디언 |
| Filter | 참여 형태(아이콘 배지), 진행 상태, Technology |
| Sort | 관리자 지정(기본), 최근 수행, 최근 발행 |
| 목록 헤더 | 결과 건수, 적용 조건 칩, 전체 초기화 |
| Project Card | 썸네일(왼쪽 위에 참여 형태 아이콘 배지), 수행 기간, 제목, Summary |

Grid 기반 Card View만 제공한다. 분류 사이드 패널은 두지 않는다. 대표 이미지가 없으면 공통 Placeholder를 사용한다. 카드 전체는 상세 진입점이다. 참여 형태 배지는 필터 옵션과 Project Detail 머리에서도 같은 모양을 쓴다. 선택적 정보가 없으면 숨기며 Featured 여부는 표시하지 않는다.

## 5. Project Detail

연속적인 문서형 Surface이며 정보 영역을 탭으로 분리하지 않는다. 영역 순서는 아래와 같다.

| 영역 | 정보 |
|---|---|
| Back to List | 제목 위 "← Projects" |
| Header | 참여 형태 배지, 제목(h1), 메타 행(수행 기간 · 진행 상태 · 역할), 메타 행 오른쪽 끝에 링크(Repository, 배포 사이트 등) 고스트 아이콘 버튼 |
| 대표 이미지 | 있을 때만 |
| Summary | 짧은 대표 소개 |
| Overview | Markdown 소개(무엇을 만들었는가) |
| 기여 | 개인 기여(본인이 무엇을 했는가) |
| 사용 기술 | Technology; 필터가 적용된 Project List로 연결 |
| Related Content | 관련 Project, Writing |
| 목차 패널 | Heading 기반 자동 목차, 접기 가능 |

선택적 정보가 없는 영역은 숨기고 목차에서도 뺀다. 외부 링크는 새 탭에서 열며 Overview 이미지 확대를 제공한다.

## 6. Teaching List

| 영역 | 정보 및 동작 |
|---|---|
| Header | 페이지 제목(h1)만 표시 |
| 요약 문장 | 컨트롤 상자 위 한 줄: "기관 A, 기관 B, 기관 C 외 N곳에서 강의 · 워크숍 · 멘토링으로 누적 N회 · N시간 YYYY.MM.DD 기준" |
| 분류 패널 | Teaching Type(여러 개 선택) |
| 컨트롤 상자 | 검색(과정명, 기관명), 정렬 팝오버, 필터 아코디언 |
| Filter | 수행 연도, Organization, 역할 |
| Sort | 최근 수행(기본), 오래된 수행 |
| 목록 헤더 | 결과 건수, 적용 조건 칩, 전체 초기화 |
| Teaching 표 | 기간, 기관, 과정명(옆에 Teaching Type, 상세로 연결), 역할, 회차, 시간 |

- 표는 연도별로 묶는다. 기관이 여럿이면 첫 연결 기관과 "외 N곳"을 보인다. 미기록 수치는 비워 둔다. 교육 대상 열은 두지 않는다.
- 좁은 화면에서는 표 대신 연도별로 묶은 세 줄 행으로 보인다: 1줄 기간(왼쪽)과 회차 · 시간(오른쪽), 2줄 과정명과 Teaching Type, 3줄 기관 · 역할. 미기록 값은 그 값만 빠진다. 가로 스크롤 표는 쓰지 않는다. 열 이름은 접근성 텍스트로 유지한다. 전환 폭은 디자인 단계에서 정한다.
- Teaching Type은 분류 패널에서 고르므로 필터 아코디언에는 두지 않는다. 좁은 화면에서는 컨트롤 행의 분류 버튼으로 연다.
- 요약 문장은 필터와 무관한 전체 기간 누적이다. 기관은 공개 Resume Organization 섹션에서 고른 기관을 보이고 나머지는 "외 N곳"(공개 Teaching에 연결된 서로 다른 기관 수 기준)으로 보인다. 활동 형태는 공개 Teaching의 Teaching Type 중 사용된 것이다. 회차·시간은 Admin이 산출한 Teaching별 공개 실적만 더하고 미기록·비공개 값은 제외한다. Activity는 제외한다. 기준일은 집계를 계산한 시각이다.
- 교육 철학·활동 소개 전용 영역은 두지 않는다. 개별 Session은 노출하지 않는다.

## 7. Teaching Detail

| 영역 | 정보 |
|---|---|
| Back to List | 제목 위 "← Teaching" |
| Header | Teaching Type, 과정명(h1), 메타 행(첫 연결 기관 외 N곳 · 역할 · 수행 기간 · 행사명) |
| Performance | 수행 횟수, 누적 수행 시간 |
| Overview | Admin `teaching.description`(교육 내용, 수행 방식, 주요 성과) |
| Sessions | 공개 Session 아코디언 |
| 관련 자료 | 공개 가능한 첨부 |
| Skill & Technology | 활용 역량 및 기술 |
| Related Content | 관련 Project, Writing |
| 목차 패널 | 영역에서 생성, 접기 가능 |

공개 가능한 정보와 기록된 실적만 표시하며 정보 없는 영역은 숨긴다. 담당자 및 정산은 노출하지 않는다. Summary 영역은 두지 않는다. 행사명은 늘 보이며 선택하면 Event 모달이 열린다. 여러 Event에 연결되면 행사명마다 따로 연다.

Sessions는 수행일 오름차순으로 표시하고 회차 번호를 자동 부여한다. 접힌 행은 회차 · 수행일 · 주제 · 간략한 수행 내용 · 시간(미기록이면 비움)이다. 펼치면 상세 내용, 결과, 회고 및 공개 가능한 관련 자료를 보인다. 여러 행을 함께 펼칠 수 있고 영역 헤더 오른쪽에 "모두 펼치기"를 둔다. 10회 뒤에는 "더 보기"로 나머지를 연다. 단일 Session에도 동일한 표현을 사용하며 독립 상세 페이지는 없다. 실제 수행 사실만 표현하며 예정 커리큘럼, 계획 대비 비교는 제공하지 않는다.

## 8. Activity Detail / Event 모달

| 영역 | Activity Detail | Event 모달 |
|---|---|---|
| Header | 활동명, 활동 유형 | 행사명, 닫기 |
| Metadata | 기관, 기간, 역할, 행사명 | 관련 기관, 개최 기간 |
| Overview | 활동 내용 및 성과 | 행사 소개(있을 때만) |
| Performance | 수행 횟수, 누적 시간 | 없음 |
| Sessions | 공개 Session 아코디언 | 없음 |
| Related Content | Project, Writing | 이 행사의 활동(Teaching·Activity, 유형별), 관련 Event |

Activity는 Teaching Detail과 같은 구조를 사용하고 기존 진입 문맥으로 복귀하는 Back을 제공한다. Event는 페이지가 아닌 모달이며 자체 실적은 집계하지 않는다. 열기·닫기·직접 진입·내부 이동은 [Flow](./flow.md)를 따른다. 좁은 화면에서도 같은 모달을 쓴다. 정보가 없는 영역은 숨긴다.

## 9. Writing List

| 영역 | 정보 및 동작 |
|---|---|
| Header | 페이지 제목(h1)만 표시 |
| 분류 패널 | Series(하나 선택, 5개 뒤 "더 보기"), Writing Type(여러 개 선택) |
| Series 정보 | Series를 고르면 목록 위에 대표 이미지, 제목, Summary, 공개 글 수 |
| 컨트롤 상자 | 검색(제목, 본문), 정렬 팝오버, 필터 아코디언 |
| Filter | 발행 연도, Technology, Tag |
| Sort | 최근 발행(기본), 오래된 발행. Series를 고르면 Series 내 지정 순서 |
| 목록 헤더 | 결과 건수, 적용 조건 칩, 전체 초기화 |
| Writing 아이템 | 왼쪽 썸네일, 제목, 요약 1~2줄, 메타(최초 발행일 · 유형 · 연재명 NN) |

세로형 List View를 사용한다. Article, Dev Log, Essay, Note는 공통 목록에서 탐색하며 유형은 텍스트 라벨로 표시한다. 대표 이미지가 없으면 공통 기본 썸네일을 보인다. 제목 없는 Note는 제목 자리에 본문 앞부분을 보인다. Summary 없는 글은 본문 일부를 표시한다. 조회수는 표시하지 않는다.

## 10. Writing Detail

| 영역 | 정보 및 동작 |
|---|---|
| Back to List | 제목 위 "← Writing" |
| Header | Writing Type, 최초 발행일, 제목(h1) |
| 대표 이미지 | 있을 때만 |
| Body | Markdown 본문, 이미지 확대, 코드 복사 |
| Classification | Technology, Tag 칩; 필터가 적용된 Writing List로 연결 |
| Series Navigation | Series를 고른 목록에서 진입: Series명 · NN/N과 이전/다음 글. 직접 진입: 소속 Series 링크만 |
| Related Content | 관련 Project, Writing |
| 목차 패널 | Heading 기반 자동 목차; Heading 없으면 패널과 접힌 띠까지 숨김 |

Writing Type과 무관하게 공통 문서형 Surface를 사용한다. Series 표시는 머리에 두지 않는다(한 글이 여러 Series에 속할 수 있다). 제목 없는 Note는 머리에 유형·발행일만 두고 본문부터 표시하며, 화면에 보이지 않는 h1을 둔다. 소속 Series가 없으면 Series Navigation을 숨긴다. 댓글, 좋아요, 공개 조회수는 제공하지 않는다.

## 11. Series

Series List와 Series 탭은 두지 않는다. Writing List에서 Series를 고른 상태(URL로 공유 가능)가 Series Detail이다. 공개 Writing만 표시·집계하고 공개 글 없는 Series는 분류 패널에서 숨긴다. Writing 선택 시 해당 Series 문맥을 유지한다.

## 12. 공통 목록·상세 장치

- 페이지 제목: 목록은 도메인 이름을 h1로 두고 설명 문구를 붙이지 않는다. 상세는 별도 페이지 제목 없이 항목 이름이 h1이다. 브레드크럼은 두지 않는다.
- 섹션 문법: 섹션은 헤더 행과 본문으로 이뤄진다. 섹션 컨트롤(전체 보기, 모두 펼치기 등)은 헤더 행 맨 오른쪽에 두고, 내용은 위아래로 쌓는다.
- 컨트롤 상자: 검색창과 정렬·필터 아이콘 버튼을 한 행에 둔다. 정렬은 팝오버, 필터는 상자 아래 아코디언(기본 접힘)이다. 분류 패널에 있는 분류는 컨트롤 상자에 두지 않는다.
- 목록 헤더: 결과 건수, 적용된 검색어·필터·분류의 해제 칩(×), 조건이 하나라도 있으면 헤더 행 오른쪽에 전체 초기화(↺, 접근성 이름 "조건 모두 해제").
- 사이드 패널: 목록은 왼쪽 분류 패널, 상세는 오른쪽 목차 패널이다. 접으면 44px 띠와 펼치기 버튼만 남고, 펼치면 본문을 밀어낸다(덮지 않음). 접힌 분류 띠에는 선택된 분류 수를 배지로 보인다. 좁은 화면에서는 컨트롤 행의 패널 버튼으로 화면을 덮는 모달 패널을 열고 바깥 선택·Esc·닫기로 닫는다.
- 아이콘 버튼(정렬, 필터, 패널 접기/펼치기, 조건 해제, 링크)은 테두리 없는 고스트 스타일이며 접근성 이름과 툴팁을 갖는다.

## 13. 후속 설계

Admin의 상세 Surface 및 Flow, 레이아웃의 세부와 시각적 표현, 각 목록 아이템의 세부 구성, 빈 상태 표현은 별도 문서에서 다룬다. 본 문서는 기존 제품 구현 상태를 기술하지 않는다.
