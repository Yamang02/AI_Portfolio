# Migration Readiness and Preservation Decisions

**판정:** 읽기 전용 데이터 감사는 완료. 기존 원본을 이동·삭제하는 마이그레이션의 운영 준비 완료 상태는 아니다. 이 문서는 이관 구현이나 실행 절차를 설계하지 않는다.

## 확인된 마이그레이션 기준선

- Production PostgreSQL 15.19, 업무 Schema 17개 테이블 및 Flyway history 1개, 총 299행(History 1, `admin_users` 2 포함), DB 전체 약 10.28 MiB.
- Repository baseline 공통 업무 컬럼 183개에서 type, nullability, default drift 0건. Production은 `projects.readme`가 없고 `flyway_schema_history`가 있다. 상세는 [01](./01-production-schema.md).
- Flyway history에는 성공한 `BASELINE` 1건만 있고 E17 실행 기록이 없다. Production 설정에서는 Flyway가 꺼져 있다.
- `.gitignore` 적용으로 저장소에서 추적되지 않는 E17 SQL은 `project_technical_cards` 생성, Overview Article 변환 및 `projects.readme` 제거를 의도한다. 현재 Schema는 그 목표와 일치하지만 스크립트가 실제로 이 DB에 실행됐는지는 **INFERRED**다. 사전/사후 `readme` 건수와 본문 비교 증거가 없어 전량 보존 여부는 **UNKNOWN**이다.
- FK는 전부 validated이고 현재 조회에서 dangling 관계는 발견되지 않았다. 이것은 값의 의미나 텍스트 손실이 없음을 보장하지 않는다.

## 보존·처분 정책 결정 전까지 유지할 정보

| 정보 / 원천 | 운영 관찰 | 남은 결정 |
|---|---|---|
| Project `source` | github 6, local 4, NULL 5 | Product 필드로 전환하지 않을 경우 출처 정보 보존/처분 결정 |
| 팀 메타데이터 | `is_team=true` 6, `team_size`는 2건 | 정형 Product 범위에서 제외해도 원본 값과 공개 사용을 확인한 뒤 결정 |
| 역할·기여 | role 6건, 기여 배열 non-empty 1건 | 비정형 기여 내용의 보존 위치 및 공개 의미 확인 |
| Project 상태/유형 | `MAINTENANCE` 상태 1, 유형 BUILD/LAB/MAINTENANCE 분포 | Product vocabulary와 매핑할지, 기존 값으로 보존할지 결정 |
| 기존 설명 및 Overview | Project 15, Overview Article 6; 6개 summary는 description과 동일 | summary 중복, 본문, 9개 fallback 설명을 별도로 보존·정리할지 결정 |
| Technical Card | 9건, Article 미연결 7건 | 독립 Writing 승격, 기존 Card 유지, 보관 등 처분을 원문 확인 후 결정 |
| Article `view_count` | 74건, non-zero 50건, 최대 40 | Product에서는 제외된 과거 지표의 보존/처분 결정 |
| Article category/tag/state | category NULL 12건, 자유 문자열 및 `text[]`, Draft 9 | 기존 분류·태그 의미와 Draft 보존/공개 정책 확인 |
| Technology metadata | `level` core/general/learning 59건 | Product score 제외 이후 원본 level의 보존/처분 결정 |
| 기관 문자열 | 10개 참조 필드, 정규화 후 고유 문자열 9개 | 실제 동일 기관/alias 판단; 자동 병합 금지 |
| `profile_introduction` | 1행, 내용 길이 192자 | 별도 `profile/` 정적 ko/en 자료와 병합하지 않고 사용처/보존 결정 |
| Article Markdown Asset | 225 고유 Article Public ID 중 현재 설정 계정 활성 Image 일치 0 | 소유 계정, 외부 사용처, 공개/초안 참조 및 복구 가능성 확인 |
| Project 이미지 | 15개 중 2개 URL이 다른 Cloudinary cloud name | 원 소유/다른 계정/URL 정상 여부 확인 |
| Project screenshots | screenshot 행·배열 원소 모두 0 | 현재 데이터에 없는 기존 자산·연결 이력을 확인하지 못함 |
| 기존 공개 ID | Project 15, Published Article 65의 business ID | 구 URL 유지 또는 전면 mapping/redirect를 결정 |
| Admin 인증 | `admin_users` 2행 | Product migration 대상이 아님. 인증·계정 정보는 별도 운영/보안 범위로 유지 |

