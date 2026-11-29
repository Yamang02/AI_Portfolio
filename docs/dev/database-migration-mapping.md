# Target Database Migration Mapping

상태: 2026-11-29 설계 검토안. 실행하지 않았다. [Schema Contract](./database-schema-contract.md), [Product Review의 D1~D19](../workflow/product-review.md), [Production Data Audit](../technical/infrastructure/audits/2026-11-28-portfolio-data/README.md)를 기준으로 한다. 실제 원문·계정 정보·운영 데이터·실행 SQL은 공개 저장소에 기록하지 않는다.

## 1. 기준선

2026-11-28 읽기 전용 감사: PostgreSQL 15.19, 업무 17개 Table/298행(계정 2행 포함), Flyway history 1행. 신규 42개 Table 후보와 행 수는 일대일 대응하지 않는다. 최신 SQL gzip 백업 및 압축 무결성 확인은 2026-11-29 사용자 보고이며 실제 복원 성공은 미검증이다. 원본 업무 데이터의 삭제/덮어쓰기 없이 격리 복원본에서 변환한다.

## 2. Table별 Mapping

| Source | Rows | Target / 처리 |
|---|---:|---|
| projects | 15 | Project; 기존 business_id→public_id, description→summary, 링크/대표 Asset/Featured 분리. role→roles, my_contributions→contributions(원문 및 순서 보존), is_team→participation. 상태 COMPLETED 11/IN_PROGRESS 3 직접 매핑, MAINTENANCE 1건 수동 판정. type/source/team_size 미이관. 기존 공개 조회 증거 보존, 최초 발행일 별도 확인 |
| articles | 74 | 일반 Writing 68건 후보(공개 59, Draft 9); Overview 6건은 Project 본문으로 통합. 기존 business_id, 원문·Summary·상태·발행일·관계·태그·Featured 보존. category는 실제 내용으로 Writing Type 판정, view_count 미이관. 기존 Writing 개별 sort_order의 신규 표현 여부는 이관 검토 |
| article_series | 4 | Series; series_id 보존, title/description/thumbnail/sort_order 변환. articles의 series_id/order로 Series Writing 관계 21건 검토; Overview 통합과 충돌하는 관계는 명시 결정 |
| project_technical_cards | 9 | 미연결 7건 Writing 전환, 연결 2건 기존 Writing 통합 검토. 문제 정의/분석/해결 원문 및 Project 연결 보존, 중복 본문은 확인 후 정리. 새 Writing ID 발급. 기존 is_pinned/category/sort_order 대응 여부 검토 |
| tech_stack_metadata | 59 | Technology; name/display_name/description 및 관계 보존, level 미이관. category/아이콘/색상/정렬 등은 신규 채택 범위 확인; 참조 키는 원본 name/ID 모두 대응표 작성 |
| experiences | 5 | Work Experience 또는 Teaching/Activity; 원문 기준 수동 분류. business_id 및 원문 보존, role→position(Work), organization→FK. description 보존 위치 명시, responsibilities/achievements 유지. 기간·고용 형태 의미 확인 |
| education | 5 | BOOTCAMP 2→Education Course, OTHER 3→Teaching(사용자 합의). Teaching Type은 원문으로 결정. 기존 business_id 및 관계 유지. degree/major/gpa 전부 NULL 확인; 독립 Column 미도입 |
| certifications | 2 | Certification; business_id 보존(독립 URL 여부와 별개), name→title, issuer→Organization, date/expiry_date 및 검증 정보 보존. description 보존 위치 명시; credential ID/URL/expiry 모두 NULL. 신규 공개 상태 및 증빙 정책 검증 |
| project_tech_stack | 86 | Technology Reference; 원본 연결 보존, is_primary/usage_description 처리 확인 |
| article_tech_stack | 4 | Technology Reference; 기존 name FK를 신규 Technology ID로 변환. Overview 관계는 Project로 대응, 중복은 명시 확인 |
| education_tech_stack | 13 | 재분류된 Education/Teaching의 Technology Reference. 부가 설명·is_primary 처리 확인 |
| experience_tech_stack | 13 | 재분류된 Work Experience/Teaching/Activity의 Technology Reference. 부가 설명·is_primary 처리 확인 |
| education_projects | 4 | 재분류된 Education/Teaching→Project 관계. grade/project_type/order 보존 위치 검토 |
| experience_projects | 3 | 재분류된 Work Experience/Teaching/Activity→Project 관계. 역할·기여 설명·순서 보존 위치 검토 |
| profile_introduction | 1 | 원본 사용처 확인 후 Home 또는 Resume Summary 후보. 별도 Profile 정적 콘텐츠와 자동 통합 금지 |
| project_screenshots | 0 | 미이관. projects.screenshots 배열도 원소 0 |
| admin_users | 2 | Product migration 제외. 신규 단일 관리자 정책에 맞는 계정 선정/인증 이전은 별도 승인. 기존 해시·계정값을 공개 문서에 기록하지 않음 |
| 합계 | 298 | History 1건은 백업에만 보존; Drizzle 신규 Migration 이력과 혼합 금지 |

