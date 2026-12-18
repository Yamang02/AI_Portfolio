# AI Portfolio

Profile, 공개 Portfolio Web 경험과 읽기 전용 공개 API 계약을 소유하는 Public Repository입니다.

## 앱

- `apps/profile`: React, TypeScript, Vite 기반 Profile 사이트
- `apps/public-web`: Next.js 기반 공개 포트폴리오

## 로컬 개발

Node.js >=24와 pnpm 12.17.0이 필요합니다. 저장소 루트에서 `pnpm install`로 설치합니다.

```bash
npm run dev:profile
npm run typecheck:profile
npm run test:profile
npm run build:profile

npm run dev:public-web
npm run check:public-web
npm run test:public-web
npm run build:public-web
npm run test:e2e:public-web
```

Public Web E2E 첫 실행 전 Chromium을 설치합니다: `pnpm --filter public-web exec playwright install chromium`.

구 Spring backend와 Vite frontend는 E24(2026-12-18)에 제거했습니다. Public API 구현은 후속 작업입니다.

[개발·검증 안내](./docs/dev/development.md)
