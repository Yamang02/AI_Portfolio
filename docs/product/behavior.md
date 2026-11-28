# Product Behavior

> 상태: 합의사항 기반 검토 초안.

## 콘텐츠 관리

Admin에서 Resume 구성, Project, Writing, Work Experience, Education, Teaching, Activity, Event, Certification, Organization(담당자 포함), 분류, Asset, Session 및 Settlement를 관리한다. Profile은 코드에서 관리한다.

Project는 Metadata와 Overview를 함께 편집하고 Related Content를 연결한다. Publication, Featured, Sort Order는 Project 관리에서 함께 설정할 수 있다. 별도 Technical Card는 제공하지 않는다. 기술적 문제 해결 과정은 Writing으로 작성한다. Writing은 Markdown 본문을 지원한다. Asset은 기존 자산 선택 또는 신규 업로드로 참조할 수 있다. 외부 리소스 참조를 지원한다. 외부 URL의 독립 Entity 여부는 미정이다.

## 발행과 삭제

- Draft, Published, Private를 지원하는 콘텐츠에서는 작성 단계와 발행 단계의 검증 요구를 구분한다. Draft는 최소 정보로 저장하고 발행 시 도메인별 공개 조건을 충족해야 한다.
- 임시 저장, 공개 전 미리보기, 발행 후 저장 즉시 공개본 반영을 지원한다.
- Unpublish는 공개 중단이며 Delete는 영구 삭제다. 예약 발행, 변경 이력, 복원, Archive 및 휴지통은 제공하지 않는다.
- 발행 상태와 노출 위치는 독립적으로 관리한다. 모든 도메인에 공통 상태나 Publication Entity를 강제하지 않는다.
- 독립 콘텐츠 간 삭제가 다른 독립 Entity 삭제를 유발하지 않도록 한다. 구체적인 삭제 결과는 아래 생명주기 정책을 따른다.

## 공개 조회 및 탐색

공개 조건을 충족한 콘텐츠와 참조 대상만 노출한다. 명시적으로 연결된 공개 콘텐츠를 탐색할 수 있다. Series는 해당 Series의 순서에 따라 이전·다음 글을 탐색한다. 관계 그래프 및 자동 추천은 제공하지 않는다. 전체 통합 검색은 제공하지 않는다. Project, Writing 및 Admin은 각 콘텐츠 특성에 맞는 검색·필터링을 제공한다.

기본 정렬은 도메인별로 정의한다. Work Experience/Education은 최근 이력, Teaching/Activity는 최근 수행, Certification은 최근 취득, Writing은 최근 발행, Project/Series/Resume는 사용자 지정 순서를 기본안으로 둔다. Project와 Writing은 Featured를 지정할 수 있다. Featured는 발행 상태와 독립적이며 비공개 콘텐츠를 공개시키지 않는다.

## Resume

공개 Resume는 하나의 저장된 구성을 제공한다. Admin에서 Summary, 섹션 추가·제거, 순서 및 항목 선택·정렬을 관리한다. 동일 기관의 경력 또는 동일 행사의 활동을 묶거나 개별적으로 표현할 수 있다. 활동 수준의 수행 기간, 횟수, 누적 시간을 선택적으로 표시할 수 있다.

출력용 Resume는 Admin에서 구성하고 미리보기 및 PDF 출력을 지원한다. Resume Preset은 Summary 및 선택·구성 설정을 저장하며 원본 이력 데이터를 복제하지 않는다. 원본 수정은 다음 출력에 반영된다. 표준 Layout Template 하나를 제공하며 출력 이력은 관리하지 않는다. 공개 구성과 복수 Resume Preset은 독립적으로 Summary, 섹션 및 선택·정렬을 저장한다. PDF는 웹 비공개 이력도 선택할 수 있으며 원본의 공개 상태를 변경하지 않는다. 개별 Session은 Resume에 포함하지 않고 활동 요약 실적만 선택적으로 포함한다. 비공개 운영 정보는 모든 Resume에서 제외한다.

## 개인 업무 관리

활동별 수행 기록, 운영 횟수·시간, 예정 및 실제 수입, 정산 상태와 업무 메모를 관리한다. 기간별·기관별 실적과 수입을 조회한다. 일정 예약, 알림, 교통비·인건비, 회계, 세무, 계약서 관리는 제공하지 않는다. Google Calendar 연동은 보류한다.

## Asset

