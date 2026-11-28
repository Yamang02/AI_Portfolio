# Domain Data Inventory

**기준일:** 2026-11-28 · **상태:** 운영 DB 직접 집계(VERIFIED). 원문 값은 보고서에 싣지 않았다.

## 범위와 방법

Production의 17개 업무 테이블과 `flyway_schema_history` 1개를 대상으로 정확 행 수, 상태·분류 분포, NULL 비율, FK 및 업무 관계를 조회했다. 각 테이블의 정확한 count는 50 MiB 이하인 현재 관계에서 `COUNT(*)`로 산출했다. 결과는 읽기 전용 트랜잭션에서 얻었다. 기관명, Article 본문, 계정 값 등 원문은 저장하거나 출력하지 않았다.

## 테이블 행 수

| 테이블 | 행 수 | 테이블 | 행 수 |
|---|---:|---|---:|
| `admin_users` | 2 | `article_series` | 4 |
| `article_tech_stack` | 4 | `articles` | 74 |
| `certifications` | 2 | `education` | 5 |
| `education_projects` | 4 | `education_tech_stack` | 13 |
| `experience_projects` | 3 | `experience_tech_stack` | 13 |
| `experiences` | 5 | `flyway_schema_history` | 1 |
| `profile_introduction` | 1 | `project_screenshots` | 0 |
| `project_tech_stack` | 86 | `project_technical_cards` | 9 |
| `projects` | 15 | `tech_stack_metadata` | 59 |
| **합계** | **299** | History 제외 테이블 합계 | **298** |

18개 public 테이블 합계 299건에는 `flyway_schema_history` 1건과 `admin_users` 2건이 포함된다. 두 테이블을 제외한 Product domain rows는 296건이다. Admin 계정의 값은 본문 도메인 집계에 사용하지 않았다.

## Project

| 구분 | 운영 값 | 해석 / 확인 사항 |
|---|---|---|
| 행 | 15 | 전 행이 공개 Project API 응답에 포함됨 |
| 유형 | BUILD 6, LAB 4, MAINTENANCE 5 | 기존 `type` 값. 새 Product 분류와 동일하다고 단정할 수 없음 |
| 상태 | COMPLETED 11, IN_PROGRESS 3, MAINTENANCE 1 | Product에서 쓰는 상태 집합에 `MAINTENANCE`가 없어 수동 대응 결정 필요 |
| Source provenance | github 6, local 4, NULL 5 | 개발 출처 메타데이터이지 Product 분류로 합의된 값은 아님 |
| 팀 여부 | true 6, false 9 | `team_size`는 2건만 채워짐. 현재 값에서 불일치 0건 |
| 역할 | 6건 채움 | 원문 미노출 |
| 기여 배열 | 비어 있지 않은 행 1 | 원문 미노출 |
| 기간 | `end_date` NULL 3 | 진행 중 여부와 정확히 대응하는지는 별도 검토 필요 |
| URL | GitHub 11, live 12, 기타 외부 4 | 한 행이 여러 URL 유형을 가질 수 있음 |
| 대표 이미지 | `image_url` 15 | 외부 Asset 대조는 [03](./03-content-and-asset-integrity.md) |

`projects`에는 공개/비공개를 나타내는 publication/visibility 필드가 없다. `status`는 작업 lifecycle 값이며 공개 여부와 같은 의미로 사용하지 않는다. 현재 API는 15건 모두 반환한다.

## Article 및 Series

| 상태 | 건수 | 추가 관찰 |
|---|---:|---|
| Published | 65 | `published_at` 누락 0 |
| Draft | 9 | 전부 `published_at`이 NULL |
| Private | 0 | DB에는 별도 Private 상태 행이 없음 |
| **합계** | **74** | DB에 enum/check 기반 상태 제한 없음 |

Published의 category 값은 `architecture` 2, `development-timeline` 25, `insight` 11, `project-overview` 6, `sns-posts` 7, `troubleshooting` 5, `tutorial` 5, NULL 4다. Draft는 `development-timeline` 1, NULL 8이다. 전체에서 `summary` NULL 18건, `category` NULL 12건이다.

42개 Article 행에 `project_id`, 21개 행에 `series_id`가 채워져 있다. `view_count`는 50건이 0이 아니고 최대값은 40이며, Featured는 4건이다. 태그 저장 방식은 `text[]`; Published Article에서 서로 다른 기존 라벨 세 가지가 총 4회 사용됐다. 라벨 원문은 새로운 Tag taxonomy라고 단정하지 않는다.

