# Product Behavior

> 상태: 합의사항 기반 검토 초안.

## 콘텐츠 관리

Admin에서 Resume 구성, Project, Writing, Work Experience, Education, Teaching, Activity, Event, Certification, Organization(담당자 포함), 분류, Asset, Session 및 Settlement를 관리한다. Profile은 코드에서 관리한다.

Project는 Metadata와 Overview를 함께 편집하고 Related Content를 연결한다. Publication, Featured, Sort Order는 Project 관리에서 함께 설정할 수 있다. 별도 Technical Card는 제공하지 않는다. 기술적 문제 해결 과정은 Writing으로 작성한다. Writing은 Markdown 본문을 지원한다. Asset은 기존 자산 선택 또는 신규 업로드로 참조할 수 있다. 외부 리소스 참조를 지원한다. 외부 URL의 독립 Entity 여부는 미정이다.

## Markdown 작성 및 표현

Project Overview, Writing 등 Markdown 콘텐츠는 공통 원문 Editor와 Renderer를 사용한다. CommonMark + GFM을 기본으로 하고 Mermaid, Callout, Collapsible을 지원한다. 기존 생태계 문법을 우선하며 정확한 확장 문법 및 라이브러리는 Dev에서 결정한다. 임의 HTML/CSS 및 사용자 정의 스타일은 지원하지 않는다. Renderer는 Portfolio Design System을 따르며 Light/Dark Theme, 반응형 이미지·표·코드, Heading 기반 목차, 코드 복사 및 이미지 확대를 지원한다. Admin Markdown Preview는 공개 Renderer와 동일한 표현 규칙을 사용한다. 상세 기능은 [Admin Surface](./experience/admin-surfaces.md)를 따른다.

## 발행과 삭제

발행 상태를 갖는 콘텐츠는 Draft(최초 발행 전), Published(공개), Unpublished(발행 후 공개 중단)로 구분한다. 모든 도메인에 발행 상태를 강제하지 않는다.

| Action | 이전 상태 | 결과 |
|---|---|---|
| Create | 없음 | Draft |
| Save | 모든 상태 | 상태 유지, Published이면 공개본 즉시 반영 |
| Publish | Draft | Published |
| Unpublish | Published | Unpublished |
| Republish | Unpublished | Published |
| Preview | 모든 상태 | 상태 변경 및 저장 없음 |
| Delete | 모든 상태 | 영구 삭제 |

Unpublished에서 Draft로 돌아가지 않는다. 최초 발행일은 재발행 후에도 유지한다. 기본 검증은 모든 저장에 적용하며 추가 발행 조건이 있는 도메인에만 Publish, Republish, Published Save 시 추가 검증을 적용한다. 비공개 정보 및 참조 대상 제한은 공개 조회 정책이다.

예약 발행, 자동 저장, 변경 이력, 복원, Archive, 휴지통 및 별도 수정본 관리는 제공하지 않는다. 독립 콘텐츠 삭제는 다른 독립 콘텐츠를 삭제하지 않는다.

## 공개 조회 및 탐색

공개 조건을 충족한 콘텐츠와 참조 대상만 노출한다. 명시적으로 연결된 공개 콘텐츠를 탐색할 수 있다. Series는 해당 Series의 순서에 따라 이전·다음 글을 탐색한다. 관계 그래프 및 자동 추천은 제공하지 않는다. 전체 통합 검색은 제공하지 않는다. Project, Writing 및 Admin은 각 콘텐츠 특성에 맞는 검색·필터링을 제공한다.

정렬 및 탐색 기준은 [IA](./experience/ia.md)를 따른다. Project, Teaching, Writing은 Featured를 지정할 수 있다. Featured는 Home에만 적용하고 발행 상태와 독립적이며 비공개 콘텐츠를 공개시키지 않는다. Recent는 Published Project, Teaching, Writing의 최초 발행일 내림차순으로 자동 집계한다. 수정, 재발행, Session 추가로 순서를 변경하지 않는다.

## Resume

공개 Resume는 캐릭터 이미지(Character)를 표시하며 실제 프로필 사진과 본인 연락처는 노출하지 않는다. 출력용 Resume Preset은 하나의 이미지 영역에 Character, Portrait, None 중 하나를 선택하며 기본값은 Portrait다. 두 이미지의 동시 노출은 지원하지 않는다. 이메일 및 전화번호 표시 여부는 이미지 유형과 독립적으로 선택한다. 인적 정보 원본은 Settings의 Personal Information에서 관리한다. 실제 사진 및 연락처의 공개 제한은 [Constraints](./constraints.md)를 따른다.

공개 Resume는 하나의 저장된 구성을 제공한다. Admin에서 Summary, 섹션 추가·제거, 순서 및 항목 선택·정렬을 관리한다. 동일 기관의 경력 또는 동일 행사의 활동을 묶거나 개별적으로 표현할 수 있다. 활동 수준의 수행 기간, 횟수, 누적 시간을 선택적으로 표시할 수 있다.

