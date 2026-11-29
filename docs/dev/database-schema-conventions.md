# Database Schema Conventions — Target

상태: 2026-11-29 사용자 합의. Phase 1 공통 정책 확정; 구현 및 전체 물리 Schema 확정은 아님. [Target Architecture](./target-architecture.md) 및 [Product](../product/README.md)를 따른다. 전체 물리 모델, Admin 전용 관계, 권한 SQL 및 Migration은 Private Admin Repository가 소유한다. 이 문서는 공개 가능한 공통 계약만 소유한다.

## Naming / Identity

- Table은 단수형 snake_case (관계 Table 포함), Column은 snake_case. TypeScript는 camelCase property, PascalCase Domain Model. Drizzle 표준 매핑을 사용하며 자체 naming framework를 도입하지 않는다.
- PK는 integer GENERATED ALWAYS AS IDENTITY, 이름은 id. FK는 동일 타입 및 참조 의미에 맞는 단수 도메인명 + _id. 단순 N:M 관계는 복합 PK, 독립 식별이 필요한 관계는 단일 PK와 관계 UNIQUE.
- Constraint / Index 이름은 PostgreSQL 관례: {table}_pkey, {table}_{column}_fkey, {table}_{column}_key, {table}_{meaning}_check, {table}_{column}_idx. 63 bytes 제한을 고려한다.
- 독립 공개 식별이 필요한 Entity의 public_id는 text NOT NULL UNIQUE, 내부 PK와 분리한다. 기존 ID 및 URL을 보존하며 기존 도메인 접두사·순번 형식을 PostgreSQL Sequence로 계속 발급한다. 삭제 ID를 재사용하지 않는다. 신규 도메인별 접두사 및 구체 URL은 상세 계약에서 확정한다. 기존 Overview Article 주소는 대응 Project 상세로 연결한다.
- 기존 PK의 integer 범위, Sequence 초기값 및 기존 URL 대응은 복원 후 검증한다.

## Time / Null / Defaults

- 절대 시점은 timestamptz(3), DB Session Timezone 및 Backend UTC, API ISO 8601 UTC, Frontend 사용자 로컬 시간대 표시 및 절대 시점 입력의 UTC 변환. date/time은 달력 날짜/현지 시각을 의미하며 타임존 변환 대상이 아니다.
- 생성·수정 시점은 필요한 Entity에 NOT NULL DEFAULT now(); updated_at은 Persistence Adapter의 실제 변경에서 명시 갱신한다. 최초 발행 시점은 published_at, 재발행에서 유지한다.
- 필수 정보 NOT NULL, 미입력·미확인 값 NULL, 실제 0과 미확인 수치를 구분한다. 관계 부재는 관계 행 없음. 빈 문자열을 미입력 대체값으로 쓰지 않는다. 의미가 확정된 기본값은 DB-level default 우선.
- 부분 날짜는 date와 date_precision(year/month/day) 쌍으로 표현한다. year는 해당 연도 1월 1일, month는 해당 월 1일을 저장하는 정규 표현이며 실제 일자로 표시하지 않는다. 두 Column은 함께 NULL 또는 함께 존재한다.
- 연속적인 기간이 의미 있는 모델에서 시작/종료의 정밀도를 독립적으로 저장하고 is_end_date_undetermined 기본 false로 종료일 미정과 정보 부재를 구분한다. true이면 종료일은 NULL이어야 한다. 정밀도가 서로 다른 기간의 순서 검증 및 검색 의미는 상세 설계에서 검증한다.
- 기존 timestamp without time zone의 실제 기준 시간대를 확인하고 변환한다.

## Enum / Constraints / Index

