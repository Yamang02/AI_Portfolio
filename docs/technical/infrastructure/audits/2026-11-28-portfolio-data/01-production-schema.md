# Production Schema 및 Drift

**상태:** 직접 확인(VERIFIED), 2026-11-28. DB 조회는 읽기 전용 트랜잭션이었다.

## DB 및 Object 요약

| 항목 | Production | Repository baseline와 비교 |
|---|---:|---|
| PostgreSQL | 15.19 | Cloud SQL production 인스턴스 |
| DB 전체 크기 | 10,780,007 bytes (약 10.28 MiB) | 업무 테이블 전체 relation 2,203,648 bytes |
| public 테이블 | 18 | baseline 17 + `flyway_schema_history` 1 |
| 컬럼 | 193 | baseline 184; baseline 업무 컬럼 1개 제거 + history 컬럼 10개 추가 |
| Constraint | 51 | baseline 50 + history PK 1 |
| Index | 92 | baseline 정의 Index 56개가 모두 존재; 추가 Index는 constraint/history 관련 |
| Sequence | 17 | baseline 17과 이름 일치 |
| Extension | `plpgsql` 1 | application 전용 extension 없음 |
| FK | 16, 모두 validated | baseline의 16개 유지 |
| PK / UNIQUE / CHECK | 18 / 17 / 0 | Check 제약 및 enum/check 기반 상태 제한 없음 |

`pg_total_relation_size` 기준 테이블별 행 수와 크기:

| public relation | 행 수 | Heap bytes | Index bytes | Total bytes |
|---|---:|---:|---:|---:|
| `admin_users` | 2 | 8,192 | 114,688 | 131,072 |
| `article_series` | 4 | 8,192 | 65,536 | 81,920 |
| `article_tech_stack` | 4 | 8,192 | 65,536 | 73,728 |
| `articles` | 74 | 57,344 | 196,608 | 630,784 |
| `certifications` | 2 | 8,192 | 81,920 | 98,304 |
| `education` | 5 | 8,192 | 81,920 | 98,304 |
| `education_projects` | 4 | 8,192 | 65,536 | 73,728 |
| `education_tech_stack` | 13 | 8,192 | 81,920 | 98,304 |
| `experience_projects` | 3 | 8,192 | 65,536 | 81,920 |
| `experience_tech_stack` | 13 | 8,192 | 81,920 | 98,304 |
| `experiences` | 5 | 8,192 | 81,920 | 98,304 |
| `flyway_schema_history` | 1 | 8,192 | 32,768 | 49,152 |
| `profile_introduction` | 1 | 8,192 | 16,384 | 32,768 |
| `project_screenshots` | 0 | 0 | 24,576 | 32,768 |
| `project_tech_stack` | 86 | 8,192 | 81,920 | 98,304 |
| `project_technical_cards` | 9 | 8,192 | 81,920 | 98,304 |
| `projects` | 15 | 8,192 | 147,456 | 163,840 |
| `tech_stack_metadata` | 59 | 16,384 | 114,688 | 163,840 |

## 실제 컬럼 Inventory

