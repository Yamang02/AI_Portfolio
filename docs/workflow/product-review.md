# Product 정합성 검토

상태: Q01~Q09 합의 반영 및 논리 모델 보완. Product SSOT는 [Domain](../product/domain.md), [Behavior](../product/behavior.md), [Constraints](../product/constraints.md), [Experience](../product/experience/README.md)다.

## 검토 처리

Q01~Q09의 승인된 방향은 Product에 반영했다. 최소 필수 정보, 관계 cardinality, 부분 Session 집계 기준, 정산 상태 산출, 삭제 세부 규칙 및 Series 탐색 문맥은 개인 운영 원칙에 따라 도출한 기본안이다. 물리 모델 검증 및 추가 제품 요구에 따라 재검토할 수 있다.

| 시나리오 | 논리 검토 결과 |
|---|---|
| 수개월 후 과외 재개 | 기존 Teaching 유지, 선택적 Session 추가 |
| 업체의 복수 담당자 | 기관 관계에서 순서 있는 복수 선택, 첫 담당자가 주 담당자 |
| 행사에서 강의·멘토·심사 | 교육과 비교육 활동 분리, 동일 Event 참조 |
| 합산 정산·분할 수령 | 수령 사실 단위 집계, 선택 배분 및 미배분 구분 |
| 신규 Project의 기존 Project 참조 | 독립 관계, 원본 삭제 시 참조만 제거 |
| 여러 Series의 Writing | Series별 독립 순서 |
| 공개 Resume 원본 비공개 | 공개 노출 제외, 선택 유지 |
| Resume Preset 원본 삭제 | 해당 참조 제거 |
| Draft 참조 Asset 삭제 | 차단 |
| Cloudinary 미사용 정리 | 관리 범위·참조 검증 후 명시 삭제 |
| 부분 Session | 직접 실적과 상세 기록 중복 합산 금지 |
| Event 단독 기록 | 개인 실적으로 자동 집계하지 않음 |
| 정산 대상 활동 삭제 | 관계 정리 전 차단 |
| 기존 공개 URL | 보존 요구 확정, 실제 경로 매핑 미검증 |

위 결과는 문서 수준의 검토이며 구현·운영 검증 완료를 의미하지 않는다.

## 데이터 이관 검토

2026-11-05 스키마·Admin 조사 기준으로 Project의 기존 description/overview/readme, 기술 카드 및 Article을 신규 Metadata/Overview/Writing에 매핑한다. E17의 overview 이관 내용과 기존 공개 Article URL을 확인한 후 원본 중복 및 손실을 방지한다. 기존 팀 규모·성과 관련 값은 새 정형 정보에서 제외되더라도 이관 전 별도 보존·처분을 검토한다. Article의 Project/Series 단일 참조는 신규 복수 관계로 확장 가능하다. 기관 문자열의 동일 기관 판별은 자동 병합을 전제하지 않는다. 기존 Tech의 ID/이름 참조와 스크린샷 이중 표현의 정본을 검증한다. 기존 조회수, 분류 값, 공개 상태 및 식별자 매핑을 확인한다.

운영 DB 실제 schema, 행 수, 데이터 분포, 공개 URL 인벤토리, 복원 가능성은 미검증이다. 실제 데이터 삭제·이관은 별도 승인 대상이다.

## 잔여 검토 및 후속 단계

- Home Summary와 Resume Summary의 독립 편집 필요성, 관리형 분류 자체의 공개 범위, 외부 URL의 별도 도메인 필요성은 실제 사용 요구를 기준으로 검토한다.
- 담당자 삭제/소속 변경 시 과거 협업 사실의 보존 방법, 정산 주체 및 금액 배분의 구체 표현은 Dev 모델 설계에서 검증한다. 제품 의미 변경이 필요하면 재논의한다.
- Cloudinary 관리 범위, 외부 참조, Markdown 참조 식별, 삭제 경쟁 및 실패, 비공개 Asset 접근 방식은 Dev에서 검증한다.
- GitHub 연동, AI Chatbot 경험, 공개 조회수, GA4 본인 방문 제외, 인프라 API 가용성은 미확정이다.
- Profile 영어 콘텐츠 처리, Company 제공 정보 및 공유 정책은 별도 검토한다.
- Target Architecture, 물리 DB Schema, API, UI 및 문서 이동·Archive 이관은 이번 작업에서 확정하지 않는다.