공개 Resume는 방문자 열람 전용이며 PDF 다운로드를 제공하지 않는다. Admin에서는 저장된 공개 구성을 복제하여 Preset을 생성하고 Preset 복제·이름 변경·삭제를 지원한다. 출력용 Resume는 Admin에서 구성하고 미리보기 및 PDF 출력을 지원한다. Resume Preset은 Summary 및 선택·구성 설정을 저장하며 원본 이력 데이터를 복제하지 않는다. 원본 수정은 다음 출력에 반영된다. 표준 Layout Template 하나를 제공하며 출력 이력은 관리하지 않는다. 공개 구성과 복수 Resume Preset은 독립적으로 Summary, 섹션 및 선택·정렬을 저장한다. PDF는 웹 비공개 이력도 선택할 수 있으며 원본의 공개 상태를 변경하지 않는다. 개별 Session은 Resume에 포함하지 않고 활동 요약 실적만 선택적으로 포함한다. 비공개 운영 정보는 모든 Resume에서 제외한다.

## 개인 업무 관리

활동별 수행 기록, 운영 횟수·시간, 예상 및 실제 수입과 업무 메모를 관리한다. 기간별·기관별 실적과 수입을 조회한다. 정산 상태와 미수령 금액을 관리하지 않는다. 일정 예약, 알림, 교통비·인건비, 회계, 세무, 계약서 관리는 제공하지 않는다. Google Calendar 연동은 보류한다.

## Asset

외부 Asset Library에서 파일 목록을 조회하고 선택하거나 업로드한다. 콘텐츠에서 Asset 제거는 참조 해제이며 파일 삭제가 아니다. 콘텐츠 삭제로 독립 Asset을 자동 삭제하지 않는다. 관리 대상 Asset 중 미사용 후보를 조회하고 선택적으로 일괄 삭제한다. 삭제 직전 Draft와 Unpublished을 포함한 참조를 검증한다. 참조 중인 Asset은 삭제하지 않는다. Markdown 본문 참조도 추적 대상이다. 자동 삭제는 제공하지 않는다. Admin은 폴더 탐색, 파일명·유형·사용 여부 검색/필터, 업로드, 선택, 참조 해제, 자산별 사용처 조회 및 삭제를 지원한다. 폴더 생성·이동·이름 변경은 Cloudinary Console에서만 수행한다. 제품별 최상위 폴더 및 자산 유형별 하위 폴더를 사용하며 폴더는 콘텐츠 관계를 결정하지 않는다.

편집 중 Ctrl+V, Drag & Drop, 파일 선택으로 즉시 업로드한다. 업로드 완료 시 Asset Library에 독립 등록하며 삽입·미리보기를 제공한다. 콘텐츠 저장 취소나 참조 해제는 파일 삭제를 발생시키지 않는다. Image는 미리보기, Video/Audio는 재생, Document는 PDF 미리보기 및 다운로드, 일반 File은 다운로드를 지원한다. 지원 형식·용량·삽입 문법 및 Cloudinary 지원 범위는 Dev에서 검증한다.

Library는 영구 삭제와 일괄 정리, Picker는 탐색·등록·선택, Editor는 삽입·참조 해제를 소유한다. URL/Markdown 삽입 문법 복사와 사용처 확인을 지원한다. Picker는 삽입 위치의 허용 유형 및 단일/복수 선택 조건을 적용한다. 삭제 직전에 저장 참조, Markdown, 인적 정보·Resume 등 비콘텐츠 참조 및 외부 소유 범위를 검증한다. 현재 편집 중 참조와 업로드도 보호 대상으로 고려한다. 보호 여부를 검증할 수 없으면 삭제를 차단한다. 보호 구현과 경쟁 조건은 Dev에서 검증한다.

## Analytics 및 Operations

Analytics는 GA4 기반 사용자 수, 세션 수, 조회수, 콘텐츠별 조회수, 유입 경로, 방문 환경, 일별·월별 추이를 Admin에 제공한다. 기간 및 콘텐츠 유형 필터를 지원한다. 본인 방문과 Admin 접근을 제외하는 정책을 마련한다. 공개 조회수, 자체 방문 로그 및 조회수 저장은 제공하지 않는다.

Operations는 Portfolio 운영 비용의 월별·연간 집계, 서비스별 비용·비중 및 월별 추이를 제공한다. 예산, 결제 상태, 알림 및 Infrastructure Monitoring은 제공하지 않는다. 비용 수집 방식과 서로 다른 통화의 합산 기준은 Dev에서 검토한다.

AI Chatbot 및 GitHub 가져오기/동기화는 폐기한다. Repository URL은 Project의 일반 Links로 관리한다.

## 수행 기록 및 정산

