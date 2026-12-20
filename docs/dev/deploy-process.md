# 배포 과정 (2026-12-20 첫 운영 배포 기준)

로컬에서 정비한 포트폴리오를 Railway 운영 환경으로 올린 과정을 다시 쓸 수 있는 순서로 정리했다. 단계마다 그날 실제로 한 일과 누가 했는지(JJ / 조정 Agent / 작업 Agent)를 적는다. 비밀번호, 키, 연결 주소, Railway 기본 도메인은 적지 않는다(값은 JJ의 비밀번호 관리자와 Railway 서비스 변수에만 있다).

- 이 저장소의 배포 설정: [배포](./deploy.md). Admin 쪽 절차와 DB: Portfolio_Admin `docs/ops/deploy.md`, `docs/ops/database.md`, `docs/ops/backup.md`.
- 그날의 자세한 시간순 기록(결정 이유, 막힌 곳): Portfolio_Admin `docs/ops/deploy-log-2026-12-20.md`. 이 문서는 그 기록 이후의 일(IaC 적용 확인, 백업 첫 실행, Seal, 정리)까지 담는다.
- 표기: **[JJ]** 사람이 직접, **[조정 MCP]** 조정 Agent가 Railway·AWS·Cloudinary·Cloudflare MCP로, **[작업]** 작업 Agent가 코드·PR로(GitHub API와 로컬 빌드·테스트).

## 전체 구성

| 구성 | 위치 |
|---|---|
| Public Web(`portfolio.yamang02.com`), Public API(내부망 전용) | Railway, 이 저장소 |
| Admin API + Admin Web(`admin.yamang02.com`), 백업 cron | Railway, Portfolio_Admin |
| PostgreSQL 17 | Railway(싱가포르). 외부 접속은 닫혀 있음 |
| 세션 저장소 | Redis Cloud(싱가포르) |
| 이미지 | Cloudinary(운영 폴더 `portfolio/`) |
| 백업 보관 | Cloudflare R2 |
| DNS, 리틱체 글꼴 | AWS Route 53, 프로필 사이트 S3·CloudFront(Terraform) |

## 1. 데이터 기준 잡기: 스키마와 콘텐츠 분리

1. 콘텐츠 원본은 로컬 DB로 정한다. seed로 다시 만들지 않는다(커밋에 내용이 남기 때문).
2. 운영 스키마는 저장소 Migration으로 만들고, 콘텐츠는 로컬에서 뜬 data-only 덤프로 넣는다.
3. 덤프에서는 계정, API Client, 쓰기 기록, 정산·영수증·운영비를 뺀다.
4. 넣기 전에 빈 DB에 Migration → `pg_restore --data-only --single-transaction`(portfolio_migration)이 통과하는지 리허설한다.

