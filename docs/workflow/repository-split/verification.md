# Repository SSOT 분리 — 검증 및 최종 보고

기준일: 2026-11-30. 대상은 로컬 문서 소유권 분리다. 애플리케이션 분리·DB/복원/권한·배포 완료를 의미하지 않는다. [계획/시작 상태](./plan.md), [Skills](./skills.md), [Producer/Consumer 계약](../../contracts/README.md)을 기준으로 실제 원문과 변경 파일을 대조했다.

## 1. Repository별 결과

| 저장소 | 변경 결과 | 유지한 경계 |
|---|---|---|
| Public AI_PortFolio | Product/Dev를 공개 의미·IA/Flow/Surface·Query/Renderer·노출 차단/ID/URL 호환성 중심으로 분리. Admin Surface/E23·운영 감사/As-Is Schema 조사 이관. 로컬 contracts·provenance·보고 추가. | Profile/E22/기존 Brief, 공개 Surface 상세, 현재 React/Vite/Spring/Maven/Docker 실행 문서·코드 유지 |
| Portfolio_Admin | Product/Dev 정본, Admin IA/Flow/Surface, 전체 Schema/Conventions/Mapping 및 42 후보별 상태, Review/E23·원문 증거, Skills/Templates·Router/AGENTS 구성. | 코드/package.json/실행 명령·DDL/Migration/인프라 설정을 새로 만들지 않음 |

전체 변경 파일은 각 저장소의 verification-results.json에 기록한다. 기존 미추적 Inventory와 Admin 초안을 시작 전에 보존했다. 원래 Inventory의 clean/빈 Admin은 이전 작성 당시 기록이며 이번 시작 상태로 주장하지 않는다.

## 2. 정책 소유권

원본 Domain/입력/생명주기/Mutation/개인 운영/전체 물리 Schema/Migration/Role/GRANT/View/무결성은 Admin 정본이다. 공개 의미/IA/Flow/Surface/URL/SEO/Query/제품 Renderer는 Public 정본이다. 혼합 문단의 공개 표현은 Admin에서 CONTRACT 소비 투영으로 명시하고 공개 조회 본문은 로컬 계약으로 분리했다. 공통 Engineering Convention은 각 저장소 적용 범위에서 유지한다. Public이 Private 내부 문서나 코드에 접근해야 읽히는 계약을 만들지 않았다.

## 3. 정보 보존

- 기준 커밋 746faa78d1dcd642a450b065363871cd43ce639e의 원문 98개: Admin source-manifest.json 및 Historical 증거 파일을 Git blob SHA-256과 직접 비교, 불일치 0. 초기 manifest의 4개 불일치는 기준 Git 바이트로 교정했다. 기존 초안 원본은 세션 백업에 별도 보존했다.
- Product/Dev 907개 문단·표 행·코드/관계도 단위: 링크/공백 정규화 후 897개가 활성 정본 또는 계약 소비 사본에 정확히 존재한다. 10개는 Repository 명칭·scope·Router/상태 표현의 의도된 대체로 개별 검토했다. Admin policy-map.json, policy-resolutions.md, file-map.json 및 Public provenance.json에 출처/새 owner/목적지를 기록했다.
- Project Metadata 11개, Writing 4유형, Series 복수 소속/독립 순서, Teaching/Activity 배타성, Session 실제 수행/Performance 기준, 정산 4개 구조·예상/실제 분리·담당자 마스킹, Publication/최초 발행일·관계 공개 차단, Asset 등록/참조/삭제 보호, Home/Resume/Featured/Recent 독립을 해당 정본과 대조했다.
- 42 Table 후보와 상태, PK/공개 ID·날짜 정밀도/XOR·FK·JSONB/Resume View·공개 allowlist·Cross-Module Transaction/잠금·active/deleting·Mapping/복원 Gate는 Admin 상세 본문에 유지했다. 새 DDL·미정 물리명·검증 결과를 만들지 않았다. Series 추가 표현과 신규 관계 후보의 미승인 상태를 유지했다.

정규화 일치 검사는 정보 보존의 구조적 증거이고, 의미 검토는 원문/실제 diff 및 대체 10개 항목의 직접 대조로 보완했다. 원문 증거 사본의 존재만으로 현행 정책이 보존됐다고 판정하지 않았다.

## 4. Repository Contracts

공개 Domain, Publication, Identity, DB Schema, DB Access, Renderer, Asset, Resume, Compatibility 총 9개 책임 계약을 Producer/Consumer로 명시했다. contracts/README.md와 ownership.md는 양쪽 바이트가 같다. Package/공급 방식·CI 위치·버전 동기화·배포 순서는 미정으로 유지한다. Shared Repository/공통 Package를 도입하지 않았다.

## 5. Skills / Templates / Workflow

29개 Skill을 모두 조사하여 Public 유지·Admin 복제했다. Public은 문서 governance·React의 Server Fetch 경계·검증 명령·보안 Migration 범위를 조정했고, Admin은 실제 코드/명령 부재 및 Nest/Drizzle 적용 범위를 표시했다. 누락/제외 Skill은 없다. 기존 9개 Template을 유지/복제하고 명시 호출/승인 경계를 보존했다. Profile/E22는 Public에 남기고 E23 및 기존 Backlog #7/#8 원문은 Admin에 이관했다. E23의 옛 Spring Security/Refine/Ant/공유 Domain/Company context 전제는 최신 Product/Target 합의와 구분했다. 원래 체크를 이번 완료 증거로 승격하지 않았다.

