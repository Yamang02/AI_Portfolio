# 포트폴리오 스키마·Admin 현황 분석

조사일: 2026-11-05 (브랜치 staging, 읽기 전용 조사)
목적: E23 P01의 입력. 설계 판단은 포함하지 않고 확인된 사실, 미확인 항목, 관찰된 문제만 기록한다.

표기: **[확인]** 코드나 설정에서 직접 확인, **[미확인]** 읽지 않았거나 추정, **[관찰]** 사실에서 보이는 문제 신호(해결안 아님).

---

## 1. DB와 마이그레이션

### 1.1 기술과 변경 관리
- **[확인]** PostgreSQL, Spring Data JPA, `ddl-auto: validate`(local, production). 스키마 변경은 JPA가 하지 않는다.
- **[확인]** Flyway 의존성 존재. 설정은 환경별로 다르다.

| 환경 | Flyway | 비고 |
|------|--------|------|
| local | enabled, `baseline-on-migrate: true` | `classpath:db/migration` |
| staging | enabled, `baseline-on-migrate: true` | 동일 |
| production | **disabled** | 설정 주석: 수동으로 SQL 실행 |

- **[확인]** `backend/src/main/resources/db/migration/`에는 `V001__baseline.sql`(1,848줄, 덤프 형태) 하나뿐이다. 이후 마이그레이션이 없다.
- **[확인]** 운영 DB는 `database/production/`의 수동 SQL로 변경해 왔다. 현재 파일은 `2026-04-12_E17_gcp_cutover.sql`(one-shot: `project_technical_cards` 생성, `readme` → project-overview 이관, 검증 통과 시 `projects.readme` 제거)이다.
- **[확인]** `.gitignore` 220행에 `database/`가 있어서 `database/` 전체가 git 추적 대상이 아니다. 수동 SQL, 시드 파일, 설계 메모, 운영 덤프(`railway-prod-20260412-213412.dump`, 약 182KB)가 모두 로컬에만 있다.
- **[관찰]** 운영에서 수동으로 적용한 변경(`readme` 제거 등)이 Flyway 이력에 없다. `V001` 베이스라인에는 `projects.readme` 컬럼이 아직 있어, staging/local(Flyway)과 production의 스키마가 같은지 보장되지 않는다.
- **[관찰]** 운영 변경 SQL이 git 밖에 있어서 변경 이력과 리뷰가 남지 않는다.

### 1.2 테이블 목록 (17개, JPA 엔티티 17개와 1:1)

| 테이블 | 용도 | 주요 컬럼 |
|--------|------|-----------|
| projects | 프로젝트 | business_id, title, description, start/end_date, github_url, live_url, external_url, image_url, readme, type, source, status, is_team, team_size, role, my_contributions text[], screenshots bigint[], is_featured, sort_order |
| project_screenshots | 프로젝트 스크린샷 | project_id, image_url, cloudinary_public_id, display_order, alt_text |
| project_technical_cards | 프로젝트 기술 카드 | business_id(50), project_id, title, category, problem_statement, analysis, solution, article_id, is_pinned, sort_order |
| project_tech_stack | 프로젝트↔기술 | project_id, tech_stack_id, is_primary, usage_description |
| experiences | 경력 | business_id, title, organization, role, start/end_date, main_responsibilities text[], achievements text[], job_field, employment_type, sort_order |
| experience_projects | 경력↔프로젝트 | role_in_project, contribution_description, display_order |
| experience_tech_stack | 경력↔기술 | is_primary, usage_description |
| education | 교육 | business_id, title, organization, degree, major, start/end_date, gpa, type, sort_order |
| education_projects | 교육↔프로젝트 | project_type, grade, display_order |
| education_tech_stack | 교육↔기술 | is_primary, usage_description |
| certifications | 자격증 | business_id, name, issuer, date, expiry_date, credential_id, credential_url, category, sort_order |
| articles | 아티클 | business_id, title, summary, content, project_id, category, tags text[], status, published_at, view_count, is_featured, featured_sort_order, series_id, series_order, sort_order |
| article_series | 시리즈 | series_id, title, description, thumbnail_url, sort_order |
| article_tech_stack | 아티클↔기술 | article_id, **tech_name**, is_primary |
| tech_stack_metadata | 기술 마스터 | name, display_name, category, level, is_core, is_active, icon_url, color_hex, description, sort_order |
| profile_introduction | 프로필 소개 | content, version |
| admin_users | 관리자 계정 | username, email, password, auth_provider, role, last_login, login_attempts, locked_until, is_active |