활동만 등록하거나 필요에 따라 Session을 추가한다. 개별 Session의 시간 직접 입력과 시작·종료 시각 기반 산출을 모두 지원한다. 직접 입력한 실제 수행 시간은 자동 산출 결과보다 우선하며 수정 가능하다. 회차는 수행 순서에서 산출한다. 동일 날짜의 순서는 명시적으로 구분할 수 있다. 전체 실적은 Domain의 기준에 따라 집계하며 상세 기록과 전체 실적을 합산하지 않는다. 부분 기록은 전체 실적을 수정하지 않는다. 횟수와 시간 각각 Manual 또는 From Sessions를 선택하며 Session 변경은 Manual 값을 변경하지 않는다.

정산은 Session 등록 여부와 무관하게 관리한다. 예정 금액과 수령 내역을 분리하고 분할 지급은 개별 수령 사실로 추가한다. 수령액은 수령 사실마다 한 번만 합산한다. 정산 상태, 미수령액, 공제 및 세금은 관리하지 않는다. 예상 수입과 실수령액을 분리하여 월별로 조회하고 연간·기관별 실제 수입을 집계한다. 배분된 수입만 활동별 수입으로 집계하고 미배분 금액은 별도로 표시한다. 기관별 집계에서도 동일 정산을 중복 합산하지 않는다. 기간(연간·월간·사용자 지정 범위), 정산 주체 또는 관련 기관, 활동의 기관 관계에 연결된 담당자, 활동 구분·유형 및 개별 활동으로 예상 수입과 실수령액을 필터링한다. 복수 필터를 조합할 수 있다. 기관·담당자·활동 관계에 의한 다중 연결로 동일 수령 사실을 중복 합산하지 않으며, 활동별 수입은 명시적으로 배분된 금액에 한정한다. 예상 수입은 예상 수령일, 실수령액은 각 Payment Receipt의 실제 수령일 기준으로 월별 집계한다. 예상 수령일 미지정 항목은 특정 월에 임의 배정하지 않고 Table에서 조회한다. Calendar는 수입 시각화 전용이며 일정·반복 일정·외부 캘린더 연동은 제공하지 않는다.

## 분류 및 기관 관리

Skill, Technology, Tag, Teaching Type, Activity Type은 평면 구조로 관리한다. 생성·이름 변경·사용처 조회·병합·미사용 삭제를 지원한다. 병합 시 기존 참조를 대상 분류로 이전한다. 사용 중인 분류는 삭제하지 않는다. Organization은 기존 기관 검색·선택을 우선하고 중복 기관 병합과 관련 이력·활동·Event·정산 조회를 지원한다. 병합은 원본과 대상 선택, 영향 및 중복 관계 확인, 명시 확인 후 단일 작업으로 참조 이전과 원본 제거를 수행한다. 동일 관계는 하나로 통합하며 Organization의 소속 담당자도 이전한다. 역할·담당자 순서 등 관계 메타데이터 충돌 보존은 Dev에서 검증한다. 자동 중복 판별·자동 병합은 제공하지 않는다. Organization 일반 삭제는 참조가 없는 경우만 허용한다.

## 생명주기 및 참조 처리

| Mutation | 결과 |
|---|---|
| Unpublish | 공개를 중단하여 Unpublished 상태로 전환; 원본 및 구성 참조 유지, 공개 조회에서 제외 |
| Delete Project/Writing/Series/Event/Work Experience/Education/Certification | 독립 대상은 유지하고 해당 관계 및 Resume 참조 제거 |
| Delete Teaching/Activity | 정산 관계가 존재하면 차단; 그 외에는 종속 Session과 해당 관계를 삭제하기 전에 영향을 안내 |
| Delete Settlement | 활동은 유지; 실제 수령 기록을 포함한 삭제 영향을 안내하고 명시적으로 확인 |
| Delete Session | 활동은 유지; 자동 실적 재산출, 직접 기록 실적 유지 |
| Delete Organization | 모든 참조가 없는 경우에만 허용; 소속 담당자 및 협업 기록 영향 안내 |
| Delete 담당자 | 활동과 정산 자체는 유지; 기존 연결 및 협업 사실에 미치는 영향 안내; 과거 협업 보존 방식은 후속 검증 |
| Delete 분류 | 사용 중이면 먼저 참조 해제 또는 대체하도록 안내 |
| Delete Asset | Draft·Unpublished 및 Markdown 포함 참조 또는 현재 편집 보호가 존재하면 차단; 관리 권한과 참조 검증이 불충분해도 차단 |
| Delete Resume 구성/Resume Preset | 원본 이력은 유지 |
| 원본 비공개 전환 | 공개 Resume·Home·관련 탐색에서 제외; 구성 선택은 유지. 재공개 시 기존 선택에 따라 노출 |
| 원본 영구 삭제 | 저장된 모든 구성에서 해당 참조 제거 |

Session의 공개용 수행 내용은 귀속 활동의 상세 탐색에서 선택적으로 제공한다. 귀속 활동의 비공개 전환은 Session의 공개 노출도 중단한다. 공개 설정은 비공개 운영 정보에 영향을 주지 않는다.

Series 다중 소속에서는 진입한 Series 문맥의 순서를 사용한다. 문맥 없이 글에 접근한 경우 임의의 Series를 정본으로 간주하지 않는다.
