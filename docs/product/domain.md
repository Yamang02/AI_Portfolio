# Product Domain

> 상태: 합의사항 기반 검토 초안. Entity, Aggregate, DDL을 확정하지 않는다.

## 제품 경계

Profile은 개인 브랜딩 및 여러 사이트로 연결하는 Personal Hub다. 현재 독립 랜딩과 코드 기반 콘텐츠 관리를 유지한다. Portfolio Admin 및 Backend의 관리 대상이 아니다. Portfolio는 개인 이력, 역량, 작업물, 지식과 생각을 축적하고 공개하는 제품이다. Resume, Projects, Teaching, Writing을 주요 콘텐츠 경험으로 제공한다. Admin은 Portfolio의 콘텐츠와 개인 활동 운영 정보를 관리한다. Company는 교육 사업 및 강의자료를 제공하는 별도 제품이다. Portfolio는 실제 교육 수행 이력과 당시 활용한 자료의 참조를 소유한다. Company는 정비된 공식 교육자산, 교육 프로그램, 표준 커리큘럼, 교육 서비스 견적 및 문의를 소유한다. Portfolio는 개인의 교육 철학, 실제 수행 이력, 실적 및 사례를 제공한다. Company와의 자료 연계 방식 및 공유 범위는 미정이며 선제 구현하지 않는다.

## Canonical vocabulary

이 표는 Product의 표준 용어를 소유한다. 한국어 명칭은 의미를 설명하기 위한 기준이며 화면별 최종 문구는 Experience 설계에서 결정한다. 도메인 용어와 UI 축약 표현을 구분하며, 기술 식별자나 저장 구조를 확정하지 않는다.

| 표준 용어 | 한국어 의미 | 의미 및 소유 정보 |
|---|---|---|
| Resume | 이력서 | 원본 이력 데이터를 선택·조합하는 조회 모델. 독립적으로 편집할 Summary와 구성 설정을 가진다. |
| Project | 프로젝트 | 개인의 역량을 보여줄 수 있는 결과물을 가진 목적 지향적 작업. 소프트웨어 개발을 중심으로 하며 독립적인 교육·디자인·창작·연구 결과물도 포함할 수 있다. 사업 자체나 지속적인 직무 수행은 Project가 아니다. Metadata와 Overview를 소유하며 Related Content는 독립 콘텐츠를 참조한다. |
| Writing | 글 | 개인이 작성한 글의 상위 개념. Article, Dev Log, Essay, Note를 포함한다. |
| Series | 연재·글 묶음 | 순서와 연속적인 탐색 의미를 갖는 글의 묶음. |
| Work Experience | 직무 경력 | 직업적 경력과 지속적 직무 수행. 직무·직위 변경은 개별 경력으로 표현할 수 있다. |
| Education | 학습 이력 | 정규 학력 및 공식 교육 수강 이력. 독학은 제외한다. |
| Teaching | 교육 활동 | 강의·특강·워크숍·멘토링·과외 등 교육 제공 활동. |
| Activity | 비교육 활동 | 심사·자문·발표·행사 운영·커뮤니티·봉사 등 교육 제공을 제외한 전문적·사회적 활동. |
| Event | 행사·프로그램 | 여러 참여 활동이 이루어지는 행사 또는 프로그램. |
| Certification | 자격·인증 | 자격증 및 공식 역량 인증. 만료일이 없는 인증도 존재한다. |
| Organization | 기관 | 활동과 관계를 맺는 기관. 공개 가능 정보는 기관명과 선택적 소개에 한정한다. 로고·홈페이지는 관리하지 않는다. |
| Session | 개별 수행 기록 | Teaching 또는 Activity의 선택적 상세 수행 기록. |
| Settlement | 정산 | 개인 활동의 예정 수입 및 실제 수령 내역. 항상 비공개다. |
| Skill | 역량 | 개인이 보유한 역량. |
| Technology | 기술·도구 | 활용하는 기술 및 도구. |
| Tag | 태그 | 콘텐츠의 주제 및 특성. |
| Asset | 콘텐츠 자산 | 재사용 가능한 Image, Video, Audio, Document, File. 파일과 콘텐츠의 참조는 독립적이다. |

