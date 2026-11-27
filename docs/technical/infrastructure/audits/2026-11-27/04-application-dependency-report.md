# Application Dependency Report

## Runtime and 주요 라이브러리

`backend/pom.xml` 및 profile별 설정을 정적 검사했다. 실제 production artifact의 effective dependency tree/build hash는 수집하지 않았다.

| 영역 | 확인 내용 | 비고 |
|---|---|---|
| Runtime | Java 17, Spring Boot 3.2.0 | `spring-boot-starter-web` 기반 Spring MVC |
| Web / API | Validation, Actuator, springdoc 2.2.0, Jackson, Spring WebFlux client | WebFlux dependency는 HTTP client 사용; 서버가 reactive임을 뜻하지 않음 |
| Persistence | Spring Data JPA/Hibernate, PostgreSQL JDBC, HikariCP, Flyway | PostgreSQL 15; production datasource는 Cloud SQL PostgreSQL Socket Factory 1.28.2 사용 |
| Session/cache | Spring Data Redis, Spring Cache, Spring Session Redis | Admin session과 cache/rate-limit 경로의 기반 의존성 |
| External integration | Cloudinary SDK 1.35, LangChain4j Gemini 1.1.0-rc1/core 1.1.0, AWS Cost Explorer SDK 2.20.26, Google BigQuery 2.23.0, Cloud Billing 2.20.0, Google auth 1.23.0 | 각 운영 계정/요금/리전 직접 검증 범위는 서로 다름 |

## 코드 구조와 경계

- Backend는 `domain/`, `application/`, `infrastructure/` 계층을 둔 hexagonal 스타일이다. 도메인·유스케이스를 HTTP/DB/adapters와 분리하는 방향이 보이지만 전체 경계의 완결성은 별도 코드리뷰 범위다.
- Public API는 `/api/...`, Admin API는 `/api/admin/...` 컨트롤러로 구분된다. 양쪽 모두 같은 Spring Boot 실행 프로세스와 PostgreSQL schema를 공유한다.
- Admin은 별도 정적 hosting host로 서비스되지만 완전 별도 frontend package가 아니라 `frontend/`의 Vite MPA (`admin.html`, `admin.tsx`)다. Main frontend production/staging workflow가 `dist/admin.html`도 같은 frontend 배포 대상에 포함한다.
- `profile/`은 별도 React/Vite package와 별도 AWS production/staging workflow를 가진다. Main frontend, Admin MPA, Profile build/deploy 경계는 repository workflow에서 확인했다.
- AWS가 static assets/CDN/DNS를 제공하고, backend runtime은 Cloud Run이다. Admin 화면을 별도 host로 제공하는 것과 Admin API를 별도 backend로 분리하는 것은 다른 변경이다.

## 인증·인가

- Admin login/session/logout는 custom `HttpSession` 흐름이다. Spring Security starter는 `pom.xml`에서 확인되지 않는다.
- Spring Session Redis가 세션을 저장하고 cookie name은 `SESSION`; profile 설정은 production/staging에 `HttpOnly`, `Secure`, `SameSite=None` 쿠키 조건을 사용한다. session idle timeout은 30분이다.
- Admin login/session/logout 외 Admin API는 인증 요청 interceptor/guard를 거친다. 상세 권한 모델과 모든 endpoint별 authorization 결과는 이 인프라 감사에서 dynamic test하지 않았다.
- Redis 교체/제거는 현재 세션 저장소와 rate limiting/caching의 대체 설계 없이는 단순 제거할 수 없다.

## Schema, migration, connection

- Repository에는 `V001__baseline.sql` 단일 Flyway migration과 17개 `CREATE TABLE` 정의가 확인됐다. 이 정적 schema는 현재 live production DB와 비교하지 않았다. live DB의 logical size, row counts, extensions, actual migration history는 **UNKNOWN**.
- `ddl-auto: validate` 설정이며 production `spring.flyway.enabled=false`, staging/local은 migration 사용 설정이다. production schema 변경은 운영 수동 절차가 필요한 것으로 보이나 실제 승인/기록된 migration workflow는 별도 확인이 필요하다.
- Production Hikari `maximum-pool-size=5`, Cloud Run max instance 20이므로 설정만 곱한 theoretical application connections는 최대 100개다. 이는 동시 실사용량이 아니다. Cloud SQL `num_backends` 실측은 30일 평균 3.13, 시간별 최고 20.
- Cloud SQL Socket Factory/Connector와 env-configured instance/database/user/password는 Railway migration 시 대체해야 한다. DB dump/restore 시간, extension compatibility, PITR/RPO, connection pool target은 UNKNOWN.

## Scheduled job 및 background task

`@Scheduled`, `@EnableScheduling`, Spring Batch 참조는 application source에서 찾지 못했다. 이는 애플리케이션 내 scheduled job이 없다는 증거 범위이며, GitHub/Cloud Scheduler/외부 운영자에서 호출되는 job은 **UNKNOWN**. 조사 중 어떤 job도 실행하지 않았다.

## GCP 전용/외부 dependency 및 교체 범위

| dependency | 목적/코드 위치 | 이전 시 영향 |
|---|---|---|
| Cloud SQL Socket Factory + GCP service identity | production DataSource 생성 | JDBC URL/auth/network/secret 처리 변경, backup/restore 및 connection test 필요 |
| Cloud Billing + BigQuery + Google auth | Admin 비용 대시보드 | GCP 비용 조회 유지 시 계속 필요; 제거하려면 dashboard 기능도 교체 |
| Cloud Run deployment/IAM/Artifact Registry | backend build/runtime/deploy workflow | Railway deploy/image/secret/healthcheck pipeline로 전환 |
| AWS Cost Explorer SDK | Admin 비용 trend adapter | AWS 유지 시 독립 유지 가능 |
| Redis Cloud | session/cache/rate limiting | 대체 서비스/세션 동작 검증 필요; 현재 vendor usage/region UNKNOWN |
| Cloudinary | Admin image upload 및 asset deletion | 이미지 저장/URL/asset lifecycle migration 또는 유지 |
| Gemini API | LLM-backed feature | secret, endpoint region, quota/cost/timeout behavior 확인 필요 |

`backend/`의 주요 근거는 `pom.xml`, `src/main/resources/application-production.yml`, `application-staging.yml`, `src/main/java/.../DatabaseConfig.java`, `.../CloudSqlPostgresDataSourceFactory.java`, `.../SessionConfig.java`, `.../AdminAuthController.java`, `src/main/resources/db/migration/V001__baseline.sql`이다. 배포 경로는 `.github/workflows/backend-*-cloudrun.yml`, `.github/workflows/frontend-*-aws.yml`, `.github/workflows/profile-*-aws.yml`이다.