- **[확인]** 모든 PK는 bigint + 시퀀스. 타임스탬프는 `timestamp without time zone`, `created_at`/`updated_at` 기본값 `CURRENT_TIMESTAMP`.
- **[확인]** FK 16개(전부 선언됨). `ON DELETE`: 관계 테이블은 CASCADE, `articles.project_id`와 `project_technical_cards.article_id`는 SET NULL. CHECK 제약은 없다.
- **[확인]** UNIQUE: 각 콘텐츠 테이블의 `business_id`, 관계 테이블의 쌍(예: project_id + tech_stack_id), `tech_stack_metadata.name`, `article_series.series_id`, `admin_users.username/email`. `projects.business_id`에는 UNIQUE 제약이 두 개(`projects_business_id_key`, `uk_projects_business_id`) 중복되어 있다.
- **[확인]** 상태·분류 값(`projects.type/source/status`, `articles.status/category`, `tech_stack_metadata.category/level`, `experiences.employment_type` 등)은 모두 자유 varchar이고 DB 제약이 없다.

### 1.3 관찰된 스키마 문제
1. **사이트 컨텍스트와 노출 모델 없음**: `context`, `project_visibility` 같은 컬럼·테이블이 없다. `projects.source`는 입력 출처이며 코드에서 확인된 값은 `"github"`(GitHubIntegrationService)다. 다른 값의 사용처는 [미확인].
2. **스크린샷 이중 표현**: `projects.screenshots bigint[]`와 `project_screenshots` 테이블이 공존한다. 어느 쪽이 정본인지는 [미확인].
3. **`projects.readme` 잔존**: 베이스라인에는 컬럼이 있고, 운영은 E17 스크립트로 제거 대상이다. JPA 엔티티(`ProjectJpaEntity`)에는 `readme` 매핑이 없지만, Admin DTO·커맨드(`ProjectResponse`, `ProjectResponseMapper`, `ProjectCreateCommand`, `ProjectUpdateCommand`)와 Redis `ProjectSnapshot`에는 `readme` 필드가 남아 있다.
4. **기술 스택 참조 방식 불일치**: project/experience/education은 `tech_stack_id`(FK → tech_stack_metadata.id)를 쓰고, article은 `tech_name`(FK → tech_stack_metadata.name)을 쓴다.
5. **PostgreSQL 배열 컬럼 다수**: `articles.tags`, `experiences.main_responsibilities/achievements`, `projects.my_contributions`, `projects.screenshots`. 개별 항목 메타데이터나 정렬, 번역이 필요하면 배열로는 표현이 어렵다.
6. **정렬 컬럼 이름 혼재**: `sort_order`(마스터)와 `display_order`(관계 테이블·스크린샷)가 섞여 있다.
7. **다국어 없음**: 번역 컬럼이나 테이블이 없다. `profile_introduction`은 단일 `content`와 `version`뿐이다. `profile/`의 ko/en 콘텐츠는 DB가 아니라 정적 JSON(`content.ko.json`, `content.en.json`)이다.
8. **연결 관계의 편중**: 프로젝트가 허브(경력, 교육, 기술, 기술카드, 아티클이 프로젝트에 연결)이고, 자격증은 어떤 관계 테이블도 없다. 아티클↔프로젝트는 `articles.project_id` 단일 참조다.
9. **`business_id` 규칙**: 콘텐츠 테이블에 varchar(20) 문자열 식별자(기술카드는 50)가 별도로 있다. 생성 규칙과 노출 범위는 [미확인].
10. **admin_users 컬럼의 사용 상태**: `login_attempts`, `locked_until`은 AuthService에서 사용된다([확인]: 잠금 경고 로그). `auth_provider`, `role`은 컬럼이 있으나 권한 검사에 쓰이지는 않는다(2.3 참조).

### 1.4 레포 내 기타 DB 자료 (전부 git 미추적)
- `database/admin_data.sql`, `insert_data.sql`, `seed_project_technical_cards.sql`, `create_db_user.sql`, `drop_all_tables.sql`
- `database/design/media-management-design.md`: 스크린샷이 `text[]`로 저장되는 문제와 미디어 테이블 설계. 현재 `project_screenshots` 테이블이 존재하므로 일부는 반영된 것으로 보이나 반영 범위는 [미확인].

---

## 2. Admin 백엔드

### 2.1 구성
- **[확인]** `infrastructure/web/admin/` 아래 컨트롤러 **13개, 엔드포인트 73개**. 공개 API와 같은 Spring Boot 앱, 같은 포트다.

| 컨트롤러 | 기준 경로 | 엔드포인트 수 |
|----------|-----------|---------------|
| Article | /api/admin/articles | 8 (시리즈 3 포함) |
| Auth | /api/admin/auth | 3 (login, logout, session) |
| Cache | /api/admin/cache | 6 (flush, stats, keys, pattern 삭제, frontend-version 조회·변경) |
| Certification | /api/admin/certifications | 9 |
| CloudUsage | /api/admin/cloud/usage | 1 |
| Education | /api/admin/educations | 7 |
| EducationRelationship | /api/admin/educations/{id} | 8 (tech-stacks, projects) |
| Experience | /api/admin/experiences | 7 |
| ExperienceRelationship | /api/admin/experiences/{id} | 8 |
| ProfileIntroduction | /api/admin/profile-introduction | 2 |
| Project | /api/admin/projects | 7 (technical-cards 포함) |
| ProjectRelationship | /api/admin/projects/{id} | 4 |
| Upload | /api/admin/upload | 3 (이미지 업로드·삭제, Cloudinary) |

