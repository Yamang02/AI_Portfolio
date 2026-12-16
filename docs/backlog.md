# Backlog

| # | 설명 | 발견 맥락 | 상태 | 비고 |
|---|------|-----------|------|------|
| 12 | **YamangDesign에 Portfolio 차이를 반영하고 토큰 패키지로 교체**. Public Portfolio는 YamangDesign 이름 규칙을 따른 로컬 토큰으로 먼저 구현한다. 이후 YamangDesign에 [차이 목록](./dev/frontend/design-system.md#11-yamangdesign-차이-목록)을 반영하고, 토큰 전용 패키지를 만든 뒤 로컬 토큰을 패키지로 바꾼다. 현재 YamangDesign은 라이브러리 빌드·export가 없는 앱이다. | 2026-12-16 리디자인 디자인 시스템 확정 시 스탠드얼론 우선 합의 | 수집됨 | YamangDesign 저장소 작업, Profile 적용 여부 포함 |
| 11 | **도메인·CloudFront 상태를 확인하고 오래된 DNS를 정리**. staging.admin.yamang02.com, admin.yamang02.com, portfolio.yamang02.com, staging portfolio의 응답과 alias를 확인하고, Cloudflare의 yamangsolution.com CloudFront 레코드를 정리한 뒤 YamangSolution 목적지 연결을 검증한다. | 2026-11-02 인프라 closeout에서 공개 URL 검사와 Cloudflare 확인 미완료 발견 | 수집됨 | AWS/GCP/Cloudflare 계정 접근 필요 |
| 10 | **Terraform state를 실제 profile 배포와 정렬**. production/staging의 수동 생성 profile CloudFront 및 S3 리소스를 해당 workspace state에 import하고 두 환경의 terraform plan이 no-change인지 확인한다. | 2026-11-02 인프라 closeout에서 import/plan 체크 미완료 확인 | 수집됨 | 적용 전에 plan 검토 |
| 9 | **프로젝트/아티클 기술카드와 개요 데이터의 운영 동작 검증**. 연결 카드가 아티클 상세에 표시되고 카드가 없는 경우 숨겨지는지, 압축 기록이 있는 프로젝트 개요가 실제 DB와 브라우저에서 1~2문단인지 확인한다. | 2026-11-02 콘텐츠 closeout에서 현재 DB와 브라우저 증거 미확인 | 수집됨 | backend API와 public UI 검증 포함 |
| 6 | **재사용 가능한 frontend 정책의 policy_compiler 이식 여부를 확인**. AI_PortFolio에만 해당하는 runtime/domain 규칙과 재사용 가능한 FSD·token·quality 원칙을 분리하고, 대상 저장소에서 적용 여부를 대조해 누락된 원칙만 이식한다. | 2026-11-02 frontend governance closeout에서 대상 저장소 확인 불가 | 수집됨 | target repository 확인 필요 |
| 5 | **Frontend 품질·성능 기준선을 다시 측정**. 기존 Sonar 기준은 2026-03-27 스냅샷이며 현재 CRITICAL 수, 반복 규칙, coverage, bundle/performance 결과가 기록되어 있지 않다. 현재 분석 결과를 저장하고 개선 여부를 검증한다. | 2026-11-02 frontend quality closeout에서 최신 분석 증거 미확인 | 수집됨 | 제외 설정 변경만으로 점수 개선 처리하지 않음 |
| 4 | **Frontend/profile 디자인 토큰 소유권과 naming을 통합**. frontend는 --color-* 토큰과 theme literal을, profile은 별도 Tailwind @theme 변수를 사용한다. 공통 primitive/semantic/UI 역할과 bridge 제거 기준을 정하고 UI 소비 코드를 이행한다. | 2026-11-02 token governance closeout에서 별도 토큰 계약 확인 | 수집됨 | profile React 전환의 현재 설계와 조정 |
| 2 | 프로젝트 검색 모달 및 기술스택 필터 제거. 방문자는 프로젝트명·기술스택을 사전에 모르므로 검색 기능이 실질적으로 사용되지 않음. | 2026-04-05 사용자 피드백 | 에픽 승격 | E09 |
| 1 | Application 레이어가 infrastructure.*(JPA 엔티티·리포지토리, 일부 web DTO 등)를 직접 import하는 레거시 구간의 **영향도 검토 및 이관 우선순위** 정리. 목표: AGENTS.md 레이어 의존 규칙과 정렬(외부 기술은 Port/Adapter 또는 Application 전용 퍼사드로만). 범위 예: ManageProjectService, ManageEducationService, ManageArticleService, GitHubIntegrationService(설정), TechStackMetadataService 등 application 패키지에서 infrastructure import grep으로 목록화 후, 테스트·변경 빈도·경계 위반 심각도 기준으로 정렬. | Redis 캐시 Port/Adapter 도입, 캐시 무효화 세분화, AGENTS.md에 Application→Domain Port 원칙 명시(2026-04) | 수집됨 | 단건 에픽 승격 여부는 목록 확정 후 판단. |

## Repository 분리 적용

원래 #7/#8의 원래 문제·맥락은 현재 통합 코드의 legacy 기록이다. 원본 모델/Admin 재구축 후속 실행은 Portfolio_Admin E23으로 이관했고 이 Public 저장소에서는 공개 조회·호환성 영향만 소유한다. site별 Company/business context와 Technical Card 신규 도입을 최신 Target로 다시 실행하지 않는다. 공개 API 분리 전 소비 호출 확인 및 기존 코드 제거는 아직 구현하지 않았다. #1 및 #9~#11의 현재 통합 코드/인프라 확인은 Public 잔여 작업이고 완료 상태를 변경하지 않는다. 원본 전문은 Admin Historical에도 보존한다.
