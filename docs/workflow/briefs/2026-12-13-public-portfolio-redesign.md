# Brief — Public Portfolio 리디자인 컨셉

> Status: draft (설계 일부 승인, Tasks 미작성)
> Owner: Public Web
> Date: 2026-12-13

## 문제와 목표
- 현재 문제: 현재 Public 사이트(자기소개 `/profile` · Projects · Articles · Chat)는 새 공개 구조(Home · Resume · Projects · Teaching · Writing, Activity/Event 상세, Series)와 메뉴·콘텐츠 단위가 다르다. AI Chatbot은 폐기됐고([Behavior](../../product/behavior.md)) 자기소개 페이지는 Profile(E22 "명함")과 역할이 겹친다.
- 기대 결과: 방문자 유형을 특정하지 않아도, 어느 진입점으로 들어오든 같은 사람의 사이트로 인식되고 찾으러 온 콘텐츠에 맞는 경험을 얻는 하나의 Portfolio 사이트.
- 범위: 공개 Portfolio의 컨셉, 시각 언어 원칙, 페이지 모드, 진입 구조(Home 없음). Profile 사이트의 진입 개선은 [Profile 진입 개선 Brief](./2026-12-14-profile-entry-improvement.md)가 맡는다.
- 제외 범위: Profile(E22), Admin Web, 원본 Schema/Mutation(Portfolio_Admin 소유), 물리 URL·컴포넌트·토큰 값 확정.

## 근거 및 경계
- 관련 Product/Dev authority: [IA](../../product/experience/ia.md), [Flow](../../product/experience/flow.md), [공개 Surface](../../product/experience/public-surfaces.md), [Experience](../../product/experience/README.md), [Domain](../../product/domain.md)
- 참조: Portfolio_Admin `design/admin-web-ui`의 Product Domain 및 `apps/admin-api/src/database/schema/`(공개 Resume View 포함). Public은 계약만 소비한다.
- 현재 구현 근거: `frontend/src/main/app/MainAppRoutes.tsx`, `frontend/src/design-system/`(세이지 그린 `--color-primary`)
- 사이트 역할 분담: Profile은 첫인상·연결(강한 연출), Portfolio는 상세 기록·근거([E22](../../epic/E22.2026-11-01_profile-redesign/Readme.md)).
- 11-29 합의 IA·Surface는 이번 리디자인에서 재검토해 개정한다(2026-12-13 결정). 아래 승인 사항 중 Product 문서와 다른 것은 "Product 문서 개정 대상"에 모으고, [IA](../../product/experience/ia.md)·[Flow](../../product/experience/flow.md)·[공개 Surface](../../product/experience/public-surfaces.md)를 고친다(2026-12-15 반영).
- 미해결 결정:
  - 모드별 구체 레이아웃·시각 장치, 빈 콘텐츠 상태 표현.
- Resume 관련 결정(2026-12-13, Admin Product 문서 기준):
  - 주요 링크 출처: Admin Personal Information의 주요 링크(`personal_information.links`). 공개 View가 아직 링크를 내보내지 않아 Admin Brief T06이 필요하다. 아이콘은 Public이 URL 도메인으로 고르고 모르는 도메인은 기본 아이콘을 쓴다. 라벨은 접근성 이름으로 쓴다. 이메일·전화번호는 Admin 제약상 공개하지 않는다.
  - URL: `/resume`이 활동 이력(기본), 역할별 페이지는 `/resume/developer`·`/resume/educator`·`/resume/entrepreneur` 경로로 둔다. 역할 이름은 Profile 사이트의 역할 이름(Developer·Educator·Entrepreneur)에 맞춘다(2026-12-14 결정). 페이지 안 직함 줄은 더 구체적인 표현(예: Software Engineer)을 Public 코드에서 따로 정할 수 있다. Profile의 Artist는 Portfolio에 페이지가 없다.
  - 역할 양식에 핵심 수치·키워드를 두지 않는다. 직함과 고정 소개 문구만 둔다. Admin 규칙("교육 프로그램 건수나 미기록 실적을 임의 집계하지 않는다")과 부딪히는 산출 기준을 새로 만들지 않기 위해서다.
  - Educator 교육 활동은 Admin Resume의 Teaching 섹션 하나로 채운다. Public이 최근 기록을 자동 조회해 붙이지 않는다(Admin 규칙: 원본은 수동 선택, 자동 포함 없음). 구분이 필요하면 Admin 섹션의 사용자 정의 Group과 Event 묶음을 그대로 보인다(Admin Brief T07).
  - 역할 페이지에 Writing을 붙이지 않는다.

## 설계

