# Product 정합성 검토

상태: Q01~Q09 및 운영 감사 후 추가 합의 반영. 논리적 Domain Design 종료, 실제 이관 검증은 후속 실행 Gate로 이관. Product SSOT는 [Domain](../product/domain.md), [Behavior](../product/behavior.md), [Constraints](../product/constraints.md), [Experience](../product/experience/README.md)다.

## 검토 처리

Q01~Q09의 승인된 방향은 Product에 반영했다. 최소 필수 정보, 관계 cardinality, 부분 Session 집계 기준, 삭제 세부 규칙 및 Series 탐색 문맥은 개인 운영 원칙에 따라 도출한 기본안이다. 물리 모델 검증 및 추가 제품 요구에 따라 재검토할 수 있다.

| 시나리오 | 논리 검토 결과 |
|---|---|
| 수개월 후 과외 재개 | 기존 Teaching 유지, 선택적 Session 추가 |
| 업체의 복수 담당자 | 기관 관계에서 순서 있는 복수 선택, 첫 담당자가 주 담당자 |
| 행사에서 강의·멘토·심사 | 교육과 비교육 활동 분리, 동일 Event 참조 |
| 합산 정산·분할 수령 | 수령 사실 단위 집계, 선택 배분 및 미배분 구분 |
| 신규 Project의 기존 Project 참조 | 독립 관계, 원본 삭제 시 참조만 제거 |
| 여러 Series의 Writing | Series별 독립 순서 |
| 공개 Resume 원본 비공개 | 공개 노출 제외, 선택 유지 |
| Resume Preset 원본 삭제 | 해당 참조 제거 |
| Draft 참조 Asset 삭제 | 차단 |
| Cloudinary 미사용 정리 | 관리 범위·참조 검증 후 명시 삭제 |
| 부분 Session | 직접 실적과 상세 기록 중복 합산 금지 |
| Event 단독 기록 | 개인 실적으로 자동 집계하지 않음 |
| 정산 대상 활동 삭제 | 관계 정리 전 차단 |
| 기존 공개 URL | 보존 요구 확정, 실제 경로 매핑 미검증 |

위 결과는 문서 수준의 검토이며 구현·운영 검증 완료를 의미하지 않는다.

## 데이터 이관 검토

2026-11-05 스키마·Admin 조사 기준으로 Project의 기존 description/overview/readme, 기술 카드 및 Article을 신규 Metadata/Overview/Writing에 매핑한다. 운영 감사 후 확정한 아래 이관 정책을 적용한다. 미채택 정보는 사용자 담당의 기존 DB 전체 백업에 보존하고 신규 모델에 이관하지 않는다. Article의 Project/Series 단일 참조는 신규 복수 관계로 확장 가능하다. 기관 문자열의 동일 기관 판별은 자동 병합을 전제하지 않는다. 기존 Tech의 ID/이름 참조와 스크린샷 이중 표현의 정본을 검증한다. 기존 조회수, 분류 값, 공개 상태 및 식별자 매핑을 확인한다.

2026-11-28 읽기 전용 Production audit에서 실제 schema, 행 수, 데이터 분포, 공개 API 및 sitemap 인벤토리를 확인했다. 복원 가능성은 restore rehearsal이 없어 미검증이다. 실제 데이터 삭제·이관은 별도 승인 대상이다. 조사 결과와 한계는 [Production Data Audit](../technical/infrastructure/audits/2026-11-28-portfolio-data/README.md)에 기록했다.


### 이관 인벤토리 — Repository 기준

기준: `817ed43`의 [V001 baseline](../../backend/src/main/resources/db/migration/V001__baseline.sql), [As-Is 스키마 조사](../technical/architecture/portfolio-schema-admin-current-state.md), [11월 27일 애플리케이션 의존성 감사](../technical/infrastructure/audits/2026-11-27/04-application-dependency-report.md). baseline의 17개 테이블과 2026-11-28 Production schema 및 값 분포를 읽기 전용으로 대조했다. 실제 비교 결과는 [Production Data Audit](../technical/infrastructure/audits/2026-11-28-portfolio-data/README.md)을 참조한다.

