# Brief — Public 글 상세 사이드패널 + KDC 분류

> Status: in-progress (로컬 구현 완료, 실화면·정식 설치 검증 대기)
> Owner: Public Web/API
> Date: 2026-12-22

## 문제와 목표
- 현재 문제: 글 분류에 KDC 십진분류법을 적용하기로 했으나 DB `kdc_code`만 있고 Public API/UI에 노출되지 않음. 글 상세 정보 구조가 프로젝트 상세 사이드패널 문법과 다름.
- 기대 결과: 글 상세 본문 + 우측 사이드패널(320, sticky), 컨테이너 중앙 정렬. 패널 그룹: 분류(KDC)/태그/시리즈 목록(현재 글 강조)/관련 콘텐츠(유형 아이콘)/관리 정보(생성·수정). 본문: 시리즈명 중복 노출 + 제목 + 발행일.
- 범위: Public API kdcCode·생성/수정일 노출, Public Web 글 상세 패널, 좁은 화면 패널 하단 이동 + KDC 분류명 표시.
- 제외 범위: 어드민 KDC 입력 UI(Admin 레포 별도), KDC 전체 분류표, 목록 필터.

## 근거 및 경계
- 관련 Product/Dev authority: docs/README.md 라우팅, 프로젝트 상세 사이드패널 문법.
- 현재 구현 근거: Admin 스키마 `writing.kdc_code` 존재, Public 스키마/API/UI 미노출. 글 상세는 DetailLayout/DetailInfoPanel 사용 중.
- 영향을 받는 소유자/계약: Public API WritingDetail DTO, Public Web writing entity.
- 미해결 결정: KDC 대분류(000~900) 매핑만 코드 상수로 두고 세부 분류명은 후속.
  - 2026-12-22 보완: 000번대 요목(001/003/004 컴퓨터과학/005 프로그래밍, 프로그램, 데이터)만 코드 상수에 추가, 그 외는 주류명 fallback.

## 설계
- KDC 매핑은 DB 테이블이 아닌 코드 상수. 분류는 변하지 않음.
- 패널 너비 320 고정, 시리즈명은 본문에 중복 노출해 패널 줄바꿈/말줄임 회피.
  - 실제 패널 너비는 기존 DetailLayout 문법(≥1024px에서 240px)을 유지함. 320 변경은 전체 상세 레이아웃 영향이라 별도 결정 필요.
- 좁은 화면: 패널 본문 아래, KDC는 코드 대신 분류명 표시.
  - 구현: 패널이 쌓이는 ≤1023px에서 KDC 분류명만 표시(코드·이름은 title 속성 유지). 패널 위치는 기존 DetailLayout대로 제목 아래·본문 위.
- 발행일은 본문, 생성/수정일은 패널 관리 정보.
- 시리즈 목록은 시리즈 맥락(`?series=`)이 있을 때 패널에 번호 목록으로 표시하고 현재 글을 강조(aria-current). 본문 연재 이전/다음 섹션 유지.
- 관련 콘텐츠는 본문 섹션에서 패널 그룹으로 이동, KIND_ICONS 유형 아이콘 적용.

## Tasks
- [x] **T01** — Public API: writing 스키마 kdcCode/createdAt/updatedAt, DTO 노출 / 검증: check:api 부분 실행(아래 증거)
- [x] **T02** — Public Web: KDC 상수, 글 상세 패널 그룹 재구성(분류/기술·태그/시리즈 목록/관련 콘텐츠/관리 정보), OpenAPI·생성 타입 재생성 후 cast 제거 / 검증: 아래 증거
- [ ] **T03** — 좁은 화면 레이아웃 확인 / 검증: 화면 확인(사용자 레인)

## Acceptance
- [x] 글 상세에 KDC 분류, 태그, 시리즈, 관련 콘텐츠, 관리 정보가 패널에 표시 (렌더 테스트로 확인, 실화면 미확인)
- [x] 좁은 화면에서 KDC 분류명이 표시 (CSS 분기 구현, 실화면 미확인). 패널 하단 이동은 기존 DetailLayout 문법 유지로 미적용
- [ ] typecheck 통과 — 정식 `pnpm install`이 막혀 부분 검증만 완료(아래 증거). 설치 가능한 환경에서 check:frontend/check:api 재실행 필요

## 증거 및 잔여 작업
- 실행한 명령/결과 (2026-12-22 로컬 스냅샷):
  - `pnpm install --frozen-lockfile`: supply-chain 메타데이터·일부 tarball(next, lucide-react, mermaid, token-types 등)이 백그라운드 egress 403으로 차단되어 완주 실패. store에 받은 패키지로 virtual store 링크를 수동 구성해 검증함(스텁은 node_modules 내부에만 두고 정리함).
  - OpenAPI: public-api `tsc -p tsconfig.build.json` 통과, document-only 생성기로 `openapi/public-api.openapi.json` 재생성(kdcCode/createdAt/updatedAt 포함 확인), `openapi-typescript`로 `public-api.d.ts` 재생성, 웹 매핑 cast 제거.
  - public-api lint 통과. public-api 전체 typecheck는 누락된 `@types/superagent` 때문에 supertest 관련 오류만 발생(소스 빌드는 통과).
  - public-web `tsc --noEmit`: 누락 패키지(next/lucide/mermaid 등)발 오류 563건 외 변경 파일 오류 없음. 이 과정에서 kdc.ts 인덱스 타입 오류 1건을 발견해 수정.
  - public-web vitest: 글 상세 테스트 5개 통과(KDC 표기, 시리즈 목록 현재 글 강조, 관련 콘텐츠 아이콘/링크 포함). 전체는 42/44 파일·176/177 테스트 통과, 실패는 스텁/누락 패키지 아티팩트.
  - public-web lint는 `eslint-config-next` 누락으로 실행 불가.
- 확인하지 못한 사항: 실화면, DB GRANT에 kdc_code/created_at/updated_at 포함 여부(Admin 소유), 정식 설치 환경에서의 check:frontend/check:api
- 후속 작업: 어드민 KDC 입력, 목록 KDC 필터, 패널 320 너비 결정, 시리즈 맥락 없이 진입 시 패널 시리즈 목록 노출 여부 결정