외부 Asset Library에서 파일 목록을 조회하고 선택하거나 업로드한다. 콘텐츠에서 Asset 제거는 참조 해제이며 파일 삭제가 아니다. 콘텐츠 삭제로 독립 Asset을 자동 삭제하지 않는다. 관리 대상 Asset 중 미사용 후보를 조회하고 선택적으로 일괄 삭제한다. 삭제 직전 Draft와 Private을 포함한 참조를 검증한다. 참조 중인 Asset은 삭제하지 않는다. Markdown 본문 참조도 추적 대상이다. 자동 삭제는 제공하지 않는다.

## Analytics 및 Infrastructure Monitoring

Analytics는 GA4 기반 콘텐츠별 통계를 Admin에서 제공한다. 자체 조회수 집계는 제거한다. 본인 방문과 관리 목적 조회를 제외하는 정책을 마련한다. 공개 조회수 표시는 미정이다.

Infrastructure Monitoring은 AWS 및 Railway의 비용과 리소스 사용 현황을 Admin에서 조회하는 별도 Capability다. 조회 전용이며 설정 변경 및 배포 제어는 하지 않는다.

AI Chatbot은 유지한다. 역할, 사용자 흐름, 정보 활용 및 배포 설계는 보류한다. GitHub 데이터 가져오기/동기화 범위도 미정이며 Project 등록은 GitHub에 의존하지 않는다.

## 수행 기록 및 정산

활동만 등록하거나 필요에 따라 Session을 추가한다. 개별 Session의 시간 직접 입력과 시작·종료 시각 기반 산출을 모두 지원한다. 직접 입력한 실제 수행 시간은 자동 산출 결과보다 우선하며 수정 가능하다. 회차는 수행 순서에서 산출한다. 동일 날짜의 순서는 명시적으로 구분할 수 있다. 전체 실적은 Domain의 기준에 따라 집계하며 상세 기록과 전체 실적을 합산하지 않는다. 부분 기록은 전체 실적을 수정하지 않는다.

정산은 Session 등록 여부와 무관하게 관리한다. 예정 금액과 수령 내역을 분리하고 분할 지급은 개별 수령 사실로 추가한다. 수령액은 수령 사실마다 한 번만 합산한다. 예정 금액을 알고 있을 때 미수령·부분 수령·수령 완료 여부를 산출하고 초과 수령은 별도로 식별한다. 예정 금액 미상은 완료로 추정하지 않는다. 배분된 수입만 활동별 수입으로 집계하고 미배분 금액은 별도로 표시한다. 기관별 집계에서도 동일 정산을 중복 합산하지 않는다.

## 생명주기 및 참조 처리

| Mutation | 결과 |
|---|---|
| Unpublish | 공개를 중단하여 Private 상태로 전환; 원본 및 구성 참조 유지, 공개 조회에서 제외 |
| Delete Project/Writing/Series/Event/Work Experience/Education/Certification | 독립 대상은 유지하고 해당 관계 및 Resume 참조 제거 |
| Delete Teaching/Activity | 정산 관계가 존재하면 차단; 그 외에는 종속 Session과 해당 관계를 삭제하기 전에 영향을 안내 |
| Delete Settlement | 활동은 유지; 실제 수령 기록을 포함한 삭제 영향을 안내하고 명시적으로 확인 |
| Delete Session | 활동은 유지; 자동 실적 재산출, 직접 기록 실적 유지 |
| Delete Organization/담당자 | 활동과 정산 자체는 유지; 기존 연결 및 협업 사실에 미치는 영향 안내, 정산 주체로 참조 중인 기관은 정산 관계 정리 전 삭제 차단 |
| Delete 분류 | 사용 중이면 먼저 참조 해제 또는 대체하도록 안내 |
| Delete Asset | Draft·Private 및 Markdown 포함 참조가 존재하면 차단; 관리 권한과 참조 검증이 불충분해도 차단 |
| Delete Resume 구성/Resume Preset | 원본 이력은 유지 |
| 원본 비공개 전환 | 공개 Resume·Home·관련 탐색에서 제외; 구성 선택은 유지. 재공개 시 기존 선택에 따라 노출 |
| 원본 영구 삭제 | 저장된 모든 구성에서 해당 참조 제거 |

Session의 공개용 수행 내용은 귀속 활동의 상세 탐색에서 선택적으로 제공한다. 귀속 활동의 비공개 전환은 Session의 공개 노출도 중단한다. 공개 설정은 비공개 운영 정보에 영향을 주지 않는다.

Series 다중 소속에서는 진입한 Series 문맥의 순서를 사용한다. 문맥 없이 글에 접근한 경우 임의의 Series를 정본으로 간주하지 않는다.