| 기존 테이블 | Target 의미 | 이관 검토 |
|---|---|---|
| projects | Project Metadata/Overview | business_id, 제목, 설명, 기간, 링크, 역할, 기여, 개인·팀 구분, 상태, 대표 이미지, 정렬·Featured 보존. 기존 Type/source/team_size는 미이관 |
| project_screenshots | Project — Asset 참조 | 운영 테이블과 배열 모두 비어 있음. 신규 모델은 Asset 참조 사용 |
| project_technical_cards | Project Related Content / Writing | 연결 Article 2건은 통합 검토, 미연결 7건은 Writing으로 전환. 문제 정의·분석·해결 본문 보존 |
| project_tech_stack | Project — Technology | 기존 연결 및 is_primary/usage_description 보존·처분 검토 |
| experiences | Work Experience | business_id, 경력 정보, 기간, 기관, 업무·성과 보존. 교육 활동에 해당하는 행은 내용 확인 후 분류 |
| experience_projects | Work Experience — Project | 기존 관계·역할·기여 설명·정렬 보존 검토 |
| experience_tech_stack | Work Experience — Technology | 관계와 보조 정보 보존 검토 |
| education | Education | BOOTCAMP 2건은 Course, 사용자 확인 OTHER 3건은 Teaching으로 이관. 기존 식별자·내용·관계 보존 |
| education_projects | Education — Project | 관계·grade·project_type·순서 보존 검토 |
| education_tech_stack | Education — Technology | 관계와 보조 정보 보존 검토 |
| certifications | Certification | business_id, 명칭, 발급기관, 취득·만료일, 검증 정보 보존. 식별번호 공개 조건 검증 |
| articles | Writing / Project Overview 후보 | business_id, 본문, 제목, Summary, 상태, 발행일, 태그, Featured, 정렬 보존. 일반 Article은 Writing Type 매핑. Overview Article 6건은 Project Overview에 통합. view_count 미이관 |
| article_series | Series | series_id, 제목, 소개, 대표 이미지, 순서 보존 |
| article_tech_stack | Writing — Technology | tech_name과 기술 마스터의 대응 확인 |
| tech_stack_metadata | Technology | 명칭·표시명·분류·설명 및 참조 보존. level 미이관. 나머지 부가 정보는 신규 모델 채택 범위에 한해 이관 |
| profile_introduction | 기존 소개 콘텐츠 | 실제 사용처 확인 후 Profile 또는 Portfolio Summary 이관 후보 검토. 자동 통합 금지 |
| admin_users | Admin 인증 정보 | Product 도메인 이관 대상 아님. 계정 유지 및 인증 이전은 Dev에서 별도 검증 |

Teaching, Activity, Event, Session, Settlement, Organization, Skill, Resume Preset의 독립 저장 구조는 baseline에서 확인되지 않는다. 기존 경력·교육·콘텐츠에 관련 사실이 존재할 수 있으므로 실제 값 확인 없이 신규 도메인으로 자동 분리하지 않는다.

### 공개 식별자 및 주소

| 확인한 코드 | 확인된 사실 | 이관 검증 |
|---|---|---|
| `frontend/src/main/app/MainAppRoutes.tsx` | `/projects/:id`, `/articles/:businessId`, `/profile`, `/projects`, `/articles`, `/chat` 경로 존재 | 기존 공개 상세 주소의 접근 가능성 및 동일 콘텐츠 대응 |
| `frontend/scripts/generate-sitemap-routes.mjs` | Project 응답의 id와 Article 응답의 businessId를 사용해 주소 생성 | 운영 응답과 sitemap의 실제 식별자 집합 비교 |
| `backend/src/main/java/com/aiportfolio/backend/application/common/util/BusinessIdGenerator.java` | prj-, exp-, edu-, cer- 접두사와 숫자 포맷을 사용하는 유틸리티 존재 | 모든 실제 식별자 형식·충돌·사용처 확인; 기존 ID 재발급 금지 |
| `frontend/src/main/pages/ProjectDetailPage/ProjectDetailPage.tsx` | projectOverviewArticle.content 우선, description 대체 사용 | 기존 overview Article과 Project 설명·readme 비교, 기존 Article 공개 URL 보존 |

