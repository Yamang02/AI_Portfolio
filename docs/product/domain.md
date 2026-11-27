# Product Domain

> 상태: 합의사항 기반 검토 초안. Entity, Aggregate, DDL을 확정하지 않는다.

## 제품 경계

Profile은 개인 브랜딩 및 여러 사이트로 연결하는 Personal Hub다. 현재 독립 랜딩과 코드 기반 콘텐츠 관리를 유지한다. Portfolio Admin 및 Backend의 관리 대상이 아니다. Portfolio는 개인 이력, 역량, 작업물, 지식과 생각을 축적하고 공개하는 제품이다. Resume, Projects, Writing을 주요 콘텐츠 경험으로 제공한다. Admin은 Portfolio의 콘텐츠와 개인 활동 운영 정보를 관리한다. Company는 교육 사업 및 강의자료를 제공하는 별도 제품이다. Company와 제공할 데이터는 미정이며 선제 구현하지 않는다.

## Canonical vocabulary

| 개념 | 의미 및 소유 정보 |
|---|---|
| Resume | 원본 이력 데이터를 선택·조합하는 조회 모델. 독립적으로 편집할 Summary와 구성 설정을 가진다. |
| Project | 개인이 수행한 개발·교육 기획·디자인·창작·연구 등의 작업. 정형 정보와 자유 본문, 참여 역할, 개인 기여와 전체 성과를 구분한다. |
| Writing | 개인이 작성한 글의 상위 개념. Article, Dev Log, Essay, Note를 포함한다. |
| Series | 순서와 연속적인 탐색 의미를 갖는 글의 묶음. |
| Experience | 직업적 경력과 지속적 직무 수행. 직무·직위 변경은 개별 경력으로 표현할 수 있다. |
| Education | 정규 학력 및 공식 교육 수강 이력. 독학은 제외한다. |
| Teaching | 강의·특강·워크숍·멘토링·과외 등 교육 제공 활동. |
| Activity | 심사·자문·발표·행사 운영·커뮤니티·봉사 등 기타 전문적·사회적 활동. |
| Event | 여러 참여 활동이 이루어지는 행사 또는 프로그램. |
| Certification | 자격증 및 공식 역량 인증. 만료일이 없는 인증도 존재한다. |
| Organization | 활동과 관계를 맺는 기관. 공개 가능 정보는 기관명과 선택적 소개에 한정한다. 로고·홈페이지는 관리하지 않는다. |
| Contact | 실제 협업한 업무 연락처. 복수 담당자와 소속기관 없는 개인도 표현한다. 항상 비공개다. |
| Session | 실제 수행일과 운영 시간을 기록하는 개별 수행 사실. |
| Settlement | 개인 활동의 예정 수입 및 실제 수령 내역. 항상 비공개다. |
| Skill | 개인이 보유한 역량. |
| Tech | 활용하는 기술 및 도구. |
| Tag | 콘텐츠의 주제 및 특성. |
| Audience | 교육 대상 분류. |
| Asset | 재사용 가능한 콘텐츠 자산. 파일과 콘텐츠의 참조는 독립적이다. |

## 도메인별 정보와 관계

아래는 의미 수준의 정보 후보 및 관계다. 필수성, 정확한 cardinality, 저장 구조는 후속 검토에서 결정한다. 명시적으로 합의된 복수 관계는 유지한다.

