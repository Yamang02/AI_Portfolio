# Repository 간 호환성 계약

상태: 2026-11-29 기존 합의와 2026-11-30 문서 분리 지시에 따른 책임 배분. 이 문서는 구현·API/DDL 승인 또는 새 배포 방식의 결정이 아니다. 각 저장소에 독립적으로 확인할 수 있는 같은 계약을 보관한다. 정책별 Canonical Owner는 아래와 같으며 계약 사본의 보관이 공동 소유를 뜻하지 않는다.

| 계약 | Producer / Canonical Owner | Consumer 책임 | 검증 및 보존 조건 |
|---|---|---|---|
| 공개 Domain | Admin: 원본 의미·무결성; Public: 공개 의미·소비 요구 | Public은 허용 정보만 조합; Admin은 공개 요구를 원본 모델과 대응 | Project Metadata 11개/Overview 분리, Writing 4유형, Series 복수 소속·독립 순서, Teaching/Activity 배타성, Event 문맥 유지 |
| Publication | Admin: 상태 전이·발행 검증 | Public: Published 및 개별 공개 조건·관계 조건 적용 | Draft/Published/Unpublished, 최초 발행일 불변, 참조로 권한 전파 금지; 비공개 전환·삭제 직후 다음 조회 반영 |
| Identity | Admin: 안정적 ID 발급·보존; Public: 공개 URL·탐색 | 양쪽은 기존 ID/URL 및 old→new 대응 검증 | 콘텐츠 내부 integer PK와 공개 ID 분리(관리형 분류/기관의 기존 ID는 문자열 API 식별자 예외), 삭제 ID 재사용 금지, 제목 변경과 주소 독립, Slug 미도입, Overview 주소는 대응 Project로 연결 |
| DB Schema | Admin: 전체 물리 모델·Migration | Public: 필요한 조회용 Drizzle 모델만 독립 정의 | 단일 PostgreSQL, Drizzle ORM/node-postgres, Drizzle Kit은 Admin; 전체 Admin Schema Package 소비 금지 |
| DB Access | Admin: Role/GRANT/View 생성·관리 | Public: 허용 Table/Column SELECT, 공개 Query/명시 DTO | SELECT * 및 신규 Column 자동 권한 금지, Preset/비공개 원본 접근 금지, 공개 Resume 및 Admin Performance 일반 View 예외, RLS/MV/Replica 미도입 |
| Renderer | Public: 공개 표현·제품별 Renderer | Admin: Editor 및 인증된 Preview 통합 | CommonMark/GFM/Mermaid/Callout/Collapsible, 임의 HTML/CSS 금지, Light/Dark·반응형·목차·코드복사·이미지확대 일치; 미저장 Preview는 저장·발행을 변경하지 않음 |
| Asset | Admin: 등록·참조·삭제 보호; 외부 Library: 파일/Metadata 원본 | Public: 허용 자산 전달·표현 | 업로드/참조/삭제 독립, 비공개 Asset 접근 차단, 소유권 미확인 URL 임의 변경 금지, 유형·용량·전달 상세 미검증 |
| Resume | Admin: 공개 구성·Preset/PDF 관리 | Public: 저장된 공개 구성 조회·표현 | Home/Resume Summary 독립, 공개 Resume 최대 하나, Character만 공개, 실제 사진·연락처 및 Preset 차단, 개별 Session·운영 정보 제외 |
| Compatibility | Admin: Schema 변경 시 Consumer 호환성 보장; Public: 소비 요구·검증 | 양쪽 독립 Schema 및 DTO/Renderer 계약 대조 | 기본 CI는 DB 없이 실행. 실제 DB Contract Test는 Admin 담당자가 준비하는 로컬 disposable DB에서 제한 Public Role로 수행. 계약 공급 방식·Package 배포·버전 동기화·배포 순서는 미확정 |

## 독립성 및 변경 경계

Public은 Admin 내부 코드·문서 또는 Private Repository 접근을 빌드·실행·문서 이해의 전제로 삼지 않는다. 이 저장소의 Product/Dev와 로컬 계약만으로 책임을 확인한다. Admin이 Public Renderer를 재사용하는 단방향 의존만 허용하며 공급 Package/전달 방식은 아직 정하지 않는다. 새로운 Shared Repository·공통 Package를 도입하지 않는다.

YamangDesign은 독립 Design System 공급자다. 범용 Markdown/Content 표현 공급은 목표이며 실제 제공 및 SSR/Hydration·Theme Scope 호환성은 검증 전이다. Company는 별도 제품이고 공유 범위는 미정이다. Profile은 기존 코드 기반의 독립 Personal Hub이며 Admin의 관리 대상이 아니다.

## 공개 조회에서 반드시 차단할 정보

Organization의 담당자, Settlement, 업무 메모, Analytics, Operations, Account/인증 정보, 실제 프로필 사진·본인 이메일·전화번호, Session 시작/종료 시각, Resume Preset 및 Preset 전용 Settings는 공개 API/Renderer에 포함하지 않는다. 기관은 명칭과 선택적 소개만 공개한다. Certification 식별번호·증빙, Session 공개용 내용·수행 시간 및 자산은 개별 공개 조건을 검증한다. 참조된 원본의 공개 여부를 매 조회에 적용하며 관계 연결만으로 공개시키지 않는다.

## 2026-12-19 추가 공개 소비 요구

[Public Read Model](./public-read-model.md)과 [Public DB Query Contract](../dev/database-schema-contract.md#4-추가-소비-계약-admin-공급-gate)의 역할 소개·기관 자격/순서·공개 링크·Resume 설정·Teaching/Activity 실적 View·Writing 및 활동 대표 이미지에 대한 요구를 Admin 공급 계약과 대조한다. 실제 Admin Migration/GRANT 적용은 미검증이다. Public은 Admin 내부 코드 또는 접속 비밀값을 의존하지 않는다.

## 미확정·미검증

Schema 최종 Column/FK/Index/DDL, 실제 PostgreSQL/Drizzle 버전, 권한 차단, Resume View의 비공개 JSONB 키 차단, Cloudinary 비공개 전달, PDF/Preview 일치성 및 복원 rehearsal은 미검증이다. Series List/Detail 추가 표현은 제안이다. 계약 문서의 이관은 이 항목의 승인을 대신하지 않는다.