### 하위 개념 및 공통 용어

다음 용어는 별도 도메인을 도입한다는 의미가 아니다. 소유권과 관계는 해당 Domain 및 Behavior의 정책을 따른다.

| 표준 용어 | 한국어 의미 | 구분 및 사용 기준 |
|---|---|---|
| Contact Person | 담당자 | Organization에 종속되는 담당자 정보 |
| Primary Contact | 주 담당자 | 기관 관계에서 첫 번째로 연결한 Contact Person |
| Performance | 수행 실적 | Teaching/Activity가 소유하는 전체 수행 횟수 및 누적 시간. 독립 도메인이 아니다. |
| Payment Receipt | 수령 내역 | Settlement에 포함되는 개별 금전 수령 사실; 증빙 문서를 뜻하지 않음 |
| Metadata | 정형 정보 | Project의 식별·요약·이력·역량·결과물 접근에 사용하는 정보 |
| Overview | 대표 소개 | Project가 소유하는 자유 Markdown 본문 |
| Related Content | 관련 콘텐츠 | Project와 연결된 독립 콘텐츠의 참조 |
| Summary | 요약·소개 | 해당 콘텐츠 또는 Resume 구성의 요약 정보 |
| Resume Preset | 이력서 구성 프리셋 | 출력용 Resume의 저장된 구성 |
| Education Type | 학습 이력 유형 | Academic, Course 두 유형 |
| Project Status | 프로젝트 진행 상태 | In Progress, Completed, On Hold; 선택 정보 |
| Teaching Type | 교육 활동 유형 | Teaching의 관리형 유형 |
| Activity Type | 비교육 활동 유형 | Activity의 관리형 유형 |
| Writing Type | 글 유형 | Writing의 고정 유형 |
| Article | 아티클 | 지식 전달 및 설명 |
| Dev Log | 개발 기록 | 개발 과정 및 문제 해결 기록 |
| Essay | 에세이 | 생각과 견해 |
| Note | 단상·노트 | 짧은 생각과 관찰 |
| Publication | 발행 | 콘텐츠 공개 상태에 관한 개념; 독립 Entity를 전제하지 않음 |
| Featured | 대표 노출 | 선택된 콘텐츠의 노출 지정; 발행 상태와 독립 |

### 명칭 정비 이력

| 기존 용어 | 표준 용어 |
|---|---|
| Experience | Work Experience |
| Tech | Technology |
| Extended Content | Related Content |
| Composition Preset | Resume Preset |
| Project Type / Project Category | 미채택 (별도 분류 없음) |

Activity는 일반적인 활동 전체가 아닌 비교육 활동 도메인에 한정한다. Teaching과 상호 배타적이다. Settlement는 예정 수입과 실제 수령 내역을 함께 포괄한다. Technology는 Surface에서 필요에 따라 Tech로 축약할 수 있다. Work Experience는 Product Experience 문서의 Experience와 구분한다.

## 도메인별 정보와 관계

다음은 논리적 정보와 관계의 기준이다. 저장 구조는 Dev에서 정의한다.

