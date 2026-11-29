# Product documentation

Own stable product meaning, vocabulary, user-visible behavior, guarantees, and experience.

## Initial scope
AI_Portfolio contains the main portfolio, profile site, administration surfaces, and related content/service capabilities. Define domain owners incrementally from verified code and existing requirements, not from guessed categories.

## Product direction

Portfolio는 개인이 자신의 글, 작업물, 이력 및 활동을 적은 관리 노력으로 지속적으로 기록하고 선택적으로 공개하는 제품이다. 기록과 발행은 일상적으로 수행할 수 있어야 한다. 조직 규모의 업무 관리 시스템을 지향하지 않는다.

## Product design principles

- 최소 입력: 기록의 의미와 무결성에 필요한 정보만 필수화한다. 발행에 필요한 조건은 작성 단계와 구분한다.
- 점진적 정보 보완: 기본 기록을 먼저 저장하고 상세 정보는 필요할 때 추가할 수 있어야 한다.
- 선택적 관계: 도메인 의미상 필수인 관계 외에는 연결을 강제하지 않는다.
- 독립적 기능 사용: 이력 기록, 콘텐츠 발행, 수행 기록 및 정산을 필요에 따라 독립적으로 사용할 수 있어야 한다.
- 파생 정보 자동 산출: 수행 횟수, 누적 시간, 수입 집계 등 원본 사실로부터 산출할 수 있는 정보를 중복 입력하지 않는다. 근거가 불충분한 값은 추정하여 확정하지 않는다.
- 단순한 생명주기: 명시적 제품 요구가 없는 상태, 승인 단계, 변경 이력 및 관리 절차를 추가하지 않는다.
- 유연한 기록: 과거 이력과 불완전한 정보를 실제로 알려진 범위에서 기록할 수 있어야 한다.
- 최소 관리 비용: 분류, 관계 및 부가 정보의 유지에 필요한 반복적인 관리 행위를 최소화한다.
- 엄격한 정합성: 입력 편의성을 위해 도메인 의미, 데이터 무결성 또는 공개·비공개 경계를 완화하지 않는다.
- 적정 규모: CMS, CRM, LMS, 시간 기록, 정산 등 검증된 시스템의 정책을 참고한다. 개인 운영에 필요한 의미와 동작만 채택하며, 조직용 관리 기능이나 범용화는 구체적인 제품 요구가 있을 때 검토한다.

이 원칙은 Portfolio의 신규 기능과 기존 기능 개선을 판단하는 기준이다. 구체적인 도메인 의미와 관계는 Domain, 사용자 동작과 결과는 Behavior, 보장 범위는 Constraints, 이용 경험은 Experience가 소유한다.

## Authoring
- Product documents must not prescribe component names, DB fields, or technical paths as business truths.
- New domain/behavior/experience documents require evidence from current code or an explicitly approved new product decision.
- Existing product claims remain in their current documents until reviewed and moved.
- Current implementation details belong to [Dev](../dev/README.md) or code.
