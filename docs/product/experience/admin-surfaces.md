# Admin — Surface Definition

상태: 2026-11-29 합의 기반. 단일 관리자용 범용 UX를 사용하며 특화 동작만 별도 명세한다. 구체 컴포넌트·라이브러리·디자인 토큰·물리 URL은 미확정이다.

탐색 위계는 [IA](./ia.md), 공통 상태 및 Mutation 흐름은 [Flow](./flow.md), 도메인 정책은 [Domain](../domain.md), [Behavior](../behavior.md), [Constraints](../constraints.md)를 따른다.

## 1. 공통 Shell 및 CRUD

| 영역 | 기본 UX |
|---|---|
| Shell | 좌측 Sidebar, 상단 Header, Main |
| Dashboard | 요약 지표 및 해당 관리 영역 바로가기 |
| List | Data Table, 검색, 필터, 정렬, 페이지네이션 |
| Create/Edit | Form |
| Detail | 정보 조회 및 관련 항목 관리 |
| Feedback | Toast, 인라인 검증 메시지 |
| Confirmation | 삭제 및 미저장 변경 확인 |
| Empty State | 간단한 상태 안내 및 등록 버튼 |

정보 밀도와 관리 효율을 우선한다. 온보딩·튜토리얼·불필요한 설명은 제외한다. 범용 UI 컴포넌트 및 일관된 CRUD를 적용한다. 목록 탐색 복귀와 Dirty 상태는 공통 Flow를 따른다.

## 2. Markdown Editor

Project Overview, Writing 본문 등 Markdown 작성 영역에 공통 Editor를 적용한다.

| 기능 | 정책 |
|---|---|
| 편집 | Markdown Source; 별도 WYSIWYG 미지원 |
| Preview | Edit / Split / Preview |
| Toolbar | Heading, 강조, 링크, 이미지, 코드, 표 및 지원 확장 문법 삽입 |
| Asset | 기존 선택, 신규 업로드, Ctrl+V, Drag & Drop |
| Code | 언어 지정, Syntax Highlighting |
| Fullscreen | 지원 |
| 저장 | 명시적 Save; 자동 저장 없음 |

원문 직접 수정과 Toolbar 삽입을 모두 지원한다. CommonMark/GFM 및 Mermaid/Callout/Collapsible 지원과 표현·보안 기준은 Behavior/Constraints를 따른다. Preview는 실제 공개 Markdown Renderer와 일치한다.

## 3. Resume Composer

좌측 구성 편집기와 우측 Live Preview의 Split View를 제공한다. Preview에서 직접 편집하지 않는다.

| 영역 | 기능 |
|---|---|
| Fixed Region | 인적 정보 표시, 이미지 유형, Summary |
| Configurable Region | 섹션 추가·삭제·명칭 변경·순서 변경 |
| Section Settings | 원본 이력 선택, 정렬, 그룹화, 표시 항목 설정 |
| Live Preview | 미저장 구성 즉시 반영 |
| Export | Resume Preset PDF 출력 |

공개 Resume의 Character 및 개인정보 제한, Preset의 Character/Portrait/None 선택은 Behavior를 따른다.

| Preview 조작 | 정책 |
|---|---|
| Mode | Public Resume: Web / Preset: PDF |
| Viewport | Web Desktop / Tablet / Mobile |
| Zoom | 25–150% |
| Fit to Width | 영역 너비에 맞춤 |
| Actual Size | 100% |
| Fullscreen | 지원 |

Web은 공개 Resume와 동일한 Renderer를 사용한다. PDF는 실제 출력과 동일한 페이지 크기·여백·페이지 나누기를 반영한다. Viewport와 Zoom은 독립적이며 조작이 실제 구성·출력 크기 또는 Dirty 상태에 영향을 주지 않는다. 일치성 구현 및 검증은 Dev에서 구체화한다.

## 4. Teaching / Activity

기본 정보 및 관계 편집에 Sessions, Performance, Related Content, Settlements 영역을 둔다. 개별 Session은 수행일 기준 목록(Timeline 또는 Table)과 등록·수정 모달을 사용한다. 수행일, 주제·내용, 시각 및 수행 시간, 공개용 정보, 비공개 메모, 공개 여부를 관리한다. 시작·종료 시각 기반 시간 산출과 수동 수정을 지원한다.

Performance는 독립 도메인이 아닌 전체 요약 실적이다. 횟수와 시간 각각 Manual / From Sessions를 선택하며 Session 등록을 강제하지 않는다. 직접 기록, 자동 집계, 누락값 및 부분 기록의 의미는 Domain/Behavior를 따른다.

## 5. Settlement

| 영역 | 기능 |
|---|---|
| Summary | 월별 예상 수입 / 실수령액 |
| Table | 정산 주체, 관련 활동, 예상 금액, 실제 수령액 |
| Detail | 기본 정보, Payment Receipt, 선택적 활동별 배분 |
| Calendar | 날짜별 예상 수입 및 수령 내역 |