Production API와 현재 route 구현을 확인한 결과 Project 경로에는 business ID가 사용된다. `/projects/:id`의 `id`라는 파라미터 이름은 numeric DB PK를 뜻하지 않는다. 현재 API와 sitemap의 ID 집합 차이는 [Public Identity 및 URL 조사](../technical/infrastructure/audits/2026-11-28-portfolio-data/04-public-identity-and-urls.md)에 기록했다.

### 다음 검증 Gate

- [x] 운영 DB의 실제 schema, 제약, 테이블별 행 수 및 baseline 차이를 읽기 전용으로 확인 — [Schema audit](../technical/infrastructure/audits/2026-11-28-portfolio-data/01-production-schema.md)
- [x] 공개 Project/Writing 식별자와 현재 공개 URL 목록 확인 — API와 sitemap 집합 차이도 기록함: [URL audit](../technical/infrastructure/audits/2026-11-28-portfolio-data/04-public-identity-and-urls.md)
- [x] Project Overview Article, 기술 카드, 스크린샷의 정본 및 중복·고아 참조 확인 — screenshot 데이터가 없어 이중 표현의 정본은 판별 불가: [Content audit](../technical/infrastructure/audits/2026-11-28-portfolio-data/03-content-and-asset-integrity.md)
- [x] 기존 상태·유형·분류 값의 분포, 기관 문자열 중복, 누락 값 확인 — [Data inventory](../technical/infrastructure/audits/2026-11-28-portfolio-data/02-domain-data-inventory.md)
- [x] 외부 Asset 참조 및 Markdown 참조 인벤토리 확인 — 활성 Asset 목록과의 불일치 및 한계를 기록함: [Content audit](../technical/infrastructure/audits/2026-11-28-portfolio-data/03-content-and-asset-integrity.md)
- [x] 이관하지 않는 정보의 보존·처분 정책 확정 — 사용자 담당 전체 DB 백업에 보존하고 신규 모델에는 미이관
- [ ] 실제 이관 실행 Gate: 사용자 담당 DB 백업 확인, 복원 가능성 및 이관 전후 개수·참조·공개 주소 비교 검증

읽기 전용 Production 조사는 2026-11-28 완료했고, 이관·삭제·설정 변경 및 backup/restore는 실행하지 않았다. sitemap에는 API에 있는 Project 1개와 Published Article 18개가 누락되어 있다. 비채택 정보의 보존·처분 정책은 확정했다. 논리적 Domain Design은 종료하고 Target Architecture 설계로 진행할 수 있다. 백업·복원 및 이관 전후 비교는 실제 이관 실행 전후의 Gate로 유지한다. 이관 준비 완료 또는 실행 완료를 뜻하지 않는다. 상세 증거와 잔여 조건은 [Production Data Audit](../technical/infrastructure/audits/2026-11-28-portfolio-data/README.md)을 참조한다.

## 운영 감사 후 확정한 이관 정책

감사 보고서의 D1~D19는 조사 당시의 판단 목록이며 원문은 수정하지 않는다. 아래는 사용자와 추가 합의한 처리 방향이다.

