# Target Database Schema Contract

상태: 전체 Table 후보 42개에 대한 상세 설계 검토안. 합의된 공통 정책은 [Schema Conventions](./database-schema-conventions.md), 제품 의미는 [Product Domain](../product/domain.md)을 따른다. 이 문서는 공개 가능한 계약과 무결성 기준만 기록한다. Admin 전체 물리 Column/DDL, 권한 SQL 및 Migration 정본은 설계 승인 후 Private Repository에 작성한다. 아래 신규 상세 결정은 검토 후 확정한다.

## 1. 공통 표현

- id: integer identity PK. FK: integer. text는 선택 필드 기본 NULL, 필수 명칭은 비어 있지 않은 text.
- P: publication_status, published_at. T: created_at, updated_at. U: public_id. D: start_date, start_date_precision, end_date, end_date_precision, is_end_date_undetermined. P/T/U/D는 아래 지정 모델에만 사용.
- Enum: publication_status(draft,published,unpublished), project_status(in_progress,completed,on_hold), project_participation(individual,team), writing_type(article,dev_log,essay,note), education_type(academic,course), date_precision(year,month,day), performance_source(manual,from_sessions). Resume type(public,preset) 및 section type(허용 원본 도메인)은 구성 계약에서 검증. 관리형 분류는 Enum이 아니다.
- D의 날짜·정밀도는 쌍으로 존재하며 정규 날짜를 CHECK한다. 종료 미정이면 종료일 NULL. 기간 검증은 시작 정밀도 구간의 최솟값과 종료 구간의 최댓값으로 비교하여 명백한 역전만 거부한다. 취득/만료일에도 각각 정밀도를 적용한다.
- P의 기본 draft, 최초 발행일 불변. Draft에서만 published_at NULL, 단 기존 미확인 발행 이력은 이관 예외 검증. Unpublished에서 Draft로 돌아가지 않는다. 최초 발행 및 상태 전이는 Application 정책.

## 2. 공개 가능 원본 Table

아래는 공개 가능한 정보와 공통 저장 필드의 설계 후보이며 실제 Public GRANT 목록이 아니다. 내부 FK/식별자도 조회에 필요한 경우만 허용한다. 운영 메모·비공개 Column은 별도 Private 정본에서 관리한다.

| Table | 공개 가능 정보 및 공통 필드 | 핵심 제약 |
|---|---|---|
| project | id,U,title,summary,overview,status,participation,roles(text[]),contributions,cover_asset_id,D,P,T,sort_order | title 필수; cover 선택 FK; status/participation 선택 Enum |
| project_link | id,project_id,label,url,sort_order | UNIQUE(project_id,url); 부모 삭제 CASCADE; URL 검증 |
| writing | id,U,type,title,summary,content,P,T | 제목 또는 본문; Published 본문 필수, Note 외 제목 필수 |
| series | id,U,title,summary,cover_asset_id,P,T,sort_order | title 필수, cover 선택 FK |
| series_writing | series_id,writing_id,sort_order | 복합 PK, UNIQUE(series_id,sort_order), 양쪽 관계 CASCADE |
| work_experience | id,U,title,position,job_field,employment_type,organization_id,D,responsibilities(text[]),achievements(text[]),P,T | 제목 또는 직위, 공개 시 식별 가능 명칭 |
| education | id,U,type,title,organization_id,description,D,P,T | title/type 필수, 학위·전공·학점 별도 Column 없음 |
| teaching | id,U,title,teaching_type_id,description,roles(text[]),D,P,T,Performance | title/type 필수, 유형 삭제 RESTRICT |
| activity | id,U,title,activity_type_id,description,roles(text[]),D,P,T,Performance | title/type 필수, 유형 삭제 RESTRICT |
| event | id,title,D,P,T; U는 독립 공개 URL 필요 시 확정 | title 필수; 활동 연결 없이 존재 가능 |
| certification | id,title,organization_id,acquired_date/precision,expires_date/precision,verification_url,P,T; U는 공개 주소 필요 시 확정 | title 필수, 날짜 선택, 인증번호/증빙 독립 공개 정책 |
| performed_session | id,teaching_id,activity_id,performed_date,duration_minutes,topic,content,result,reflection,is_public,sort_order | 부모 XOR, 실제 날짜 필수, 시간 >=0, 부모 삭제 CASCADE |
| organization | id,name,introduction | name 필수, 동일 기관 자동 병합 금지 |
| asset | id 및 외부 식별·전달 계약 | 외부 Asset ID UNIQUE; 비공개 전달 정책 별도 |
| skill / technology / tag / teaching_type / activity_type | id,name, 선택 description | 각 독립 분류, 정규 이름 중복 방지 후보 |
| home | id,summary | 단일 구성 |
| home_featured | 혼합 Project/Teaching/Writing 참조, sort_order | 정확히 한 대상; 중복 금지, 원본 비공개 시 선택 유지 |