- Work Experience: 기관, 경력명/직위, 직무, 고용 형태, 의미 있는 기간, 주요 업무와 성과. 관련 Project, Teaching, Activity, Skill, Technology를 연결할 수 있다. 동일 기관의 경력은 Resume에서 묶어 표현할 수 있다. 별도 직무 변경 모델은 없다.
- Education: Academic(정규 학력), Course(비학위 공식 교육과정: 부트캠프, 직업훈련, 온라인 교육 등). 공식 교육과정 수강과 공식 역량 인증 취득은 각각 Education과 Certification으로 기록할 수 있다. 단순 독학 및 튜토리얼 실습은 Education에 포함하지 않는다. 교육 제공 활동은 Teaching에 기록한다. 교육기관, 과정명, 학습 기간, 학습 내용 및 결과. 학위·전공·학점은 별도 정형 정보로 관리하지 않으며 필요한 경우 과정명 또는 학습 내용에 서술한다. 관련 Project, Skill, Technology, 증빙 Asset을 고려한다.
- Teaching: Course, Lecture, Workshop, Mentoring, Tutoring을 초기 유형으로 사용한다. 활동명, 설명, 복수 역할, 관련 기관, Skill, Technology, Tag, Asset, Project, Writing을 활용한다. 교육과정 및 강의자료 운영은 Company의 책임이다.
- Activity: Judging, Consulting, Speaking, Organizing, Community, Volunteering, Other는 초기 유형 예시다. 활동명, 설명, 복수 역할, 수행 시점, 관련 기관·역량·기술·콘텐츠를 표현한다.
- Event: 행사명, 관련 기관 및 필요에 따른 시점/기간. 복수 Teaching/Activity와 연결 가능하며 연결은 선택이다. Event 간 연관 관계를 지원한다. 별도 Event Series는 없다.
- Certification: 명칭, 발급기관, 취득일, 선택적 만료일, 인증 식별번호, 검증 링크, 관련 Skill/Technology와 증빙 Asset을 고려한다. 식별번호와 증빙의 공개 여부는 독립적이다. Award는 현재 제외한다.
- Project: Metadata, Overview 및 Related Content를 구분한다. Metadata는 아래의 11개 항목으로 한정한다. Overview는 README에 해당하는 자유 Markdown 본문이다. Related Content는 관련 Writing, Project 및 Asset 등 독립 콘텐츠의 참조다. 전체 성과와 개인 기여는 서술에서 구분한다. 별도 Category/Type, Tag, 팀 규모, 등록 출처, 성과 지표, 전체 성과, Screenshot 목록, Technical Card를 정형 정보로 관리하지 않는다. 관계 설명은 선택이며 강제 관계 유형·계층·별도 버전 관리는 없다.
- Writing: Article은 지식 전달과 기술 설명, Dev Log는 개발 및 문제 해결 기록, Essay는 생각과 견해, Note는 짧은 생각·관찰이다. 유형은 작성 목적과 탐색 의미를 구분한다. 공통 Markdown 작성 및 정보 구조를 사용하며 유형별 필드를 강제하지 않는다. Project와 다른 Writing을 복수 참조할 수 있다.
- Series: 하나의 Writing이 여러 Series에 포함될 수 있다. 각 Series의 순서는 독립적이며 글 유형을 혼용할 수 있다. 계층형 Series는 없다.
- Organization: 한 활동에 복수 기관을 연결할 수 있다. 주최·주관·의뢰·협력·소속·발급 등 역할은 기관 자체가 아니라 관계의 의미다. 조직 연결을 강제하지 않는다. Organization은 선택적인 복수 Contact Person(담당자) 정보(마스킹된 이름, 선택적 직책·메모)를 소유한다. 담당자는 독립 도메인이 아니다. Teaching, Activity, Event의 기관 관계에서 해당 기관 담당자를 복수 선택하고 연결 순서의 첫 담당자를 Primary Contact(주 담당자)로 해석한다. 동일 이름의 담당자는 구분 가능해야 한다. 전체 소속·직책 변경 이력은 관리하지 않는다. 기관 없는 개인 협업은 비공개 업무 메모로 기록할 수 있다.
- Session: 실제 수행일을 기록하고 시작·종료 시각, 실제 수행 시간, 주제, 수행 내용·결과·회고, 관련 Writing/Project/Asset/외부 자료 및 비공개 메모를 선택적으로 기록한다. 실제 수행 시간은 직접 입력하거나 시각에서 산출하며 휴게시간 등을 반영해 수정할 수 있다. 비정기 활동의 공백은 종료를 의미하지 않는다. Session은 실제 수행 사실만 기록하며 변경 사유는 수행 내용 또는 회고로 기록할 수 있다. 예정 커리큘럼·회차 계획, 계획 대비 실제 비교 및 별도 Curriculum 도메인은 도입하지 않는다.
- Settlement: 정산 주체, 예상 금액, 선택적 예상 수령일, 실제 수령 내역(Payment Receipt; 금액·수령일), 특이사항을 관리한다. Teaching/Activity와 다대다 관계이며 개별·일괄·합산·분할 지급을 지원한다. 활동별 금액 배분은 선택이며 예정 금액과 실제 수령액의 배분은 각각 구분한다. 배분 합계는 해당 기준 금액을 초과할 수 없다. 미배분 금액은 별도로 표현한다. 정산 상태, 세금 및 공제는 관리하지 않는다.