- 고정 유형·상태는 PostgreSQL Native Enum (pgEnum), 이름과 값은 소문자 snake_case. 관리형 분류는 독립 Lookup Table과 FK; 범용 통합 분류 Table을 도입하지 않는다.
- PK/FK/NOT NULL/UNIQUE/CHECK를 우선하며 같은 행의 불변 조건은 CHECK, 복수 행·관계의 정합성은 Domain/Application 및 Transaction과 동시성 제어로 보장한다. Drizzle 관계 메타데이터는 실제 FK를 대신하지 않는다.
- 영구 삭제를 기본으로 하며 Soft Delete, Trash, Archive를 도입하지 않는다. 종속 레코드·단순 관계만 CASCADE, 보호 대상은 RESTRICT, 원본 삭제 후 의미가 남는 선택적 관계는 SET NULL, 필요한 경우 NO ACTION. 독립 Entity 연쇄 삭제 및 PK 변경 금지.
- PK/UNIQUE 자동 Index 재사용, FK는 기존 선두 Column 커버 범위 확인 후 필요한 Index 추가. B-tree 기본, 실제 Query 및 정렬·Join에 따라 Index 추가. 중복 Index 금지. Partial/Expression/GIN/GiST/BRIN은 실제 필요 시 검토한다.
- Trigger 및 별도 version 컬럼 일괄 도입 없음. EXPLAIN/EXPLAIN ANALYZE 및 pg_stat_user_indexes 등 표준 검증 기능 사용.

## Lean Physical Modeling

- 개인 운영 규모와 실제 Product 동작을 기준으로 최소 물리 구조를 선택한다. 독립 생명주기, 참조 무결성, 조회 및 관리 요구가 없는 Entity/Table/Column은 추가하지 않는다.
- 동일 생명주기의 단일 하위 정보는 부모 행에 포함한다. 자유 입력 목록은 Native Array, 원본 Entity 참조가 아닌 표시·구성 설정은 JSONB를 활용할 수 있다. 참조 무결성이 필요한 관계는 실제 FK로 유지한다.
- 공통 Base Schema를 강제하지 않는다. 공개 ID, 생성·수정 시점, 발행 상태, 최초 발행일, 정렬 순서는 실제 요구가 있는 모델에만 적용한다. 기존 공개 식별자 보존 및 발행 정책을 훼손하지 않는다.
- 동일 관계의 역방향 조회를 위해 중복 관계를 저장하지 않는다. 의미가 같은 관계에서 복수의 구체 FK와 CHECK를 사용하는 방식은 상세 설계에서 검토한다. 범용 entity_type/entity_id 참조를 선제 도입하지 않는다.
- 별도 Metadata, Overview, Performance, Publication, 통계 집계, 변경 이력 Table은 명시적 요구 없이는 도입하지 않는다.
- 기존 합의된 필드의 제거는 제품 요구와 이관 보존 조건을 검토한 뒤 확정한다.

## Access Boundary

- 단일 DB에서 공개 조회 대상 포함 Namespace와 Admin 전용 Namespace를 분리한다. Public/Admin/Migration 역할은 분리한다. API 역할은 소유권·Superuser 권한 없이 필요한 접근만 갖는다.
- Public은 명시적 Table/Column SELECT allowlist, 신규 Column 권한 자동 부여 금지, SELECT * 금지. 공개 상태와 참조 조건은 Application Query 및 명시적 DTO로 적용한다. RLS, Materialized View, Read Replica는 도입하지 않는다. 공개 Resume 구성에 한해 일반 View를 허용한다. Public Role에는 구성 원본 Table 권한을 부여하지 않고 공개 Resume 및 해당 Section/Item만 필터링한 명시적 Column의 View에 SELECT를 부여한다. View 소유자는 최소 권한의 별도 역할을 사용하고 기본 소유자 권한 기반 조회 및 필요시 security_barrier를 검증한다. Preset 전용 Settings 및 개인정보는 View에 포함하지 않는다.
- 허용 Column에 대한 비공개 상태 Row 접근 가능성은 Application 공개 Query 및 통합 테스트로 통제한다. 항상 비공개인 정보는 DB 권한으로 제한한다.
- Railway Role/Schema 권한, Drizzle Kit 생성 명칭·Enum 변경, 독립 Schema 계약 및 실제 권한 차단은 구현 검증 조건이다.

## Ownership / Next

설계 논의 및 공개 가능한 결정은 기존 redesign 브랜치의 Dev/Workflow 문서에 기록한다. 설계 확정 후 별도 승인으로 Private Admin Repository를 생성하고 전체 물리 Schema 및 ER Diagram의 정본을 이관한다. Public Repository에는 공통 정책, 공개 가능한 설계 기록 및 공개 조회 계약만 둔다. 비공개 전체 Schema, 권한 구현 및 민감한 정보는 공개하지 않는다. 실제 DB 변경·복원·Migration·배포는 별도 승인 대상이다.