Performance: 횟수/시간별 source, 선택 manual 값 및 각각의 공개 여부를 Teaching/Activity에 둔다. From Sessions는 전체 실제 Session에서 산출하고 누락 시간이 있으면 전체 합계로 단정하지 않는다. 공개 여부로 개별 Session의 비공개 내용을 노출하지 않는다. Manual 값은 Session 변경으로 덮어쓰지 않는다.

## 3. 관계 Table 계약

| Table | 관계와 제약 |
|---|---|
| organization_relation | Teaching/Activity/Event 중 하나와 Organization, 관계별 역할 목록. 동일 소유자/기관 중복 금지. 관계 자체 ID는 담당자 연결 때문에 유지 |
| organization_relation_contact | 관계와 Contact Person, 순서. 동일 담당자 중복 및 관계 내 순서 중복 금지. 기관 일치 검증 |
| event_activity | Event 및 Teaching/Activity XOR. 동일 연결 중복 금지 |
| event_relation | Event 두 개, 작은 ID 먼저 저장하는 무방향 후보, 자기 참조/중복 금지 |
| work_experience_activity | Work Experience 및 Teaching/Activity XOR, 중복 금지 |
| asset_reference | Asset과 구체 소유자 XOR, 정형/Markdown 출처 구분, 선택 설명/순서. 같은 소유자·Asset·출처 중복 금지. Markdown 반복 삽입은 사용처 한 행으로 표현 |
| related_content | 구체 소유자 XOR(Project/Writing/Teaching/Activity/Session 및 Product가 허용하는 Career)와 대상 XOR(Project/Writing). 허용 조합 CHECK, 방향 보존, 자기 참조 및 같은 방향 중복 금지 |
| skill_reference / technology_reference / tag_reference | 각각 독립 분류 FK와 허용 소유자 XOR. 분류별 허용 Domain 매트릭스는 Product 기준. Project Tag 금지 |
| resume_section_item | Section과 허용 원본 XOR, 정렬·표시 설정. 섹션 유형과 원본 타입 일치, 동일 섹션 내 중복 금지 |

Nullable XOR 관계의 중복 방지는 PostgreSQL 15+ UNIQUE NULLS NOT DISTINCT 우선 후보; Drizzle unique().on(...).nullsNotDistinct() 지원 확인. 필요 시 Partial Unique Index. XOR은 num_nonnulls(...)=1 또는 동등 CHECK. FK가 없는 범용 ID 참조 금지. 분류 및 Asset 삭제 RESTRICT, 단순 콘텐츠 관계 삭제 CASCADE. Organization 삭제는 모든 외부 사용처 제거 전 RESTRICT. 담당자/정산의 상세 복합 FK 및 잠금 규칙은 Private 정본에서 확정한다.

## 4. Resume / Private 경계

- personal_information, resume, resume_section, resume_section_item 총 4개. 원본 참조는 FK, 구성/섹션/항목 표시 설정 JSONB. Public Resume 최대 하나는 Partial Unique Index. Preset은 원본 복제 없음.
- Public은 공개 Resume 및 해당 하위 구성의 명시적 투영 View만 조회한다. 원본 구성 Table 권한 금지. View는 소유자 권한 기반(security_invoker=false)으로 원본에 접근하고 행 필터 보호용 security_barrier 적용 후보. JSONB는 공개 허용 키만 투영하거나 공개 전용 검증 계약을 적용하며 Preset 전용 데이터를 통째로 반환하지 않는다. Public Drizzle 모델은 pgView(...).existing() 활용 후보; View 생성은 Private Migration 책임.
- 정산 4개, 비용 1개, Account 1개, Contact Person 및 항상 비공개 정보는 기존 접근 정책 유지. 실제 인적 정보 및 계정 인증 정보는 Public 금지. Session duration은 공개 가능, start/end 및 업무 메모는 금지. 공개 가능 Column의 비공개 행 접근 위험은 기존 Application 필터 정책의 잔여 위험으로 유지한다.
- 인증번호/증빙의 선택 공개, Asset 비공개 전달, 기관 관계에서 담당자 노출 금지는 DTO와 권한 테스트에서 별도 검증한다.

