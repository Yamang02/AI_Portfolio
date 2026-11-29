# Repository SSOT 분리 — Inventory 및 실행 계획

기준일: 2026-11-30. 문서 이관 작업이며 구현·DB·배포 완료를 뜻하지 않는다.

## 확인한 저장소

| 구분 | 실제 경로 | Branch | HEAD | 시작 Working Tree |
|---|---|---|---|---|
| Public | C:/Users/ljj02/Desktop/dev/AI_PortFolio | redesign/portfolio-v2 | 746faa78d1dcd642a450b065363871cd43ce639e | clean |
| Admin | C:/Users/ljj02/Desktop/dev/Portfolio_Admin | main | unborn (커밋 없음) | clean, .git 외 파일 없음 |

remote는 각각 Yamang02/AI_Portfolio, Yamang02/Portfolio_Admin이다. Public/Private visibility는 사용자 제공값이며 원격 API로 재확인하지 않았다.

## 처리 원칙

원본 커밋의 UTF-8 문서를 기준으로 절·문단·표 행·Mermaid 단위를 대조한다. Public 편집 전에 Admin에 원본 증거 사본을 보존하고 SHA-256으로 일치 확인한다. 증거 사본은 Historical이며 현행 정책 owner가 아니다. 현재 구현 코드는 이관하지 않는다.

| 원본 범위 | 분류 | Admin 처리 | Public 처리 |
|---|---|---|---|
| Product README 원칙 | ADMIN / PUBLIC | 기록·운영 원칙 유지 | 공개 경험 방향·보장만 유지 |
| Domain | ADMIN / PUBLIC / CONTRACT | 원본 의미·관계·최소 입력·실적 정본 | 공개 vocabulary·metadata·시간·관계 및 소비 의미 |
| Behavior | ADMIN / PUBLIC / CONTRACT | Mutation·Asset·Preset·통계·분류 정책 유지 | 공개 조회·Renderer·Resume 표현 유지 |
| Constraints | ADMIN / CONTRACT | 수집·마스킹·출력·삭제 보호 유지 | 공개 노출 차단 및 전달 계약 유지 |
| Experience IA/Flow/README | ADMIN / PUBLIC / SHARED_CONVENTION | Admin 절·공통 탐색 원칙 | 공개 절·공통 탐색 원칙 |
| Public Surface | PUBLIC / CONTRACT | Public owner의 소비 계약 사본 | 원본 상세·Series 제안 상태 유지 |
| Admin Surface | ADMIN | 전체 상세 유지 | Active 제거, 소비 계약만 유지 |
| Target 전체/Frontend/Backend | ADMIN / PUBLIC / CONTRACT / SHARED_CONVENTION | Admin·공통 원칙 유지, 공개 부분은 소비 계약 | Public·Profile·공통 원칙 유지, Mutation 내부 제거 |
| DB conventions/contract/mapping | ADMIN / CONTRACT | 전체 원본 및 검토 상태·42 후보·Gate 유지 | 읽기 모델·권한·ID/URL 호환 계약만 유지 |
| Product Review / E23 | HISTORICAL / ADMIN / PUBLIC | 원본 결정 이력 및 Admin 후속 Gate | 공개 후속 항목만 독립 Workflow로 유지 |
| E22 / Profile Brief | PUBLIC | 이관 제외 | 원본 유지, 완료 표시 변경 없음 |
| 11/27 및 11/28 감사 / As-Is schema 조사 | HISTORICAL | 전체 자료·집계 원본 보존 | 운영·Schema 자료는 제거, 공개 URL 조사 유지 |
| 기존 Technical/Archive | HISTORICAL | 필요한 참조만 선별 | 현재 구현 참고 유지; Target authority와 구분 |
| Conventions/Skills/Templates | SHARED_CONVENTION | 적용 가능한 문서 복제 및 경로 조정 | 현재 코드 명령 유지·Target 분리 |
| 폐기된 제품/과거 선택 | OBSOLETE / HISTORICAL | 최신 합의의 대체 근거 보존 | 활성 지침에서 제외; 과거 이력 임의 삭제 안 함 |

## 단계와 검증

1. 이 Inventory와 source 목록 작성. inbound link 검색 완료.
2. Admin 원본 증거 보존 → Admin Product/Dev/Workflow/계약/Skills/Templates 구성.
3. 원본 보존 hash 확인 후 Public 절·정책 분리 및 Router 정비.
4. Skill별 분류·적용 경로와 Workflow 변경 근거 기록.
5. 실제 diff, UTF-8, 원본 hash·정책 추적, Markdown 상대 링크/anchor, 비공개 잔존, 문서 외 변경, HEAD/index 검증.

공급 Package·CI 위치·버전 동기화·세부 API/DDL은 미확정으로 남긴다. Commit/Push/Merge/Branch/Worktree 및 DB 실행을 하지 않는다.

## 원본 문서 목록

