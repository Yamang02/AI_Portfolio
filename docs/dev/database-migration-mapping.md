# Public Identity 및 Migration 호환성 소비 계약

상태: 기존 합의의 Public 소비 범위. 전체 Table별 Mapping·원본 데이터·복원/Migration 실행은 Admin 소유이며 이 문서는 실행 계획이나 스크립트가 아니다.

## Publication / Identity / URL


- 기존 Project 15건 및 공개 Article 65건의 공개 조회 증거를 보존한다. Draft 9건은 비공개 유지. 기존 Project lifecycle status를 publication_status로 매핑하지 않는다. 최초 발행일 증거 없는 기존 공개 레코드는 임의로 현재 시각 또는 created_at을 발행일로 저장하지 않는다. NULL 예외/Recent 제외 또는 확인된 날짜 보완을 별도 결정한다.
- Project와 일반 Article의 기존 public_id 및 /projects/:id, /articles/:id 주소 유지. Overview Article 6건의 old→Project URL 매핑은 명시적 redirect(영구 redirect 후보)로 검증. 기존 Series ID 유지, 기존 독립 Series route는 없음. Certification 등 기존 business_id도 보존.
- 원본 PK→신규 PK 대응표와 도메인 재분류를 Migration 실행 산출물로 보관한다. bigint 범위 확인 후 identity 발급 또는 명시적 이전을 선택한다. 신규 공개 ID sequence는 보존 ID 및 redirect 예약 ID와 충돌/재사용하지 않도록 초기화한다.
- sitemap 기존 누락 Project 1/Article 18 포함 전체 실제 공개 URL 집합으로 검증한다. 비공개 콘텐츠가 sitemap에 포함되지 않게 한다. 기존 241개 내부 링크 경로(237개가 문자 그대로 content)는 원문 문맥 확인 없이 일괄 수정하지 않는다.
- 기존 timestamp without time zone의 실제 기준 시간대를 확인한 뒤 UTC로 변환한다. date 값은 타임존 변환하지 않는다. 기존 날짜 정밀도 및 종료 미정 의미는 원문 확인 전 추정하지 않는다.

## Public 수용 Gate

기존 Project/Article/Series ID, Overview Article→Project 주소 대응, 원문·관계·Asset URL·공개 상태·최초 발행일을 producer 산출물과 대조한다. 기존 241개 내부 링크의 문맥 확인 없이 일괄 수정하지 않는다. Cloudinary 목록 불일치를 유실로 단정하거나 원본 URL을 검증 없이 변경하지 않는다. Profile 정적 콘텐츠와 기존 Backend 소개를 자동 통합하지 않는다.

[공개 URL 조사](../technical/infrastructure/audits/2026-11-28-portfolio-data/04-public-identity-and-urls.md)는 당시 공개 API/sitemap 근거다. 조사 당시 미결은 최신 Product/Dev 정책으로 대체된 항목과 구분한다. 복원 성공·전체 원문/참조/ID 대응표와 공개 노출 차단 증거가 없으면 이관 완료로 판정하지 않는다. 구체 Public API/redirect status/새 URL 형식은 미확정이다.