- **[확인]** 공개 API는 `/api/data/*`, `/api/articles`, `/api/profile-introduction`, `/api/tech-stack`, GitHub·Chat·Health 컨트롤러다.
- **[확인]** springdoc-openapi가 의존성에 있으나, Admin 컨트롤러에는 `@Tag`/`@Operation` 어노테이션이 없다.
- **[관찰]** Cache 컨트롤러의 `flush`, `pattern 삭제`와 Upload의 삭제 등 파괴적 운영 기능이 Admin 엔드포인트에 포함되어 있다.
- **[관찰]** 목록·정렬·검색·관계 엔드포인트의 형태가 컨트롤러마다 다르다(`/search`, `/category/{c}`, `/expired`, `PATCH /sort-order`, `PUT /tech-stacks` 등). 응답 형태의 일관성은 [미확인].

### 2.2 인증 방식
- **[확인]** Spring Security를 사용하지 않는다(pom에 `spring-boot-starter-security` 없음).
- **[확인]** 세션 기반. Spring Session + Redis(`namespace: spring:session`), 타임아웃 30분. 세션에 `ADMIN_USER` 속성으로 `AdminUserInfo` 저장.
- **[확인]** 비밀번호는 jBCrypt로 검증. 로그인 실패 누적에 따른 계정 잠금 로직이 AuthService에 있다.
- **[확인]** 인증 인터셉터가 **두 개** 등록되어 `/api/admin/**`에 중복 적용된다.
  - `AdminAuthInterceptor`(WebConfig에서 등록): 세션 검증 실패 시 JSON 401 직접 응답.
  - `AdminSessionInterceptor`(AdminWebMvcConfig에서 등록): 세션 없으면 `AdminAuthenticationException`을 던짐.
  - 제외 경로는 둘 다 `/api/admin/auth/login|logout|session`.
- **[확인]** 인터셉터는 세션 존재와 `ADMIN_USER` 유효성만 검사한다. `role`을 이용한 권한 검사는 확인되지 않았다.
- **[확인]** 운영 세션 쿠키: `secure: true`, `sameSite: None`, `use-domain: false`.
- **[확인]** CORS: 허용 origin 설정이 비어 있으면 `allowedOriginPatterns("*")` + `allowCredentials(false)`로 대체한다.
- **[관찰]** `SameSite=None` 쿠키로 인증하는 구조인데 CSRF 토큰 등 별도 방어 장치는 확인되지 않았다.
- **[관찰]** `security.rate-limit` 설정과 `RateLimitStoragePort`는 챗봇 스팸 방어(`SpamProtectionService`)에서만 쓰이고, Admin 로그인에 적용된 흔적은 확인되지 않았다.
- **[미확인]** 계정 생성 방식(시드 SQL 외 경로), 비밀번호 정책, 2FA 없음 여부, 세션 쿠키가 어느 호스트로 발급되는지.

### 2.3 백엔드 구조 관련
- **[확인]** 헥사고날 구조에서 Admin 웹 어댑터는 `infrastructure/web/admin/` 한 패키지에 모여 있다. 애플리케이션 계층의 Admin 로직은 `application/admin/`(AuthService, dto, mapper, query, service), 도메인은 `domain/admin/`이다.
- **[확인]** 백로그 #1: Application 레이어가 infrastructure(JPA 엔티티·리포지토리, 일부 web DTO)를 직접 import하는 레거시 구간이 있다. 모듈 분리 시 경계가 되는 부분이다.

---

## 3. Admin 프론트엔드 (`frontend/`)

### 3.1 구성
- **[확인]** `frontend/src/admin/`에 TS/TSX 159개. 하위: `app`, `entities`(12), `features`(10), `pages`(17), `shared`, `widgets`(비어 있음).
- **[확인]** 진입점은 `admin.html` → `src/admin.tsx`(`noindex`). Vite 멀티 페이지 빌드(index + admin)로 `frontend/`와 함께 빌드된다.
- **[확인]** 주요 의존성: antd 5, @tanstack/react-query 5, react-router-dom 7, @uiw/react-md-editor, react-markdown.
- **[확인]** **admin은 이미 Ant Design을 광범위하게 쓴다**: `antd`를 import하는 파일이 admin에 70개, admin 밖에 3개다. 앞선 대화에서 "디자인 시스템 기반"이라고 가정한 부분은 부분적으로만 맞고, 디자인 시스템(`@design-system`) 직접 의존은 3곳이다.