### 승인된 결정 (2026-12-13)
1. **사이트는 하나로 둔다.** 방문자를 특정하지 않고 "찾으러 온 것"을 기준으로 설계한다. 진입점(Resume, Projects, Teaching, Writing)이 방문 목적을 대신 드러내며, Profile의 목적별 직접 진입을 유지한다.
2. **고정 요소**: 색상 토큰, 서체 조합, Header·Footer·Navigation, 날짜·실적 표기 방식, 링크·분류 칩·관련 콘텐츠 블록. 페이지별로 색·분위기를 바꾸지 않는다.
3. **모드 단위 변화**: 콘텐츠 성격에 따라 2~3개 모드만 두고 레이아웃 밀도, 읽기 폭, 이미지 비중, 페이지 고유 장치를 바꾼다. 상세는 소속 목록의 모드를 따른다.

| 모드 | 적용 | 성격 | 고유 장치 (초안) |
|---|---|---|---|
| Record (문서) | Resume, Activity 상세, Event 모달 | 사실, 정밀한 날짜 | 섹션 앵커, 정렬된 연표 |
| Ledger (기록) | Teaching 목록·상세 | 수치와 수행 사실 | 실적 수치, 회차가 붙은 Session 타임라인 |
| Work / Read | Projects, Writing | 결과물은 시각적으로, 글은 읽기 좋게 | Project 커버 그리드, Writing 본문 타이포그래피 |

4. **Home을 두지 않는다** (2026-12-14 결정, 이전 결정 "안내 데스크형 Home"을 대체).
   - 첫인상·소개는 Profile 사이트가, 목적별 안내는 Profile의 역할·History 직접 연결이, 영역 이동은 상단 내비게이션이, 대표 작업 진열은 각 목록의 기본 정렬(Projects는 관리자 지정)이 맡는다. 이름·링크·소개는 Resume 공통 정보와 활동 이력의 `headline`·`summary`가 맡는다.
   - 사이트 첫 주소 `/`는 `/resume`(활동 이력)으로 영구 리다이렉트한다. 정본 주소는 하나로 둔다.
   - 상단 내비게이션은 Resume · Projects · Teaching · Writing 네 개다. 로고는 `/resume`으로 간다.
   - 포기하는 것: 여러 유형을 섞은 대표 작업 진열. Profile History가 시간순으로 그 역할을 한다.
   - Admin의 Home 관리(소개, `home_featured`)는 Public이 소비하지 않는다(Admin Brief에 기록).

5. **전체 톤은 "기록 보관소"다** (2026-12-13 승인). 사실·시간·수치가 주인공인 조용하고 정확한 문서형 사이트로, 인상을 주는 강한 연출은 Profile에 맡기고 Portfolio는 근거를 맡는다. 세이지 그린과 세리프 톤은 Profile과 같은 가족으로 공유하되 모션은 절제한다.

6. **Resume는 활동 이력과 역할별 페이지로 나눈다** (2026-12-13 승인). Resume 페이지는 활동 이력, Developer, Educator, Entrepreneur 네 가지다.
   - 활동 이력: 역할로 나누기 어려운 기록을 모으는 자리이자, 영역과 관계없이 활동 중심으로 쌓는 연표형 이력이다. Public이 공개된 원본 전체에서 자동으로 쌓고, Admin에서 따로 고르지 않는다. 경력·교육·활동·프로젝트·과정·자격·학력을 시작 시점 기준 최신순으로 연도별로 보여준다. 기록마다 어느 역할 페이지에 실렸는지는 표시하지 않는다. 정규 학력과 비교육 활동(Activity)처럼 특정 역할에 속하지 않는 기록은 활동 이력에만 나온다.
   - 기본 페이지: Resume에 처음 들어오면 활동 이력을 보인다(2026-12-13 결정).
   - 역할별 페이지(Developer, Educator, Entrepreneur)는 아래 세 층으로 구성한다.
   - 머리(2026-12-15 정비): 캐릭터 이미지, 이름(h1), 한 줄, 소개 문장, 주요 링크, 페이지 전환을 한 덩어리로 둔다. 네 페이지 모두 같은 구조다. 한 줄·소개 문장 자리는 활동 이력에서 `headline`·`summary`, 역할 페이지에서 직함·고정 소개 문구가 채운다. 별도 "소개" 섹션은 두지 않는다.
   - 연표 행(2026-12-15 정비): 기간(`YYYY.MM – YYYY.MM`, 종료일 없으면 `– 현재`) | 기록 유형 표시 + 제목 | 기관·역할. 행사 묶음은 해당 연도 안의 행 하나로 들어간다. 연표 섹션 제목과 규칙 안내 문구는 화면에 두지 않는다. 정렬은 시작 시점 기준을 유지하고 "진행 중" 묶음은 관리하지 않는다. 역할 페이지 행도 같은 기간 표기를 쓴다.
   - 좁은 화면(2026-12-15): 머리는 세로로 쌓고, 전환은 "활동 이력" 링크 한 줄과 같은 폭 역할 버튼 세 개 한 줄로 나눈다(가로 스크롤 없음). 연표 행은 기간 → 유형·제목 → 기관·역할 세 줄, 행사 묶음 안은 왼쪽 선 들여쓰기.
   - 공통 정보: 캐릭터 이미지, 이름, 주요 링크, 페이지 전환. 네 페이지 모두 같다. 링크는 이름 아래에 고스트 아이콘 버튼으로 둔다. 전환은 "활동 이력" 링크와 역할 버튼(Developer·Educator·Entrepreneur)을 구분선으로 나눠, 형식(연표)과 역할이 같은 층위로 보이지 않게 한다.
   - 역할 양식: 직함, 고정 소개 문구(한두 문장). 핵심 수치·키워드는 두지 않는다. 양식은 같고 데이터만 역할별로 다르다. 활동 이력은 Admin 공개 Resume의 `headline`·`summary`를 쓴다.
   - 특화 영역: 역할마다 필요한 섹션만 남기고 나머지는 과감하게 뺀다. 뺀 내용은 다른 역할 페이지로 가는 링크로 안내한다.
   - 역량·기술 목록은 어느 Resume 페이지에도 따로 두지 않는다(2026-12-13 승인). Admin Resume의 Skill·Technology 섹션은 Public 연결 표에 넣지 않고, 기술은 Developer 페이지의 프로젝트 기록에 붙은 사용 기술로만 보인다. Resume 밖의 상세 페이지(예: Teaching 상세의 역량·기술)처럼 한 기록에 연결된 태그는 유지한다.

