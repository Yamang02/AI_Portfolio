# Frontend development

Frontend technical guidance for `apps/profile/` and `apps/public-web/`. Legacy integrated `frontend/` main/Admin implementation was removed in E24 (2026-12-18); its descriptions below are historical references only.

Redesign의 목표 정책은 [Target Frontend Architecture](./target-architecture.md)가, Public Portfolio의 시각 체계(토큰·글자 단계·레이아웃 문법·상태)는 [디자인 시스템](./design-system.md)이 소유한다. 현재 앱은 공통 규칙과 각 앱의 구현을 따른다. 기존 통합 frontend 전용 규칙은 역사 참고다.

Public 콘텐츠의 확장 문법은 [Markdown Renderer](./markdown-renderer.md)를 따른다.

## Reading route
1. [Common conventions](../conventions.md)
2. [Frontend conventions](./conventions.md)
3. Actual component, state, and public-contract owners identified from current code.
4. Existing [frontend architecture](../../technical/architecture/frontend-architecture.md), [frontend coding principles](../../technical/guides/frontend/coding-principles.md), and [design system](../../technical/design-system/README.md) only when their claims match current code.
5. Actual source, package scripts, public APIs, and tests.

## Responsibilities
- React composition, component and hook boundaries, interaction and state ownership
- Public Web and `apps/profile/` application boundaries
- API client/query, server and UI state, accessibility and error behavior
- Presentation/design-system conventions with actual design-token sources

Legacy technical documents are historical references, not additional competing rule owners. The current code resolves what is implemented. Do not impose the Public Web FSD-derived structure on `apps/profile/`.
