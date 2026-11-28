# Production Data Audit — Portfolio Redesign

**조사 기준:** 2026-11-28 (Asia/Seoul)

**Repository:** `Yamang02/AI_PortFolio` · **Branch:** `redesign/portfolio-v2` · **Reference commit:** `484d156e17a3fac06cb2a31de62a624b443b5189`

**조사 대상:** production Cloud SQL PostgreSQL 15.19, 연결 database `postgres_production`; production 공개 API와 sitemap; production 설정 Cloudinary 계정의 Asset 목록

## 목적과 범위

Product SSOT인 [Domain](../../../../product/domain.md), [Behavior](../../../../product/behavior.md), [Constraints](../../../../product/constraints.md), [Experience](../../../../product/experience/README.md) 및 [Product 정합성 검토](../../../../workflow/product-review.md)를 기준으로, 운영 스키마·데이터·식별자·Asset을 읽기 전용으로 대조했다. 이 문서는 As-Is 조사 결과만 소유한다. Product 정책, Target Architecture, 물리 Schema, API, UI, Migration SQL은 변경하거나 설계하지 않았다.

기존 `docs/technical/` 문서 정책에 따라 운영 감사 자료인 `docs/technical/infrastructure/audits/`에 저장했다. 이 산출물은 `docs/product/` 또는 `docs/dev/`의 SSOT를 대체하지 않는다. 현재 활성 E23은 별도 범위이며 그 문서는 수정하지 않았다.

## 증거 표기

- **VERIFIED** — 현재 세션에서 운영 API/DB/Cloudinary를 직접 읽거나 저장소 코드를 검사해 확인.
- **INFERRED** — 확인된 사실에 근거한 해석. 원본 사실과 구분해 표시.
- **UNKNOWN** — 접근 제한, 로그 부재, 원문 비노출 또는 의미 판단 부족으로 확인하지 못함.

## 주요 결과

- **VERIFIED:** 운영 DB는 18개 public 테이블, 193개 컬럼, 51개 Constraint, 92개 Index, 17개 Sequence, `plpgsql` Extension을 가진다. 17개 baseline 테이블의 공통 컬럼 183개는 타입·Nullable·Default가 일치한다. `projects.readme`가 운영에서 제거됐고 `flyway_schema_history`가 추가됐다. 상세 Drift는 [01](./01-production-schema.md).
- **VERIFIED:** 18개 public 테이블의 정확한 행 수 합계는 299다. Article 74개 중 Published 65, Draft 9, Private 상태는 0개다. Project 15개는 전부 공개 API 응답에 포함된다. 유형·누락·관계는 [02](./02-domain-data-inventory.md).
- **VERIFIED:** Project Overview Article 6개는 독립 Article business ID와 공개 URL을 가진다. 여섯 건 모두 `articles.summary`가 `projects.description`과 완전히 같지만 본문은 같지 않다. Technical Card 9개 중 7개는 Article 연결이 없고 2개는 연결되어 있다. [03](./03-content-and-asset-integrity.md).
- **VERIFIED:** 공개 API는 Project 15개와 Published Article 65개를 반환하지만 sitemap에는 각각 14개와 47개만 있다. sitemap에 없는 Project 1개와 Article 18개의 식별자를 [04](./04-public-identity-and-urls.md)에 기록했다.
- **VERIFIED:** Project 대표 이미지 URL 15개 중 13개 Public ID는 현재 Cloudinary 활성 Asset 목록과 일치하고 2개 URL은 다른 Cloudinary cloud name을 가리킨다. Article Markdown의 225개 고유 Public ID는 현재 설정 계정의 활성 Image 목록에서 발견되지 않았다. **이 결과는 현재 관리 목록 불일치이며 실제 URL 전달 성공/실패나 타 시스템 사용 여부를 확정하지 않는다.** Asset 변경·삭제는 수행하지 않았다.
- **VERIFIED:** 최근 자동 백업 7건이 성공했고 설정 보존 수는 7개, 트랜잭션 로그 보존은 7일이다. 복원 검증 이력은 확인되지 않았다.
- **판정:** 확인된 Product Gap은 없다. 신규 Product 도메인의 원본 구조 부재와 단일 관계·Publication 처리 등은 Technical Gap 또는 변환/수동 검토 사안이다. [06](./06-product-domain-validation.md).

## 조사 방법과 안전 경계