표기: `NOT NULL`/`NULL`은 현재 Nullable, `DEFAULT`는 PostgreSQL catalog default다. 이 Inventory는 운영 DB catalog에서 조회한 값이며 레코드 값은 포함하지 않는다.
### `admin_users` — 12 columns, 2 rows
`id` bigint NOT NULL DEFAULT `nextval('admin_users_id_seq'::regclass)`; `username` varchar(50) NOT NULL; `email` varchar(255) NOT NULL; `password` varchar(255) NOT NULL; `auth_provider` varchar(50) NULL DEFAULT `'LOCAL'::character varying`; `role` varchar(50) NOT NULL DEFAULT `'ROLE_ADMIN'::character varying`; `last_login` timestamp without time zone NULL; `login_attempts` integer NULL DEFAULT `0`; `locked_until` timestamp without time zone NULL; `is_active` boolean NULL DEFAULT `true`; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `article_series` — 8 columns, 4 rows
`id` bigint NOT NULL DEFAULT `nextval('article_series_id_seq'::regclass)`; `series_id` varchar(50) NOT NULL; `title` varchar(255) NOT NULL; `description` text NULL; `thumbnail_url` varchar(500) NULL; `sort_order` integer NULL DEFAULT `0`; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `article_tech_stack` — 5 columns, 4 rows
`id` bigint NOT NULL DEFAULT `nextval('article_tech_stack_id_seq'::regclass)`; `article_id` bigint NOT NULL; `tech_name` varchar(100) NOT NULL; `is_primary` boolean NULL DEFAULT `false`; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `articles` — 18 columns, 74 rows
`id` bigint NOT NULL DEFAULT `nextval('articles_id_seq'::regclass)`; `business_id` varchar(20) NOT NULL; `title` varchar(255) NOT NULL; `summary` text NULL; `content` text NOT NULL; `project_id` bigint NULL; `category` varchar(50) NULL; `tags` text[] NULL; `status` varchar(50) NULL DEFAULT `'published'::character varying`; `published_at` timestamp without time zone NULL; `sort_order` integer NULL DEFAULT `0`; `view_count` integer NULL DEFAULT `0`; `is_featured` boolean NULL DEFAULT `false`; `featured_sort_order` integer NULL; `series_id` varchar(50) NULL; `series_order` integer NULL; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `certifications` — 13 columns, 2 rows
`id` bigint NOT NULL DEFAULT `nextval('certifications_id_seq'::regclass)`; `business_id` varchar(20) NOT NULL; `name` varchar(255) NOT NULL; `issuer` varchar(255) NOT NULL; `date` date NULL; `expiry_date` date NULL; `credential_id` varchar(255) NULL; `credential_url` varchar(500) NULL; `description` text NULL; `category` varchar(100) NULL; `sort_order` integer NULL DEFAULT `0`; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `education` — 14 columns, 5 rows
`id` bigint NOT NULL DEFAULT `nextval('education_id_seq'::regclass)`; `business_id` varchar(20) NOT NULL; `title` varchar(255) NOT NULL; `description` text NULL; `organization` varchar(255) NOT NULL; `degree` varchar(255) NULL; `major` varchar(255) NULL; `start_date` date NULL; `end_date` date NULL; `gpa` numeric(3,2) NULL; `type` varchar(50) NULL; `sort_order` integer NULL DEFAULT `0`; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `education_projects` — 8 columns, 4 rows
`id` bigint NOT NULL DEFAULT `nextval('education_projects_id_seq'::regclass)`; `education_id` bigint NOT NULL; `project_id` bigint NOT NULL; `project_type` varchar(100) NULL; `grade` varchar(50) NULL; `display_order` integer NULL DEFAULT `0`; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `education_tech_stack` — 7 columns, 13 rows
`id` bigint NOT NULL DEFAULT `nextval('education_tech_stack_id_seq'::regclass)`; `education_id` bigint NOT NULL; `tech_stack_id` bigint NOT NULL; `is_primary` boolean NULL DEFAULT `false`; `usage_description` text NULL; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `experience_projects` — 8 columns, 3 rows
`id` bigint NOT NULL DEFAULT `nextval('experience_projects_id_seq'::regclass)`; `experience_id` bigint NOT NULL; `project_id` bigint NOT NULL; `role_in_project` varchar(255) NULL; `contribution_description` text NULL; `display_order` integer NULL DEFAULT `0`; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `experience_tech_stack` — 7 columns, 13 rows
`id` bigint NOT NULL DEFAULT `nextval('experience_tech_stack_id_seq'::regclass)`; `experience_id` bigint NOT NULL; `tech_stack_id` bigint NOT NULL; `is_primary` boolean NULL DEFAULT `false`; `usage_description` text NULL; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `experiences` — 15 columns, 5 rows
`id` bigint NOT NULL DEFAULT `nextval('experiences_id_seq'::regclass)`; `business_id` varchar(20) NOT NULL; `title` varchar(255) NOT NULL; `description` text NULL; `organization` varchar(255) NOT NULL; `role` varchar(255) NOT NULL; `start_date` date NOT NULL; `end_date` date NULL; `main_responsibilities` text[] NULL; `achievements` text[] NULL; `sort_order` integer NULL DEFAULT `0`; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `job_field` varchar(100) NULL; `employment_type` varchar(50) NULL

