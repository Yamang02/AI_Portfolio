# E24 — Public Repository Restructuring & Legacy Retirement

> Status: 아카이브(2026-12-19 `/co`). 구현 P00–P03 완료, 사용자 검증 미완(아래 종료 기록)
> Date: 2026-12-18
> Repository: Yamang02/AI_Portfolio
> 조사 기준: redesign/portfolio-v2 @ ab27ac3f9dd5767208eb49db7ab567939d172c58
> 이 번호와 기준 HEAD는 착수 시 재확인한다.

## 실행 표

| Phase | Blocked by | Mode | Owned files / scope | Continuation candidate |
|---|---|---|---|---|
| [P00 — 조사·기준선 확정](./P00.inventory-and-baseline.md) | 없음 | sequential, read-only 조사 | P00 문서의 인벤토리·근거·검토 결과 | |
| [P01 — Workspace 전환](./P01.workspace-migration.md) | P00 및 사용자 구현 승인 | sequential | apps/profile, apps/public-web, 기존 두 앱 경로, Root manifest/lockfile/Workspace, 공통 ignore 및 빌드 설정 | P00: 경로·도구 버전 검토 연속성 |
| [P02 — Legacy 제거](./P02.legacy-retirement.md) | P01 | sequential | backend, frontend, knowledge-base, 구 Docker/CI/CD, scripts/tools, 필요한 IaC 소스 정리 | P01: 경로·빌드 변경 연속성 |
| [P03 — SSOT 정비·통합 검증](./P03.documentation-and-integration.md) | P02 | sequential | README, AGENTS, 활성 docs, backlog 및 최종 통합 증거 | P02: 삭제·유지 근거 연속성 |

- 위험 선행 조사: 추적되지 않은 자산·폰트·환경값, 기존 배포 경로, Legacy에만 존재하는 데이터 및 URL 계약, E22와의 경로 충돌.
- 배타적 소유: Root manifest·lockfile·Workspace는 P01, CI/workflow와 IaC 소스는 P02, 공통 Dev SSOT는 P03. 소유하지 않은 파일의 수정 요청은 해당 Phase의 Handoff record에 남긴다.
- 통합 지점: P03에서 전체 diff, 깨끗한 설치, 앱별 검증, 현재 문서 참조와 보존 대상의 정합성을 대조한다.
- 실행 순서가 공유 파일·디렉터리 이동에 의존하므로 구현 Phase를 병렬화하지 않는다.

## 목표

Public Repository에서 완료된 신규 앱을 유지하면서 구 통합 Spring/Vite/Chatbot 구현을 정리하고 Admin Repository와 동일한 pnpm Workspace 기반의 독립 Application 구조를 확보한다.

현재 루트에는 legacy backend/frontend/knowledge-base와 독립 profile/public-web 패키지가 함께 있다. npm·pnpm lockfile과 앱별 pnpm Workspace 설정이 혼재한다. Public Web E23은 아카이브되었고 실제 API 연동은 Backlog #15로 남아 있다. E22는 활성 상태다.

## Authority

- [Product](../../../product/README.md), [Target Architecture](../../../dev/target-architecture.md), [Development](../../../dev/development.md), [Backlog](../../../backlog.md).
- [Repository Agent Rules](../../../../AGENTS.md), [Epic 운영 규칙](../../README.md).
- Public은 공개 소비 계약만 소유한다. Portfolio_Admin은 전체 Schema/Migration/Mutation 및 관리 기능의 소유자다.

## 비목표

- Public API 신규 구현·실데이터 연동, 공개 읽기 모델 변경, URL redirect/SEO의 신규 정책 확정.
- Profile/Public Web 제품 행동·시각 디자인 변경, E22/E23 잔여 UI 수정, YamangDesign 도입.
- Cloudinary 변경, DB 마이그레이션·운영 데이터 삭제, Admin Repository 변경.
- 신규 호스팅 선정, Production Dockerfile 신규 작성, 환경 및 CI/CD의 전면 재설계, 배포 실행.
- AWS/GCP/Cloudflare 리소스·DNS·Terraform state 수정, 자격증명 삭제, Git history rewrite.
- 브랜치 생성·전환·커밋·푸시·병합은 별도 명시 승인 전 금지.

## Epic 전체 결정과 계약

목표 구조:

```text
apps/
  profile/
  public-web/
  public-api/      # 후속 Epic의 소유, 여기서는 생성/구현하지 않음
infrastructure/
scripts/
docs/
.agents/
.github/workflows/
AGENTS.md
package.json
pnpm-workspace.yaml
pnpm-lock.yaml
```