| 페이지 | 특화 영역 | 뺀 것 |
|---|---|---|
| Developer | 개발 경력, 주요 프로젝트(3건, 기술 표시, 전체 보기는 Projects로 연결), 학습, 자격·인증 | 교직 경력, 교육 활동, 요약 수치, 기술 필터 키워드 |
| Educator | 교육 활동(Admin Teaching 섹션의 Group·Event 묶음 그대로, 전체 보기는 Teaching으로 연결), 교직 경력, 자격·인증(교원자격) | 프로젝트, 기술 스택, 실적 통계 |
| Entrepreneur | 프로젝트 목록(왼쪽 썸네일, 이름, Summary), 회사 한 줄과 야망솔루션 연결 | 요약 수치, 제공 서비스, 교육 실적, 개발·교직 이력, 학습, 기술 스택 |

7. **역할별 Resume는 공개 사이트에 두되, Admin 데이터는 하나로 고정하고 Public이 재조합한다** (2026-12-13 승인).
   - Admin은 지금처럼 공개 Resume 하나를 보낸다. 그 안에서 같은 유형의 섹션을 역할별로 나눠 구성한다(예: Work Experience를 "개발 경력"·"교직 경력" 두 섹션으로).
   - Public은 섹션 ID를 역할 페이지에 연결하는 고정 표를 코드에 두고, 역할별 페이지로 재조합한다. 제목이 아닌 ID로 연결한다.
   - 역할별 고정 소개 문구는 Admin에서 관리한다(역할마다 하나, Admin Brief T01). Entrepreneur의 소개 문구가 철학을 담는다. 직함과 페이지 구성은 Public 코드에 둔다.
   - 자격·인증도 역할별로 나눈다. Admin Resume에 Certification 섹션을 역할별로 두고(엔지니어 자격, 교원자격) Public이 섹션 ID로 연결한다.
   - 공개 Resume는 계약대로 하나를 유지한다. Admin에 필요한 변경은 [Admin Brief](https://github.com/Yamang02/Portfolio_Admin/blob/main/docs/workflow/briefs/2026-12-13-public-redesign-admin-support.md)의 T01~T07이며, 그 밖에는 Admin의 Resume 구성 규칙과 Public의 연결 표를 함께 관리한다.
8. **Entrepreneur 페이지는 프로젝트와 철학을 보여준다** (2026-12-13 방향 합의, 세부 미확정). 역할 양식의 고정 소개 문구에 철학을 담고, 특화 영역은 프로젝트 목록(이름과 프로젝트 원본의 Summary만, 문제·결정·결과 서술은 두지 않음)과 회사 한 줄로 한다. 제공 서비스 목록은 Company 사이트로 보내고, 교육 실적과 개발 이력은 각각 Educator·Developer 페이지에 맡긴다.
9. **전체 컨셉은 Simple이다** (2026-12-13 승인). 화면에는 설명하는 문구를 두지 않고, 구조와 배치만으로 의미를 전달한다.
   - 집계 기준, 미기록 안내, 정렬 방식, 다른 역할 페이지로 보내는 안내 문장처럼 화면을 설명하는 캡션과 주석은 화면에 노출하지 않는다.
   - 화면에는 "활동 이력"과 역할 이름만 쓴다.

10. **Projects·Teaching·Writing은 각각 목록과 상세로 구성하고, 목록 형태는 내용에 맞춰 다르게 둔다** (2026-12-13 승인).
   - Projects 목록: 카드 갤러리. 카드는 썸네일(왼쪽 위에 참여 형태 아이콘 배지: 개인·팀, Admin `project.participation`), 기간, 이름, Summary. 같은 아이콘 배지를 필터의 참여 형태 드롭다운 옵션과 Project 상세 머리에도 쓴다. 별도 Project 타입은 두지 않는다.
   - Teaching 목록: 표형(장부형). 열은 기간, 기관, 과정명(옆에 Teaching Type 표시, 상세로 연결), 역할, 회차, 시간. 기관을 과정명 앞에 둔다. 교육 대상 열은 두지 않는다. 기관이 여럿이면 먼저 연결한 기관(대표)과 "외 N곳"을 보인다(순서 저장은 Admin Brief T04). 연도별로 묶어 최신순. 미기록 수치는 비워 둔다. 좁은 화면에서는 표 대신 세 줄 행(1줄 기간 · 회차·시간, 2줄 과정명·유형, 3줄 기관·역할)으로 보이고 가로 스크롤 표는 쓰지 않는다(2026-12-15 결정). 컨트롤 상자 위에 한 줄 요약 문장을 둔다(카드 형식 아님). 형식: "기관 A, 기관 B, 기관 C 외 N곳에서 강의 · 워크숍 · 멘토링으로 누적 N회 · N시간 YYYY.MM.DD 기준". 기준일은 Public이 집계를 실제로 계산한 시각이다(요청 시점의 서버 시각이 아님). 기준일과 문장 강조의 시각 처리는 디자인 단계에서 정한다. 문장 틀은 Public 코드에 두고, 활동 형태는 공개 Teaching의 Teaching Type(Course·Lecture·Workshop·Mentoring·Tutoring 등 관리 분류) 중 사용된 것을 나열한다. 자유 입력인 `roles`는 쓰지 않는다. 목적은 "N개 기관에서 N개 프로그램을 N시간 진행했다"는 경험의 폭과 양을 처음 들어온 사람에게 보여주는 것이다. 필터와 무관하게 전체 기간 누적으로 고정한다.
     - 누적 시간: Teaching마다 지정된 출처(`duration_source`: manual이면 직접 입력값, from_sessions면 세션 시간 합)의 값만 쓰고, `is_duration_public`인 값만 더한다. 비공개·미기록 값은 0으로 치지 않고 제외한다. Activity는 제외한다.
     - 기관: 공개 Resume의 Organization 섹션(예: "출강 기관")에서 Admin이 고르고 정렬한 기관 이름을 보여주고, 나머지는 `+N`으로 표시한다. N은 공개된 Teaching에 연결된(`organization_relation`) 서로 다른 기관 수에서 표시한 기관 수를 뺀 값이다. 역할(주관·협력 등)은 구분하지 않는다. Admin Product 문서상 기관 역할은 자유 입력이고 자동 분류를 두지 않는다. 기관 선택 기능은 Admin에 이미 있지만 공개 View `resume_public_section_item`이 `organization_id`를 내보내지 않아 View 보완이 필요하다(Admin 소유).
     - 누적 회차: 누적 시간과 같은 규칙(`count_source`, `is_count_public`)으로 더한다.
     - 교육생 수는 두지 않는다(Admin에 필드가 없다).
   - Writing 목록: 리스트형. 아이템은 왼쪽에 썸네일, 오른쪽에 제목 → 요약 1~2줄 → 메타(날짜 · 유형 · 연재명 NN). Entrepreneur 프로젝트 목록과 같은 형태다. 대표 이미지가 없으면 Public 기본 썸네일을 보인다. Note는 제목이 없을 수 있어 제목 자리에 본문 앞부분을 보인다. 썸네일 공개는 Admin Brief T05.
   - 목록 페이지 상단에는 컨트롤 상자를 둔다. 검색창과 정렬·필터 아이콘 버튼을 한 행에 두고, 정렬은 아이콘 아래 팝오버로 고르고, 필터는 상자 아래에 아코디언으로 펼친다(기본 접힘, 한 번에 하나만 열림). 결과 건수는 컨트롤 상자가 아니라 목록 헤더 행의 맨 앞에 둔다(헤더 행에는 제목을 따로 두지 않는다. 결정 12). 지금 적용된 검색어·필터·분류는 건수 바로 옆에 해제 가능한 칩으로 보이고, 하나라도 있으면 헤더 행 오른쪽에 되돌리기(↺) 아이콘 버튼(접근성 이름·툴팁 "조건 모두 해제")을 둔다. 휴지통은 데이터 삭제로 읽히고, X는 칩의 해제(×)와 겹쳐 쓰지 않는다. 필터: Projects 상태·기술, Teaching 연도·기관·역할, Writing 연도·기술·태그.
   - 사이드 패널은 여닫을 수 있다. 상세 페이지는 내용 탐색용 목차(TOC)를 둔다. Teaching 목록은 유형, Writing 목록은 연재·유형을 미리 펼친 분류 패널로 둔다(패널에 있는 분류는 컨트롤 상자에서 뺀다). Projects 목록은 카드 그리드 폭을 위해 패널을 두지 않는다.
   - 사이드 패널 동작(2026-12-13 승인)
     - 접기·펼치기: 패널을 접으면 패널 자리에 44px 띠와 펼치기 아이콘 버튼만 남는다. 펼치면 목록·본문이 옆으로 밀려 좁아진다(덮지 않음). 접기·펼치기 버튼은 패널 바깥쪽 위 모서리의 같은 위치에 있다. 목록 패널은 왼쪽, 목차 패널은 오른쪽.
     - 접힌 분류 띠에는 선택된 분류 수를 배지로 보인다. 세로 글자 라벨은 쓰지 않는다. 접힘 상태는 같은 탭 안에서 기억한다.
     - 좁은 화면: 분류·목차 패널 모두 오버레이로 연다. 띠를 두지 않고 컨트롤 행(상세는 본문 위)에 패널 아이콘 버튼을 둔다. 누르면 화면을 덮는 패널이 열리고(배경 어둡게, 모달 대화상자), 바깥 탭·Esc·닫기(×)로 닫는다.
     - 상세 좁은 화면(2026-12-15): 본문 위 한 줄에 왼쪽 "← 목록" 링크, 오른쪽 목차 버튼(아이콘 + "목차")을 두고 스크롤해도 상단에 고정한다. 목차는 아래에서 올라오는 시트(화면 높이 최대 70%, 배경 어둡게, 모달)로 열고 현재 읽는 섹션을 표시한다. 항목을 고르면 시트를 닫고 해당 섹션으로 이동한다. 목차가 없는 상세(Heading 없는 Writing)는 버튼을 숨긴다. 머리 메타는 기간 → 기관·역할 → 행사명 순으로 줄마다 쌓고, 수행 실적은 2열을 유지한다. 수행 기록 행은 회차·수행일·시간 한 줄, 세션 제목, 짧은 내용으로 쌓는다.
     - 분류 로직: 묶음마다 "전체"를 맨 위에 두고 기본 선택한다. 유형 묶음은 여러 개를 고를 수 있고(같은 묶음 안 OR), 연재 묶음은 하나만 고른다(연재 순서 정렬·연재 정보 표시 때문). 묶음끼리와 컨트롤 상자 조건은 함께 적용한다(AND). 건수는 다른 조건을 반영하고, 0건 항목은 흐리게 남긴다. 연재가 많으면 5개 뒤 "더 보기". 선택 상태는 URL 쿼리에 담는다(형식은 Public이 정함).
     - Writing에서 연재를 고르면 목록이 연재 순서로 정렬되고, 목록 위에 연재 정보(대표 이미지, 제목, 요약, N편)가 나온다. 이 상태의 URL을 Series 상세로 보고, All Writings / Series 탭은 두지 않는다.
   - 아이콘 버튼(정렬·필터·패널 접기/펼치기·조건 해제)은 테두리 없는 고스트 스타일로 둔다.
   - 각 목록 아이템의 세부 구성은 디자인 단계에서 다시 논의한다.
   - Project 상세(2026-12-13 승인): 머리 → 대표 이미지 → Summary → 개요(`overview`) → 기여(`contributions`) → 사용 기술 → 관련 콘텐츠, 오른쪽에 목차 패널.
     - 머리: 참여 형태 아이콘 배지, 프로젝트 이름(h1), 메타 행(기간 · 상태 · 역할). 링크(`project_link`)는 따로 섹션을 두지 않고 메타 행 오른쪽 끝에 고스트 아이콘 버튼으로 둔다.
     - 개요는 무엇을 만들었는지, 기여는 본인이 무엇을 했는지를 담는다.
     - 연결된 내용이 없는 섹션(관련 콘텐츠 등)은 숨기고 목차에서도 뺀다.
   - Teaching 상세(2026-12-13 승인): 머리 → 수행 실적 → 개요(`description`) → 수행 기록 → 관련 자료 → 역량·기술 → 관련 콘텐츠, 오른쪽에 목차 패널.
     - 머리: Teaching Type, 과정명(h1), 메타 행(첫 연결 기관 외 N곳 · 역할 · 기간 · 행사명). 행사명은 늘 보이고 누르면 Event 모달이 열린다.
     - 수행 실적: 회차·시간만 둔다(인원 없음). 목록 요약과 같은 공개·출처 규칙을 따르고 미기록은 숨긴다.
     - 수행 기록: 공개 Session을 아코디언으로 둔다. 수행일 오름차순, 회차 번호 자동 부여. 접힌 행은 회차 · 수행일 · 주제 · 간략한 수행 내용 · 시간(미기록이면 비움), 펼치면 상세 내용 · 결과 · 회고 · 공개 관련 자료. 여러 행을 함께 펼칠 수 있고 헤더 행 오른쪽에 "모두 펼치기"를 둔다. 10회 뒤 "더 보기".
     - Event는 관련 콘텐츠에 넣지 않는다(머리에만 둔다).
   - Event(2026-12-13 승인): 별도 페이지 대신 모달(대화상자)로 연다.
     - 진입점: Teaching·Activity 상세 머리의 행사명, Resume(활동 이력·Educator 교육 활동)의 행사 묶음 제목. Project·Writing·Teaching 목록에는 두지 않는다.
     - 내용: 행사명, 관련 기관, 개최 기간, 행사 소개(있을 때만), 이 행사의 활동(Teaching·Activity, 유형별), 관련 행사. 실적은 집계하지 않는다.
     - 모달도 URL(예: `?event=ID`, 형식은 Public이 정함)을 갖는다. 브라우저 뒤로 가기·Esc·바깥·×로 닫고 진입 문맥으로 돌아간다. 링크로 직접 들어오면 같은 내용을 단독 페이지로 보인다.
     - 활동 링크는 모달을 닫고 해당 상세로 이동한다. 관련 행사는 모달 안 내용만 바꾼다(모달을 겹치지 않음).
     - 좁은 화면(2026-12-15): 모달을 화면 전체로 연다. 상단 고정 줄에 "행사" 표시와 닫기(×), 그 아래 행사명(h2)·기간·기관, 행사 소개, 이 행사의 활동, 관련 행사를 쌓는다. 행은 유형 표시·날짜 한 줄과 이름 한 줄이다. 바텀시트로 열지 않는 이유는 내용이 길어질 수 있고 URL을 가진 화면이기 때문이다.
   - Activity 상세는 페이지로 두고 Teaching 상세와 같은 구조를 쓴다.
   - Writing 상세(2026-12-13 승인): ← Writing → 머리 → 대표 이미지 → 본문 → 분류 → 연재 → 관련 콘텐츠, 오른쪽에 목차 패널. 유형과 무관하게 같은 구조다.
     - 머리: 유형 · 최초 발행일, 제목(h1). 연재 표시는 머리에 두지 않는다(한 글이 여러 연재에 속할 수 있다).
     - 대표 이미지: 있을 때만(Admin Brief T05).
     - 본문: Markdown, 이미지 확대, 코드 복사.
     - 분류: 본문 뒤에 Technology · Tag 칩. 누르면 그 조건으로 걸러진 Writing 목록으로 간다.
     - 연재: 연재를 고른 목록에서 들어왔으면 연재명 · NN/N과 이전/다음 글. 직접 들어왔으면 소속 연재 링크만 두고 이전/다음은 정하지 않는다. 연재가 없으면 숨긴다.
     - 관련 콘텐츠: Project, Writing.
     - 목차: 본문 Heading에서 만든다. Heading이 없으면 패널과 접힌 띠를 숨긴다.
     - 제목 없는 Note: 머리는 유형 · 날짜만 두고 본문부터 보인다. h1은 화면에 보이지 않게 둔다(결정 12).

11. **섹션 문법은 페이지 전체에서 같다** (2026-12-13 승인). 섹션은 헤더 행과 본문으로 이뤄지고, 섹션의 컨트롤(전체 보기, 정렬·필터 등)은 언제나 헤더 행의 가장 오른쪽에 둔다. 섹션 안 내용은 좌우 분할보다 위아래로 쌓는다.

12. **페이지 제목과 이동 장치는 최소로 둔다** (2026-12-13 승인).
   - 목록 페이지: 맨 위에 도메인 이름(Projects·Teaching·Writing)을 h1으로 둔다. 설명 문구는 붙이지 않는다. 목록 헤더 행은 `N건 · 조건 칩 · ↺`만 둔다. Teaching은 h1 → 요약 한 줄 → 컨트롤 상자 → 목록 순이다.
   - 상세 페이지: 별도 페이지 제목을 두지 않고 항목 이름(프로젝트 이름·과정명·글 제목)이 h1이다. 도메인은 상단 내비게이션의 현재 위치 표시로 알린다. 제목 없는 Note는 화면에 보이지 않는 h1(예: "노트 · YYYY.MM.DD")을 둔다.
   - 브레드크럼은 두지 않는다. 구조가 목록 → 상세 두 단계라 내비게이션·h1과 겹친다. 연재가 자기 URL을 가진 페이지가 되어 세 단계가 되면 연재 글에만 다시 검토한다.
   - Project·Teaching·Writing 상세는 h1 위에 작은 고스트 링크 "← 목록 이름"(Back to List)을 둔다. 목록을 거쳐 왔으면 그때의 목록 상태로, 직접 들어왔으면 소속 목록의 기본 상태로 간다([Flow](../../product/experience/flow.md)). 브라우저 뒤로 가기와 별개다. Activity 상세의 Back은 진입 문맥으로 돌아간다(직접 진입 시 fallback은 후속 설계).
   - 브라우저 뒤로 가기나 Back to List로 목록에 돌아오면 검색어·정렬·필터·분류(URL 쿼리)와 스크롤 위치가 복원되어야 한다. 패널 접힘 상태는 결정 10의 규칙(같은 탭 안에서 기억)을 따른다.

### Product 문서 개정 대상 (2026-12-15 IA·Flow·공개 Surface·Experience README에 반영)
| 항목 | 현재 Product 문서 | 개정 방향 |
|---|---|---|
| Teaching 목록 | 이미지 없는 세로형 Card List ([공개 Surface](../../product/experience/public-surfaces.md) §6) | 표형, 한 줄 요약, 분류 패널 (결정 10) |
| Event 상세 | 독립 상세 페이지 ([IA](../../product/experience/ia.md), [공개 Surface](../../product/experience/public-surfaces.md) §8) | URL을 갖는 모달, 직접 진입 시 단독 페이지 |
| Teaching 상세 관련 콘텐츠 | Project, Writing, Event | Project, Writing (Event는 머리로) |
| 같은 분류 안 복수 필터 | OR ([Flow](../../product/experience/flow.md)) | 유형은 OR 유지, 연재는 하나만 선택 |
| Writing 탐색 | All Writings / Series 탭, Series Detail | 탭 없음, 연재 선택 목록 URL이 Series 상세 |
| Teaching 상세 Header·Overview | Header에 Summary, Overview는 교육 내용·수행 방식·주요 성과 | Summary 없음(Admin Teaching에 필드가 없다). Overview = Admin `teaching.description` 한 필드 |
| Home | Summary → Featured → Recent ([IA](../../product/experience/ia.md), [공개 Surface](../../product/experience/public-surfaces.md) §2) | Home 없음, `/` → `/resume` (결정 4) |
| Resume 역할 | (관점 미정의) | 활동 이력(기본) + Developer·Educator·Entrepreneur, 경로 URL |
| Profile → Portfolio 연결 | 목적별 직접 진입(IA) | 역할 벤토 → 역할별 Resume, History 카드 → 상세 ([Profile Brief](./2026-12-14-profile-entry-improvement.md)) |
| Writing 목록 대표 이미지 | 목록에서 제외 ([공개 Surface](../../product/experience/public-surfaces.md) §9) | 썸네일 표시, 없으면 기본 썸네일 (결정 10, Admin Brief T05) |
| Projects 목록 필터·정렬 | Skill·Technology 필터 ([IA](../../product/experience/ia.md)) | 참여 형태·상태·기술 필터 (결정 10) |

### 기록 보관소 시각 원칙 (2026-12-15 승인)
캔버스 "디자인 방향 비교" 줄의 확정 방향 보드와 요소 디자인 보드가 시각 기준이다. 내용은 예시다.
- 방향: Profile 사이트와 별개인 Portfolio 전용 체계로, 장부·기록 보관소 구조를 쓴다. 비교한 카탈로그·도록 방향과 개발자 노트 방향은 기각했다.
- 색: 흰 바탕 `#FFFFFF`, 먹 `#1E2427`, 보조 글자 `#586064`, 가는 줄 `#E3E8EA`, 주색 녹색 `#38684B`(Profile primary 참고), 옅은 녹색 `#E8F1EB`. 녹색은 연도, 현재 위치, 유형 표시, 링크를 올렸을 때, 행사 묶음 바탕에만 쓴다. 숫자와 본문은 먹색이다.
- 글꼴: 제목·본문은 IBM Plex Sans KR, 날짜·기간·수치·유형 표시는 IBM Plex Mono(고정폭 숫자). 세리프는 쓰지 않는다.
- 구조: 상자와 그림자 대신 굵은 먹색 가로줄(연도·섹션 시작)과 가는 줄(행 구분)로 정리한다.
- 요소(모두 a안):
  - 연도: 왼쪽 열에 큰 고정폭 녹색 숫자, 굵은 줄 아래 행이 오른쪽 열에 쌓인다.
  - 유형 표시: 옅은 녹색 바탕에 고정폭 녹색 글자, 각진 모서리.
  - 링크 제목: 평소 밑줄 없음, 올리거나 포커스하면 녹색과 밑줄.
  - Resume 페이지 전환: "활동 이력" 링크(현재면 녹색 밑줄)와, 구분선 뒤 서로 붙은 역할 버튼 세 개.
  - 행사 묶음: 행사 행 아래 묶인 활동 행들을 옅은 녹색 블록으로 감싼다.
  - Teaching 숫자 칸: 먹색 굵은 고정폭 숫자, 단위(회·시간)는 표 머리에만.
  - Project 카드: 테두리 없는 썸네일, 아래에 기간·제목·Summary·참여 형태.
- 정밀도 그대로 표기: 연도만 아는 기록은 연도만, 연월은 연월만 표시한다. 미기록 실적은 0이나 추정값으로 채우지 않는다.
- 모션: 페이지 전환과 hover 정도로 제한하고 화면 고정·장면 연출은 쓰지 않는다. `prefers-reduced-motion`을 따른다.
- 미정: 다크 테마, 좁은 화면 적용, 빈 상태, 기본 썸네일, Teaching 요약 문장 강조, 나머지 컴포넌트(목록 컨트롤·분류 패널·목차·모달).

### 기각한 대안
- 방문자 유형별로 사이트 분리: 관리 부담이 크고 Profile·Portfolio 역할 분담과 겹친다.
- 페이지마다 색·분위기까지 다른 디자인: 여러 사이트를 이어 붙인 인상을 줘 신뢰와 일관성을 해친다.
- 대표작 진열형 Home: 방문 목적을 특정할 수 없다는 전제와 맞지 않는다. 이후 Home 자체를 두지 않기로 했다(결정 4).
- 안내 데스크형 Home(이전 결정 4): Profile 직접 연결·상단 내비게이션·Resume와 역할이 겹치고, Profile에서 들어오면 단계가 깊어진다.
- 작업 노트(Writing 중심) 톤: 꾸준한 글 발행이 전제이고 채용·교육 의뢰 목적의 탐색이 느려진다.
- 카탈로그·도록 톤(2026-12-15 비교): 번호와 넓은 여백이 연표·표 밀도와 맞지 않고 페이지가 길어진다. 코발트 팔레트도 함께 비교했으나 Profile primary 녹색으로 정했다.
- 개발자 노트 톤(2026-12-15 비교): Educator·Entrepreneur 기록까지 개발 톤으로 덮인다.
- 쇼케이스(이미지 중심) 톤: 대표 이미지가 선택이라 빈 칸이 많고 Profile의 연출 역할과 겹친다.
- 기록 보관소 톤의 위험: 밋밋해 보일 수 있다. Ledger 모드의 실적·Session 타임라인을 표현이 살아 있는 지점으로 둔다.

### 위험
- 모드가 늘어나면 1인 관리와 컴포넌트 공유가 무너진다. 3개를 상한으로 둔다.
- 모드 장치가 강할수록 빈 콘텐츠(대표 이미지 없는 Project, Session 없는 Teaching)가 어색해진다.

## Tasks
설계 승인 완료 후 `implementation-plan-authoring`으로 작성한다.

## Acceptance
- [ ] 어느 진입점으로 들어와도 고정 요소가 동일하게 보인다.
- [ ] 각 공개 Surface가 위 표의 모드 중 정확히 하나에 속하고, 상세는 목록의 모드를 따른다.
- [ ] 어느 페이지에서든 상단 내비게이션으로 네 영역(Resume·Projects·Teaching·Writing)에 한 번에 이동할 수 있고, `/`는 활동 이력으로 간다.
- [ ] 선택 정보가 없는 콘텐츠도 각 모드에서 어색한 빈 칸 없이 표시된다.

## 증거 및 잔여 작업
- 실행한 명령/결과: 없음 (설계 단계)
- 확인하지 못한 사항: 위 미해결 결정
- Admin 요구사항: Portfolio_Admin `main`의 `docs/workflow/briefs/2026-12-13-public-redesign-admin-support.md` (역할별 소개 문구, Organization 섹션 항목 공개 투영, Teaching 누적 실적 공개 산출 규칙, 활동별 기관 연결 순서, Writing 대표 이미지 공개).
- 와이어프레임: Portfolio v2 와이어프레임 캔버스(비공개 Artifact). 구조(IA)는 여기서 확정하고, 시각 디자인은 별도 단계로 다룬다.
- 시안: Portfolio 기록 보관소 시안 캔버스(비공개 Artifact, 시각 참고용). Home, Teaching 상세, Writing 상세, Resume 4페이지(활동 이력·Developer·Educator·Entrepreneur), 공통 상단 컴포넌트. 초기 통합 Resume 시안은 활동 이력로 대체됐다.
- 후속 작업: 시각 원칙 승인(디자인 단계) → Tasks 작성. Product 문서(IA·Flow·공개 Surface·Experience README)는 2026-12-15에 개정했다.