| 항목 | 확정 정책 또는 후속 처리 |
|---|---|
| D1 Project 상태 | In Progress / Completed / On Hold. MAINTENANCE 1건은 결과물 완성 여부에 따라 매핑 |
| D2 Education | Academic / Course. BOOTCAMP 2건은 Course, 사용자 확인 OTHER 3건은 Teaching |
| D3 기존 경력 | 실제 이관 시 원문 기준 Work Experience/Teaching/Activity 분류 |
| D4 Technical Card | 독립 개념 제거. 미연결 7건 Writing 전환, 연결 2건 기존 Writing 통합 검토. 문제 정의·분석·해결 내용 보존 |
| D5–D8 기존 정보 | 개인·팀 구분 유지. team_size, source, Technology level, view_count 미이관 |
| D9 기존 소개 | 실제 이관 시 사용처 및 Summary 대응 확인. 정적 Profile과 자동 병합 금지 |
| D10 Overview | 기존 description은 Summary, Overview Article 6건 본문은 Project Overview로 통합. 동일 summary 중복 제거. 나머지 9건은 Summary만 유지. 기존 Article 공개 주소는 Project 상세로 연결 |
| D11 Asset | Cloudinary를 신규 제품 구조에 맞게 디렉터리 및 참조 정비·이관. 현재 목록 불일치는 유실로 단정하지 않음. 소유권·전달 가능성·공개/비공개 참조 검증은 Dev 및 이관 단계 |
| D12 Sitemap | 누락 경로 및 공개 기준 정합성 검증은 Dev/이관 단계 |
| D13 Organization | 실제 원문 기준 동일 기관 판별. 자동 병합 금지 |
| D14 공개 ID | 기존 공개 식별자와 URL 보존. Overview 통합 시 기존 주소에서 동일 콘텐츠 접근 보장. 구체 연결 방식은 Dev |
| D15 Writing | Draft 9건 비공개 유지. 일반 Article 유형·태그는 실제 내용 기준 매핑 |
| D16 Series | 기존 구성 및 순서 보존 |
| D17 Screenshot | 현재 운영 데이터 없음. 별도 목록 모델 미도입 |
| D18 E17 보존 여부 | 과거 전량 보존 여부 미확인. 현재 원본 및 참조 기준 검증 |
| D19 백업 | 사용자가 직접 이관 직전 기존 DB 전체 백업 하나 보존. 2026-11-29 사용자 보고 기준 최신 SQL gzip 백업 완료 및 무결성 확인; 실제 복원 미검증 |

Project Category/Type 및 Project Tag는 신규 모델에서 제외한다. 별도의 레거시 관리 기능이나 저장소를 도입하지 않는다. 미채택 데이터는 기존 DB 백업에만 보존한다. Cloudinary 자산은 DB 백업과 별개로 관리한다.

## 2026-11-29 Product / Experience 재검토

사용자와 추가 합의한 변경을 Product SSOT 및 [IA](../product/experience/ia.md), [Flow](../product/experience/flow.md)에 반영했다. 이전 Q01~Q09 및 D1~D19 기록은 역사적 맥락으로 유지하며 충돌 시 최신 Product 정책을 따른다.

- Teaching L1 독립, Profile 목적별 직접 진입, Home 병행. Activity/Event는 보조 상세 탐색.
- Home Summary와 Resume Summary 독립, Featured 수동 지정 및 Recent 최초 발행일 집계.
- Audience, AI Chatbot, GitHub Integration, Infrastructure Monitoring 폐기. 담당자 마스킹 유지 및 연락처 제거.
- Draft/Published/Unpublished 상태, 저장·발행·공개 중단 정책 정비. 공개 조회 정책과 발행 검증 분리.
- Resume 고정/구성 영역, Admin 전용 복제·Preset PDF 출력. 공개 Resume 열람 전용.
- Settlement 상태 제거, 예상/실수령 분리. Operations 비용 기록 및 GA4 Analytics 관리.
- Cloudinary 폴더 외부 관리, 분류·기관 병합, Admin IA 및 기본 편집 흐름 합의.

## 공개 Experience 상세 설계

- 공통 Navigation, URL 기반 목록 탐색 조건, 복귀 시 목록 상태 및 스크롤 복원을 합의했다.
- 공개 Shell, Home, Resume, Project List/Detail, Teaching List/Detail, Activity/Event Detail, Writing List/Detail의 주요 Surface를 합의했다.
- 공개 Resume는 캐릭터만 사용하고 실제 사진·본인 연락처는 Admin Preset 전용으로 제한한다.
- Session은 실제 수행 기록이며 Teaching Detail에서는 커리큘럼형 Timeline으로 표현한다. 계획 관리 및 비교는 제외한다.
- Series List/Detail은 마지막 제안안을 문서에 별도 표시했다. 세부 정책의 명시적 승인 여부는 후속 확인 대상이다.
- [IA](../product/experience/ia.md)의 공개/Admin 구조도, [Flow](../product/experience/flow.md), [공개 Surface](../product/experience/public-surfaces.md)를 갱신했다.