- GCP CLI의 읽기 전용 `list`/`describe`/`operations list`, Cloud SQL Auth Proxy, JDBC를 사용했다. DB 조회 세션은 첫 쿼리부터 `SET TRANSACTION READ ONLY`, `statement_timeout=20s`, `lock_timeout=1.5s`를 설정했다. 모든 업무 테이블이 50 MiB 이하여서 `COUNT(*)` 정확 행 수 조회가 완료됐다.
- PostgreSQL `pg_catalog` 및 `information_schema`로 Schema, Constraint, Index, Sequence, Extension, Migration History와 크기를 확인했다. 데이터 행은 분포·누락·관계·해시/동등성만 집계했다. Markdown 원문·제목·기관명·담당자·사용자 계정 값은 산출물에 기록하지 않았다.
- Cloudinary Admin API에는 Image/Video/Raw 자원 목록과 한 건의 검색을 GET으로 조회했다. 목록 응답에 `next_cursor`가 없어 해당 기본 `upload` 자원 유형의 반환 페이지가 완결된 것으로 확인했다. Cloudinary는 페이지를 넘길 때 `next_cursor`를 반환한다고 문서화한다 ([Admin API pagination](https://cloudinary.com/documentation/admin_api#pagination)). Public ID는 메모리에서 비교하고, 개별 ID를 저장하지 않았다.
- 공개 `GET https://portfolio.yamang02.com/sitemap.xml`, `GET https://ai-portfolio-493721639129.asia-northeast3.run.app/api/data/projects`, Published Article 목록 API만 읽었다. 공개 응답의 본문·Summary·제목은 산출물에 넣지 않았다.
- Cloud Run DB/Cloudinary 접속 환경값은 조사 프로세스 메모리에서만 사용했으며 기록·출력·저장하지 않았다.
- DDL/DML, Migration 실행, 운영 배포/설정 변경, 백업 생성·복원, Cloudinary Upload/Update/Delete는 실행하지 않았다. Production 부하 테스트도 하지 않았다.

## 문서 구성

- [01 — Production Schema 및 Drift](./01-production-schema.md)
- [02 — Domain Data Inventory](./02-domain-data-inventory.md)
- [03 — Content 및 Asset Integrity](./03-content-and-asset-integrity.md)
- [04 — Public Identity 및 URL](./04-public-identity-and-urls.md)
- [05 — Migration Readiness, 보존·처분 후보, Backup](./05-migration-readiness.md)
- [06 — Product Domain Validation 및 Gaps](./06-product-domain-validation.md)

## 근거 자료

- Product SSOT: `docs/product/domain.md`, `behavior.md`, `constraints.md`, `experience/README.md`; 검증 Gate: `docs/workflow/product-review.md`.
- Baseline: `backend/src/main/resources/db/migration/V001__baseline.sql`.
- As-Is 코드·조사: `docs/technical/architecture/portfolio-schema-admin-current-state.md`, `docs/technical/infrastructure/audits/2026-11-27/`.
- 현재 구현: `backend/src/main/resources/application-production.yml`, `backend/src/main/java/com/aiportfolio/backend/infrastructure/web/controller/DataController.java`, `.../dto/project/ProjectDataResponse.java`, `.../persistence/postgres/PostgresPortfolioRepository.java`, `frontend/src/main/app/MainAppRoutes.tsx`, `frontend/scripts/generate-sitemap-routes.mjs`, `frontend/src/main/pages/ProjectDetailPage/ProjectDetailPage.tsx`.
- E17 로컬 SQL 파일 `database/production/2026-04-12_E17_gcp_cutover.sql`은 `.gitignore`의 `database/` 규칙에 따라 추적되지 않는다. 의도된 DDL과 운영 Schema는 대조했지만, SQL 실행 로그나 pre-migration source count는 확보하지 못했다.

## Phase 2 판단

조사 Gate(현행 Schema/데이터/콘텐츠/URL/Asset 확인, Product·Technical Gap 분류)는 증거를 갖춰 완료했다. 다만 개별 기록의 분류·공개 결정, 비채택 정보의 최종 보존·처분, Cloudinary 불일치 해소, sitemap 갱신, 복원 검증은 남아 있다. 따라서 **조사 산출물은 완료했지만 Phase 2 전체 완료는 아직 선언할 수 없다.** 사용자 판단과 별도 복원 검증이 필요하다. 결론과 결정 목록은 [06](./06-product-domain-validation.md) 및 [05](./05-migration-readiness.md)를 참조한다.