위 표는 비채택 데이터의 최종 보존 또는 삭제를 승인하지 않는다. 특히 대상을 식별할 수 없는 Content/Asset을 단순히 현재 테이블 참조가 없다는 이유로 삭제하지 않는다.

## 외부 참조 및 공개 정합성 준비도

| 항목 | 확인 결과 | 준비 상태 |
|---|---|---|
| Public API / sitemap | Project 1개와 Published Article 18개 경로가 sitemap에서 누락 | 재생성·배포 여부와 URL 포함 기준을 정하고 재대조 필요 |
| Cloudinary | Project 13개 일치, 2개 다른 cloud; Article 225개 고유 ID가 설정 계정 활성 Image와 일치하지 않음 | 자산 이동/삭제 전 소유권·다른 Consumer·복구를 검증해야 함 |
| 내부 Markdown | 241 링크 경로 중 237개가 문자 그대로 `content`; 4개는 기존 Published Article로 해석 | 문맥과 실제 대상 URL 수동 검토 필요 |
| 신규 도메인 | Teaching, Activity, Event, Session, Settlement, Organization, Skill, Audience, 재사용 Asset 및 Resume 계열의 독립 저장 구조 없음 | 구조가 없다는 사실과 산문 속 사실을 분리해 사람의 분류 필요 |
| Publication | Project, Work, Education, Certification에는 visibility 상태 없음. Article에 현재 Private 0건 | 새 공개/비공개 기준은 사용자 결정; 기존 lifecycle을 공개 정책으로 간주하지 않음 |

## Backup 및 restore evidence

Cloud SQL backup 설정은 enabled, retained backup runs 7개, transaction log 보존 7일이다. 최근 조회한 7개 자동 백업은 모두 SUCCESS였고 가장 최근 완료는 `2026-11-27 02:44:32Z`다. `operations list`의 최근 30개 항목에서는 restore 작업을 발견하지 못했다.

이는 설정 및 최근 backup 성공을 입증하지만 restore 가능성을 입증하지 않는다. 더 오래된 이력이나 다른 환경의 restore rehearsal은 확인하지 못했으며, 실제 restore 이력은 **UNKNOWN**이다. 조사 과정에서 backup 생성·복원은 하지 않았다. 따라서 비가역 데이터 변경 전 fresh backup 및 격리된 비운영 환경에서 복원 성공을 증명하는 Gate가 남아 있다.

## 준비 판정 및 남은 Gate

**현재 상태: 조건부 준비 미완료.** Schema와 현재 행/관계 집합의 읽기 전용 기준선은 마련됐으나 정보 의미, 공개 여부, 기존 ID 보존, Asset 소유권, E17 보존율 및 restore 경로가 확정되지 않았다. 이 자료만으로 destructive migration을 안전하다고 판정하지 않는다.

Phase 2 후속 Gate:

1. 미채택 정보의 보존·처분 결정을 기록하고 개인/기관/콘텐츠 원문을 업무 소유자가 분류한다.
2. Overview/Card/Markdown/Cloudinary 등 참조를 포함한 콘텐츠 mapping 결과를 원본 개수와 무손실 비교로 검토한다.
3. 공개 ID 및 sitemap 기준, 누락 경로 처리와 기존 주소 대응을 확정한다.
4. Asset 참조와 다른 Cloudinary 계정/Consumer를 포함한 완전한 소유권 확인 및 복구 경로를 마련한다.
5. 데이터 변경 전 최신 백업과 격리 복원 검증을 수행하고, 검증 결과를 증거로 보관한다.
6. 이관 전후 행 수, 관계, 원문 보존, 기존 공개 URL을 비교할 승인된 검증 기준을 수립한다.

위 항목은 준비도 증거와 사용자 결정을 위한 목록이다. 마이그레이션, backup/restore, URL 수정, Asset 변경은 실행하지 않았다.
