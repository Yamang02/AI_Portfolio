# Frontend development

Frontend technical authority for `frontend/` (main and admin) and `profile/` (separate React site).

Redesign의 목표 정책은 [Target Frontend Architecture](./target-architecture.md)가, Public Portfolio의 시각 체계(토큰·글자 단계·레이아웃 문법·상태)는 [디자인 시스템](./design-system.md)이 소유한다. 아래 기존 규칙은 As-Is 구현에 적용한다.

Public 콘텐츠의 확장 문법은 [Markdown Renderer](./markdown-renderer.md)를 따른다.

## Reading route
1. [Common conventions](../conventions.md)
2. [Frontend conventions](./conventions.md)
3. Actual component, state, and public-contract owners identified from current code.
4. Existing [frontend architecture](../../technical/architecture/frontend-architecture.md), [frontend coding principles](../../technical/guides/frontend/coding-principles.md), and [design system](../../technical/design-system/README.md) only when their claims match current code.
5. Actual source, package scripts, public APIs, and tests.

## Responsibilities
- React composition, component and hook boundaries, interaction and state ownership
- Main/Admin separation and `profile/` application differences
- API client/query, server and UI state, accessibility and error behavior
- Presentation/design-system conventions with actual design-token sources

Legacy technical documents are migration references, not additional competing rule owners. The current code resolves what is implemented. Do not impose the main site's FSD directory structure on `profile/`.