## 5. Query / Index / Mutation 검토

| 대상 | 후보 Index 및 검증 |
|---|---|
| 공개 콘텐츠 목록/Recent | publication_status,published_at DESC; 필요 시 Published Partial Index; Project/Series 지정 순서 |
| Writing/Teaching/Activity 필터 | 유형 FK/Enum 및 분류 관계 역방향 Index |
| Session | 부모별 performed_date,sort_order; 부모별 순서 중복 방지; 동일 날짜 회차 파생 |
| Series/Resume/Home 정렬 | 부모+sort_order UNIQUE 또는 단일 Home sort_order; 재정렬은 Transaction 내 임시 순번 사용 후보 |
| 관계 탐색 | FK별 역방향 B-tree, 기존 PK/UNIQUE 선두 Column과 중복 제거 |
| 통계 | 예상/실제 수령 날짜 및 연결 FK; EXISTS 필터 및 원본 수령 단위 집계 |
| Asset 사용처 | Asset FK, 소유자별 조회; 직접 대표 FK 포함 전역 삭제 검증 |

CHECK는 같은 행의 불변식만 담당한다. 교차 행 합계/최소 대상 수, 구성 유형 일치, 기관 소속, 순서 갱신은 가능한 FK/UNIQUE 및 Application Transaction에서 검증한다. 정산 배분/분류 병합 등 경쟁하는 Mutation은 공통 상위 행 잠금 및 일관된 잠금 순서를 사용한다. Asset 외부 삭제와 DB Transaction은 원자적이지 않으므로 신규 참조/편집 보호와 삭제 시작을 직렬화하고 외부 결과 불확실 시 재검증하는 상세 정책이 필요하다. Asset의 내부 기술 상태 active/deleting을 추가한다. 삭제 시작과 신규 참조/편집 보호는 동일 Asset 잠금 규칙으로 직렬화한다. 외부 삭제는 DB Transaction 밖에서 실행하고 결과 확인 후 행을 제거하거나 안전한 복구를 수행한다. 기술 상태는 제품의 사용 여부/발행 상태와 별개다. 세부 복구 및 편집 보호는 구현 검증 대상이다.

## 6. Migration 및 검증 Gate

- 기존 17개 업무 Table의 실제 복원본에서 PK 범위, public_id, Sequence, 날짜 Timezone, 발행 이력 및 원문 확인. 기존 Project/Writing/Series 주소 유지; Overview Article은 대응 Project로 redirect. 2 BOOTCAMP는 Course, 3 OTHER 교육 기록은 Teaching 후보로 실제 원문 검토. 기존 미사용 필드/통계는 백업 보존.
- Project 링크 및 기술/태그 관계, 기존 Cloudinary 식별자/참조 대응, Technical Card의 Writing 전환/병합 여부, 기존 계정 인증 방식의 호환성은 실제 원본 확인 후 결정. 미확인 값을 임의로 생성하지 않는다.
- 검증: 빈 DB Migration, 복원 rehearsal, 데이터/참조/원문/URL 비교, XOR/NULL 중복/자기 참조, 잘못된 기관 담당자, 정산 동시 배분, 원본 삭제/비공개 전환, Asset 사용 중 삭제, View의 Preset 행 및 JSONB 비공개 키 차단, Public Role 직접 원본 조회 거부, EXPLAIN 및 생성 DDL 검토.
- 42개 Table 후보 유지. 전체 Column의 NOT NULL/default, 실제 FK 이름 및 DDL, Admin 전용 상세 모델, 확정 DB/Drizzle 버전은 Private 정본 작성·검증 시 확정한다. 실제 테스트 실행 또는 복원 완료로 해석하지 않는다.

## References

- [PostgreSQL 16 Constraints](https://www.postgresql.org/docs/16/ddl-constraints.html)
- [PostgreSQL CREATE VIEW](https://www.postgresql.org/docs/current/sql-createview.html)
- [PostgreSQL Rules and Privileges](https://www.postgresql.org/docs/current/rules-privileges.html)
- [Drizzle Indexes and Constraints](https://orm.drizzle.team/docs/indexes-constraints)
- [Drizzle Views](https://orm.drizzle.team/docs/views)

공식 문서로 기능 지원 여부를 확인했다. 실제 설치 버전과 생성 SQL 및 권한은 아직 실행 검증하지 않았다.