## Admin Experience 설계

- 단일 관리자용 범용 Shell/CRUD, 공통 Feedback 및 확인 패턴.
- 공통 Markdown Editor/Renderer: CommonMark/GFM, Mermaid, Callout, Collapsible, Design System, 안전한 렌더링.
- Resume Composer Split View, Web/PDF Preview 및 viewport/zoom 조정.
- Session/Performance 분리 및 독립 집계 기준. Settlement Table/Calendar와 월별 수입 조회.
- 즉시 다중 유형 Asset 업로드, Library 독립 등록, 사용처·미사용 정리 및 Picker 책임 분리.
- Organization/분류 명시 병합과 참조 보호. 일반 Content Preview Overlay.
- [Admin Surface](../product/experience/admin-surfaces.md), [Flow](../product/experience/flow.md) 및 관련 Product 정책을 갱신했다.

## 잔여 검토 및 후속 단계

- 주요 Product/Experience 설계를 마무리하고 Target Architecture 설계로 진행한다. 공개 Surface의 잔여 분기 및 Series 제안 확인은 유지한다. Target Architecture의 확정된 기본 결정은 [Dev Target Architecture](../dev/target-architecture.md)에 기록했다. 물리 Schema, API 상세 계약, UI, 배포 세부 사항은 미확정이다. Markdown 확장 문법, 미디어 형식·용량, Preview/PDF 일치성, 미저장 Asset 보호 및 병합 충돌은 Dev에서 검증한다.
- 실제 DB 복원 및 이관 전후 행·참조·원문·URL 비교는 실행 Gate로 유지한다. GCP API/DB는 2026-11-29 사용자 보고 기준 종료됐으며 정적 호스팅만 유지된다.
- 외부 URL 독립 Entity 필요성, 담당자 삭제/소속 변경 시 과거 협업 보존, 정산 배분 표현, Operations 비용 수집 및 통화 합산은 Dev에서 검증한다.
- Cloudinary 계정 Folder Mode, 관리 범위, 외부·Markdown 참조, 삭제 경쟁 및 실패, 비공개 Asset 접근, 외부 장애 보장 및 GA4 본인 방문 제외 실효성은 Dev에서 검증한다.
- Profile 영어 콘텐츠와 Company 공유 정책은 별도 검토한다.
- 이전 발행 이력의 증거가 부족한 기존 비공개 콘텐츠와 기존 공개 주소의 구체 매핑은 이관 단계에서 검증한다.

## 2026-11-29 Physical Schema 설계 체크포인트

Phase 1 공통 규칙은 [Database Schema Conventions](../dev/database-schema-conventions.md)에 확정했다. Phase 2의 Project, Writing, Series, Work Experience, Education, Teaching, Activity 기본 모델을 사용자와 논의했다. 전체 물리 정의는 Private Admin Repository에 이관할 설계 기록이며 Public Repository에 게시하지 않는다. Education의 학위·전공·학점 독립 정형 정보는 제거하고 필요한 원문을 서술 정보로 보존한다. 후속 논의는 아래 경량화 검토 순서를 따른다. 관계의 최종 물리 구조, Featured, Asset, 권한 및 이관 검증은 후속 Phase로 유지한다. 실제 DB 복원·Migration·구현은 실행하지 않았다.

### 경량화 검토 및 남은 설계 논의

기존 합의된 Product 동작 및 FK 기반 참조 무결성을 유지하며 최소 물리 구조를 우선한다. 독립적인 구조 결정이 필요하지 않은 Domain은 공통 정책과 Product SSOT에 따라 일괄 설계한다. 기존 Column 제거 및 상세 관계 구조는 아직 확정하지 않는다.