- .agents/skills/backlog-triage-and-epic-promotion/SKILL.md
- .agents/skills/br/SKILL.md
- .agents/skills/branch-completion-options/SKILL.md
- .agents/skills/co/SKILL.md
- .agents/skills/creative-design-brainstorm/SKILL.md
- .agents/skills/database-schema-design/SKILL.md
- .agents/skills/dev-documentation-governance/SKILL.md
- .agents/skills/ep/SKILL.md
- .agents/skills/epic-lifecycle/SKILL.md
- .agents/skills/evidence-before-completion/SKILL.md
- .agents/skills/gc/SKILL.md
- .agents/skills/gcws/SKILL.md
- .agents/skills/git-commit-convention/SKILL.md
- .agents/skills/git-worktree-isolation/SKILL.md
- .agents/skills/imp/SKILL.md
- .agents/skills/implementation-plan-authoring/SKILL.md
- .agents/skills/layered-tdd-workflow/SKILL.md
- .agents/skills/plan-execution-checkpoints/SKILL.md
- .agents/skills/react-stack/SKILL.md
- .agents/skills/receive-code-review-rigor/SKILL.md
- .agents/skills/refactoring-workflow/SKILL.md
- .agents/skills/request-code-review/SKILL.md
- .agents/skills/rv/SKILL.md
- .agents/skills/secure-coding-checklist/SKILL.md
- .agents/skills/security-review/SKILL.md
- .agents/skills/security-threat-assessment/SKILL.md
- .agents/skills/systematic-debugging/SKILL.md
- .agents/skills/test-selection-and-verification/SKILL.md
- .agents/skills/typescript-stack/SKILL.md
- AGENTS.md
- README.md
- docs/README.md
- docs/backlog.md
- docs/backlog/README.md
- docs/dev/README.md
- docs/dev/backend/README.md
- docs/dev/backend/conventions.md
- docs/dev/backend/target-architecture.md
- docs/dev/conventions.md
- docs/dev/database-migration-mapping.md
- docs/dev/database-schema-contract.md
- docs/dev/database-schema-conventions.md
- docs/dev/development.md
- docs/dev/frontend/README.md
- docs/dev/frontend/conventions.md
- docs/dev/frontend/target-architecture.md
- docs/dev/target-architecture.md
- docs/epic/E23.2026-11-05_portfolio-schema-admin-rebuild/P01.schema-analysis-design.md
- docs/epic/E23.2026-11-05_portfolio-schema-admin-rebuild/Readme.md
- docs/epic/README.md
- docs/product/README.md
- docs/product/behavior.md
- docs/product/constraints.md
- docs/product/domain.md
- docs/product/experience/README.md
- docs/product/experience/admin-surfaces.md
- docs/product/experience/flow.md
- docs/product/experience/ia.md
- docs/product/experience/public-surfaces.md
- docs/technical/README.md
- docs/technical/architecture/portfolio-schema-admin-current-state.md
- docs/technical/infrastructure/README.md
- docs/technical/infrastructure/audits/2026-11-27/01-infrastructure-inventory.md
- docs/technical/infrastructure/audits/2026-11-27/02-billing-report.md
- docs/technical/infrastructure/audits/2026-11-27/03-workload-report.md
- docs/technical/infrastructure/audits/2026-11-27/04-application-dependency-report.md
- docs/technical/infrastructure/audits/2026-11-27/05-migration-feasibility-report.md
- docs/technical/infrastructure/audits/2026-11-27/06-performance-benchmark-plan.md
- docs/technical/infrastructure/audits/2026-11-27/07-open-issues-and-decision-points.md
- docs/technical/infrastructure/audits/2026-11-27/README.md
- docs/technical/infrastructure/audits/2026-11-27/data/README.md
- docs/technical/infrastructure/audits/2026-11-27/data/aws-billing-daily-30d.csv
- docs/technical/infrastructure/audits/2026-11-27/data/billing-service-sku.csv
- docs/technical/infrastructure/audits/2026-11-27/data/cloud-run-endpoint-top30d.csv
- docs/technical/infrastructure/audits/2026-11-27/data/cloud-run-request-hourly-30d.csv
- docs/technical/infrastructure/audits/2026-11-27/data/cloud-run-workload-summary-30d.json
- docs/technical/infrastructure/audits/2026-11-27/data/gcp-billing-daily-90d.csv
- docs/technical/infrastructure/audits/2026-11-27/data/gcp-billing-invoice-month.csv
- docs/technical/infrastructure/audits/2026-11-28-portfolio-data/01-production-schema.md
- docs/technical/infrastructure/audits/2026-11-28-portfolio-data/02-domain-data-inventory.md
- docs/technical/infrastructure/audits/2026-11-28-portfolio-data/03-content-and-asset-integrity.md
- docs/technical/infrastructure/audits/2026-11-28-portfolio-data/04-public-identity-and-urls.md
- docs/technical/infrastructure/audits/2026-11-28-portfolio-data/05-migration-readiness.md
- docs/technical/infrastructure/audits/2026-11-28-portfolio-data/06-product-domain-validation.md
- docs/technical/infrastructure/audits/2026-11-28-portfolio-data/README.md
- docs/templates/README.md
- docs/templates/basic_issue.md
- docs/templates/brief.md
- docs/templates/bug_report.md
- docs/templates/documentation-changelog-template.md
- docs/templates/epic-phase.md
- docs/templates/epic-readme.md
- docs/templates/epic-retrospective-template.md
- docs/templates/feature_request.md
- docs/workflow/README.md
- docs/workflow/briefs/2026-11-05-profile-i18n.md
- docs/workflow/briefs/README.md
- docs/workflow/product-review.md
