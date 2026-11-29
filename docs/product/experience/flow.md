# User Flow — 합의된 기본 정책

상태: 2026-11-29 합의 기준. 공통 Navigation과 공개 Surface의 기본 흐름은 합의했다. Admin 공통 UX와 주요 특화 흐름을 합의했다. 구체 오류 및 기술적 분기는 후속 설계 대상이다.

## 공통 Navigation 및 탐색 상태

공개 Portfolio와 Admin에 공통 적용한다.

| 동작 | 결과 |
|---|---|
| Browser Back / Forward | 실제 방문 이력 이동 |
| Back to List | 진입 당시 목록의 탐색 상태 및 스크롤 복원 |
| 상세 직접 진입 후 Back to List | 소속 목록의 기본 상태로 이동 |
| Global Navigation | 해당 영역 진입점으로 이동 |
| 관련 콘텐츠 선택 | 대상 상세 직접 진입 |
| Activity / Event의 Back | 기존 진입 문맥으로 복귀; 독립 목록 없음 |

검색어, 필터, 정렬, 페이지 또는 탐색 탭은 URL에 반영한다. 로드 범위 및 스크롤 위치는 탐색 문맥에서 복원하며 URL에 스크롤을 포함하지 않는다. Hover, 일시적 Popover는 복원하지 않는다. 새로고침 및 링크 공유에서 URL 기반 탐색 조건을 재현한다. Activity/Event의 직접 진입 시 Back의 fallback 및 구체 URL 형식은 후속 설계에서 정한다.

## 공개 Portfolio

[IA](./ia.md) 및 [공개 Surface](./public-surfaces.md)를 따른다. 목록의 복수 필터는 동일 분류 내 OR, 서로 다른 분류 간 AND로 처리하며 개별 해제 및 전체 초기화를 제공한다. Series에서 Writing으로 이동할 때 Series 문맥을 유지한다.

## 공통 관리

[Admin Surface](./admin-surfaces.md)의 범용 CRUD 패턴과 특화 편집기를 적용한다. 일반 콘텐츠 Preview는 전체 화면 Overlay에서 미저장 내용을 공개 Renderer로 표시하고 종료 시 편집 상태를 복원한다. Resume Composer의 Live Preview 및 Markdown 편집기 내부 Preview는 별도 특화 흐름이다.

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

Fixed Region의 인적 정보 및 단일 이미지 영역은 [Behavior](../behavior.md)의 Resume 정책을 따른다. Preset은 이미지 유형 및 연락처 표시 여부를 독립적으로 설정한다. Configurable Region은 Work Experience, Education, Teaching, Activity, Certification, Project, Skill, Technology 섹션의 추가·제거·명칭 변경·순서 변경 및 복수 동종 섹션을 지원한다. 각 섹션에서 원본 이력 선택·정렬, 동일 기관/Event 그룹화 및 활동 실적 표시 설정을 제공한다. 사용자 정의 섹션 유형 및 자유 레이아웃 편집은 제공하지 않는다.

## 활동 및 수입

Teaching/Activity 편집에서 기본 정보, 기관·담당자, 관련 콘텐츠와 자산을 관리한다. Sessions에서 개별 수행 기록, Performance에서 전체 실적, Settlements에서 연결 정산을 관리한다. Settlement 정본은 Business에서 관리하며 활동의 정산 진입점에서도 조회·등록·편집할 수 있다. 예상 금액/일자와 수령 건별 금액/일자를 구분하며 상태는 관리하지 않는다. Settlement의 Table/Calendar 전환은 선택 월 및 필터를 유지하고 공통 월별 Summary를 제공한다. 날짜 선택은 정산 또는 수령 내역 등록 진입점이다.

## Asset 및 분류

Resources의 Asset Library에서 탐색·검색·업로드·삭제·사용처 조회를 지원한다. 콘텐츠 편집과 Markdown Editor에서 기존 자산 선택 또는 신규 업로드를 지원한다. 콘텐츠에서 제거는 참조 해제이며 파일 삭제는 Library에서만 수행한다. 분류 및 기관은 기존 항목 검색·선택을 우선하며 필요 시 생성한다. 명시 병합은 분류에 한해 제공한다. 삭제·공개 경계는 [Behavior](../behavior.md) 및 [Constraints](../constraints.md)를 따른다.

## Asset 업로드 및 삭제 흐름

편집 중 업로드 → Library 독립 등록 → 현재 편집 위치 삽입/Preview → 콘텐츠 저장으로 참조 확정 또는 취소/해제로 미사용 후보가 될 수 있다. 다른 참조가 존재하면 미사용으로 분류하지 않는다. 미사용 후보 → Library 선택 → 참조·편집 보호·권한 재검증 → 명시 삭제. 실패 시 성공 처리하지 않는다. 자동 삭제는 없다.

## 후속 설계

검증 오류, 저장·업로드 실패 복구, 병합 메타데이터 충돌, 편집 보호 및 접근성의 구체 구현은 후속 설계에서 확정한다.
