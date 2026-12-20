# Public Read Model Conventions — Target

상태: 기존 합의의 공개 조회 표현 투영. 물리 제약·Migration·권한 구현은 Admin 소유다. 읽기 전용 모델도 DB 실제 형식과 일치해야 한다.

## Naming / Identity

- Table은 단수형 snake_case (관계 Table 포함), Column은 snake_case. TypeScript는 camelCase property, PascalCase Domain Model. Drizzle 표준 매핑을 사용하며 자체 naming framework를 도입하지 않는다.
- PK는 integer GENERATED ALWAYS AS IDENTITY, 이름은 id. FK는 동일 타입 및 참조 의미에 맞는 단수 도메인명 + _id. 단순 N:M 관계는 복합 PK, 독립 식별이 필요한 관계는 단일 PK와 관계 UNIQUE.
- 독립 공개 식별이 필요한 Entity의 public_id는 text NOT NULL UNIQUE, 내부 PK와 분리한다. 기존 ID 및 URL을 보존하며 기존 도메인 접두사·순번 형식을 PostgreSQL Sequence로 계속 발급한다. 삭제 ID를 재사용하지 않는다. 신규 도메인별 접두사 및 구체 URL은 상세 계약에서 확정한다. 기존 Overview Article 주소는 대응 Project 상세로 연결한다.

## Time / Null / Defaults

- 절대 시점은 timestamptz(3), DB Session Timezone 및 Backend UTC, API ISO 8601 UTC, Frontend 사용자 로컬 시간대 표시 및 절대 시점 입력의 UTC 변환. date/time은 달력 날짜/현지 시각을 의미하며 타임존 변환 대상이 아니다.
- 최초 발행 시점 published_at은 재발행에서도 유지한다. created_at/updated_at과 의미가 다르며 Public은 발급·갱신하지 않는다.
- 기존 공개 콘텐츠는 최초 발행일 근거가 없어 `published_at=NULL`일 수 있다. 공개 Query는 `publication_status=published`로 판단하고 날짜만 생략한다. 발행 연도·Recent 집계에서는 날짜 없는 항목을 제외한다. HTTP Projection은 [Public Read Model](../contracts/public-read-model.md)을 따른다.
- 필수 정보 NOT NULL, 미입력·미확인 값 NULL, 실제 0과 미확인 수치를 구분한다. 관계 부재는 관계 행 없음. 빈 문자열을 미입력 대체값으로 쓰지 않는다. 의미가 확정된 기본값은 DB-level default 우선.
- 부분 날짜는 date와 date_precision(year/month/day) 쌍으로 표현한다. year는 해당 연도 1월 1일, month는 해당 월 1일을 저장하는 정규 표현이며 실제 일자로 표시하지 않는다. 두 Column은 함께 NULL 또는 함께 존재한다.
- 연속적인 기간이 의미 있는 모델에서 시작/종료의 정밀도를 독립적으로 저장하고 is_end_date_undetermined 기본 false로 종료일 미정과 정보 부재를 구분한다. true이면 종료일은 NULL이어야 한다. 정밀도가 서로 다른 기간의 순서 검증 및 검색 의미는 상세 설계에서 검증한다.
- 기존 timestamp without time zone의 실제 기준 시간대를 확인하고 변환한다.

## Enum 및 조회 모델

고정 유형·상태는 소문자 snake_case이며 PostgreSQL Native Enum과 대응한다. 관리형 분류는 독립 모델이다. Domain/Persistence/DTO를 구분하고 실제 조회 Table/Column만 Drizzle로 독립 정의한다. 전체 Admin Schema Package, 자동 Schema 변경, 범용 entity_type/entity_id 및 SELECT *를 도입하지 않는다. FK/제약/Index 생성은 Admin 소유다.

[조회·권한 계약](./database-schema-contract.md), [Identity 호환성](./database-migration-mapping.md), [Repository 계약](../contracts/README.md)을 따른다.