Series는 4건이며 각 Series의 연결 Article 수는 9, 1, 7, 4다(총 21). 세 Series에 복수 Article이 있다. 모든 현재 `series_id` 값은 실제 Series와 대응하지만 DB FK는 없다. Series 자체의 독립 공개 URL은 현재 구현에서 확인되지 않았다.

## Work Experience, Education, Certification

| 도메인 | 행 | 현재 구조에서 확인한 값 |
|---|---:|---|
| Work Experience (`experiences`) | 5 | 모두 제목·기관·역할·시작일 존재. `employment_type`: FULL_TIME 3, INTERNSHIP 1, OTHER 1. `job_field`는 전부 NULL, 종료일 NULL 1. Responsibilities 비어 있지 않음 2, achievements 비어 있지 않음 2. |
| Education | 5 | 유형 BOOTCAMP 2, OTHER 3. 제목·기관·유형·시작일 모두 존재. `degree`, `major`, `gpa`는 모두 NULL, description은 5건, 종료일은 4건 채워짐. |
| Certification | 2 | 분류 IT 2. 취득일·설명 존재. 만료일, credential ID, credential URL은 모두 NULL. |

Work 텍스트와 배열의 키워드 탐색은 Teaching 후보 2건, Activity 후보 3건을 표시했고 두 집합의 교집합은 2건이다. 따라서 Teaching-only 0, Activity-only 1, 두 후보 모두 2, 어느 후보도 아닌 행 2다. 이는 검색 후보를 좁히기 위한 휴리스틱일 뿐 의미 분류가 아니다. 각 행은 실제 원문을 읽고 사람이 결정해야 하며 자동 분리/복사는 부적절하다.

Education의 `BOOTCAMP` 두 건은 Training 의미일 수 있으나 최종 매핑은 사용자 판단 사항이다. `OTHER` 세 건의 의미는 구조 값만으로 판별할 수 없다.

## Organizations 및 Technology

Experience/Education의 기관 필드는 총 10개다. 정확 일치 및 대소문자·공백 정규화 기준으로 구별되는 문자열은 9개이며, 동일 문자열을 가진 두 행의 중복 그룹 하나가 있다. 도메인 간 exact duplicate는 없다. 값은 보고서에 노출하지 않았다. Alias나 법적 실체가 같은 기관인지 여부는 알 수 없어 자동 병합할 근거가 없다.

`tech_stack_metadata`에는 59건이 있고 모두 `is_active=true`다. Category 분포는 database 8, framework 12, language 5, other 21, tool 13이다. `level` 분포는 core 16, general 28, learning 15다. 이름 및 표시 이름은 exact/case-fold 기준 중복이 없다.

| 관계 | 연결 수 | 참조 범위 |
|---|---:|---|
| Project — Technology | 86 | 기술 59종 |
| Experience — Technology | 13 | 기술 13종 |
| Education — Technology | 13 | 기술 13종 |
| Article — Technology | 4 | 기술 이름 참조 4건 |

Article 기술 참조는 고유한 `tech_stack_metadata.name` FK로 연결되며 미해결 참조 0건이다. Product에서 기술 숙련도/score는 제외되어 있다. 기존 `level` 59건의 보존 또는 처분은 결정 전까지 미확정이다.

## 관계 무결성 및 미지원 구조

- 16개 FK는 모두 validated다. 별도 anti-join 확인에서 Article→Project, Technical Card→Article/Project, Article tech name에 미해결 참조가 없었다.
- Project/Experience/Education 조인 테이블의 연결 쌍은 중복되지 않는다. Series 4개 모두 Article에서 참조된다.
- `project_screenshots`에는 행이 0개이고 Project의 `screenshots` 배열도 비어 있으며 원소가 0개다. 따라서 실제 운영 데이터에서는 참조 정본을 판별할 sample이 없다. [03](./03-content-and-asset-integrity.md)의 현재 코드 연결 방식만으로 기존 Asset의 이관 정본을 확정하지 않는다.
- 독립 테이블/관계로는 Teaching, Activity, Event, Session, Settlement, Organization, Skill, Audience, 재사용 Asset, Resume/Resume Preset이 없다. 이는 구조화된 원본 레코드가 없다는 뜻일 뿐, 서술형 원문에 해당 사실이 없음을 의미하지 않는다.

## 조사 한계

분포·NULL·관계 검증은 가능했지만 본 보고서에는 개인·기관·콘텐츠 원문을 싣지 않았다. 의미 분류, alias 판별, 공개 조건, 새로운 Product 분류로의 변환은 이 통계만으로 결정하지 않는다. [05](./05-migration-readiness.md)의 보존·처분 확인이 먼저 필요하다.
