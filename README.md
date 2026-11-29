# AI Portfolio

Profile과 공개 포트폴리오 경험·조회 API를 소유하는 Public Repository.

- **프로필 랜딩**: https://www.yamang02.com
- **포트폴리오(SPA)**: https://portfolio.yamang02.com
- **Admin 원본 관리/전체 Schema**: 독립 Portfolio_Admin Repository 소유. 현재 통합 Admin 구현은 이 저장소에 남아 있다.

[Product/Dev 문서](./docs/README.md), [Repository 계약](./docs/contracts/README.md), [문서 분리 결과](./docs/workflow/repository-split/verification.md)를 확인한다. Target는 Public Next.js SSR/NestJS API이며 아래 실행 명령은 현재 React/Vite/Spring Boot 구현을 설명한다. AI Chatbot은 Target Product에서 제외했다.

## 클라우드 아키텍처

![Cloud Architecture](docs/assets/cloudarchitecture_diagram.png)

## 로컬 개발

프론트엔드는 Vite 로컬 서버로 실행하고, 백엔드와 PostgreSQL·Redis는 `backend/`의 Compose 설정으로 실행합니다.

```bash
# backend/.env.example을 backend/.env로 복사하고 필요한 값을 설정
cd backend

# 백엔드·PostgreSQL·Redis 시작
docker compose up -d postgres redis backend

# 별도 터미널에서 프론트엔드 실행
cd frontend
pnpm install
pnpm run dev
```

접속 정보: 프론트엔드 `localhost:3000` / 백엔드 API `localhost:8080`

## 연락처

- **이메일**: ljj0210@gmail.com
- **GitHub**: https://github.com/Yamang02
