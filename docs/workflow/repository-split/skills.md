# Agent Skills 및 Templates 처리

전체 29개 Skill을 파일 내용·참조·스택 지시 기준으로 조사했다. 조사 목적의 열람은 명시 호출 Skill 실행이나 commit/branch 승인이 아니다. 누락·삭제·이관 제외 Skill은 없다. 원본 전문은 Admin Historical에 보존하고, 적용 대상에 맞는 지침만 수정한다.

| Skill | 분류 | Public | Admin | 근거 |
|---|---|---|---|---|
| backlog-triage-and-epic-promotion | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| br | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| branch-completion-options | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| co | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| creative-design-brainstorm | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| database-schema-design | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| dev-documentation-governance | SHARED_CONVENTION / Stack 적용 | 유지·Public 범위 조정 | 복제·Admin 범위 조정 | 현재 Java/Profile 명령과 목표 Nest/Drizzle·Public/Admin owner 구분 |
| ep | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| epic-lifecycle | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| evidence-before-completion | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| gc | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| gcws | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| git-commit-convention | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| git-worktree-isolation | SHARED_CONVENTION / Stack 적용 | 유지 | 복제·Admin 범위 조정 | 현재 Java/Profile 명령과 목표 Nest/Drizzle·Public/Admin owner 구분 |
| imp | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| implementation-plan-authoring | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| layered-tdd-workflow | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| plan-execution-checkpoints | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| react-stack | SHARED_CONVENTION / Stack 적용 | 유지·Public 범위 조정 | 복제·Admin 범위 조정 | 현재 Java/Profile 명령과 목표 Nest/Drizzle·Public/Admin owner 구분 |
| receive-code-review-rigor | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| refactoring-workflow | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| request-code-review | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| rv | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| secure-coding-checklist | SHARED_CONVENTION / Stack 적용 | 유지·Public 범위 조정 | 복제·Admin 범위 조정 | 현재 Java/Profile 명령과 목표 Nest/Drizzle·Public/Admin owner 구분 |
| security-review | SHARED_CONVENTION / Stack 적용 | 유지 | 복제·Admin 범위 조정 | 현재 Java/Profile 명령과 목표 Nest/Drizzle·Public/Admin owner 구분 |
| security-threat-assessment | SHARED_CONVENTION / Stack 적용 | 유지 | 복제·Admin 범위 조정 | 현재 Java/Profile 명령과 목표 Nest/Drizzle·Public/Admin owner 구분 |
| systematic-debugging | SHARED_CONVENTION | 유지 | 복제 | 공통 절차/언어/협업 계약; 명시 호출·승인 경계 유지 |
| test-selection-and-verification | SHARED_CONVENTION / Stack 적용 | 유지·Public 범위 조정 | 복제·Admin 범위 조정 | 현재 Java/Profile 명령과 목표 Nest/Drizzle·Public/Admin owner 구분 |
| typescript-stack | SHARED_CONVENTION / Stack 적용 | 유지 | 복제·Admin 범위 조정 | 현재 Java/Profile 명령과 목표 Nest/Drizzle·Public/Admin owner 구분 |

## Templates

기존 docs/templates/의 9개 파일을 양쪽에 유지/복제한다. Brief/Epic/Phase·bug/basic/feature issue·회고는 공통 작성 형태이며 documentation-changelog-template은 Historical 참고로 유지한다. 해당 범위에서 실제 manifest/SSOT를 읽으며 Java/Profile 명령·컴포넌트 경로를 Admin에 강제하지 않는다. Root README/AGENTS와 docs Router는 각 저장소 책임으로 수정한다. 새로운 template 전용 Skill은 만들지 않는다.

## 호출 및 Archive

BR/EP/IMP/CO/RV/GC/GCWS/branch/worktree Skill의 명시 호출·승인 경계를 그대로 유지한다. 이번 작업은 commit/push/merge/branch/worktree/archive 실행을 허용하지 않는다. 기존 Stack에 종속된 예시는 docs/dev/development.md와 현재 manifest보다 우선하지 않는다.
