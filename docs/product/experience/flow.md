# User Flow — 합의된 기본 정책

상태: 2026-11-29 합의를 [Portfolio 리디자인 Brief](../../workflow/briefs/2026-12-13-public-portfolio-redesign.md)(2026-12-13~14 결정)로 개정했다. 공통 Navigation과 공개 Surface의 기본 흐름을 정한다. 구체 오류 및 기술적 분기는 후속 설계 대상이다.

## 공통 Navigation 및 탐색 상태

이 저장소에서는 공개 Portfolio에 적용한다. Admin의 동등한 탐색 원칙은 해당 저장소 소유다.

| 동작 | 결과 |
|---|---|
| `/` 진입 | `/resume`(활동 이력)으로 영구 리다이렉트 |
| Browser Back / Forward | 실제 방문 이력 이동 |
| Back to List | 진입 당시 목록의 탐색 상태 및 스크롤 복원 |
| 상세 직접 진입 후 Back to List | 소속 목록의 기본 상태로 이동 |
| Global Navigation | 해당 영역 진입점으로 이동 |
| 관련 콘텐츠 선택 | 대상 상세 직접 진입 |
| Activity의 Back | 기존 진입 문맥으로 복귀; 독립 목록 없음 |
| Event 열기 | 현재 페이지 위에 모달로 열고 URL에 반영 |
| Event 닫기 | Browser Back·Esc·바깥 선택·닫기 버튼으로 진입 문맥에 복귀 |
| Event 직접 진입 | 같은 내용을 단독 페이지로 표시 |
| Event 안의 관련 Event 선택 | 모달 내용만 교체; 모달을 겹치지 않음 |
| Event 안의 활동 선택 | 모달을 닫고 해당 상세로 이동 |

Back to List는 Project·Teaching·Writing 상세의 제목 위 링크다. 브레드크럼과 화면 안의 별도 뒤로 가기 버튼은 두지 않는다.

검색어, 필터, 분류, 정렬, 페이지는 URL에 반영한다. Event 모달의 열림도 URL에 반영한다. 로드 범위 및 스크롤 위치는 탐색 문맥에서 복원하며 URL에 스크롤을 포함하지 않는다. 사이드 패널 접힘 상태는 같은 탭 안에서 유지하고 URL에 넣지 않는다. Hover와 일시적 Popover(정렬 등)는 복원하지 않는다. 새로고침 및 링크 공유에서 URL 기반 탐색 조건을 재현한다.

2026-12-16 확정:
- 페이지: 목록은 "더 보기"로 12건씩 이어 붙인다. URL의 `page=N`은 1~N페이지까지 불러온 상태이며, 새로고침·공유·직접 진입은 N페이지까지 서버에서 그린다. 조건(검색·필터·분류·정렬)을 바꾸면 1페이지로 돌아간다.
- Event: URL은 `/events/[publicId]` 하나다. 앱 안에서 열면 현재 페이지 위 모달이고 Browser Back이 모달을 닫는다. 새로고침·공유·직접 진입은 같은 내용의 단독 페이지다.
- Activity 직접 진입 Back: 진입 문맥이 없으면 `/resume`으로 간다.

## 공개 Portfolio

[IA](./ia.md) 및 [공개 Surface](./public-surfaces.md)를 따른다.

- 분류 패널과 필터의 기본 상태는 전체다. 하나만 고르는 묶음은 "전체" 항목으로, 여러 개 고르는 묶음은 체크 없는 상태로 전체를 나타낸다([공개 Surface §12](./public-surfaces.md)). 같은 묶음 안의 여러 선택은 OR, 서로 다른 묶음과 필터·검색은 AND로 처리한다. Series 묶음은 하나만 고른다(Series 순서 정렬과 Series 정보 표시 때문).
- 적용된 조건은 결과 건수 옆에 개별 해제 칩으로 보이고, 전체 초기화 버튼을 둔다.
- 건수는 다른 조건을 반영하고 0건 항목은 흐리게 남긴다.
- Series를 고른 목록에서 Writing으로 이동하면 Series 문맥을 유지해 이전/다음 글을 제공한다.

## 후속 설계

공개 조회 오류와 접근성의 구체 구현은 후속 설계에서 확정한다. 목록 로드 방식, Event URL, Activity 직접 진입 fallback은 위 "공통 Navigation 및 탐색 상태"에서 확정했다. 저장·업로드·병합·편집 보호는 Admin 소유다.
