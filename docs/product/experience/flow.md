# User Flow — 합의된 기본 정책

상태: 2026-11-29 합의 기준. 상세 분기, 오류 처리 및 Surface Definition은 후속 설계 대상이다.

## 공통 관리

List(검색·필터·정렬·신규 등록) → Create(최소 정보) → Detail/Edit(정보·관계·자산) → Preview/Publication → Delete(영향 확인). 발행 및 삭제 의미는 [Behavior](../behavior.md)를 따른다.

| 편집 대상 | 합의된 Surface 방향 |
|---|---|
| Project, Writing, Teaching, Activity, Event | 독립 편집 페이지 |
| Work Experience, Education, Certification | 모달 |
| Organization, Settlement | 독립 편집 페이지 |
| Session, 담당자 | 상위 콘텐츠 내부 |
| 관리형 분류 | 모달 또는 인라인 |
| Resume | 전용 구성 편집기 |
| Asset | 전용 라이브러리 및 선택 모달 |

편집 중 Organization, 분류, Asset 추가를 위해 현재 편집을 이탈하지 않는다. 자동 저장 없이 Clean/Dirty를 구분하고 미저장 변경 이탈 시 경고한다.

| Action | 미저장 변경 처리 |
|---|---|
| Save | 저장, 상태 유지 |
| Publish / Republish | 변경 저장과 상태 전이를 원자적으로 실행; 실패 시 기존 데이터/상태 유지 |
| Unpublish | 저장 여부 확인 후 공개 중단; 암묵적 저장 금지 |
| Preview | 현재 편집 내용 표시, 저장하지 않음 |
| Cancel | 미저장 변경 폐기 확인 |
| Delete | 영향 확인 후 영구 삭제 |

## Resume

Admin의 Public Resume 구성 및 Resume Preset은 동일한 편집 원칙을 사용한다. 저장된 Public Resume로 Preset을 생성하거나 기존 Preset을 복제한다. Preset 이름 변경·삭제·미리보기·PDF 출력은 Admin 전용이다. 공개 Portfolio는 저장된 Public Resume 열람만 제공한다.

Fixed Region은 이름, 전문 분야/직함, Summary, 연락처, 주요 링크 및 선택적 사진을 표시한다. 위치는 고정이며 항목별 표시 여부를 설정한다. Configurable Region은 Work Experience, Education, Teaching, Activity, Certification, Project, Skill, Technology 섹션의 추가·제거·명칭 변경·순서 변경 및 복수 동종 섹션을 지원한다. 각 섹션에서 원본 이력 선택·정렬, 동일 기관/Event 그룹화 및 활동 실적 표시 설정을 제공한다. 사용자 정의 섹션 유형 및 자유 레이아웃 편집은 제공하지 않는다.

## 활동 및 수입

Teaching/Activity 편집에서 기본 정보, 기관·담당자, 관련 콘텐츠와 자산을 관리한다. Sessions에서 개별 수행 기록, Performance에서 전체 실적, Settlements에서 연결 정산을 관리한다. Settlement 정본은 Business에서 관리하며 활동의 정산 진입점에서도 조회·등록·편집할 수 있다. 예상 금액/일자와 수령 건별 금액/일자를 구분하며 상태는 관리하지 않는다.

## Asset 및 분류

Resources의 Asset Library에서 탐색·검색·업로드·삭제·사용처 조회를 지원한다. 콘텐츠 편집과 Markdown Editor에서 기존 자산 선택 또는 신규 업로드를 지원한다. 콘텐츠에서 제거는 참조 해제이며 파일 삭제는 Library에서만 수행한다. 분류 및 기관은 기존 항목 검색·선택을 우선하며 필요 시 생성·병합한다. 삭제·공개 경계는 [Behavior](../behavior.md) 및 [Constraints](../constraints.md)를 따른다.

## 후속 설계

상세 Flow의 화면별 진입/복귀, 검증 오류, 저장 실패, 공개 미리보기, 병합 충돌, 목록 상태 유지 및 접근성은 다음 단계에서 구체화한다.
