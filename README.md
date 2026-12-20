# AI Portfolio

Profile, 공개 Portfolio Web 경험과 읽기 전용 공개 API 계약을 소유하는 Public Repository입니다.

## 앱

- `apps/profile`: React, TypeScript, Vite 기반 Profile 사이트
- `apps/public-web`: Next.js 기반 공개 포트폴리오
- `apps/public-api`: Admin DB의 공개 계약을 읽는 NestJS API

## 로컬 개발

Node.js >=24와 pnpm 12.17.0이 필요합니다. 저장소 루트에서 `pnpm install`로 설치합니다.

```bash
npm run dev:profile
npm run typecheck:profile
npm run test:profile
npm run build:profile

npm run dev:frontend
npm run dev:mock
npm run dev:api
npm run check:frontend
npm run test:frontend
npm run build:frontend
npm run test:e2e:frontend
```

`pnpm dev:frontend`는 API 모드로 `http://127.0.0.1:43100`에서 실행됩니다. 먼저 Portfolio_Admin에서 `pnpm dev:up`, `pnpm db:migrate`를 실행하고, [Public API 환경 예제](./apps/public-api/.env.example)를 `apps/public-api/.env`로 복사해 DB 비밀번호를 설정합니다. 연결 대상은 `127.0.0.1:55432/portfolio`, 계정은 `portfolio_public_api`, 비밀번호는 Admin `.env`의 `PORTFOLIO_PUBLIC_API_PASSWORD`입니다. 비밀번호는 URL 인코딩하고 `.env`는 커밋하지 않습니다.

별도 터미널에서 `pnpm dev:api`를 실행하면 API는 `http://127.0.0.1:43101`에서 동작합니다. `GET /api/v1/health/ready`의 HTTP 200을 확인한 뒤 `pnpm dev:frontend`를 실행합니다. Web 설정을 바꾸려면 [Web 환경 예제](./apps/public-web/.env.example)를 `apps/public-web/.env`로 복사합니다.

`pnpm dev:mock`은 API·DB 없이 fixture를 표시합니다. `dev:frontend`와 같은 포트를 사용하므로 한 번에 하나만 실행합니다. Admin의 로컬 `.env` 포트는 Web `ADMIN_WEB_PORT=43200`, API `PORT=43201`로 지정합니다. 기본값·재시작·검증용 포트는 [개발 안내](./docs/dev/development.md#local-runtime-boundaries)를 따릅니다.

Public Web E2E 첫 실행 전 Chromium을 설치합니다: `pnpm --filter public-web exec playwright install chromium`.

구 Spring backend와 Vite frontend는 E24(2026-12-18)에 제거했습니다.

[개발·검증 안내](./docs/dev/development.md)