### `flyway_schema_history` — 10 columns, 1 rows
`installed_rank` integer NOT NULL; `version` varchar(50) NULL; `description` varchar(200) NOT NULL; `type` varchar(20) NOT NULL; `script` varchar(1000) NOT NULL; `checksum` integer NULL; `installed_by` varchar(100) NOT NULL; `installed_on` timestamp without time zone NOT NULL DEFAULT `now()`; `execution_time` integer NOT NULL; `success` boolean NOT NULL

### `profile_introduction` — 5 columns, 1 rows
`id` bigint NOT NULL DEFAULT `nextval('profile_introduction_id_seq'::regclass)`; `content` text NOT NULL; `version` integer NULL DEFAULT `1`; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `project_screenshots` — 8 columns, 0 rows
`id` bigint NOT NULL DEFAULT `nextval('project_screenshots_id_seq'::regclass)`; `project_id` bigint NOT NULL; `image_url` varchar(500) NOT NULL; `cloudinary_public_id` varchar(255) NULL; `display_order` integer NULL DEFAULT `0`; `alt_text` varchar(255) NULL; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `project_tech_stack` — 7 columns, 86 rows
`id` bigint NOT NULL DEFAULT `nextval('project_tech_stack_id_seq'::regclass)`; `project_id` bigint NOT NULL; `tech_stack_id` bigint NOT NULL; `is_primary` boolean NULL DEFAULT `false`; `usage_description` text NULL; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `project_technical_cards` — 13 columns, 9 rows
`id` bigint NOT NULL DEFAULT `nextval('project_technical_cards_id_seq'::regclass)`; `business_id` varchar(50) NOT NULL; `project_id` bigint NOT NULL; `title` varchar(255) NOT NULL; `category` varchar(50) NOT NULL; `problem_statement` text NOT NULL; `analysis` text NULL; `solution` text NOT NULL; `article_id` bigint NULL; `is_pinned` boolean NULL DEFAULT `false`; `sort_order` integer NULL DEFAULT `0`; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

### `projects` — 22 columns, 15 rows
`id` bigint NOT NULL DEFAULT `nextval('projects_id_seq'::regclass)`; `business_id` varchar(20) NOT NULL; `title` varchar(255) NOT NULL; `description` text NOT NULL; `start_date` date NULL; `end_date` date NULL; `github_url` varchar(500) NULL; `live_url` varchar(500) NULL; `image_url` varchar(500) NULL; `type` varchar(100) NULL; `source` varchar(100) NULL; `is_team` boolean NULL DEFAULT `false`; `team_size` integer NULL; `status` varchar(50) NULL DEFAULT `'completed'::character varying`; `sort_order` integer NULL DEFAULT `0`; `external_url` varchar(500) NULL; `my_contributions` text[] NULL; `role` varchar(255) NULL; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `screenshots` bigint[] NULL; `is_featured` boolean NULL DEFAULT `false`

### `tech_stack_metadata` — 13 columns, 59 rows
`id` bigint NOT NULL DEFAULT `nextval('tech_stack_metadata_id_seq'::regclass)`; `name` varchar(100) NOT NULL; `display_name` varchar(100) NOT NULL; `category` varchar(50) NOT NULL; `level` varchar(20) NOT NULL; `is_core` boolean NULL DEFAULT `false`; `is_active` boolean NULL DEFAULT `true`; `icon_url` varchar(500) NULL; `color_hex` varchar(7) NULL; `description` text NULL; `sort_order` integer NULL DEFAULT `0`; `created_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`; `updated_at` timestamp without time zone NULL DEFAULT `CURRENT_TIMESTAMP`

## Constraints, Indexes, Sequences