| ID | 논의 대상 | 결정할 사항 |
|---|---|---|
| S01 | PerformedSession | 합의: 단일 수행 기록 Table, Teaching/Activity XOR FK, 실제 수행 시간 분 단위 정본, 회차 파생, 독립 공개 ID 및 발행 상태 없음; 공개/비공개 Column 접근은 최종 권한 검증 |
| S02 | Settlement / Payment Receipt | 합의: 정산·수령 사실·대상 활동·실제 수령 배분의 4개 Table, 대상 XOR FK, 선택적 예상/실제 배분, numeric 금액 및 조회 시 집계. 복합 통계 필터는 Product Behavior/Admin Surface에 반영. 동일 정산 참조·배분 상한·동시성은 최종 검증 |
| S03 | Asset / Related Content | Asset 합의: 독립 등록, 최소 외부 식별 정보, 대표 자산 직접 FK, 복수·Markdown 참조 공통 Table 및 실제 FK, 원문과 참조 동일 Transaction 갱신, 참조 해제와 자산 삭제 분리. Related Content 합의: 공통 관계 Table, 소유자/대상별 실제 FK와 XOR CHECK, 방향 보존, 역방향 조회 파생, 자기 참조 및 동일 방향 중복 방지, Asset Reference와 분리. 참조 추출 방식·외부 전달·삭제 경쟁 및 구체 FK/UNIQUE 구현은 최종 검증 |
| S04 | Resume / Resume Preset | 합의: 공개 Resume와 Preset의 공통 구성 모델, 공통 인적 정보·Resume·Section·Section Item의 4개 Table, 원본 FK 및 정렬 순서는 정형 Column, 구성·섹션·항목별 표시 설정은 JSONB. 공개 Resume 최대 하나, 원본 복제 없음, 원본 비공개 전환 시 선택 유지, 영구 삭제 시 참조 제거. 섹션별 Settings 타입·기본값·런타임 검증 계약은 Composer/Renderer 설계에서 확정. Preset 및 개인정보의 공개 접근 차단은 최종 검증 |

Event, Certification, Organization, Contact Person, Classification, Home/Featured, Personal Information, Operations Cost, Account의 기본 구조는 기존 정책으로 작성하고 정합성 검토에서 필요한 미결 사항만 확인한다. 설계 확정 이후 사용자 승인으로 Private Admin Repository를 생성하고 전체 물리 Schema 정본을 이관한다. 공개 가능한 설계 결정은 현재 브랜치에 지속 반영한다.

S01~S04 핵심 구조 합의 완료. 다음 단계는 나머지 Domain 기본 모델의 일괄 설계 및 전체 Schema 정합성 검토다. Table/Column 최소화, 실제 FK 및 관계 중복 방지, 공개 접근 경계, 기존 데이터/URL 이관, PostgreSQL/Drizzle 제약 구현 가능성을 확인한다. Private Admin Repository 생성 및 실제 DB 변경은 별도 승인 이후 진행한다.


### 전체 Schema 검토 — 2026-11-29

S01~S04를 포함한 전체 논리적 Table 인벤토리 후보를 아래에 정리한다. 기존 Product/Dev 합의를 유지하며 새 항목은 검토안이다. Admin 전용 전체 Column 정의, 상세 ERD, 권한 SQL 및 운영 데이터는 이 공개 저장소에 게시하지 않는다.

| 영역 | Table 후보 | 수 |
|---|---|---:|
| 콘텐츠/경력 | project, project_link, writing, series, series_writing, work_experience, education, teaching, activity, event, certification | 11 |
| 수행·기관·행사 관계 | performed_session, organization, contact_person, organization_relation, organization_relation_contact, event_activity, event_relation, work_experience_activity | 8 |
| 정산 | Settlement 합의의 본체·수령·대상·수령 배분 | 4 |
| 자산/콘텐츠 참조 | asset, asset_reference, related_content | 3 |
| 분류 | skill, technology, tag, teaching_type, activity_type 및 skill/technology/tag 각각의 공통 소유자 관계 | 8 |
| Home | home, home_featured | 2 |
| Resume | personal_information, resume, resume_section, resume_section_item | 4 |
| 운영/계정 | 비용 및 계정 각 1개 | 2 |
| 합계 | 권한 분리 및 이관 보조 구조 검토 전 후보 | 42 |