- Operations: Portfolio 자체 운영 비용을 서비스, 비용 귀속 월, 실제 비용, 결제 통화, 정기 구독/사용량 기반 구분 및 선택적 메모로 기록한다. 인프라 리소스 상태는 관리하지 않는다.
- Resume: 공통 인적 정보(이름, 캐릭터 이미지, 실제 프로필 사진, 본인 이메일·전화번호, 주요 링크)를 Admin에서 관리한다. 공개 Resume와 각 Resume Preset은 전문 분야·직함, Summary, 항목별 표시 설정과 섹션 구성을 독립적으로 소유한다. Fixed Region은 기본 인적 정보 및 Summary, Configurable Region은 원본 이력을 참조하는 섹션으로 구성한다. 동일 도메인의 복수 섹션을 허용하며 사용자 정의 도메인은 도입하지 않는다. Profile 정적 콘텐츠와 별개다.

### Project Metadata

| 정보 | 필수성 | 의미 |
|---|---|---|
| Title | 필수 | 프로젝트명 |
| Summary | 선택 | 짧은 대표 소개 |
| Period | 선택 | 수행 기간 |
| Status | 선택 | 진행 상태 |
| Participation | 선택 | 개인·팀 수행 구분 |
| Role | 선택 | 참여 역할; 복수 자유 입력 |
| Contributions | 선택 | 개인 기여 |
| Skill | 선택 | 발휘한 역량 |
| Technology | 선택 | 사용 기술 및 도구 |
| Cover Asset | 선택 | 대표 이미지 |
| Links | 선택 | 저장소, 배포 사이트 및 결과물 링크 |

| Status | 의미 |
|---|---|
| In Progress | 현재 작업 진행 중 |
| Completed | 의도한 결과물 구현 완료 |
| On Hold | 미완성 상태에서 작업 보류 |

Completed는 영구 종료를 뜻하지 않는다. 개발을 재개하면 In Progress로 변경할 수 있다. 유지보수 및 서비스 운영 상태는 별도 관리하지 않는다.

Publication, Featured, Sort Order는 Metadata와 구분되는 발행·노출 구성 정보다. 별도 도메인을 도입하지 않는다.

## Asset 참조 의미

Referenced / Unreferenced는 원본의 실제 참조 관계로부터 산출하는 정보이며 별도 생명주기 상태가 아니다. 미저장 편집 참조 및 진행 중 업로드는 삭제 보호 대상으로 고려한다. 미사용 후보는 외부 소비자의 참조 부재를 보장하지 않는다.

## 분류 및 공통 의미

Skill, Technology, Tag, Teaching Type, Activity Type은 관리형 분류다. Writing Type과 Education Type은 고정 유형이다. Project의 별도 Category/Type 및 Tag는 현재 도입하지 않는다. Project 탐색에는 Skill, Technology 및 관련 Writing을 활용한다. Writing의 유형과 Tag는 글의 성격, 주제, 기획·디자인·개발 등 관점을 표현한다. 숙련도·점수는 관리하지 않는다. Skill과 Technology는 Resume에 선택적으로 노출한다. Topic은 별도 제품 동작이 확인되기 전 Tag로 표현한다.

각 도메인의 정보 및 필수성은 독립적으로 결정한다. Resume에 함께 포함된다는 이유로 공통 Entity나 Aggregate를 만들지 않는다. 공통 데이터 형식만으로 의미를 통합하지 않는다. 실제 동작 차이가 없는 관계 유형을 추가하지 않는다.

## 시간, 공개, 식별

실제 알고 있는 시간 정밀도만 표현한다. 연도·연월·날짜·기간·미상 등을 필요에 따라 지원한다. 연속 기간이 의미 있는 이력과 실제 수행 사실의 축적을 구분한다. 비정기 활동에 시작일·종료일·진행 상태를 강제하지 않는다.