- Profile 및 Public Web을 이동한다. 루트 pnpm Workspace 및 단일 lockfile을 사용한다. 애플리케이션 간 버전 강제 일치, 신규 모노레포 오케스트레이터, 선제 공통 package 생성은 하지 않는다.
- Node/pnpm의 구체 버전은 로컬 기준선 검증과 의존성 요구 사항을 근거로 P00에서 제안·확정한다. 기존 앱 manifest의 실제 의존성을 유지한다. P01에서는 이동에 필요한 설정만 바꾼다.
- 두 앱은 독립적으로 빌드와 테스트가 가능해야 한다. Profile의 정적 prerender·다국어 경로 및 자산, Public Web의 Next 서버 실행·fixture 데이터·라우팅·개발 전용 경로 정책을 보존한다.
- 제거 대상에 유효 자산·운영 계약이 남아 있으면 보존 위치와 근거를 먼저 확정한다. 불확실한 파일은 삭제하지 않는다. Git 추적 이력은 보존하되 별도 legacy 복제 디렉터리는 만들지 않는다.
- 기존 운영 리소스와 State는 건드리지 않는다. 운영 재현 또는 복구에 아직 필요한 IaC 및 배포 설정은 인프라 전환 Epic까지 보존한다. 유지한 workflow는 새 경로에 맞추되 실제 배포는 하지 않는다.
- Public API 연동·기존 URL 전환·운영 공개 관련 Backlog #14–#16은 별도 후속이다. 삭제로 그 항목을 완료 처리하지 않는다.
- 자산·환경값을 출력하거나 공개 저장소에 커밋하지 않는다. 비추적 파일을 강제로 이동·삭제하지 않는다.

### P00 확정 결정 (2026-12-18, 사용자 승인)

- D1 Runtime: Root `packageManager: pnpm@12.17.0`, Root와 두 앱의 `engines.node: >=24.0.0`(Admin과 통일). 앱 manifest의 `packageManager`는 Root로 올린다. P00 기준선 7개 명령은 로컬 Node v24.22.1에서 통과했다. CI의 Node는 P02에서 `24`로 올린다.
- D2 Workspace: Root `pnpm-workspace.yaml`은 `packages: [apps/*]`, Profile의 `allowBuilds`와 Public Web의 `minimumReleaseAgeExclude`를 합친다. 의존성 버전 변경 금지. 앱별 `pnpm-workspace.yaml`·`pnpm-lock.yaml`과 Root `package-lock.json`은 Root frozen install 재현 후 제거한다.
- D3 REATIC 폰트: `git mv`와 Root `.gitignore` 갱신 뒤 PM이 두 파일을 파일 시스템 이동(복사·가공 없음)으로 `apps/public-web/public/fonts/reatic/`에 옮기고 `git check-ignore`·`git status`로 계속 무시됨을 확인한다.
- D4 Profile 원본 asset: 원본은 저장소 밖에 있다. 스크립트 4개의 원본 경로만 저장소 루트 `/asset/` 기준으로 고치고, asset 생성 검증은 보류(미검증)한다.
- D5 삭제(P02): `backend/`, `frontend/`, `knowledge-base/`(고유 콘텐츠 이관 필요성 확인 후), `Dockerfile`, `Dockerfile.prod`, `.dockerignore`, `backend-*-cloudrun.yml`, `frontend-*-aws.yml`. 복구는 Git 이력으로 한다. 소스 제거와 원격 리소스 폐기는 분리하며, AWS/GCP 리소스와 Terraform state는 변경하지 않는다.
- D6 보존: `infrastructure/terraform` 전체는 Infrastructure Epic까지 DEFER. Profile AWS workflow 2개는 유지하고 P02에서 새 경로로 맞춘다.
- D7 범위 밖: 비추적 로컬 디렉터리 `ai-service/`, `database/`, `model_cache/`와 루트 `.env.*`는 E24에서 다루지 않는다.
- D8 Push: P02 완료 전에는 원격 배포 trigger가 작동하는 브랜치에 push하지 않는다.
- D9 디스크: P01 설치·빌드 전 C: 여유 3 GB 이상(권장 10 GB)을 확인하고 미달이면 중단한다. 2026-12-18 PM이 재생성 가능한 `public-web/.next`(1.9 GB)를 삭제해 약 3.1 GB를 확보했다.
- D10 Public Web 호스팅(Railway/AWS 등) 선택은 E24 비목표이며 후속 Infrastructure Epic에서 정한다.
- D11 P03 통합 검증 전 C: 여유 3 GB 이상을 다시 확보한다(P01 빌드 중 2.1 GB까지 하회). Root lockfile의 전이 의존성 해석 차이(`resolve-uri` 3.1.2→3.1.3)와 pnpm 재기록 시 형식 변경은 P03 T03에서 검증한다.
- D12 (2026-12-18) Root 스크립트 이름을 Portfolio_Admin과 같은 `<동작>:<역할>` 형식으로 맞춘다. Public Web은 `dev|check|test|build|test:e2e:frontend`, Profile은 `*:profile`을 유지한다. P00–P03 기록의 `*:public-web`은 당시 명령으로 보존한다.
- D13 (2026-12-18) P03 사용자 결정: Root lockfile을 pnpm 형식으로 정규화(데이터 동일 확인, `547ec66d`). Backlog #1 종료(대상 backend 제거), #9는 #15 확인 항목으로 통합, #6은 Public Web·Profile 기준으로 재정의. `.agents/skills`의 legacy 언급 정리를 E24 범위에서 진행.