- Experience: 기관, 경력명/직위, 직무, 고용 형태, 의미 있는 기간, 주요 업무와 성과. 관련 Project, Teaching, Activity, Skill, Tech를 연결할 수 있다. 동일 기관의 경력은 Resume에서 묶어 표현할 수 있다. 별도 직무 변경 모델은 없다.
- Education: Academic, Training, Course. 교육기관, 과정명, 학습 기간, 학습 내용 및 결과. 학위·전공·학점 등은 유형별 특화 정보다. 관련 Project, Skill, Tech, 증빙 Asset을 고려한다.
- Teaching: Course, Lecture, Workshop, Mentoring, Tutoring을 초기 유형으로 사용한다. 활동명, 설명, 복수 역할, Audience, 관련 기관, Skill, Tech, Tag, Asset, Project, Writing을 활용한다. 교육과정 및 강의자료 운영은 Company의 책임이다.
- Activity: Judging, Consulting, Speaking, Organizing, Community, Volunteering, Other는 초기 유형 예시다. 활동명, 설명, 복수 역할, 수행 시점, 관련 기관·역량·기술·콘텐츠를 표현한다.
- Event: 행사명, 관련 기관 및 필요에 따른 시점/기간. 복수 Teaching/Activity와 연결 가능하며 연결은 선택이다. Event 간 연관 관계를 지원한다. 별도 Event Series는 없다.
- Certification: 명칭, 발급기관, 취득일, 선택적 만료일, 인증 식별번호, 검증 링크, 관련 Skill/Tech와 증빙 Asset을 고려한다. 식별번호와 증빙의 공개 여부는 독립적이다. Award는 현재 제외한다.
- Project: 분야를 관리형 분류로 표현한다. 역할은 자유 입력이며 복수 표현이 가능하다. 프로젝트 전체 성과와 개인 기여를 구분한다. 관련 Project를 복수 참조하고 선택적으로 관계를 설명한다. Successor/Subproject 등의 강제 관계 유형이나 계층 및 별도 버전 관리는 없다.
- Writing: Article은 지식 전달과 기술 설명, Dev Log는 개발 및 문제 해결 기록, Essay는 생각과 견해, Note는 짧은 생각·관찰이다. 유형별 정보 및 요구사항을 독립적으로 검토한다. Project와 다른 Writing을 복수 참조할 수 있다.
- Series: 하나의 Writing이 여러 Series에 포함될 수 있다. 각 Series의 순서는 독립적이며 글 유형을 혼용할 수 있다. 계층형 Series는 없다.
- Organization: 한 활동에 복수 기관을 연결할 수 있다. 주최·주관·의뢰·협력·소속·발급 등 역할은 기관 자체가 아니라 관계의 의미다. 조직 연결을 강제하지 않는다. 협업 및 정산 관련 메모는 비공개다.
- Contact: 이름, 소속, 직책, 연락처, 메모를 고려한다. 기관별 복수 담당자 및 활동별 실제 담당자 연결을 지원한다. 담당자 변경으로 과거 협업 사실이 바뀌지 않는다. CRM은 범위 밖이다.
- Session: 비정기 활동은 실제 수행 기록을 지속 추가한다. 공백이 종료를 의미하지 않는다. 예정 일정 관리와 알림은 외부 캘린더의 책임이다.
- Settlement: 정산 주체, 예정 금액, 실제 수령액, 수령일, 특이사항을 관리한다. 활동과 다대다 관계를 허용한다. 개별·일괄·합산·분할 지급을 표현할 수 있어야 한다. 구체적 배분 및 상태 산출 규칙은 미정이다.

## 분류 및 공통 의미

Skill, Tech, Tag, Audience, Project Type, Teaching Type, Activity Type은 관리형 분류다. Writing Type은 고정 유형이다. 숙련도·점수는 관리하지 않는다. Skill과 Tech는 Resume에 선택적으로 노출한다. Topic의 별도 개념 유지 여부는 검토한다.

각 도메인의 정보 및 필수성은 독립적으로 결정한다. Resume에 함께 포함된다는 이유로 공통 Entity나 Aggregate를 만들지 않는다. 공통 데이터 형식만으로 의미를 통합하지 않는다. 실제 동작 차이가 없는 관계 유형을 추가하지 않는다.

## 시간, 공개, 식별

실제 알고 있는 시간 정밀도만 표현한다. 연도·연월·날짜·기간·미상 등을 필요에 따라 지원한다. 연속 기간이 의미 있는 이력과 실제 수행 사실의 축적을 구분한다. 비정기 활동에 시작일·종료일·진행 상태를 강제하지 않는다.

콘텐츠 존재, 발행 상태, 노출 위치는 서로 다른 의미다. 연결된 콘텐츠의 발행은 참조 대상의 공개를 의미하지 않는다. 공개 식별자는 안정적으로 유지한다. 제목 변경과 공개 주소는 독립적이다. Slug는 도입하지 않는다.