콘텐츠 존재, 발행 상태, 노출 위치는 서로 다른 의미다. 연결된 콘텐츠의 발행은 참조 대상의 공개를 의미하지 않는다. 공개 식별자는 안정적으로 유지한다. 제목 변경과 공개 주소는 독립적이다. Slug는 도입하지 않는다.

## 활동의 동일성 및 관계

Teaching과 Activity는 상호 배타적이다. 동일한 수행 사실을 양쪽에 중복 등록하지 않는다. 명칭보다 주된 수행 목적(교육 제공 여부)으로 분류한다. 독립적인 교육 의뢰 및 수행 목적을 Teaching의 동일성 기준으로 삼는다. 동일 과외의 재개는 기존 Teaching에 기록할 수 있으며 새로운 독립 의뢰나 개최 회차는 별도 활동으로 표현한다.

Event는 선택적 행사 문맥이며 Teaching/Activity의 필수 상위 소유자가 아니다. Event 단독 기록도 가능하다. Event 자체를 개인의 교육·활동 실적으로 자동 집계하지 않는다.

| 관계 | 논리적 Cardinality 및 의미 |
|---|---|
| Event — Teaching/Activity | 양쪽 0..N; 중복 연결 금지. 행사 문맥 참조 |
| Event — Event | 0..N 연관; 자기 참조 금지. 강제 계층 없음 |
| Teaching/Activity — Session | 활동당 0..N; Session은 정확히 하나의 Teaching 또는 Activity에 귀속 |
| Teaching/Activity — Settlement | 다대다; 활동은 정산 없이 존재 가능. 정산은 하나 이상의 활동을 대상으로 함 |
| Teaching/Activity/Event — Organization | 양쪽 0..N; 기관 역할은 관계 정보 |
| Organization — 담당자 | 기관당 0..N; 담당자 정보는 기관에 귀속 |
| 활동/Event의 기관 관계 — 담당자 | 0..N 순서 있는 선택; 해당 기관의 담당자만 연결 |
| Project — Project / Writing — Writing | 0..N; 자기 참조 및 동일 관계 중복 금지 |
| Writing — Project / Series — Writing | 양쪽 0..N; Series 내 동일 글 중복 금지, 순서는 Series별 독립 |
| Resume 구성 — 원본 이력 | 0..N 참조; 원본 복제 없음 |
| 콘텐츠 — 분류/Asset | 허용된 도메인별 0..N; 대표 Asset은 선택적 하나 |

관계의 양방향 조회는 별도 의미의 관계를 추가하지 않는다. 명시적 관련 Project/Writing 참조는 작성자가 선택한 방향을 보존한다.


### 논리적 관계도

아래 Mermaid 관계도는 기존 관계 정책을 시각화한다. 물리 테이블이나 기술적 Aggregate를 정의하지 않는다. 표와 본문의 불변식을 함께 읽는다.

#### 활동 및 운영 기록

```mermaid
flowchart TD
    E["Event"]
    T["Teaching"]
    A["Activity"]
    S["Session"]
    O["Organization"]
    C["Contact Person"]
    ST["Settlement"]
    R["Payment Receipt"]
    E ---|"0..N ↔ 0..N"| T
    E ---|"0..N ↔ 0..N"| A
    E ---|"0..N ↔ 0..N"| O
    T ---|"0..N ↔ 0..N"| O
    A ---|"0..N ↔ 0..N"| O
    T -->|"0..N · XOR"| S
    A -->|"0..N · XOR"| S
    T ---|"다대다"| ST
    A ---|"다대다"| ST
    O -->|"0..N"| C
    ST -->|"수령 내역"| R
```

Session은 정확히 하나의 Teaching 또는 Activity에 귀속한다(XOR). Settlement는 두 활동 유형을 통틀어 하나 이상의 활동을 대상으로 한다. Contact Person은 Organization에 종속되며, 활동 및 Event의 기관 관계에서 순서 있게 선택한다. 첫 번째 담당자가 Primary Contact다. Event 간 연관은 위 관계 표를 따른다.