관계 Table은 독립 Domain이 아니다. 범용 Content/Classification Entity, 독립 Performance/Publication, 통계 저장, DB AuthSession은 추가하지 않는다. Event와 Certification은 독립 본체, Organization은 기관명/소개 및 관계별 역할, Contact Person은 기관 종속으로 구성한다. 비용 및 계정은 각각 단일 본체를 기본으로 한다. Home 소개 및 Featured는 Resume 및 개별 콘텐츠와 독립적이다. 외부 URL 목록은 독립 참조 생명주기가 없는 경우 부모 값으로 저장하는 후보로 둔다.

#### 관계 및 경량화 검증

- Event-Teaching/Activity는 선택적 M:N XOR 연결, Event-Event는 비계층 연관 관계(무방향 정규화 후보), Work Experience-Teaching/Activity는 별도 연결. Education/Work Experience의 Project 참조는 공통 Related Content의 허용 소유자에 포함하는 후보. 기존 명시적 Project/Writing 방향 유지.
- Skill/Technology/Tag는 독립 Lookup 및 각 분류별 공통 관계 후보. 하나의 소유자 FK만 유효하고 허용 Domain만 포함한다. Teaching/Activity Type은 본체 FK. 분류별 관계 통합은 미승인 후보로 전체 Table 수 산정에만 반영한다.
- Organization 관계는 Teaching/Activity/Event 공통 관계 및 순서 있는 담당자 연결 후보. 역할은 자유 목록, 담당자 순서 첫 항목이 Primary Contact. 담당자 소속 정합성과 삭제 시 과거 협업 보존은 검증 및 제품 결정 필요. 기관 병합은 후속 사용자 합의로 초기 범위에서 제외한다.
- Featured는 Project/Teaching/Writing의 혼합 참조, Home 단일 구성 후보. 원본 비공개 전환에서 선택 유지, 공개 조회 제외.
- Nullable XOR 관계의 일반 UNIQUE는 NULL 중복을 차단하지 못한다. PostgreSQL 15+ UNIQUE NULLS NOT DISTINCT 또는 소유자/대상별 Partial Unique Index 적용을 검토한다. PostgreSQL 버전 및 Drizzle 생성 DDL을 확인한다. XOR, 자기 참조 금지, 허용 조합은 CHECK로 검증한다.
- 관계 Table의 독립 ID는 담당자 연결, 정산 배분, Resume 구성 등 관계 자체 참조에 필요한 경우 유지한다. 기존 project_link ID의 제거는 승인 전 변경하지 않는다.
- 부분 날짜 정밀도와 기간 비교는 실제 가능한 날짜 범위 기준으로 검토한다. 종료 미정과 정보 부재 구별 유지. 기존 발행일 증거 부족은 임의 보완 금지.
- 업무 메모, Session 외부 자료, Certification 식별번호/증빙의 독립 공개 여부 등 기존 Product 정보가 누락되지 않는지 확인한다.

#### 구조적 충돌 및 결정 Gate

1. [해결 방향 합의] 공개 Resume에 한해 일반 View를 허용한다. 공통 구성 Table 유지, 공개 Resume와 하위 Section/Item만 View로 제공, Public Role의 구성 원본 Table SELECT 금지, Preset 전용 Settings와 개인정보 제외. RLS 미도입 유지. View 소유자·권한 및 실제 노출 차단 검증은 구현 Gate.
2. [해결 방향 합의] Session 실제 수행 시간은 공개 가능 정보로 재분류한다. 시작·종료 시각과 업무 메모는 비공개 유지. Public Query에서 공개 활동의 허용된 누적 시간을 산출하며 비공개 Session의 개별 기록은 반환하지 않는다. 누락 시간은 완전 합계로 노출하지 않는다. 별도 집계 함수나 집계 저장 Table은 도입하지 않는다.
3. Asset 외부 ID/전달 정보 및 비공개 자산 접근 차단은 Cloudinary Folder Mode/전달 설정과 함께 검증한다. 삭제 경쟁은 저장 참조와 편집 보호를 동일한 동시성 정책으로 검증하고 외부 호출 실패 시 복구를 보장한다. 실제 외부 삭제 전 안전한 상태 전이 필요.
4. 정산 대상 최소 1개, 예상 금액 또는 실제 수령 필수, 수령/대상 동일 정산 소속, 배분 상한은 동시성 제어 포함 Transaction 검증. 통계 필터는 EXISTS 및 수령 원본 단위 집계로 중복 방지.
5. 기존 공개 ID와 URL, Overview redirect, 원문 및 Asset 참조, Sequence 시작점, 날짜 시간대, 미확인 발행일은 복원 후 검증. 기존 데이터의 실제 값 확인 전 임의 매핑 금지. 복원 rehearsal 미완료.