## 6. Historical 및 공개 범위

운영 감사·Schema 조사·원래 Review/E23·원문 사본은 Admin Historical에 보존한다. Public에는 당시 공개 API/sitemap 기반 URL 조사만 유지했다. Public 활성 Product/Dev/contracts/workflow 본문 검사에서 내부 정산/담당자 Schema·active/deleting·상위 행 잠금 구현 및 Private 상대 링크는 발견되지 않았다. 새 문서에서 일반적인 AWS/Google 키·Private Key 패턴은 발견되지 않았으나 이 검사가 모든 민감정보 부재를 증명하지는 않는다.

기존 통합 Admin 코드/Java baseline DDL/legacy API·기술 자료는 이번 코드 변경 금지 범위에 따라 Public에 남아 있다. 따라서 저장소 전체의 비공개화·민감정보 완전 제거를 주장하지 않는다. 기존 Git history/clone/fork/cache는 현재 파일 제거만으로 비공개가 되지 않는다. history 재작성은 하지 않았다.

## 7. 실제 검증

| 검사 | 관찰 결과 |
|---|---|
| 원문 98개 SHA-256 | 기준 Git blob와 일치; 불일치 0 |
| Public/Dev 단위 보존 | 907개 = 정확 보존 897 + 범위/Router 대체 검토 10 |
| 활성 Markdown 경로/anchor | Public 0 오류 / Admin 0 오류 |
| 전체 Markdown 상대 링크/anchor | Public 기존 legacy 150건, Admin 원문 증거의 복사 밖 문맥 링크 62건 잔존; 신규 오류 0 |
| Public Private 의존·내부 구현 표식 | 선택한 활성 SSOT 검사 범위에서 없음 |
| UTF-8 | 변경·신규 문서 및 Admin 원문 정상. 기존 Public archive 2파일의 이상은 원래 바이트 그대로 보존 |
| 애플리케이션/인프라/실행 명령 | git 변경 경로에서 문서/Skill 밖 변경 없음; protected Public 문서·E22/Brief/공개 Surface 원본 유지 |
| HEAD/index | Public 기준 커밋/브랜치 동일, Admin main/unborn, 양쪽 staged 변경 없음 |
| 실제 diff | Public git diff와 Admin 시작 초안 대비 변경·신규 파일을 직접 대조; git diff --check 재실행 결과 확인 |

링크 검사 전체 결과는 link-findings.json에 있다. Historical 원문의 상대 링크는 당시 Public 저장소 문맥을 보존하므로 코드/일반 참고를 Admin에 이식하지 않아 깨진 링크가 남는다. Public legacy 링크도 기존에 깨져 있었다. 원문 보존·관련 없는 기록 보존 때문에 이번에 과거 문서를 일괄 재작성하지 않았다. 활성 문서는 별도로 검사했다. 외부 HTTP/검색엔진 색인·브라우저·DB 기능 검증은 실행하지 않았다.

실제 실행한 문서 검사: node C:/Users/ljj02/AppData/Local/Temp/portfolio-split-session.cjs (Git source SHA), portfolio-split-policy.cjs (907 단위), portfolio-split-check.cjs (전체 Markdown/활성/기존 비교), portfolio-split-audit.cjs (상태·범위·encoding·계약 동일성), git diff --check. 보조 스크립트는 앱 코드/배포 변경을 피하기 위해 workspace 밖에 두었다. npm/Maven/build/test/DB/외부 서비스 실행은 문서 전용 변경이므로 N/A이며 통과했다고 주장하지 않는다.

## 8. 미결 사항

문서 분리를 막는 새 Product/Architecture 결정은 발견되지 않았다. 기존 미결은 유지한다: Series 추가 표현 승인, Schema 상세 최종 승인·DB/Drizzle 버전, 담당자 과거 협업 보존, Cloudinary 관리/비공개 전달·실패 복구, Resume JSONB/View 권한 차단, 원문별 Migration 판단·복원 rehearsal, Next SSR hosting/YamangDesign 호환성, 계약 공급/Package·CI/동기화/배포 순서. 이번에 새 승인이나 실행을 추정하지 않았다.

기존 링크 150/62건과 archive encoding 2건은 보고된 잔여 사항이다. 이번 이관 이후에도 legacy 코드와 과거 공개 Git history의 공개 범위를 별도 판단해야 한다.

## 9. Commit 전 상태 및 시작 변경 보존

Public은 redesign/portfolio-v2, HEAD 746faa78d1dcd642a450b065363871cd43ce639e. Admin은 main이며 아직 커밋이 없다. 양쪽 모두 로컬 미커밋 문서 변경이 있고 staged 변경은 없다. Commit/Push/Merge·Branch/Worktree 생성/전환은 수행하지 않았다.

시작 상태의 Public inventory.md는 원본 바이트 그대로 유지했다. Admin 시작 파일의 누락은 0이며 관련 문서 초안을 보완했다. 시작 상태 전체와 원래 바이트는 C:/Users/ljj02/AppData/Local/Temp/portfolio-split-20261130-session/ 에 보존돼 있다. Admin session-baseline.json에 초기 해시/상태가 있고 verification-results.json에 최종 변경 파일/검증 결과가 있다.
