# Public Product Review 및 후속 Gate

상태: 기존 합의의 공개 경험/조회 범위를 이 저장소로 분리했다. Product/Dev 문서 이관은 구현·복원·배포 완료를 의미하지 않는다. 원래 Q01~Q09, D1~D19, S01~S04, M01~M03의 전체 결정 이력·42개 Schema 후보·내부 무결성 검토는 Admin Historical 및 현행 Workflow로 보존한다.

## 공개 Experience 상세 설계

- 공통 Navigation, URL 기반 목록 탐색 조건, 복귀 시 목록 상태 및 스크롤 복원을 합의했다.
- 공개 Shell, Home, Resume, Project List/Detail, Teaching List/Detail, Activity/Event Detail, Writing List/Detail의 주요 Surface를 합의했다.
- 공개 Resume는 캐릭터만 사용하고 실제 사진·본인 연락처는 Admin Preset 전용으로 제한한다.
- Session은 실제 수행 기록이며 Teaching Detail에서는 커리큘럼형 Timeline으로 표현한다. 계획 관리 및 비교는 제외한다.
- Series List/Detail은 마지막 제안안을 문서에 별도 표시했다. 세부 정책의 명시적 승인 여부는 후속 확인 대상이다.
- [IA](../product/experience/ia.md)의 공개/Admin 구조도, [Flow](../product/experience/flow.md), [공개 Surface](../product/experience/public-surfaces.md)를 갱신했다.

## 현재 정본과 합의 변경

- [Product](../product/README.md), [Target Architecture](../dev/target-architecture.md), [Public DB Query](../dev/database-schema-contract.md), [Identity](../dev/database-migration-mapping.md), [계약](../contracts/README.md)이 Public 정본이다.
- Public Next.js SSR/API 분리·읽기 전용 Drizzle 독립 모델·요청 간 영속 콘텐츠 Cache 초기 미도입은 최신 합의다. 기존 Spring/React/Vite 명령은 현재 구현 설명으로 유지한다.
- Project Metadata/Overview 분리, Technical Card/Category/Type/Tag 미도입, 기존 공개 ID/URL과 Overview→Project 연결 보존.
- Draft/Published/Unpublished 및 최초 발행일 불변, 참조로 권한 전파 금지. Featured/Recent 및 Home/Resume Summary 독립.
- 공개 Resume는 열람 전용이며 실제 사진·연락처·Preset/PDF·개별 Session·운영 정보 차단.
- Profile은 독립 정적 코드 기반 Personal Hub; Profile 영어 콘텐츠 처리와 Company 공유는 별도 검토.

## 공개 후속 Gate

- [ ] Series List/Detail 추가 표현의 명시 승인 확인.
- [ ] Activity/Event 직접 진입 Back fallback 및 구체 URL/SEO/Metadata·목록 로드/scroll 복원 상세.
- [ ] Public DTO/Query/Table·Column allowlist, 실제 DB Role 차단 및 Resume View의 Preset 행/JSONB 비공개 키 차단.
- [ ] 공개/비공개 전환·삭제의 다음 조회 반영과 동적 콘텐츠 Cache 금지 검증.
- [ ] 기존 전체 URL/ID·Overview redirect·sitemap·원문·관계·Asset 전달 보존 대조. 실제 backup restore 및 mapping은 Admin producer Gate이며 미검증이다.
- [ ] Markdown 확장/미디어·YamangDesign SSR/Hydration/Theme Scope·Admin Preview 재사용 계약 검증.
- [ ] Public Web SSR hosting·독립 API 배포·OpenAPI Client·CI DB Contract Test 실행 위치/안전한 공급·버전 동기화 설계.

[공개 URL 조사](../technical/infrastructure/audits/2026-11-28-portfolio-data/04-public-identity-and-urls.md)의 기존 증거와 현재 세션 검증을 구분한다. 위 Gate를 문서 이관을 이유로 완료 표시하지 않는다.