### 3.2 바깥 코드에 대한 의존 (admin → 밖)
| 대상 | import 수 | 예 |
|------|----------|----|
| `@/shared/*` | 20 | config/queryCacheConfig, types/api, hooks, article, ui/seo/SeoHead, lib/web-vitals, lib/chunkLoadErrorRecovery |
| `@/main/*` | 8 | app/config/queryClient, entities/project/api/projectApi |
| `@design-system/*` | 3 | components |
| 스타일 | 2 | `admin.tsx`가 design-system reset·globals CSS와 `index.css` 로드 |

### 3.3 반대 방향 (밖 → admin 경로)
- **[확인]** 메인 사이트 코드 `main/entities/{certification,education,experience,project}/api/*Api.ts`가 `/api/admin/*`를 호출하는 메서드를 가지고 있다(목록, 단건, 카테고리, 만료, 검색, 생성·수정·삭제, 정렬 등). `main/entities/project/api/useProjectQuery.ts`, `useProjectsQuery.ts`에는 `getAdminProjects`, `getAdminProject`, 삭제 mutation 훅도 있다.
- **[확인]** 메인의 `get*Main()` 계열은 `apiClient.getCertifications()` 등 공개 경로를 쓴다.
- **[미확인]** 공개 페이지가 `/api/admin/*`를 호출하는 메서드를 실제로 쓰는지. **쓴다면 공개 도메인에서 Admin 경로를 차단할 때 공개 사이트가 깨진다.** 차단 전에 호출 여부를 확인해야 한다.

---

## 4. 인프라

- **[확인]** production `main.tf`: CloudFront 호스트명에 `admin.${var.domain_name}`(admin.yamang02.com)이 포함되고, `admin_html_rewrite_hostnames`와 CloudFront Function `ai-portfolio-prod-viewer-request-admin-spa`가 해당 호스트 요청을 `admin.html`로 처리한다. `admin.html`은 엣지 no-cache 대상이다.
- **[확인]** 백로그 #11: staging.admin.yamang02.com 등 도메인·CloudFront 응답과 오래된 DNS 정리가 미완료다. 백로그 #10: profile CloudFront/S3 Terraform state 정렬이 미완료다.
- **[확인]** 운영 설정 주석상 백엔드는 Cloud Run(GCP), 운영 DB 이전은 E17 컷오버로 수행됐다.
- **[미확인]** Admin 호스트에서 API 호스트로의 실제 라우팅과 쿠키가 발급되는 도메인, 백엔드 배포 단위(서비스 수)와 시크릿 관리 방식.

---

## 5. 관련 백로그

| # | 내용 | E23 관계 |
|---|------|----------|
| 7 | project visibility·overview 마이그레이션 완료 | 승격됨 (스키마) |
| 8 | Admin project API/query 중복과 deep import 정리 | 승격됨 (Admin 재구축으로 대체될 가능성) |
| 1 | Application → infrastructure 직접 import 정리 | 관련 (모듈 분리 경계), 승격 보류 |
| 9 | 기술카드·개요 데이터의 운영 동작 검증 | 관련 (스키마 이관 전 기준선) |
| 11, 10 | 도메인·CloudFront 정리, Terraform state 정렬 | 관련 (Admin 배포 분리 전 선행 점검) |
| 4 | frontend/profile 디자인 토큰 통합 | 간접 관련 |

---

## 6. P01에서 정해야 하거나 추가로 확인할 것

확인 필요(사실 조사):
1. 운영 DB의 실제 스키마와 `V001` 베이스라인의 차이(특히 `projects.readme`, `project_technical_cards`).
2. `projects.screenshots`와 `project_screenshots` 중 정본, `projects.source`의 실제 값 분포.
3. 공개 페이지가 `/api/admin/*`를 호출하는 경로가 있는지.
4. Admin API 응답 형태의 일관성(ApiResponse 래퍼 여부, 페이징·정렬 규약).
5. `business_id` 생성 규칙과 외부 노출 범위.
6. Admin 계정 생성·비밀번호 관리 방식, 로그인 시도 제한 실효성.
7. 백엔드 배포 구조와 Admin 호스트에서 API로의 경로.

설계 결정 필요:
1. 사이트별 노출 모델(`context`, visibility)의 표현 방식.
2. 프로필 i18n을 DB 범위에 포함할지, 포함한다면 번역 모델.
3. 배열 컬럼 유지 여부, 기술 스택 참조 방식 통일, 정렬 컬럼 이름 통일.
4. 마이그레이션 운영 방식(production Flyway 활성화 여부, 수동 SQL의 git 추적).
5. `database/` 디렉터리의 git 추적 정책.