## Acceptance

- [x] P00 검토 결과 및 삭제/유지 목록 승인. (2026-12-18, D1–D10)
- [x] 기존 두 앱이 새 경로에서 독립 검증 가능하며 Root lockfile 하나로 설치된다. (P01 `38158b85`; P03 통합 검증에서 재확인)
- [x] 승인된 legacy 코드 및 의존성·실행 설정 제거, 유효 자산 보존. (P02 `ae80eb71`, 921개 삭제 = D5 목록; REATIC·Profile 자산 유지)
- [ ] Profile 및 Public Web의 기존 제품 동작과 공개 경계 보존. (자동 검증 통과: P03 PM 재실행 44/44, 66/66, E2E 204/2 skipped. 사용자 로컬 확인 대기)
- [x] 현행 Dev SSOT, Agent 명령, 활성 문서와 소스 참조가 새 구조와 일치. (P03; `.agents/skills`·`docs/technical`은 후속)
- [ ] 배포 미실행, 원격 자원 및 데이터 미변경 확인. (PM·워커는 배포·원격 명령을 실행하지 않음. 2026-12-19 정적 확인: 남은 workflow는 `profile-staging-aws.yml`(push `staging` 브랜치만)과 `profile-production-aws.yml`(`workflow_dispatch`만)이며, push는 `redesign/portfolio-v2`에만 했다. 실제 Actions 실행 이력은 조회하지 못해 사용자 확인으로 남김)
- [x] 통합 diff 및 실제 실행 결과로 증거 기록. 미검증 항목을 완료 처리하지 않음. (P00–P03 Handoff record·PM review)

## 후속

Public API 설계·연동 → Runtime/Production 배포 계약 및 Provider 선택 → Staging/Production 전환. 실제 운영 리소스 폐기 및 URL 호환성은 별도 검증 Gate로 관리한다.

## 종료 기록 (2026-12-19)

- 결과: 두 앱(`apps/profile`, `apps/public-web`)이 Root pnpm Workspace·단일 lockfile로 독립 검증되고, D5 legacy(backend·frontend·knowledge-base·구 Docker/CI)는 제거됐다. Dev SSOT·AGENTS·README는 새 구조와 맞다. 이후 E25 작업 중 Public Web 전체 검증(check·test·build·E2E)이 이 구조에서 반복 통과했다.
- 미완(사용자 소유, 비차단): P01·P02·P03 `## 사용자 검증` 항목(Profile 진입·다국어, Public Web 주요 목록·상세, 유지/제거 목록, Actions 실행 여부). 완료로 바꾸지 않았다.
- 후속 위치: Public API → E26(활성). 실데이터 연결·운영 전환·REATIC 배포 → Backlog #14·#15. Terraform state·DNS → Backlog #10·#11. `scripts/`·Terraform 디버그 도구의 legacy 언급은 Infrastructure 후속(#10·#14) 범위다. `docs/technical`은 AGENTS 규칙상 참조 서고라 이관하지 않는다.

## 로컬 검토 요청

현재 문서는 구현용 확정 계획이 아니다. 로컬 에이전트는 P00을 기준으로 최신 HEAD/작업 트리/저장소 규칙·활성 Epic·실제 의존성과 운영 자산을 확인하고 P01–P03의 경계 및 명령을 정정하라. 구현 착수 전에 검토 결과와 blocker를 사용자에게 보고한다. 코드·설정·운영 자원은 변경하지 않는다.
