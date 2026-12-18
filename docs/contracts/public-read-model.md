# Public Read Model / HTTP Contract

상태: 2026-12-19 사용자 합의 기반 E26 목표 계약. 구현 및 Admin 공급 검증 전. 기존 화면 의미는 [공개 Surface](../product/experience/public-surfaces.md)가 소유한다. [Repository 계약](./README.md)의 공개 차단 규칙이 우선한다. 기술 공통 규칙은 [Public API conventions](../dev/backend/public-api-conventions.md). 실제 API 응답·OpenAPI와 차이가 나면 E26에서 검증한다.

기준 소비 코드: `apps/public-web/src/entities/*/model/index.ts`, `entities/*/api/fixture.ts`, `features/list-query/query.ts`, `app/`, `src/views/`. Fixture는 기존 화면 회귀 기준이며 실데이터 계약 그 자체는 아니다.

## 1. 공통 규칙

- 공개된 원본, 하위 항목 및 참조 대상만 반환한다. 비공개 값은 누락/빈 배열, 미존재와 비공개 단건은 같은 404. 필수 데이터가 없는 경우 임의 값·날짜·실적·ID를 생성하지 않는다. Optional 필드는 값이 없으면 생략, 없는 배열은 []. 실제 0 보존.
- 콘텐츠 식별자 publicId, 관리형 분류/기관은 기존 Admin ID를 문자열로 직렬화한 id, 역할별 섹션 연결에 필요한 공개 Resume section ID는 문자열 구성 식별자로 사용. 독립 콘텐츠/관계 내부 PK는 외부 반환 금지.
- API 경로는 /api/v1 아래 REST. Web URL(/teaching, /writing 등)은 독립 유지. OpenAPI 생성 Client에서 계약을 소비한다.
- Envelope: 성공 {code:"SUCCESS",data:T,message?}; 실패 {code,message,data:null|안전한 상세}. HTTP status는 [conventions](../dev/backend/public-api-conventions.md)에 따름.

| 타입 | 필드/의미 |
|---|---|
| PartialDate | value: string (YYYY / YYYY-MM / YYYY-MM-DD), precision: year / month / day |
| Period | start?: PartialDate, end?: PartialDate, ongoing?: boolean. 미입력은 생략; 종료 미정은 원본 flag; 실제 날짜 추정 금지. 정상 시작값이 있는 기존 표시를 보존한다. |
| NamedReference | id: string, name: string. 관리형 분류/기관; 자유 역할은 string 유지. 고정 enum은 enum으로 유지. |
| ContentReference | publicId: string, title: string. Event/Series 등 독립 URL 대상. |
| Link | label?: string, url: string. 라벨 누락 시 Web이 기존 URL 표현/default label을 사용. 연락처 정보 자체 제공 금지. |
| RelatedContent | kind: project / writing / teaching / activity, publicId, title, date?: PartialDate. 실제 Admin 허용 관계의 공개 대상만 노출; 현재 producer가 project/writing만 대상으로 지원하면 그 두 kind만 응답하며 허용하지 않은 역관계·대상을 새로 생성하지 않는다. |
| Session | date: PartialDate, topic, summary?, minutes?, content?, result?, reflection?, resources: Link[]. 공개 개별 기록만; 시작/종료 시각 금지. |
| Performance | count?: number, hours?: number. Admin 공개 View의 count/durationMinutes에서 변환, 미기록/비공개/미산출 생략, 실제 0 유지. 누적은 분 단위 합산 후 시간 변환. |
| CategoryCount | id, name, count. enum/연도/free-text 역할은 해당 값의 문자열이 id, 관리형 분류는 NamedReference.id, Series는 publicId. |
| ListResult<T> | items: T[], total, offset, limit, categoryCounts: Record<string, CategoryCount[]> (해당 목록에 정의된 facet) |

이미지 coverUrl/imageUrl은 기존 공개 전달 계약을 충족한 URL만 반환한다. 원본 비공개/삭제 상태 및 참조 공개 flag 확인; Web은 기존 Placeholder를 유지한다. 목록의 excerpt는 텍스트이며 원문 Markdown 상세에는 기존 renderer 계약 유지. 목록의 소개/본문 앞부분이 필요한 경우 안전한 plain-text 요약을 사용한다(최대 280 Unicode code point는 E26 검토 기본값; UI 두 줄 clamp와 독립, 제목 없는 Note도 목록에서는 앞부분만). 렌더링/레이아웃을 새 설계하지 않는다.

## 2. 목록 조회 의미

