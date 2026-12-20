# Public Database Query Contract — Target

상태: 2026-11-29 합의된 공개 조회 경계와 조회 모델 검토 후보. 전체 물리 Schema/42개 Table 후보·Migration·Role/GRANT/View 생성의 Canonical Owner는 Portfolio_Admin이다. 이 문서는 Public이 독립적으로 조회 모델과 노출 방지를 검증하는 소비 계약이다. 아래 목록은 실제 GRANT 목록·확정 Column/DDL이 아니다. 2026-12-19 합의된 Public 소비 요구를 추가한다. Admin 공급 구현 및 로컬 Role 접속 검증 전에는 아래 확장 View/Column 사용을 완료로 간주하지 않는다.

## 조회 표기

- id는 integer 내부 PK, FK도 integer이며 독립 공개 lookup은 text public_id로 구분한다. Public이 ID/Sequence를 발급하거나 Schema를 변경하지 않는다.
- P: publication_status, published_at. T: created_at, updated_at. U: public_id. D: start_date, start_date_precision, end_date, end_date_precision, is_end_date_undetermined. P/T/U/D는 아래 지정 모델에만 사용.
- 공개 상태는 draft/published/unpublished, Project 상태는 in_progress/completed/on_hold, 참여 형태는 individual/team, Writing 유형은 article/dev_log/essay/note, Education 유형은 academic/course, 날짜 정밀도는 year/month/day, 실적 기준은 manual/from_sessions다. 고정 Enum과 관리형 분류를 구분한다.
- 원본 검토안의 D 순서 검증은 시작 정밀도 구간의 최솟값과 종료 구간의 최댓값으로 명백한 역전만 거부하는 후보이며 실제 생성 제약은 Admin이 검증한다. Public은 정규 날짜를 실제 일자로 오인해 표현하지 않는다.

## 1. 공개 조회 표현 후보


| Table | 공개 가능 정보 및 공통 필드 | 핵심 제약 |
|---|---|---|
| project | id,U,title,summary,overview,status,participation,roles(text[]),contributions,cover_asset_id,D,P,T,sort_order | title 필수; cover 선택 FK; status/participation 선택 Enum |
| project_link | id,project_id,label,url,sort_order | UNIQUE(project_id,url); 부모 삭제 CASCADE; URL 검증 |
| writing | id,U,type,title,summary,content,cover_asset_id,P,T | 제목 또는 본문; Published 본문 필수, Note 외 제목 필수 |
| series | id,U,title,summary,cover_asset_id,P,T,sort_order | title 필수, cover 선택 FK |
| series_writing | series_id,writing_id,sort_order | 복합 PK, UNIQUE(series_id,sort_order), 양쪽 관계 CASCADE |
| work_experience | id,U,title,position,job_field,employment_type,organization_id,D,responsibilities(text[]),achievements(text[]),P,T | 제목 또는 직위, 공개 시 식별 가능 명칭 |
| education | id,U,type,title,organization_id,description,D,P,T | title/type 필수, 학위·전공·학점 별도 Column 없음 |
| teaching | id,U,title,teaching_type_id,description,roles(text[]),D,P,T,Performance | title/type 필수, 유형 삭제 RESTRICT |
| activity | id,U,title,activity_type_id,description,roles(text[]),D,P,T,Performance | title/type 필수, 유형 삭제 RESTRICT |
| event | id,U,title,D,P,T | title 필수; 활동 연결 없이 존재 가능 |
| certification | id,title,organization_id,acquired_date/precision,expires_date/precision,verification_url,P,T; U는 공개 주소 필요 시 확정 | title 필수, 날짜 선택, 인증번호/증빙 독립 공개 정책 |
| performed_session | id,teaching_id,activity_id,performed_date,duration_minutes,topic,content,result,reflection,is_public,sort_order | 부모 XOR, 실제 날짜 필수, 시간 >=0, 부모 삭제 CASCADE |
| organization | id,name,introduction | name 필수, 동일 기관 자동 병합 금지 |
| asset | id 및 외부 식별·전달 계약 | 외부 Asset ID UNIQUE; 비공개 전달 정책 별도 |
| skill / technology / tag / teaching_type / activity_type | id,name, 선택 description | 각 독립 분류, 정규 이름 중복 방지 후보 |


Performance: 횟수/시간별 source, 선택 manual 값 및 각각의 공개 여부를 Teaching/Activity에 둔다. From Sessions는 전체 실제 Session에서 산출하고 누락 시간이 있으면 전체 합계로 단정하지 않는다. 공개 여부로 개별 Session의 비공개 내용을 노출하지 않는다. Manual 값은 Session 변경으로 덮어쓰지 않는다.

Public에는 Home 페이지가 없으므로 home/home_featured는 Public API 소비 대상이 아니다.

## 2. 공개 관계의 소비

Series-Writing 복수 소속·Series별 순서, Event-Teaching/Activity와 Event 간 관련 탐색, Work Experience의 관련 활동, 공개 Asset 및 Related Content, Skill/Technology/Tag 연결은 공개 Query에 필요한 허용 관계만 소비한다. Project Tag를 도입하지 않는다. 원본 FK/XOR/중복 방지·병합/삭제/Transaction 구현은 Admin 소유다. 공개 관계 연결은 대상의 공개 권한을 전파하지 않는다.

## 3. Access Allowlist 및 Resume 예외


