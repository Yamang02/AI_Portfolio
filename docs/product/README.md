# Product documentation

Own stable product meaning, vocabulary, user-visible behavior, guarantees, and experience.

## Initial scope
AI_Portfolio는 Profile, Public Web/API와 공개 콘텐츠 경험·조회·Renderer 계약을 소유한다. 원본 작성·운영·전체 Schema는 별도 Portfolio_Admin이 소유한다. Profile은 기존 코드 기반 Personal Hub로 독립 유지한다.

## Product direction

Portfolio는 개인이 자신의 글, 작업물, 이력 및 활동을 적은 관리 노력으로 지속적으로 기록하고 선택적으로 공개하는 제품이다. 기록과 발행은 일상적으로 수행할 수 있어야 한다. 조직 규모의 업무 관리 시스템을 지향하지 않는다.

## 공개 경험 원칙

- 선택적으로 공개된 기록만 노출하고 의미·무결성·공개 경계를 보존한다.
- 불완전한 정보는 실제 알려진 정밀도로 표현하고 미확인 수치를 추정하지 않는다.
- 명시적 관계만 탐색하며 관련 콘텐츠의 공개 권한은 각각 검증한다.
- 별도 Technical Card, Project Category/Type/Tag 및 선제 범용 제품을 도입하지 않는다.

## Authoring

- Product documents must not prescribe component names, DB fields, or technical paths as business truths.
- New domain/behavior/experience documents require evidence from current code or an explicitly approved new product decision.
- Existing product claims remain in their current documents until reviewed and moved.
- Current implementation details belong to [Dev](../dev/README.md) or code.


[Domain](./domain.md), [Behavior](./behavior.md), [Constraints](./constraints.md), [Experience](./experience/README.md), [Repository 계약](../contracts/README.md)을 함께 따른다. 원본 관리 원칙의 정본은 Admin으로 이관됐으며 문서 이관 추적은 [Inventory](../workflow/repository-split/plan.md)에 기록한다.