그날: [JJ] 로컬 덤프(39개 테이블). [작업] 리허설 통과. 덤프 도중 이력 교육 탭 기간이 사라지는 저장 버그를 찾아 고쳤다(Admin #39) → [JJ] SQL로 되돌리고 덤프를 다시 떴다.

## 2. 배포 방식과 코드

1. Railway가 GitHub 저장소를 직접 연결해 빌드한다(이미지 저장소 없음). 서비스마다 Dockerfile을 둔다. Production은 `main`을 따른다.
2. 이미지는 로컬에서 먼저 빌드·실행해 health와 주요 화면을 본다. 깨끗한 Docker 설치에서만 드러나는 미선언 의존성을 이때 잡는다.
3. 검색 노출은 `PUBLIC_WEB_SITE_ORIGIN`이 운영 주소일 때만 열린다(그 밖은 noindex).

그날: [작업] Admin #40(Admin API가 Admin Web을 같은 Origin으로 제공, CSP), Public #124(Dockerfile, standalone, SITE_ORIGIN), Public #126(`/health`). `main`으로의 통합 PR(Admin #41, Public #125)은 [JJ]가 머지.

## 3. 운영 DB

1. 예전 자원을 정리하고 PostgreSQL 17을 만든다. 외부에서 Migration과 덤프를 넣는 동안만 TCP 프록시를 연다.
2. `roles.sql`(Role 5개) → `db:migrate` → 콘텐츠 복원 → Cloudinary 폴더 값 UPDATE → 로컬과 행 수 비교.
3. 다 넣으면 TCP 프록시를 닫는다.

그날: [조정 MCP] 예전 PostgreSQL 16 삭제(JJ 승인), PostgreSQL 17 생성, TCP 프록시 생성. [JJ] Role·Migration·복원·비교(프로젝트 16, 글 73, 교육 17, 자산 1264). 이후 [조정 MCP] JJ 요청으로 TCP 프록시를 닫았다.

## 4. Railway 서비스와 비밀값

1. 서비스는 소스 없이 먼저 만들고, 변수를 넣은 뒤 저장소를 연결한다(비밀값 없는 빌드 실패를 피함).
2. 비밀이 아닌 값(APP_ENV, CORS, PORT, 내부 주소 등)과 서비스 설정은 코드나 MCP로, 비밀값은 사람이 Railway 화면에서 직접 넣는다.
3. 비밀값은 넣은 뒤 Seal해서 다시 읽히지 않게 한다.

그날: [조정 MCP] 서비스 `admin`, `public-api`, `public-web` 생성, 비밀 아닌 변수와 서비스 설정, Public 저장소 연결, 배포 로그로 원인 진단. [JJ] 비밀값 입력, Admin 저장소 연결(앱 권한 문제로 MCP 연결 거절), Redis Cloud 생성. 막힌 곳: Redis 주소 형식 → 접속 실패 → JJ가 주소 수정 후 세 서비스 정상.

Seal 완료([JJ], 이름만 적음):

| 서비스 | Seal한 변수 |
|---|---|
| admin | `ADMIN_API_DATABASE_URL`, `ADMIN_API_SESSION_SECRET`, `ADMIN_API_REDIS_URL`, `ADMIN_API_CLOUDINARY_URL` |
| public-api | `PUBLIC_API_DATABASE_URL` |
| backup | `BACKUP_DATABASE_URL`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` |

## 5. 관리자 계정

운영 DB에 `bootstrap:account`를 실행한다. 처음엔 원인 없이 실패만 나와서, 비밀값 없이 원인 종류만 보여 주게 고쳤다([작업] Admin #42). 실행은 [JJ]가 로컬에서 한다.

## 6. 도메인

1. DNS는 Route 53에 그대로 두고, 이름만 Railway로 돌린다(CNAME + Railway 소유 확인 TXT).
2. 콘솔이나 API로 먼저 바꾼 값은 Terraform 코드에도 넣는다. 그렇지 않으면 다음 apply가 되돌린다.

그날: [조정 MCP] Route 53에서 `portfolio`, `admin`의 예전 CloudFront A Alias 삭제, CNAME·TXT 추가. [작업] Terraform 반영(Public #129, import 블록). 예전 프론트엔드 CloudFront는 되돌릴 길로 남겨 두었다.

## 7. 글꼴(리틱체)

리틱체는 라이선스상 저장소와 이미지에 넣지 않는다. 원본 OTF를 S3에 두고, Public Web이 같은 도메인 경로 `/fonts/reatic/*`를 그곳으로 넘긴다(빌드 변수 `PUBLIC_WEB_REATIC_FONT_ORIGIN`).

그날: [작업] rewrite(Public #127), CloudFront 경로 동작의 Terraform 반영(Public #128). [JJ] 원본 업로드(presigned URL). [조정 MCP] 프로필 CloudFront에 `fonts/reatic/*` 동작 추가, Railway 변수 입력.

## 8. 백업

1. Railway 안의 cron 서비스 `backup`이 매일 03:00 KST에 내부망으로 `pg_dump -Fc`(portfolio_backup, 정산 포함 전체)를 떠서 R2 `portfolio/daily/`에, 한국 날짜 1일이면 `portfolio/monthly/`에도 올린다.
2. 보관은 R2 수명 주기 규칙이 맡는다. 스크립트는 지우지 않는다.
3. 첫 실행은 손으로 돌려 R2에 파일이 생기는지 본다.

그날: [작업] 백업 이미지·스크립트(Admin #44). [조정 MCP] Railway `backup` 서비스와 비밀 아닌 변수, cron 수동 실행. R2 버킷과 수명 주기 규칙(매일 30일, 매달 12개월 권장)은 조정 Agent가 Cloudflare 쪽에서 맡았다. [JJ] R2 토큰과 백업 DB 주소 입력.

막힌 곳: 첫 실행에서 backup 서비스가 Admin API 이미지로 떴다. 저장소 루트의 `railway.json`이 같은 저장소의 모든 서비스에 적용됐기 때문이다. Config as Code를 걷어낸 뒤(9단계) 백업 Dockerfile로 빌드됐고, 수동 실행으로 R2에 `portfolio/daily/2026-12-20T12-41-15Z.dump`(약 1MB)가 생겼다.

## 9. Railway IaC

Config as Code(`railway.json`)가 2027-01-01에 끝나서 Railway IaC(`.railway/railway.ts`)로 옮겼다.

1. 한 Railway 프로젝트를 두 저장소가 나눠 쓰므로 저장소마다 partial을 둔다: Portfolio_Admin `admin`(admin, backup), 이 저장소 `public`(public-api, public-web).
2. Postgres는 어느 partial에도 넣지 않는다(IaC가 지우거나 다시 만들 수 없게). 변수는 IaC가 관리하지 않는다(`variables: { managed: false }`). 파일은 production에서만 동작한다.
3. 파일 값은 Railway에서 읽은 현재 서비스 설정과 맞춘다. `railway/iac`를 불러오려면 저장소 루트 devDependency로 `railway`(TypeScript SDK)가 필요하다.
4. 실행: `npm i -g @railway/cli` → 저장소 폴더에서 `railway login` → `railway link`(Yamang_Portfolio, production) → `railway config migrate status` → `railway config plan` → 차이가 있을 때만 `railway config apply`. 삭제·다시 만들기·도메인 제거가 보이면 apply하지 않는다.

그날: [작업] Admin #45, Public #130(파일과 `railway.json` 제거), Admin #46과 #130에 SDK 추가. [JJ] CLI 설치와 실행. `migrate status`는 Config as Code를 읽는 서비스가 없다고 나왔고, `plan`은 두 저장소 모두 "already up to date"여서 apply할 것이 없었다.

## 10. 정리

- Railway staging 환경: 서비스 생성이 모든 환경에 적용되어 staging에도 실패한 서비스가 생겼다. [조정 MCP] public-web은 지웠고, admin과 public-api는 남아 있다(한 번은 삭제가 중간에 끊겼고, 한 번은 권한 확인에서 멈췄다).
- 브랜치: [작업] `main`을 `dev`에 merge commit으로 합쳤다(#131). `staging` 브랜치는 JJ 결정으로 남긴다(staging을 빼는 #132는 닫음).

## 남은 일

- Railway staging 환경에 남은 admin, public-api 정리.
- Terraform `plan`으로 #128·#129 반영 확인, 프로필 CloudFront 기본 동작의 코드·운영 차이 정리, 안정된 뒤 예전 프론트엔드 CloudFront·버킷 정리.
- 백업 복원 리허설(Portfolio_Admin `docs/ops/backup.md`), 문의 메일(EmailJS).
