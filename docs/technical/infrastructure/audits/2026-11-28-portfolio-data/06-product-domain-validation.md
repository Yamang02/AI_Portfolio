# Product Domain Validation and Gaps

**범위:** 기존 Product SSOT의 의미/행동/제약과 2026-11-28 Production schema 및 집계 결과 간 차이를 검토했다. 이 문서는 Product policy, Target Architecture, 물리 schema, API, UI 또는 Migration을 수정·설계하지 않는다.

## 판정

현재 조사에서 **새로 확인된 Product Gap은 없다.** 운영 DB에 새 Product 도메인의 별도 저장 구조가 없거나 기존 테이블이 단일 관계/레거시 상태값을 쓰는 것은 구현·Migration readiness 측면의 Technical Gap이다. 현재 상품/경험 의미가 불충분하거나 상충한다는 증거와 구별한다.

이 판정은 운영 구현이 이미 Product SSOT를 지원한다거나 각 원본 데이터가 새 구조로 손실 없이 변환된다는 뜻이 아니다. 코드/데이터 대응 확인 및 의미 결정이 남아 있어 Phase 2 전체를 완료로 볼 수 없다.

## Product 요구와 현재 운영 근거

| Product 의미 / 기대 | Production 근거 | 판정 |
|---|---|---|
| Project는 공개 포트폴리오 항목으로 식별된다. 공개 여부와 lifecycle 상태는 별도 의미가 필요하다. | 15개 모두 API 반환, publication/visibility 필드 없음. 기존 status에는 `MAINTENANCE` 1건 | 기술 표현·매핑 Gap. `MAINTENANCE`의 의미 및 공개 상태는 사용자 결정 |
| Writing은 독립 콘텐츠이며 Project/Series와 관계를 가질 수 있다. | Article 74, Published 65, Draft 9, Private 0. `project_id` 및 `series_id`는 각 Article에 단일값; Series FK는 없음. | 현재 단일 관계 표현과 향후 Product 관계 cardinality가 다르면 기술 변경 필요. 기존 URL/연결 보존은 이관 Gate |
| Project Overview는 상세 설명 문맥이다. | Overview Article 6, 나머지 Project 9은 description fallback. 여섯 summary는 설명과 동일, 본문은 동일하지 않음 | 의미 충돌 증거는 없으나 원문 병합/요약 삭제 여부는 결정 미완료 |
| Work Experience와 Education은 서로 의미가 구분된다. Teaching과 비교육 Activity 등 별도 경험 의미도 Product에서 다룬다. | Work 5, Education 5. 별도 Teaching/Activity 구조 없음. 두 레코드 집합의 키워드 후보가 겹침 | 구조적 지원 부족은 Technical Gap. 개별 레코드 분류는 원문 기반 수동 판정 |
| Session 기록은 teaching 실적 및 일부 수행의 세부 근거가 될 수 있다. | Session 및 Settlement 구조 없음 | 현재 기능이 충분하다는 증거가 아님. 실제 기존 사실의 존재는 UNKNOWN; 원문 확인과 구현 범위 판단 필요 |
| Organization, 담당자, Activity/Event 같은 독립 엔터티와 과거 관계를 표현할 수 있다. | Organization/Event/Activity 독립 테이블 없음. 기관은 Experience/Education 문자열 필드에만 10회 존재 | 구조적 기술 부족. 기관 문자열 정체성/alias는 자동 병합 불가; 역할/관계 이력의 Product 적합성은 현재 조사로 반증되지 않음 |
| Technology는 연결 대상이며 Product 정의상 숙련도 score가 핵심이 아니다. | Technology 59개, 연결 테이블 4종. 기존 `level` 59개 및 기타 legacy metadata 존재 | 신규 Product 의미 충돌은 발견 안 됨. 미채택 legacy metadata의 보존 정책은 결정 필요 |
| Asset 참조 및 공개/초안 콘텐츠 보호가 중요하다. | 정형 Asset entity 없음; Project 이미지 문자열, Article 본문 URL. 현재 Private Article 0, Draft 9 | Asset 소유권/관계/정리 안전성은 기술 Gap. 초안 보호 원칙을 기존 URL 검사·처분에 적용해야 함 |
| 공개 식별자와 기존 주소는 보존 요구를 만족해야 한다. | API Project 15/Article 65, sitemap Project 14/Article 47; 차이 1/18 | 데이터 기준 집합과 현재 sitemap 간 불일치. URL 정책/주소 mapping은 아직 사용자·제품 결정 필요 |
| Resume/Resume Preset, Skill, Audience 등 신규 모델이 요구하는 독립 정보 | 현재 운영 DB에 전용 구조 없음 | 요구 도메인 구현 전 기술 Gap. 원문 기존 데이터와 동일 의미라는 증거는 없음 |