- search: 부분 일치, 대소문자 무시. 자원별 대상만 검색, SQL 와일드카드 입력은 리터럴 처리. 형태소/초성/전역 검색 없음.
- offset 기본 0, limit 기본 20, 최대 100, 반복 Query Parameter로 복수 값 전달(technologyIds=1&technologyIds=2). sortBy/sortOrder(asc/desc)는 허용 목록만. 잘못된 문법/enum/범위는 400. 유효한 형식이지만 현재 미존재/비공개 ID는 빈 결과 또는 facet 0; 해당 객체 존재를 별도 노출하지 않는다. 동일 facet OR, facet 간 AND.
- categoryCounts: 해당 facet 자신의 선택만 제외하고 나머지 조건(검색 포함)을 적용한다. 선택지 모집단은 해당 자원의 공개 원본에 연결된 값 및 공개 고정 enum 후보; 비공개에서만 사용된 분류/기관/연재 이름은 노출하지 않는다. 선택지는 기존 기준 순서(연도 최신순, enum 정의 순서, 관리형 분류의 확인된 표시 순서; 없으면 이름+id 보조 정렬)를 유지하고 count=0도 포함한다. 공개 글 없는 Series는 선택지에서 숨긴다.
- total은 모든 조건을 적용한 논리적 root 건수. 고유 ID 보조 정렬, optional date nulls last. 목록과 total의 갱신 순간 차이는 허용하지만 조건 차이는 금지. 복수 연결로 건수를 중복하지 않는다.
- Web이 화면 페이지 상태를 API offset/limit로 변환한다. Project 전체는 limit<=100 페이지를 누적(총량 범위 내), Teaching 더 보기 page=N이면 앞 N×24를 유한 페이지 조합으로 구성, Writing page=N은 12건 및 total로 page/pageCount 계산. view=table은 Web-only. 유효한 과거 이름 기반 주소는 가능하면 공개 옵션과 유일하게 대응시켜 canonical ID로 변환; 일치하지 않거나 동명 모호한 값은 기존 unknown filter 처리. 새 URL은 ID를 사용한다. Web의 목록 경로와 Back/More/초점 복원 유지.

## 3. Endpoint와 목적별 Projection

| Method | Path (/api/v1) | data |
|---|---|---|
| GET | /projects | ListResult<ProjectSummary> |
| GET | /projects/:publicId | ProjectDetail |
| GET | /teachings | ListResult<TeachingSummary> |
| GET | /teachings/statistics | TeachingStatistics |
| GET | /teachings/:publicId | TeachingDetail |
| GET | /activities/:publicId | ActivityDetail |
| GET | /events/:publicId | EventDetail |
| GET | /writings | ListResult<WritingSummary> |
| GET | /writings/:publicId | WritingDetail |
| GET | /series | ListResult<SeriesSummary> (categoryCounts는 빈 객체 가능) |
| GET | /series/:publicId | SeriesDetail |
| GET | /resume | ResumeReadModel |

Classification은 공개 facet 후보의 내부 책임. 초기 별도 독립 HTTP Endpoint 없음. Series는 API 조회 자원이며 Web 독립 Series 목록/탭은 만들지 않는다. Activity 독립 목록 없음. /teachings/statistics는 고정 경로이며 publicId 상세와 충돌 금지.

### Project
Summary: publicId, title, summary?, coverUrl?, participation? (individual/team), status? (in_progress/completed/on_hold), period, roles: string[], technologies: NamedReference[], publishedAt, order.
Detail = 위 + overview?, contributions? (Markdown), links: Link[], related: RelatedContent[]. publishedAt = 최초 발행 시각; 없는 값 추정 금지.
- search: title, summary. filter: participations, statuses, technologyIds; facets: participation/status/technology. sortBy order(asc 기본), startDate(desc), publishedAt(desc); Web manual/recent/published 대응.

### Teaching
Summary: publicId, title, type: NamedReference, period, organizations: NamedReference[] (저장된 기관 연결 순서), roles: string[], performance: Performance, coverUrl?, descriptionExcerpt?, skills/technologies: NamedReference[], events: ContentReference[], resources: Link[]. 목록 펼침에 필요한 기술/행사/자료/기관/실적은 유지하고 Session·상세 본문/related는 제외한다.
Detail: Summary의 공통 메타 + description? (원문 Markdown), sessions: Session[], related: RelatedContent[]. Summary에서만 필요한 excerpt는 Detail에 강제하지 않는다.
- search: title, 연결된 공개 기관 이름. filter: typeIds, years(시작 연도), organizationIds, roles; facets: type/year/organization/role. sortBy startDate(desc 기본/asc).
- 실적은 Admin 공개 View를 소비. Session은 개별 공개 조건 및 부모 공개를 모두 검증한다.

### TeachingStatistics
별도 GET /teachings/statistics, 검색/필터/페이지 조건을 받지 않는다.
count?, hours?: 공개된 Teaching의 공개 실적만 합산; Activity 제외, 사용 가능한 값 없으면 생략.
organizationCount?: 공개 Teaching에 연결된 서로 다른 기관 수; organizations: NamedReference[]는 공개 Resume의 지정 Organization 섹션 순서에서 공개 Teaching에 실제 연결된 기관만 교집합/중복 제거하여 반환한다. 선택된 기관을 임의 생성하지 않는다. 표시할 대표 기관 수/UI 문장은 Public Web 기존 책임. types: 공개 Teaching에 사용된 Teaching Type 목록. calculatedAt 실제 집계 완료 UTC ISO 시각. 서버 요청 시각으로 옛 집계를 덮어쓰지 않는다.

