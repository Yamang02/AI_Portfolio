# Product Experience

> 상태: 합의사항 기반 검토 초안. [IA](./ia.md), [Flow](./flow.md), [공개 Surface](./public-surfaces.md)는 [Portfolio 리디자인 Brief](../../workflow/briefs/2026-12-13-public-portfolio-redesign.md)(2026-12-13~14 결정)로 개정했다. Admin 편집·Preview는 [계약](../../contracts/README.md)의 소비자다.

| 사용자 | 주요 목적 |
|---|---|
| 채용 담당자 | 이력과 역량 확인 |
| 교육 의뢰자 | 교육 전문성 및 수행 사례 확인 |
| 개발자 | 프로젝트 및 기술 글 탐색 |
| 협업 관계자 | 전문성과 활동 이력 확인 |
| 일반 독자 | 개인 글 탐색 |

## Profile

현재 브랜딩 랜딩을 유지한다. Portfolio, Company 및 향후 독립 서비스의 대표 진입점이다. 첫인상과 연결을 맡고, Portfolio의 목적별 페이지(역할별 Resume, 상세)로 직접 진입할 수 있다([Profile 진입 개선 Brief](../../workflow/briefs/2026-12-14-profile-entry-improvement.md)).

## Portfolio

상세 기록과 근거를 맡는 "기록 보관소" 톤의 사이트다. Home을 두지 않고 `/`는 Resume 활동 이력으로 간다. 콘텐츠 구성은 Admin에서 관리하고 레이아웃은 코드에서 관리한다. 페이지 빌더는 제공하지 않는다.

Resume는 Profile의 브랜딩 소개를 반복하지 않고 활동 이력과 역할별 페이지(Developer, Educator, Entrepreneur)로 경력과 기록을 보인다. Project, Teaching 및 Writing의 상세 탐색과 관련 콘텐츠 연결을 제공한다. Project 목록과 Resume는 필요한 Metadata를 선택하여 표현하고 Project 상세는 Metadata, Overview 및 공개 가능한 Related Content를 제공한다. Teaching/Activity 상세에서 공개 Session을 탐색하고 Event 모달에서 관련 활동을 탐색할 수 있다. Resume는 개별 Session을 노출하지 않는다. Series에서는 현재 글의 Series 문맥에 따라 이전·다음 글을 탐색한다.