참고: PostgreSQL [Constraints](https://www.postgresql.org/docs/16/ddl-constraints.html), [Privileges](https://www.postgresql.org/docs/16/ddl-priv.html), [CREATE FUNCTION](https://www.postgresql.org/docs/16/sql-createfunction.html). 실제 PostgreSQL/Drizzle 버전으로 DDL 및 권한 검증을 수행하기 전 구현 가능성을 확정하지 않는다.

현재 상태: 전체 구조 후보 및 검토 Gate 기록. 최종 물리 Schema 승인, Private Admin Repository 생성, 실행 DDL, 복원, Migration, 코드 및 배포는 미실행.

상세 Schema 검토 계약은 [Target Database Schema Contract](../dev/database-schema-contract.md)에 기록했다. 공개 가능한 Column 후보, Enum, 관계 및 Index, Resume View, Migration 검증 기준을 포함한다. 전체 Private 물리 모델 및 실행 검증은 미완료다.

사용자 합의: 현재 기능 및 참조 무결성에 필요한 구조는 유지한다. Table/Column 수 자체를 줄이기 위한 추가 경량화는 중단한다. Performance 및 Publication은 별도 Table 없이 기존 구조 유지. 42개 Table 후보 기준을 유지하며, 일반 View는 Table 수에 포함하지 않는다. 신규 관계 후보의 상세 FK/Column, Index, 삭제/병합 및 이관 검증은 여전히 미완료다.

### Mutation 및 Cache 정책 합의

- M01: Organization 병합은 초기 범위에서 제외. 기존 검색·등록·수정·사용처 조회·미사용 삭제 및 수동 참조 변경을 제공한다. Classification 병합은 유지한다. 이전 기관 병합 합의는 이 결정으로 대체한다.
- M02: Asset 내부 기술 상태 active/deleting 추가. 삭제 시작과 신규 참조·편집 보호의 직렬화, 외부 호출의 Transaction 외 실행, 결과 확인 및 불확실 상태 복구 원칙을 Backend Target Architecture와 Schema Contract에 기록했다. Redis TTL 편집 보호의 구체 방식은 검증 전 확정하지 않는다.
- M03: 초기 동적 공개 콘텐츠의 요청 간 영속 Cache 보류. Redis 인증 Session, 정적 자원 및 공개 가능 미디어 CDN, 요청 내 메모이제이션은 유지한다. 성능 측정 이후 Cache 도입 검토.
- 기본 READ COMMITTED와 상위 행 잠금, 일관된 잠금 순서, 표준 Drizzle Transaction을 사용한다. 별도 Transaction Framework/Queue/Worker는 추가하지 않는다.

기존 데이터 Migration Mapping 검토안은 [Target Database Migration Mapping](../dev/database-migration-mapping.md)에 기록했다. 17개 업무 Table/298행 전체 처리 방향 및 ID/URL/Asset/Publication 검증 기준을 포함한다. 원문 기반 수동 결정, 복원 rehearsal 및 실제 실행은 미완료다. 다음 단계는 설계 계약의 최종 승인 및 Private Admin Repository 생성 여부 결정이다. 실제 DB 복원·DDL 및 동시성/권한 테스트, Asset 외부 연동 복구, 담당자 과거 협업 보존 정책은 아직 검증하지 않았다. 42개 Table 후보 유지, Private Admin Repository 생성 전.
