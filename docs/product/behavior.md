# Product Behavior

> 상태: 합의사항 기반 검토 초안.

## 콘텐츠 관리

Admin에서 Resume 구성, Project, Writing, Experience, Education, Teaching, Activity, Event, Certification, Organization, Contact, 분류, Asset, Session 및 Settlement를 관리한다. Profile은 코드에서 관리한다.

Project는 정형 정보와 Markdown 본문을 함께 편집한다. Writing은 Markdown 본문을 지원한다. Asset은 기존 자산 선택 또는 신규 업로드로 참조할 수 있다. 외부 리소스 참조를 지원한다. 외부 URL의 독립 Entity 여부는 미정이다.

## 발행과 삭제

- Draft, Published, Private를 지원하는 콘텐츠에서는 작성 단계와 발행 단계의 검증 요구를 구분한다. Draft는 최소 정보로 저장하고 발행 시 도메인별 공개 조건을 충족해야 한다.
- 임시 저장, 공개 전 미리보기, 발행 후 저장 즉시 공개본 반영을 지원한다.
- Unpublish는 공개 중단이며 Delete는 영구 삭제다. 예약 발행, 변경 이력, 복원, Archive 및 휴지통은 제공하지 않는다.
- 발행 상태와 노출 위치는 독립적으로 관리한다. 모든 도메인에 공통 상태나 Publication Entity를 강제하지 않는다.
- 독립 콘텐츠 간 삭제가 다른 독립 Entity 삭제를 유발하지 않도록 한다. 세부 참조 제거·차단 규칙은 검토 대상이다.

## 공개 조회 및 탐색

공개 조건을 충족한 콘텐츠와 참조 대상만 노출한다. 명시적으로 연결된 공개 콘텐츠를 탐색할 수 있다. Series는 해당 Series의 순서에 따라 이전·다음 글을 탐색한다. 관계 그래프 및 자동 추천은 제공하지 않는다. 전체 통합 검색은 제공하지 않는다. Project, Writing 및 Admin은 각 콘텐츠 특성에 맞는 검색·필터링을 제공한다.

기본 정렬은 도메인별로 정의한다. Experience/Education은 최근 이력, Teaching/Activity는 최근 수행, Certification은 최근 취득, Writing은 최근 발행, Project/Series/Resume는 사용자 지정 순서를 기본안으로 둔다. Project와 Writing은 Featured를 지정할 수 있다.

## Resume

공개 Resume는 하나의 저장된 구성을 제공한다. Admin에서 Summary, 섹션 추가·제거, 순서 및 항목 선택·정렬을 관리한다. 동일 기관의 경력 또는 동일 행사의 활동을 묶거나 개별적으로 표현할 수 있다. 실제 수행 시점, 횟수, 누적 시간을 선택적으로 표시할 수 있다.

출력용 Resume는 Admin에서 구성하고 미리보기 및 PDF 출력을 지원한다. Composition Preset은 Summary 및 선택·구성 설정을 저장하며 원본 이력 데이터를 복제하지 않는다. 원본 수정은 다음 출력에 반영된다. 표준 Layout Template 하나를 제공하며 출력 이력은 관리하지 않는다. 공개 구성과 출력 Preset의 상세 관계는 검토한다.

## 개인 업무 관리

활동별 수행 기록, 운영 횟수·시간, 예정 및 실제 수입, 정산 상태와 업무 메모를 관리한다. 기간별·기관별 실적과 수입을 조회한다. 일정 예약, 알림, 교통비·인건비, 회계, 세무, 계약서 관리는 제공하지 않는다. Google Calendar 연동은 보류한다.

## Asset

외부 Asset Library에서 파일 목록을 조회하고 선택하거나 업로드한다. 콘텐츠에서 Asset 제거는 참조 해제이며 파일 삭제가 아니다. 콘텐츠 삭제로 독립 Asset을 자동 삭제하지 않는다. 관리 대상 Asset 중 미사용 후보를 조회하고 선택적으로 일괄 삭제한다. 삭제 직전 Draft와 Private을 포함한 참조를 검증한다. 참조 중인 Asset은 삭제하지 않는다. Markdown 본문 참조도 추적 대상이다. 자동 삭제는 제공하지 않는다.

## Analytics 및 Infrastructure Monitoring

Analytics는 GA4 기반 콘텐츠별 통계를 Admin에서 제공한다. 자체 조회수 집계는 제거한다. 본인 방문과 관리 목적 조회를 제외하는 정책을 마련한다. 공개 조회수 표시는 미정이다.

Infrastructure Monitoring은 AWS 및 Railway의 비용과 리소스 사용 현황을 Admin에서 조회하는 별도 Capability다. 조회 전용이며 설정 변경 및 배포 제어는 하지 않는다.

AI Chatbot은 유지한다. 역할, 사용자 흐름, 정보 활용 및 배포 설계는 보류한다. GitHub 데이터 가져오기/동기화 범위도 미정이며 Project 등록은 GitHub에 의존하지 않는다.
