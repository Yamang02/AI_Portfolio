# Public Product Behavior

상태: 기존 합의사항의 공개 경험 정책. 구현 완료를 뜻하지 않는다.

## Markdown 작성 및 표현

Project Overview, Writing 등 Markdown 콘텐츠는 공통 원문 Editor와 Renderer를 사용한다. Public은 Renderer 표현을 소유하고 Admin은 Editor/Preview 통합을 소유한다. CommonMark + GFM을 기본으로 하고 Mermaid, Callout, Collapsible을 지원한다. 기존 생태계 문법을 우선하며 정확한 확장 문법 및 라이브러리는 Dev에서 결정한다. 임의 HTML/CSS 및 사용자 정의 스타일은 지원하지 않는다. Renderer는 Portfolio Design System을 따르며 Light/Dark Theme, 반응형 이미지·표·코드, Heading 기반 목차, 코드 복사 및 이미지 확대를 지원한다. Admin Markdown Preview는 공개 Renderer와 동일한 표현 규칙을 사용한다. 상세 기능은 [Renderer 계약](../contracts/README.md)를 따른다.

## 공개 조회 및 탐색

공개 조건을 충족한 콘텐츠와 참조 대상만 노출한다. 명시적으로 연결된 공개 콘텐츠를 탐색할 수 있다. Series는 해당 Series의 순서에 따라 이전·다음 글을 탐색한다. 관계 그래프 및 자동 추천은 제공하지 않는다. 전체 통합 검색은 제공하지 않는다. Project, Writing 및 Admin은 각 콘텐츠 특성에 맞는 검색·필터링을 제공한다.

정렬 및 탐색 기준은 [IA](./experience/ia.md)를 따른다. Project, Teaching, Writing은 Featured를 지정할 수 있다. Featured는 Home에만 적용하고 발행 상태와 독립적이며 비공개 콘텐츠를 공개시키지 않는다. Recent는 Published Project, Teaching, Writing의 최초 발행일 내림차순으로 자동 집계한다. 수정, 재발행, Session 추가로 순서를 변경하지 않는다.

## Publication 소비 조건

기존 공개 콘텐츠의 최초 발행일 근거가 없는 경우에도 Published 콘텐츠는 목록과 상세에서 볼 수 있다. 발행일은 추정하지 않고 화면에서 생략한다. 발행일 정렬의 미기록 항목은 마지막에 표시하고, 발행 연도 필터와 Recent 집계에서는 제외한다.

발행 상태를 갖는 콘텐츠는 Draft(최초 발행 전), Published(공개), Unpublished(발행 후 공개 중단)로 구분한다. 모든 도메인에 발행 상태를 강제하지 않는다. 상태 전이와 발행 검증은 Admin 소유다. Public은 Published와 개별 공개 조건을 적용한다. Unpublished에서 Draft로 돌아가지 않으며 최초 발행일은 재발행 후에도 유지된다. 저장된 Published 변경은 다음 조회에 반영한다. 참조된 대상도 독립적인 공개 조건을 충족해야 한다.

## Resume

공개 Resume는 캐릭터 이미지(Character)를 표시하며 실제 프로필 사진과 본인 연락처는 노출하지 않는다. 공개 Resume는 하나의 저장된 구성을 제공한다. Summary, 섹션, 순서 및 선택된 항목을 조회·표현하며 동일 기관의 경력 또는 동일 행사의 활동을 묶거나 개별적으로 표현할 수 있다. 활동 수준의 수행 기간, 횟수, 누적 시간을 선택적으로 표시할 수 있다.

공개 Resume는 방문자 열람 전용이며 PDF 다운로드를 제공하지 않는다. 개별 Session은 Resume에 포함하지 않고 활동 요약 실적만 선택적으로 포함한다. 비공개 운영 정보는 모든 Resume에서 제외한다. 원본 비공개 전환 시 Home·Resume·관련 탐색에서 제외하고 재공개 시 기존 선택에 따라 노출한다. 구성 선택 유지 및 삭제 정리는 Admin이 보장한다. Preset의 이미지·연락처 선택·복제·PDF는 Admin 전용이며 공개 기능이 아니다.

## Series 문맥

Series 다중 소속에서는 진입한 Series 문맥의 순서를 사용한다. 문맥 없이 글에 접근한 경우 임의의 Series를 정본으로 간주하지 않는다.

## Asset 전달

Image는 미리보기, Video/Audio는 재생, Document는 PDF 미리보기 및 다운로드, 일반 File은 다운로드를 지원한다. 지원 형식·용량·삽입 문법 및 Cloudinary 지원 범위는 Dev에서 검증한다. 파일/Metadata 원본은 외부 Library, 등록·참조·삭제 보호는 Admin, 공개 전달 및 표현은 Public 소유다.

AI Chatbot 및 GitHub 가져오기/동기화는 폐기한다. Repository URL은 Project의 일반 Links로 관리한다. 공개 조회수·댓글·좋아요·통합 검색·자동 추천 및 관계 그래프는 제공하지 않는다.