#### 콘텐츠 및 Resume

```mermaid
flowchart LR
    P["Project"]
    M["Metadata"]
    V["Overview"]
    W["Writing"]
    SR["Series"]
    RP["Related Project"]
    WE["Work Experience"]
    ED["Education"]
    T["Teaching"]
    A["Activity"]
    C["Certification"]
    R["Resume"]
    PR["Resume Preset"]
    P --> M
    P --> V
    P ---|"관련 콘텐츠"| W
    P ---|"관련 콘텐츠"| RP
    W ---|"0..N ↔ 0..N"| SR
    P -.-> R
    WE -.-> R
    ED -.-> R
    T -.-> R
    A -.-> R
    C -.-> R
    R ---|"출력용 구성"| PR
```

점선은 Resume 구성에서 원본 정보를 선택·조합하는 관계를 표현한다. Resume Preset도 원본 정보를 참조하며 공개 Resume와 독립적인 구성이다. Related Project는 별도 도메인이 아닌 Project의 자기 참조를 나타낸다. Writing 간 참조 및 분류·Asset의 선택적 관계는 위 표를 따른다.

## 최소 정보와 발행 기준

다음 기준은 개인 운영 원칙에 따른 기본안이다. 명칭은 도메인 식별에 필요한 정보이며 나머지는 명시적 필수 조건이 없는 한 선택이다. 초안 작성은 최소 정보로 가능하고 공개 상태 전환은 아래 조건 및 Constraints를 따른다.

| 도메인 | 의미 있는 기록의 최소 정보 | 선택 정보 및 특화 |
|---|---|---|
| Project | 명칭 | Metadata 및 Overview의 나머지 정보 |
| Writing | 유형, 제목 또는 본문 | Summary, 분류, 참조; Note는 제목 없이 본문으로 식별 가능 |
| Series | 명칭 | 소개, 대표 Asset, 글 목록 |
| Work Experience | 경력명 또는 직위 | 기관, 고용 형태, 기간, 업무·성과, 관계 |
| Education | 과정명, 유형 | 기관, 기간, 학습 내용 및 결과 |
| Teaching/Activity | 활동명, 유형 | 역할, 기관, 기간, 실적, 콘텐츠 및 Session |
| Event | 행사명 | 기간, 기관, 활동 참조 |
| Certification | 명칭 | 발급기관, 취득·만료일, 인증번호, 검증 링크, 증빙 |
| Organization | 기관명 | 소개, 담당자 |
| 담당자 | 마스킹된 이름 | 직책, 메모 |
| Session | 귀속 활동, 실제 수행일 | 시각, 실제 시간, 공개용 내용, 비공개 메모 |
| Settlement | 대상 활동 및 예정 금액 또는 실제 수령 내역 | 정산 주체, 예상 수령일, 배분, 메모 |
| 관리형 분류 | 명칭 | 설명 등 필요한 정보 |
| Asset 참조 | 식별 가능한 외부 자산 | 용도별 설명 및 순서 |

공개 Project/Work Experience/Education/Teaching/Activity/Event/Certification/Series는 식별 가능한 명칭과 해당 유형이 필요한 경우 유형을 갖는다. 공개 Writing은 유형과 본문을 갖추며 Note 외에는 제목을 요구한다. 공개 Session은 공개 가능한 귀속 활동과 공개용 내용을 갖는다. 공개용 요약과 관계는 선택이며 비공개 정보의 입력은 발행 전제 조건이 아니다.

## 수행 실적의 정본

Teaching/Activity는 전체 수행 횟수 및 누적 시간을 직접 기록하거나 Session에서 산출할 수 있다. 횟수와 시간 각각의 기준은 직접 기록 또는 Session 집계 중 하나로 명확히 구분한다. 부분 Session 기록은 직접 기록한 전체 실적을 대체하지 않는다. 미기록 시간은 0으로 간주하지 않는다. Session 집계에서 시간이 누락되면 전체 시간으로 단정하지 않는다. Event 및 Resume의 그룹 표현은 동일 활동을 중복 집계하지 않는다.