- 단일 DB에서 공개 조회 대상 포함 Namespace와 Admin 전용 Namespace를 분리한다. Public/Admin/Migration 역할은 분리한다. API 역할은 소유권·Superuser 권한 없이 필요한 접근만 갖는다.
- Public은 명시적 Table/Column SELECT allowlist, 신규 Column 권한 자동 부여 금지, SELECT * 금지. 공개 상태와 참조 조건은 Application Query 및 명시적 DTO로 적용한다. RLS, Materialized View, Read Replica는 도입하지 않는다. 공개 Resume 구성과 Admin 소유 Teaching/Activity 공개 실적 투영에 한해 일반 View를 허용한다. Public Role에는 구성 원본 Table 권한을 부여하지 않고 공개 Resume 및 해당 Section/Item만 필터링한 명시적 Column의 View에 SELECT를 부여한다. View 소유자는 최소 권한의 별도 역할을 사용하고 기본 소유자 권한 기반 조회 및 필요시 security_barrier를 검증한다. Preset 전용 Settings 및 개인정보는 View에 포함하지 않는다.
- 허용 Column에 대한 비공개 상태 Row 접근 가능성은 Application 공개 Query 및 통합 테스트로 통제한다. 항상 비공개인 정보는 DB 권한으로 제한한다.
- Railway Role/Schema 권한, Drizzle Kit 생성 명칭·Enum 변경, 독립 Schema 계약 및 실제 권한 차단은 구현 검증 조건이다.


공개 Resume 및 해당 하위 Section/Item은 명시적 Column의 일반 View로만 조회한다. Public Role의 구성 원본 Table 접근은 금지한다. View 생성/소유자/GRANT는 Admin 책임이다. JSONB는 공개 허용 키만 투영하거나 공개 전용 검증 계약을 적용하며 Preset Settings를 통째로 반환하지 않는다. Public Drizzle 모델은 pgView(...).existing() 활용 후보이며 실제 생성 SQL/권한은 미검증이다.

## 4. 추가 소비 계약 (Admin 공급 Gate)

- 공개 Resume View의 역할별 소개 문구, 공개 주요 링크, Organization 항목, section groupBy/layout/groups 및 item groupId/showPeriod/showCount/showDuration을 소비한다. 원본 JSONB 전체·Preset은 접근하지 않는다. 기관 선택은 실제 연결된 Teaching/Activity/Event/WorkExperience/Education/Certification 중 Published 원본이 하나 이상일 때만 공개한다. 마지막 공개 연결이 사라져도 Admin 저장 선택은 보존한다.
- Teaching/Activity의 공개 실적 View는 공개 상위 원본의 count/durationMinutes(미기록·비공개·미산출 null, 실제 0 유지)를 공급한다. From Sessions는 비공개 Session을 포함한 Admin 산출 결과다. Public은 이를 재산출하지 않고 Teaching 누적 공개 값만 합산한다. 분 단위 합계 이후 시간으로 변환한다. 별도 MV, 저장형 Projection, Redis는 도입하지 않는다.
- Writing cover_asset_id 및 Teaching/Activity 대표 이미지의 실제 존재·GRANT, organization_relation의 활동별 연결 순서와 해당 공개 Column을 P00에서 확인한다. Writing cover만 미공급이면 P03에서 생략하고 P06 전에 공급·재검증한다. 다른 확장 계약이 없으면 해당 모듈만 Admin 공급을 기다리며 임의 Column, 직접 admin Table 조회, 가짜 실적/이력으로 대체하지 않는다.
- 관리형 분류 및 기관의 기존 ID는 API에서 문자열로 직렬화한다. 독립 콘텐츠 PK·관계 PK는 외부에 보내지 않는다. 이벤트/연재/콘텐츠는 공개 publicId를 사용한다.

- Teaching/Activity 자료는 직접 소유 structured asset_reference, Session 자료는 공개 Session external_links 및 직접 structured 참조의 공개 조건을 적용한다. Markdown은 소유자별 공개 markdown 참조 allowlist를 사용한다. 기존 Asset 서비스 변경 없음.
- Resume Event 그룹은 허용 event_activity와 공개 Event에서 Public이 파생한다. 공개 Event 하나일 때만 묶고 0개/복수는 개별 행으로 유지한다. Admin은 공개 groupBy 및 설정만 공급한다. TeachingStatistics에는 Resume View가 필요하지 않다.
- 실제 공급 매트릭스는 P00에서 Phase별 열·View·role/grant·검증 증거·Admin task·상태로 기록한다. P02가 중앙 schema의 단일 소유자로 단계별 확인된 계약만 추가한다. 로컬 실제 통합 검증은 Admin 담당자가 disposable DB에 synthetic fixture를 준비하고 Public Role로 읽는다.

## 5. Public 검증 Gate

- 공개 조건·참조 조건·DTO allowlist, 비공개 원본/담당자/정산/업무 메모/Session 시각/실제 사진·연락처 차단.
- 공개 Resume View의 Preset 행 및 JSONB 비공개 키 차단, Public Role 직접 원본 조회 거부.
- 신규 Column 자동 SELECT 금지, SELECT * 금지, 독립 Drizzle Schema와 DB Contract Test.
- 기존 ID/URL·Overview redirect 및 원문/관계 소비 보존, 최초 발행일 미확인 값 추정 금지.
- 공개/비공개 전환·삭제 다음 조회 정합성과 브라우저/공유 캐시의 오래된 응답 차단.

실제 Allowlist, 물리 버전, 성능·EXPLAIN은 로컬 검증한다. CI 기본 테스트는 DB 없이 실행하고 실제 DB integration은 명시적인 로컬 disposable DB에서 수행한다. 실제 물리 계약과 증거 공급 방식은 검증한다. 애플리케이션 시작 시 Schema를 변경하지 않는다.