### Activity / Event
ActivityDetail = TeachingDetail의 공통 활동 정보 + Activity Type, skills/technologies 제외. Teaching과 배타적. 성격에 따라 허용된 자산/자료만 제공. 독립 목록 없음.
EventDetail: publicId, title, period, organizations: NamedReference[], description?, activities: {kind: teaching|activity, publicId, title, period, organizations, roles}[], relatedEvents: ContentReference[]. 관계와 양쪽 공개 조건 적용. 행사 자체 실적 없음. 기존 공유 모달/직접 URL 유지.

### Writing
Summary: publicId, type (article/dev_log/essay/note), title?, summary?, excerpt? (제목 없는 Note 또는 summary 없는 경우 본문 앞부분), coverUrl?, publishedAt, technologies/tags: NamedReference[], series: {publicId,title,order}[].
Detail: Summary 공통 fields + body (Markdown), related: RelatedContent[]; 기존 renderer 호환·허용 자산만; excerpt 중복 강제 없음.
- search: title, body. filters: types, seriesId(단일 publicId), years(발행 연도), technologyIds, tagIds; facets: type/series/year/technology/tag. sortBy publishedAt(desc 기본/asc); seriesId가 있으면 연결 sort_order asc, 공개 글만. 제목 없는 Note의 제목을 DB에 임의 생성하지 않음.
- SeriesSummary: publicId, title, summary?, coverUrl?, writingCount(공개 글 수). SeriesDetail = 위 + writingIds: string[] (공개 글 순서); Web의 이전/다음 탐색 유지. 공개 글 없는 Published Series 상세의 공개 여부는 [Surface](../product/experience/public-surfaces.md)에 따라 노출 없음; 존재 여부는 별도 공개하지 않는다.

### Resume
한 개 GET /resume. Admin public 구성의 공통 정보 + 선택된 섹션 및 공개 원본 연표를 제공한다. 역할별 Endpoint/DB 설정 추가하지 않는다.
- name, headline, summary, imageUrl?(Character only), links: Link[](공개 허용 링크만), roleIntros: {developer?,educator?,entrepreneur?}.
- sections: 순서 있는 공개 구성. id(섹션 연결용 문자열), type, title?, groups: {id?, title?, event?: {publicId,title,period}, rows: ResumeRow[]}[]; 기존 groupBy/layout 및 항목별 표시 설정을 소비한다. 조직 섹션은 공개 자격 충족한 NamedReference 항목과 그 순서를 제공한다. 공개되지 않은 원본 ID/설정/행을 전달하지 않는다.
- timeline: 공개된 WorkExperience, Teaching, Activity, Project, Education(academic/course), Certification 원본 전체를 표시용 관계/기간과 함께 조회. 고정 경력·학력·자격 및 주요 프로젝트를 기존 Surface에 맞게 Web이 선택/조합할 수 있도록 별도 적절한 공개 Projection을 제공한다. Home Featured가 아니라 지정 Resume 섹션을 사용한다. Event 그룹은 기존 Admin/public 제품 규칙(첫 항목 위치·복수 Event 개별·저장 Group 순서)을 준수한다.
- ResumeRow: title, kind(work/teaching/activity/project/course/certification/education), period, organization?: string/organizations?: NamedReference[] (기존 UI 조합 및 실제 연결), role?/roles?, publicId?(독립 상세가 있는 콘텐츠만), summary?, coverUrl?, technologies?: NamedReference[], publishedAt?, performance?: Performance(항목 설정과 원본 공개 flag 모두 확인). Web adapter가 공개 상세 URL을 생성한다. 임의 경로/실제 사진/연락처/개별 Session 금지.
- Web이 역할별 섹션 ID 연결 표, 직함, 회사 표시(기존 제품 결정), 타임라인 고정 영역 및 역할 페이지를 조합한다. 섹션 ID·기관 섹션의 실제 공급값은 로컬 연동에서 확인, 제목 매칭/fixture ID 추정 금지. ResumePage.email 필드와 실제 개인정보 전달 경로 제거.

## 4. 구현 검토 Gate

- 위 field split은 목표 계약이며 상세 TypeScript/OpenAPI exact shape·nullable legacy source·excerpt 기본 길이는 reviewer와 P00에서 대조한다. 모호한 필드가 있으면 명세를 조정한 뒤 병렬 Phase를 시작한다. 기존 Product 행동을 변경할 결정을 구현 에이전트가 임의로 내려서는 안 된다.
- Admin 공급 Gate: 공개 Resume roleIntros/links/Organization/settings, 기관 연결 순서, Writing/Teaching/Activity의 공개 대표 이미지, Teaching/Activity Performance View. 없는 Column/View 및 권한은 Admin으로 돌려보내고 Public에서 직접 원본 조회·데이터 추정·권한 확대 금지.
- 실제 schema/grant/물리 타입/Enum/legacy public ID의 검증, OpenAPI 원본·생성 Client, 200/400/404/429/500/503 및 공개 중단·삭제·참조 조건, facet/count/페이지, 실제 UI 흐름/SEO는 E26에서 검증한다.