월간 Calendar에서 예상과 실제를 색상 및 라벨로 구분한다. 항목 선택은 Detail, 날짜 선택은 신규 정산 또는 수령 기록 등록으로 연결한다. Table/Calendar는 월·필터를 유지하고 같은 월별 Summary를 표시한다. 예상 수령일 없는 기록은 Table에서 조회한다. 통계 조회에서는 연간·월간·사용자 지정 기간, 기관, 담당자, 활동 구분·유형 및 개별 활동의 복합 필터를 제공한다. 예상 수입과 실수령액, 배분 및 미배분 금액, 기간별 수입 추이를 조회하며 집계 기준은 Behavior를 따른다. 상태, 미수령액, 세금·공제, 일정 관리 기능은 제외한다.

## 6. Asset Library / Picker

| 기능 | Library | Picker |
|---|---|---|
| 폴더·유형 탐색, 파일명 검색 | 지원 | 지원 |
| 파일 선택·Ctrl+V·Drag & Drop 업로드 | 지원 | 지원 |
| 유형별 Preview | 지원 | 지원 |
| 단일/복수 선택, 허용 유형 제한, 삽입 | — | 지원 |
| 참조 여부 및 사용처 조회 | 지원 | — |
| 미사용 필터, 개별/일괄 삭제 | 지원 | 미지원 |
| URL/Markdown 삽입 문법 복사 | 지원 | — |

공통 탐색·업로드 UX를 재사용한다. Editor는 현재 위치 삽입 및 참조 해제를 제공한다. 업로드는 콘텐츠 저장과 독립적으로 등록되며 저장 취소 시 삭제하지 않는다. 자산 유형은 Image, Video, Audio, Document, File을 지원하며 구체 형식 및 한도는 Dev에서 검증한다.

```mermaid
flowchart TD
    U[편집 중 업로드] --> L[Library 독립 등록]
    L --> I[삽입 및 Preview]
    I --> C{콘텐츠 저장 및 참조 유지}
    C -->|예| R[Referenced]
    C -->|아니오| Q[실제 참조 확인]
    R -->|참조 해제| Q
    Q -->|참조 존재| R
    Q -->|참조 없음| N[Unreferenced 후보]
    N -->|다른 콘텐츠 사용| R
    N -->|관리자 삭제 요청| V{참조·편집 보호·권한 검증}
    V -->|통과| D[삭제]
    V -->|실패 또는 불명| B[차단]
```

Library에서 참조 콘텐츠 및 사용처를 확인하고 미사용 후보를 일괄 정리한다. Dashboard에 미사용 Asset 개수와 Library 바로가기를 제공한다. 자동 삭제는 제공하지 않는다. 폴더 생성·이동·이름 변경은 Cloudinary Console에서 관리한다.

## 7. Organization 및 분류

기존 항목 검색·선택, 인라인 생성, 사용처 조회, 정보 수정 및 미사용 삭제를 제공한다. Classification에 한해 명시 병합을 지원하며 원본/대상, 영향받는 참조 및 중복 관계를 표시한다. 확인 후 단일 작업으로 참조를 이전하고 중복 관계를 통합한 뒤 원본을 제거한다. Organization 병합은 초기 범위에서 제외한다. 자동 중복 판별 및 자동 병합은 없다. 담당자 과거 협업 보존은 후속 검증한다.

## 8. Content Preview

Project, Writing, Teaching, Activity, Event, Series, Home은 Preview 버튼으로 해당 공개 Surface의 전체 화면 Overlay를 연다. 일반 콘텐츠 편집 화면 자체에는 실시간 Split View를 강제하지 않는다. Markdown Editor 내부 Preview 및 Resume Composer Live Preview는 별도 기능이다.

실제 공개 Renderer, 미저장 편집 내용, Desktop/Tablet/Mobile 전환 및 배율 조정을 지원한다. 비공개 필드·참조를 제외하고 저장·발행 상태를 변경하지 않는다. 닫으면 기존 편집 상태로 돌아간다.

## 9. Dashboard / Analytics / Operations / Settings

IA 및 Behavior에서 확정한 기능 범위에 범용 Admin UX를 적용한다. Dashboard는 요약과 진입점만 제공한다. Analytics는 GA4 통계, Operations는 월별 비용 기록 및 집계, Settings는 Home/Personal Information/Account를 관리한다. 별도 특화 편집 UX 또는 추가 기능을 도입하지 않는다.

## 10. 후속 설계

구체 UI, Markdown 확장 문법·라이브러리, 파일 형식·용량·Cloudinary 전달 및 보호, 저장 실패 복구, PDF 출력 일치성 검증, 병합 메타데이터 처리와 접근성은 후속 Dev 및 Visual Design에서 확정한다.