위 비교는 기존 Product 문서에서 정의한 기대를 구현 수준에 대조한 것이다. 미래 도메인 구조가 없다는 사실을 Product 의미의 결함이라고 재분류하지 않는다.

## 사용자 판단이 필요한 보존 및 의미 결정

| ID | 결정 항목 | 현재 조사 근거 |
|---|---|---|
| D1 | Project `MAINTENANCE` status의 Product 대응 | 기존 상태 1건, Product status vocabulary와 불일치 |
| D2 | Education `BOOTCAMP` 2건을 Training으로 취급할지, `OTHER` 3건을 어떻게 분류할지 | 값 통계만으로 의미 불명 |
| D3 | Work 5건 중 Teaching/Activity 후보를 원문 검토해 도메인별로 분류 | heuristic 후보 집합이 중복됨. 자동 분류 금지 |
| D4 | Technical Card 9건 중 Article 미연결 7건의 후속 처리와 연결 2건의 중복/연결 의미 | Exact title/body 중복은 없으나 semantic 중복은 미확인 |
| D5 | Team `is_team` 6건 및 `team_size` 2건의 보존 여부 | Product target 정형 정보와 기존 운영 값 간 결정 필요 |
| D6 | Project `source` 값 10건(github/local)의 보존 여부 | provenance 값이며 Product 분류 여부 불명 |
| D7 | Technology `level` 59건의 보존/처분 | Product score 범위 제외 |
| D8 | `view_count` 전체 74건(50 non-zero, max 40) 보존 여부 | Product에서 제외된 기존 수치 |
| D9 | `profile_introduction` 192자 콘텐츠를 별도 정적 Profile과 구별해 보존할지 | Backend/admin 구조만 있고 `frontend/src/main` 소비자 확인 안 됨 |
| D10 | 6개 Overview summary 및 9개 description fallback의 병합·중복 처리 | 여섯 summary는 description과 동일하나 본문은 다름 |
| D11 | 225개 Article Cloudinary Public ID와 2개 Project 외부 cloud URL의 소유권/복구/보존 | 현 계정 활성 Image 목록과 일치하지 않음. 전달 실패는 미확인 |
| D12 | 기존 sitemap에서 누락된 1 Project와 18 Published Article 경로 처리 | API에는 있고 현재 sitemap에는 없음 |
| D13 | 기관 이름의 실제 동일성 및 alias | 문자열 10개, 정규화 고유 9개; 원문과 실체 검토 필요 |
| D14 | Project/Article 기존 business ID와 기존 공개 URL의 보존 또는 mapping | API와 sitemap의 ID 비교는 완료; 새 route/redirect 정책은 미확정 |
| D15 | Article Draft 9건, category NULL 12건, 태그 라벨 및 본문 경로의 보존 | DB 집계만으로 공개/분류 의미를 결정할 수 없음 |
| D16 | Series 4개의 기존 관계/순서 보존과 공개 문맥 | 현재 Series 별도 route 없음, FK 없음이나 dangling 참조는 0 |
| D17 | Screenshot/재사용 Asset 관계의 기존 데이터 확인 가능성 | screenshot table과 arrays 모두 비어 있어 정본을 입증할 sample 없음 |
| D18 | E17 전후의 `projects.readme` 및 Overview 전체 보존 여부 | 현재 결과는 E17 목표와 일치하지만 실행 로그·source count 증거 없음 |
| D19 | 데이터 변경 전 백업과 격리 환경 restore rehearsal | 최근 자동 백업 성공은 확인, restore 검증은 UNKNOWN |

이 결정 목록은 원문이 포함된 실제 편집 화면과 소유자 판단이 필요한 항목을 식별한다. 보고서는 개인/기관/본문 원문을 대리 판정하지 않는다.

## 미해결 상태와 후속 조건

1. D1–D19의 해당 항목을 결정하고 데이터별 보존/처분 및 공개 상태를 기록한다.
2. 기존 ID, Overview/Card/Series 관계, 외부 및 내부 Asset/URL의 이관 mapping을 정한다.
3. Cloudinary 외부 참조 전체 및 sitemap/API 현재 차이를 검증·조정한 뒤 현재 기준선을 재수집한다.
4. 데이터 변경 전 최신 backup과 격리 복원 성공 증거를 확보한다.
5. migration 이후 count/참조/원문/기존 URL을 비교할 승인된 기준을 정하고 실행 결과를 확인한다.

현재 Gate 진행 상태는 [Product Review](../../../../workflow/product-review.md)에서 추적한다. 감사 패키지의 5개 조사 Gate는 체크할 수 있지만 보존·처분 및 backup/restore Gate는 미완료다. **따라서 Production data audit 산출물은 완료, Portfolio Redesign Phase 2 전체는 미완료**다.
