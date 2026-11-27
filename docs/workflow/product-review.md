# Product 정합성 검토 입력

상태: 실행 전 검토 목록. Product SSOT를 대체하지 않는다.

## 우선 검토할 미결 사항

- Writing 유형별 실제 필드·동작 차이, Topic과 Tag 중복, Series의 다중 소속 탐색 문맥.
- Project 수행 형태/진행 상태의 필요성 및 분류 방식. 역할은 자유 입력으로 확정.
- Teaching/Activity/Event/Session 경계 및 같은 행사·활동의 중복 기록 방지. Session의 귀속 범위, 정밀도와 시간 집계 기준.
- Settlement 다대다 관계에서 금액 배분·부분 수령·중복 집계 방지. 정산 주체와 담당자 관계, 공개 이력 삭제 시 보존 규칙.
- Organization/Contact의 과거 협업 사실 유지, 소속 변경 및 삭제 정책. Contact 제안은 직접적인 최종 승인 표현 없이 후속 논의로 넘어갔으므로 확인 필요.
- 도메인별 필수 정보·관계의 방향·cardinality·삭제 정책. 독립 Entity 연쇄 삭제 금지는 기본 방향이며 표별 세부 규칙은 미승인.
- Publication 상태 의미와 Unpublish 전이, 공개 위치별 선택 및 Asset 접근 권한. 관리형 분류 자체의 공개 범위.
- Resume 공개 구성/출력 Preset/Summary 소유권, 항목 비공개 전환 또는 삭제 시 처리. Home Summary와 Resume Summary의 관계.
- Asset 참조 식별 및 Markdown 추적, 관리 범위, 삭제 경쟁·실패·외부 직접 삭제·공유 저장소 안전성. Cloudinary API 및 비공개 자산 제공 방식은 Dev 검증.
- URL/Link 모델, 기존 공개 ID 및 주소 이관, DB의 실제 스키마와 Mapping.
- GitHub 연동 범위, AI Chatbot 경험, 공개 조회수, GA4 본인 방문 제외의 실효성, 인프라 API 가용성.
- Profile 기존 영어 콘텐츠 처리. Company 제공 정보 및 공유 정책 미정.

## 문서 정책 적용

ClipPro의 Product/Dev/Workflow/Decisions/Evolution/Archive 구분을 참고한다. 이번 초안은 Product와 검토 목록만 작성한다. 기존 AI Portfolio 문서 정책과의 경로 통합 및 Archive 이관은 별도 승인 대상이다. Product Design의 시각 문법은 아직 합의되지 않아 파일을 생성하지 않는다.
