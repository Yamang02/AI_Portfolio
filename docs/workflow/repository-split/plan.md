# Repository SSOT 분리 — 현 세션 계획 및 소유권

기준일: 2026-11-30. 원래 [Inventory](./inventory.md)는 시작 전에 존재한 문서로 그대로 보존한다. 그 문서의 clean/빈 Admin 주장은 이전 작성 당시 기록이며 이번 시작 상태가 아니다.

## 실제 시작 상태

| Repository | 실제 경로 | Branch / HEAD | 현 세션 시작 상태 |
|---|---|---|---|
| Public | C:/Users/ljj02/Desktop/dev/AI_PortFolio | redesign/portfolio-v2 / 746faa78d1dcd642a450b065363871cd43ce639e | docs/workflow/repository-split/inventory.md 미추적 |
| Admin | C:/Users/ljj02/Desktop/dev/Portfolio_Admin | main / unborn | .agents, AGENTS.md, README.md, docs 전부 미추적 초안 |

remote는 각각 Yamang02/AI_Portfolio, Yamang02/Portfolio_Admin이다. Public/Private visibility는 사용자 제공값이고 원격 API로 확인하지 않았다. 시작 파일 해시와 상태는 Admin의 session-baseline.json, 원본 98개 출처와 Git byte hash는 source-manifest.json에 기록했다. 시작 초안의 모든 파일은 작업 전 별도 로컬 백업에 보존했다.

## 정책별 처리

| 범위 | 분류 | Public 결과 | Admin 결과 |
|---|---|---|---|
| 원본 Domain/입력/Mutation/Session/Performance/Settlement/기관·담당자/운영 | ADMIN | 공개 의미·누적 실적/허용 필드만 소비 | 전문 정책 유지·공개 표현 문장은 계약 투영으로 구분 |
| 공개 IA/Flow/Surface/URL/SEO·Renderer | PUBLIC | 원문 상세/표/IA Mermaid·제안 상태 유지 | Public 소비 계약 상세 사본; 별도 재정의 금지 |
| 발행·ID/DB Access·Asset/Resume·호환성 | CONTRACT | 독립 로컬 계약+읽기 Drizzle·DTO | producer 원본 모델/무결성·권한/구성, renderer 소비 |
| 전체 Schema 후보/Conventions/Mapping | ADMIN | 공개 조회/표현/노출 차단·ID/URL 소비 계약 | 원문 상세/후보 상태·42 Table·잠금/복원 Gate 보존 |
| Review/E23 | HISTORICAL / ADMIN / PUBLIC | 공개 후속 Gate만 유지 | 전체 결정 이력+현재 범위 E23; 옛 기술 선택은 대체 근거 표시 |
| E22/Profile Brief | PUBLIC | 파일/완료 상태 유지 | 활성 이관 제외 |
| 운영 감사/As-Is Schema 조사 | HISTORICAL | 공개 URL 조사만 유지; 나머지는 이관 기록 | 원문과 집계 자료 전문 보존 |
| 코드/실행·기존 배포 | HISTORICAL / 현행 구현 | React/Vite/Spring/Maven/Docker 명령 및 구현 유지 | 구현/실행 명령 없음 명시 |
| Skills/Templates/Engineering | SHARED_CONVENTION | 적용 범위 유지·조정 | 29개/9개 복제·범위 조정 |
| 옛 Refine/Spring Security/공유 Domain/context 등 | OBSOLETE / HISTORICAL | 현재 Target로 실행하지 않음 | 기존 전문 보존, 최신 Product/Target 대체 근거 명시 |

세부 문단·표/관계도 단위의 출처/목적지/정확 보존 판정은 policy-map.json, 실제 검증 결과는 [verification.md](./verification.md)에 기록한다. [Skills 처리](./skills.md), [계약](../../contracts/README.md)을 함께 확인한다.

## 단계

1. Inventory·실제 상태·원문·inbound 링크 조사 및 백업.
2. Admin 원문 바이트 보존 확인 후 Product/Dev/Workflow/계약 구성.
3. Public 공개 소비 범위 정비 및 내부 Schema/운영 원문 제거.
4. Skills/Templates/Router·참조 정리.
5. 실제 diff·원문 보존/정책 대조·UTF-8·전체 Markdown 링크/anchor·공개 범위·코드/HEAD/index 불변 검증.

실제 DB/복원/DDL/DML/Migration/코드·인프라·배포·Git history 변경은 수행하지 않는다. 새 제품/아키텍처 결정은 이관으로 확정하지 않는다.
