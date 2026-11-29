# User Flow — 합의된 기본 정책

상태: 2026-11-29 합의 기준. 공통 Navigation과 공개 Surface의 기본 흐름은 합의했다. Admin 공통 UX와 주요 특화 흐름을 합의했다. 구체 오류 및 기술적 분기는 후속 설계 대상이다.

## 공통 Navigation 및 탐색 상태

이 저장소에서는 공개 Portfolio에 적용한다. Admin의 동등한 탐색 원칙은 해당 저장소 소유다.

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

## 후속 설계

공개 조회 오류, 목록 로드·복귀/직접 진입 fallback, 접근성의 구체 구현은 후속 설계에서 확정한다. 저장·업로드·병합·편집 보호는 Admin 소유다.