미채택 정보는 원본 전체 백업에 보존한다. 새 모델에 대응 필드가 없다고 원문 정보를 무단 삭제하지 않는다. 관계 메타데이터/본문 보존 위치는 실제 값과 사용자 결정으로 확정한다. 신규 Domain의 사실을 산문 키워드만으로 자동 생성하거나 중복 복제하지 않는다.

## 3. Publication / Identity / URL

- 기존 Project 15건 및 공개 Article 65건의 공개 조회 증거를 보존한다. Draft 9건은 비공개 유지. 기존 Project lifecycle status를 publication_status로 매핑하지 않는다. 최초 발행일 증거 없는 기존 공개 레코드는 임의로 현재 시각 또는 created_at을 발행일로 저장하지 않는다. NULL 예외/Recent 제외 또는 확인된 날짜 보완을 별도 결정한다.
- Project와 일반 Article의 기존 public_id 및 /projects/:id, /articles/:id 주소 유지. Overview Article 6건의 old→Project URL 매핑은 명시적 redirect(영구 redirect 후보)로 검증. 기존 Series ID 유지, 기존 독립 Series route는 없음. Certification 등 기존 business_id도 보존.
- 원본 PK→신규 PK 대응표와 도메인 재분류를 Migration 실행 산출물로 보관한다. bigint 범위 확인 후 identity 발급 또는 명시적 이전을 선택한다. 신규 공개 ID sequence는 보존 ID 및 redirect 예약 ID와 충돌/재사용하지 않도록 초기화한다.
- sitemap 기존 누락 Project 1/Article 18 포함 전체 실제 공개 URL 집합으로 검증한다. 비공개 콘텐츠가 sitemap에 포함되지 않게 한다. 기존 241개 내부 링크 경로(237개가 문자 그대로 content)는 원문 문맥 확인 없이 일괄 수정하지 않는다.
- 기존 timestamp without time zone의 실제 기준 시간대를 확인한 뒤 UTC로 변환한다. date 값은 타임존 변환하지 않는다. 기존 날짜 정밀도 및 종료 미정 의미는 원문 확인 전 추정하지 않는다.

## 4. Asset / Organization

- Project image URL 15건 중 설정 계정 일치 13건, 다른 cloud name 2건. Article 본문 고유 Public ID 225개는 설정 계정 활성 Image 목록과 일치하지 않았다. 미일치는 유실/깨진 링크 증거가 아니다. 다른 계정/전달 가능성/외부 소유권 확인 및 원문 보존 우선. 기존 URL은 검증된 대응 없이 변경하지 않는다.
- Draft 포함 원문 참조를 추출해 Asset 대응 및 참조를 생성한다. 소유권 미확인 외부 URL을 관리 대상 Asset으로 임의 등록하거나 삭제하지 않는다. 현재 활성 Image 318개에서 스캔 참조 미발견은 삭제 근거가 아니다.
- 기관명은 원본 10개 Experience/Education 필드에서 정규화 후 9개 문자열이라는 조사 결과를 참고한다. Certification issuer도 별도 확인한다. 문자열 동일성만으로 법적 실체/alias 통합을 결정하지 않는다. 초기 Organization 병합 기능은 제외. Contact Person은 확인된 값만 등록하고 마스킹 정책 준수.

## 5. 실행 순서 및 검증

1. 원본 백업 무결성 및 격리 PostgreSQL 복원 검증. 감사 행 수/Schema/FK와 대조하고 불일치 설명. 원본은 read-only.
2. 신규 빈 DB에 승인된 Drizzle Migration 적용. 별도 Migration 실행 스크립트와 원본→대상 대응표는 Private Repository에서 관리.
3. 분류/기관/Asset의 확인된 정본, 독립 콘텐츠/경력, 하위 및 관계, Home/Resume 구성 순으로 이관. 신규 운영 데이터는 임의 생성하지 않음.
4. Row별 disposition(이관/통합/분리/백업 보존/수동 검토)과 대상 ID를 기록. 원본 298행의 처리 결과 누락 0을 확인하되 신규 Table 총 행 수의 일대일 일치는 요구하지 않음.
5. 본문·필드 의미·관계·발행 상태·Asset·ID/URL 비교, FK/UNIQUE/권한/동시성 검증. 실제 Private Preset/계정/업무 정보 노출 차단 확인.
6. 사용자 검토 승인 후 배포 전환. 실패 시 신규 DB를 폐기/재구축할 수 있도록 기존 백업을 유지한다. 실제 production 전환 및 rollback 방법은 배포 설계에서 확정한다.

## 6. 미결 및 승인 Gate

실제 복원·원문 확인 없이 확정할 수 없는 항목: MAINTENANCE 1건, Work Experience 5건 의미 분류, Article 유형 및 Technical Card 통합, 관계 부가 정보 보존, 기존 공개 발행일·날짜 정밀도, 기관 동일성, 기존 소개 사용처, Asset 소유권 및 전달, 계정 선택/해시 호환성. 현재는 Mapping 검토안이며 실제 Migration/복원/외부 Asset 변경은 하지 않았다.