- 18 PK: 각 relation의 기본키. 17개 업무 테이블의 PK와 Flyway history PK.
- 17 UNIQUE: 콘텐츠 `business_id`, Tech 이름, Series ID, Admin username/email 및 관계 쌍 등. `projects.business_id`에는 `projects_business_id_key`와 `uk_projects_business_id` 두 UNIQUE가 동일 컬럼에 중복 선언되어 있다. 값 중복은 0건이다.
- 16 FK, 전부 validated. `articles.project_id` 및 `project_technical_cards.article_id`는 `ON DELETE SET NULL`; 나머지 FK는 관계별 `ON DELETE CASCADE`다.
- FK 이름 및 관계: `article_tech_stack → articles, tech_stack_metadata.name`; `articles → projects`; `education_projects → education, projects`; `education_tech_stack → education, tech_stack_metadata`; `experience_projects → experiences, projects`; `experience_tech_stack → experiences, tech_stack_metadata`; `project_screenshots → projects`; `project_tech_stack → projects, tech_stack_metadata`; `project_technical_cards → articles, projects`.
- `CHECK`/exclusion 제약은 없다. Status/category/type는 자유 문자열이다. `articles.series_id`는 FK로 선언되지 않았지만 현재 Article의 고아 Series ID는 0건이다.
- 92개 Index 중 baseline에서 선언한 56개 이름은 모두 운영에 있다. Project의 두 business ID UNIQUE가 중복 인덱스를 만든다. 나머지 운영 Index는 PK/UNIQUE constraint 및 Flyway history 인덱스다.
- 17개 Sequence 이름: `admin_users_id_seq`, `article_series_id_seq`, `article_tech_stack_id_seq`, `articles_id_seq`, `certifications_id_seq`, `education_id_seq`, `education_projects_id_seq`, `education_tech_stack_id_seq`, `experience_projects_id_seq`, `experience_tech_stack_id_seq`, `experiences_id_seq`, `profile_introduction_id_seq`, `project_screenshots_id_seq`, `project_tech_stack_id_seq`, `project_technical_cards_id_seq`, `projects_id_seq`, `tech_stack_metadata_id_seq`. 모두 bigint, increment 1, cycle false.

## Baseline Drift

| 비교 | VERIFIED 결과 | 분류 |
|---|---|---|
| 테이블 | baseline 17개는 모두 존재; `flyway_schema_history`만 추가 | 운영 migration bookkeeping 추가 |
| 컬럼 | baseline의 `projects.readme`만 운영에서 제거; 그 외 183개 baseline 업무 컬럼은 존재 | E17 의도 결과와 일치 |
| 타입 / Nullable / Default | 공통 183개 컬럼 모두 일치 | Drift 없음 |
| Constraint | baseline 50개 모두 존재; history PK 1개 추가 | Drift 없음(예상 history 추가) |
| Index | baseline 정의 56개 모두 존재. 추가 이름은 constraint/history 관련 | standalone baseline Index 누락 없음 |
| Sequence | baseline 17개와 운영 17개 이름 일치 | Drift 없음 |
| Extension | 운영에서 `plpgsql`만 확인 | baseline에 extension DDL 없음; 기본 procedural language |

### Migration History 및 E17

- `flyway_schema_history`에는 성공한 `BASELINE` 1건(version `1`, `installed_on` `2026-04-13 08:32:22`)만 있다. 이후 Migration 또는 E17 실행 기록은 없다. Production 설정은 `spring.flyway.enabled=false`다.
- 현재 Schema에는 `project_technical_cards`가 있고 `projects.readme`는 없다. 로컬 `.gitignore` 대상 `database/production/2026-04-12_E17_gcp_cutover.sql`에는 기술 카드 생성, `projects.readme`에서 `project-overview` Article로의 데이터 이관 및 `readme` 삭제가 기록되어 있다.
- **INFERRED:** 현재 두 DDL 결과는 E17 목표 상태와 일치한다. 다만 SQL 실행 기록은 없어 해당 파일이 이 DB에서 실제 실행됐다고 단정할 수 없다. `readme` source row 수가 사라졌고 사전/사후 count 증거도 없어 기존 Overview 전량 보존은 **UNKNOWN**이다. 현재 `project-overview` Article은 6건이다.

## Sources 및 조회 범위

- Baseline: `backend/src/main/resources/db/migration/V001__baseline.sql`.
- Production config: `backend/src/main/resources/application-production.yml` (`ddl-auto: validate`, Flyway 비활성).
- Production read-only checks: Cloud SQL `instances/databases/users/backups/operations list|describe`; PostgreSQL `pg_catalog`, `information_schema`, `pg_constraint`, `pg_indexes`, `pg_sequences`; exact `COUNT(*)` for each public table.
- 모든 catalog/data query는 `READ ONLY` transaction, 20s `statement_timeout`, 1.5s `lock_timeout`으로 실행했다. DDL/DML은 실행하지 않았다.