# Product Experience

> 상태: 합의사항 기반 검토 초안. [IA](./ia.md) 및 [Flow](./flow.md)의 기본 정책은 합의됐다. [공개 Surface](./public-surfaces.md)의 주요 구성과 Navigation 정책을 정리했다. [Admin Surface](./admin-surfaces.md)의 공통 UX 및 주요 특화 동작을 합의했다.

| 사용자 | 주요 목적 |
|---|---|
| 채용 담당자 | 이력과 역량 확인 |
| 교육 의뢰자 | 교육 전문성 및 수행 사례 확인 |
| 개발자 | 프로젝트 및 기술 글 탐색 |
| 협업 관계자 | 전문성과 활동 이력 확인 |
| 일반 독자 | 개인 글 탐색 |
| 관리자 | 콘텐츠와 개인 업무 정보 관리 |

## Profile

현재 브랜딩 랜딩을 유지한다. Portfolio, Company 및 향후 독립 서비스의 대표 진입점이다. Portfolio Home을 강제 경유하지 않고 목적별 콘텐츠로 직접 진입할 수 있다.

## Portfolio

Home은 전문성 Summary, Featured Projects, Featured Teaching, Featured Writing, Recent 및 Resume 진입점을 제공한다. 콘텐츠 구성은 Admin에서 관리하고 레이아웃은 코드에서 관리한다. 페이지 빌더는 제공하지 않는다.

Resume는 Profile의 브랜딩 소개를 반복하지 않고 전문성·경력·역량을 중심으로 소개한다. Project, Teaching 및 Writing의 상세 탐색과 관련 콘텐츠 연결을 제공한다. Project 목록과 Resume는 필요한 Metadata를 선택하여 표현하고 Project 상세는 Metadata, Overview 및 공개 가능한 Related Content를 제공한다. Teaching/Activity 상세에서 공개 Session을 탐색하고 Event 상세에서 관련 활동을 탐색할 수 있다. Resume는 개별 Session을 노출하지 않는다. Series에서는 현재 글의 Series 문맥에 따라 이전·다음 글을 탐색한다.

## Admin

관리 효율성과 일관성을 우선한다. 콘텐츠 작성, 발행, 분류, 자산 선택, 업무 기록, 정산, Resume 미리보기와 출력, Analytics 및 Operations을 지원한다. 단일 관리자 전제의 범용 CRUD UX를 적용하며 특화 기능만 별도 설계한다. 라이브러리 및 구체 시각적 표현은 후속 단계다.

Admin은 기본 기록부터 상세 기록까지 점진적으로 보완할 수 있도록 한다. Session, 담당자, 정산의 입력을 활동 등록의 전제 조건으로 만들지 않는다. 공개 Resume와 목적별 Resume Preset의 편집·미리보기를 구분한다.
