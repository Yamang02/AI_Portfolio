# 배포 (Public API · Public Web)

2026-12-20 JJ 결정. Admin 쪽 순서와 DB는 Portfolio_Admin의 `docs/ops/deploy.md`를 따른다.

## 방식

- Railway가 이 저장소를 직접 연결해 빌드한다. 서비스마다 Dockerfile과 `railway.json`을 둔다.
- 환경별 Branch: Staging 환경은 `staging`, Production 환경은 `main`([Branch 정책](./branching.md)). `staging` → `main` 승격 PR 머지가 Production 배포다.
- 빌드 맥락은 저장소 Root다(`docker build -f apps/<app>/Dockerfile .`). `watchPatterns`로 다른 앱만 바뀐 커밋은 다시 빌드하지 않는다.
- Profile은 지금처럼 AWS(S3·CloudFront)로 배포한다.

| 서비스 | Dockerfile / 설정 | 공개 | Health check |
|---|---|---|---|
| Public API | `apps/public-api/Dockerfile`, `apps/public-api/railway.json` | 외부에 열지 않는다. Public Web만 Railway 내부 주소로 부른다 | `/api/v1/health/ready` |
| Public Web | `apps/public-web/Dockerfile`, `apps/public-web/railway.json` | `https://portfolio.yamang02.com` | `/health` |

## 변수

비밀값과 환경마다 다른 값은 Railway 서비스 변수에 둔다. 환경과 상관없이 같은 값은 코드 기본값이다(연결 수, 시간 제한, 요청 제한). `PORT`는 Railway가 넣는다.

| 서비스 | 변수 | 값 |
|---|---|---|
| Public API | `PUBLIC_API_DATABASE_URL` | 비밀. `portfolio_public_api` Role 연결 |
| | `PUBLIC_API_CORS_ORIGINS` | 공개 사이트 Origin. Production은 `https://portfolio.yamang02.com`. 운영에서 비면 시작하지 않는다 |
| | `PUBLIC_API_TRUST_PROXY` | Railway 프록시 뒤라 `true` |
| | `PUBLIC_API_ASSET_MANAGED_CLOUD_NAME` | Cloudinary cloud name. 운영에서 비면 시작하지 않는다 |
| Public Web | `PUBLIC_API_BASE_URL` | Public API의 Railway 내부 주소(`http://<서비스>.railway.internal:<PORT>`) |
| | `PUBLIC_WEB_SITE_ORIGIN` | 이 배포의 Origin. Production은 비워 두면 `https://portfolio.yamang02.com`. Staging은 Staging 주소를 넣는다 |
| | `PUBLIC_WEB_REATIC_FONT_ORIGIN` | 리틱체 원본 OTF를 둔 https 주소(파일 이름 앞까지, 예: `https://<CloudFront 도메인>/fonts/reatic`). `/fonts/reatic/<파일>` 요청을 이 주소로 넘긴다. 비우면 리틱체 자리가 Pretendard로 보인다 |

- 검색 노출: `PUBLIC_WEB_SITE_ORIGIN`이 Production Origin이 아니면 모든 페이지가 `noindex`이고 `robots.txt`가 전체를 막는다. Staging은 이 값만 넣으면 검색에서 빠진다.
- `PUBLIC_WEB_SITE_ORIGIN`과 `PUBLIC_WEB_REATIC_FONT_ORIGIN`은 빌드 때 쓰인다(미리 만든 페이지, robots, 주소 넘기기). Railway는 서비스 변수를 Dockerfile의 `ARG`로 넘기므로 따로 할 일은 없고, 값을 바꾸면 다시 배포해야 반영된다.
- 리틱체는 라이선스상 저장소와 이미지에 넣지 않는다. 원본 `REATICFixed-Regular.otf`·`REATICFixed-Bold.otf`를 그대로 저장소(S3 등)에 올리고 위 변수에 주소를 넣는다.
- 문의 메일(EmailJS)은 이번 배포 범위가 아니다. 메일 버튼은 주소를 넘겨받을 때만 나오고 지금은 넘기지 않는다.
