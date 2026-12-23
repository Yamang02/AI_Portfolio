# Public Read Model / HTTP Contract

상태: E26(2026-12-19)에서 구현하고 Admin contract DB(`portfolio_public_contract`)로 검증한 현재 계약. 응답의 정확한 shape는 checked-in OpenAPI(`apps/public-api/openapi/public-api.openapi.json`)가 원본이다. 기존 화면 의미는 [공개 Surface](../product/experience/public-surfaces.md)가 소유한다. [Repository 계약](./README.md)의 공개 차단 규칙이 우선한다. 기술 공통 규칙은 [Public API conventions](../dev/backend/public-api-conventions.md).

기준 소비 코드: `apps/public-web/src/entities/*/model/index.ts`, `entities/*/api/fixture.ts`, `features/list-query/query.ts`, `app/`, `src/views/`. Fixture는 기존 화면 회귀 기준이며 실데이터 계약 그 자체는 아니다.

## 1. 공통 규칙

- 공개된 원본, 하위 항목 및 참조 대상만 반환한다. 비공개 값은 누락/빈 배열, 미존재와 비공개 단건은 같은 404. 필수 데이터가 없는 경우 임의 값·날짜·실적·ID를 생성하지 않는다. Optional 필드는 값이 없으면 생략, 없는 배열은 []. 실제 0 보존.
- 소프트 삭제된 행(`deleted_at`이 있는 행)은 발행 상태와 무관하게 모든 공개 조회에서 제외한다. 콘텐츠뿐 아니라 분류(기술·태그·교육/활동 유형)·기관·자산 참조 대상도 같으며, 공개 View는 Admin이 삭제 행을 걸러 공급한다.
- 공개 여부는 `publication_status=published`로 판단한다. 기존 공개 콘텐츠의 최초 발행일 근거가 없어 `published_at=NULL`인 경우에도 목록·상세·공개 관계에 포함하고 `publishedAt`은 생략한다. 날짜를 생성·수정일로 대체하지 않는다. 발행일 정렬은 미기록 항목을 마지막에 두며, 발행 연도 facet/filter와 Recent 집계에는 미기록 항목을 포함하지 않는다. Series 내부 순서는 기존 `sort_order`를 유지한다.
- 콘텐츠 식별자 publicId, 관리형 분류/기관은 기존 Admin ID를 문자열로 직렬화한 id, Resume section의 안정적인 `key`는 역할별 Web 구성 연결에 사용한다. key는 소문자 영문으로 시작하고 소문자 영문·숫자·하이픈 최대 64자이며 Resume 내에서 고유하다. NULL은 연결 키가 없다는 뜻이며 제목/type/id로 대체하거나 파생하지 않고 역할 선택에서 제외한다. 독립 콘텐츠/관계 내부 PK는 외부 반환 금지.
- API 경로는 /api/v1 아래 REST. Web URL(/teaching, /writing 등)은 독립 유지. OpenAPI 생성 Client에서 계약을 소비한다.
- Envelope: 성공 {code:"SUCCESS",data:T,message?}; 실패 {code,message,data:null|안전한 상세}. HTTP status는 [conventions](../dev/backend/public-api-conventions.md)에 따름.

| 타입 | 필드/의미 |
|---|---|
| PartialDate | value: string (YYYY / YYYY-MM / YYYY-MM-DD), precision: year / month / day |
| Period | start?: PartialDate, end?: PartialDate, ongoing?: boolean. 미입력은 생략; 종료 미정은 원본 flag; 실제 날짜 추정 금지. 정상 시작값이 있는 기존 표시를 보존한다. 시작 없이 종료만 있으면 실제 종료만 표시, 양쪽 없으면 표의 기간은 —, 선택 메타는 생략, 미기록 연도는 마지막에 둔다. |
| NamedReference | id: string, name: string. 관리형 분류/기관; 자유 역할은 string 유지. 고정 enum은 enum으로 유지. |
| ContentReference | publicId: string, title: string. Event/Series 등 독립 URL 대상. |
| Link | label?: string, url: string. 라벨 누락 시 Web이 안전한 URL 표현/default label을 사용. 연락처 정보 자체 제공 금지. |
| RelatedContent | kind: project / writing / teaching / activity, publicId, title, date?: PartialDate. 실제 Admin 허용 관계의 공개 대상만 노출; 현재 producer가 project/writing만 대상으로 지원하면 그 두 kind만 응답하며 허용하지 않은 역관계·대상을 새로 생성하지 않는다. |
| Session | date: PartialDate, topic, summary?, minutes?, content?, result?, reflection?, resources: Link[]. 공개 개별 기록만; 시작/종료 시각 금지. |
| Performance | count?: number, hours?: number. Admin 공개 View의 count/durationMinutes에서 변환, 미기록/비공개/미산출 생략, 실제 0 유지. 누적은 분 단위 합산 후 시간 변환. |
| CategoryCount | id, name, count. enum/연도/free-text 역할은 해당 값의 문자열이 id, 관리형 분류는 NamedReference.id, Series는 publicId. |
| ListResult<T> | items: T[], total, offset, limit, categoryCounts: Record<string, CategoryCount[]> (해당 목록에 정의된 facet) |

이미지 coverUrl/imageUrl은 기존 공개 전달 계약을 충족한 URL만 반환한다. 원본 비공개/삭제 상태 및 참조 공개 flag 확인; Web은 기존 Placeholder를 유지한다. 목록의 excerpt는 텍스트이며 원문 Markdown 상세에는 기존 renderer 계약 유지. 목록의 소개/본문 앞부분이 필요한 경우 안전한 plain-text 요약을 사용한다(최대 280 Unicode code point; UI 두 줄 clamp와 독립, 제목 없는 Note도 목록에서는 앞부분만). 렌더링/레이아웃을 새 설계하지 않는다.

Markdown 상세 및 excerpt의 관리형 자산 URL은 [Public API conventions](../dev/backend/public-api-conventions.md)의 owner별 공개 참조 allowlist를 거친 결과만 반환한다. Web renderer에만 차단을 맡기지 않는다.

## 2. 목록 조회 의미

- search: 부분 일치, 대소문자 무시. 자원별 대상만 검색, SQL 와일드카드 입력은 리터럴 처리. 형태소/초성/전역 검색 없음.
- offset 기본 0, limit 기본 20, 최대 100, 반복 Query Parameter로 복수 값 전달(technologyIds=1&technologyIds=2). sortBy/sortOrder(asc/desc)는 허용 목록만. 잘못된 문법/enum/범위는 400. 유효한 형식이지만 현재 미존재/비공개 ID는 빈 결과 또는 facet 0; 해당 객체 존재를 별도 노출하지 않는다. 동일 facet OR, facet 간 AND.
- categoryCounts: 해당 facet 자신의 선택만 제외하고 나머지 조건(검색 포함)을 적용한다. 선택지 모집단은 해당 자원의 공개 원본에 연결된 값 및 공개 고정 enum 후보; 비공개에서만 사용된 분류/기관/연재 이름은 노출하지 않는다. 선택지는 기존 기준 순서(연도 최신순, enum 정의 순서, 관리형 분류의 확인된 표시 순서; 없으면 이름+id 보조 정렬)를 유지하고 count=0도 포함한다. 공개 글 없는 Series는 선택지에서 숨긴다.
- total은 모든 조건을 적용한 논리적 root 건수. 고유 ID 보조 정렬, optional date nulls last. 목록과 total의 갱신 순간 차이는 허용하지만 조건 차이는 금지. 복수 연결로 건수를 중복하지 않는다.
- Web이 화면 페이지 상태를 API offset/limit로 변환한다. Project 전체는 limit<=100 페이지를 누적, Teaching 더 보기 page=N이면 앞 N×24를 유한 페이지 조합으로 구성. 최초 응답 total로 page를 제한하고 논리적 목록당 데이터 요청 최대 10회/1000건, 별도 전체 메타 요청 최대 1회(limit=1)를 적용한다. 안전 정수 곱셈은 제한 후 실행한다. 전체 제공이 상한을 초과하면 정상 전체 목록인 것처럼 자르지 않고 제어된 오류로 처리한다. 전체 메타는 필터 없는 첫 응답을 재사용한다. 필터가 있는 경우 필요한 metadata만 조회하고 전체 목록을 다시 내려받지 않는다. API 응답 facet으로 선택 상태를 검증한다. Writing page=N은 12건 및 total로 page/pageCount 계산. view=table은 Web-only. 유효한 과거 이름 기반 주소는 가능하면 공개 옵션과 유일하게 대응시켜 canonical ID로 변환; 일치하지 않거나 동명 모호한 값은 기존 unknown filter 처리. 새 URL은 ID를 사용한다. Web의 목록 경로와 Back/More/초점 복원 유지.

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

공개 facet 후보는 각 조회 모듈이 조합한다. 독립 Classification Module/Endpoint는 실제 소비자가 생길 때까지 보류한다. Series는 API 조회 자원이며 Web 독립 Series 목록/탭은 만들지 않는다. Activity 독립 목록 없음. /teachings/statistics는 고정 경로이며 publicId 상세와 충돌 금지.

### Project
Summary: publicId, title, summary?, coverUrl?, participation? (individual/team), status? (in_progress/completed/on_hold), period, roles: string[], technologies: NamedReference[], publishedAt?, order.
Detail = 위 + overview?, contributions? (Markdown), links: Link[], related: RelatedContent[]. publishedAt = 최초 발행 시각; 없는 값 추정 금지.
- search: title, summary. filter: participations, statuses, technologyIds; facets: participation/status/technology. sortBy order(asc 기본), startDate(desc), publishedAt(desc); Web manual/recent/published 대응.

### Teaching
Summary: publicId, title, type: NamedReference, period, organizations: NamedReference[] (저장된 기관 연결 순서), roles: string[], performance: Performance, coverUrl?, descriptionExcerpt?, skills/technologies: NamedReference[], events: ContentReference[], resources: Link[]. 목록 펼침에 필요한 기술/행사/자료/기관/실적은 유지하고 Session·상세 본문/related는 제외한다.
Detail: Summary의 공통 메타 + description? (원문 Markdown), sessions: Session[], related: RelatedContent[]. Summary에서만 필요한 excerpt는 Detail에 강제하지 않는다.
- search: title, 연결된 공개 기관 이름. filter: typeIds, years(시작 연도), organizationIds, roles; facets: type/year/organization/role. sortBy startDate(desc 기본/asc).
- 실적은 Admin 공개 View를 소비. Session은 개별 공개 조건 및 부모 공개를 모두 검증한다.
- Teaching/Activity resources는 해당 원본을 직접 소유자로 하는 structured asset_reference 중 참조 공개 및 active·공개 전달 가능 Asset만, sort_order/id 순으로 반환한다. Session resources는 해당 공개 Session의 external_links 및 동일 Session의 공개 structured 참조만 제공한다. Session 자료를 부모 Summary로 합치지 않는다. 라벨은 실제 description 또는 Web fallback을 사용한다.

### TeachingStatistics
별도 GET /teachings/statistics, 검색/필터/페이지 조건을 받지 않는다.
count?, hours?: 공개된 Teaching의 공개 실적만 합산; Activity 제외, 사용 가능한 값 없으면 생략.
organizationCount?: 공개 Teaching에 연결된 서로 다른 기관 수; organizations: NamedReference[]는 공개 Teaching에 실제 연결된 전체 기관의 distinct ID/이름을 안정 순서(name/id)로 반환한다. API는 Resume 섹션을 읽지 않는다. Web은 지정 공개 Resume Organization section key의 저장 순서대로 교집합을 계산하고 전체 기관 수에서 표시 기관 수를 뺀다. 섹션 key 매핑은 Web 단일 설정을 사용한다. 지정 key가 응답에 없으면 대표 기관을 표시하지 않으며 추정하지 않는다. types: 공개 Teaching에 사용된 Teaching Type 목록. calculatedAt 실제 집계 완료 UTC ISO 시각. 서버 요청 시각으로 옛 집계를 덮어쓰지 않는다.

### Activity / Event
ActivityDetail = TeachingDetail의 공통 활동 정보 + Activity Type, skills/technologies 제외. Teaching과 배타적. 성격에 따라 허용된 자산/자료만 제공. 독립 목록 없음.
EventDetail: publicId, title, period, organizations: NamedReference[], description?, activities: {kind: teaching|activity, publicId, title, period, organizations, roles}[], relatedEvents: ContentReference[]. 관계와 양쪽 공개 조건 적용. 행사 자체 실적 없음. 기존 공유 모달/직접 URL 유지.

### Writing
Summary: publicId, type (article/dev_log/essay/note), title?, summary?, excerpt? (제목 없는 Note 또는 summary 없는 경우 본문 앞부분), coverUrl?, publishedAt?, technologies/tags: NamedReference[], series: {publicId,title,order}[].
Detail: Summary 공통 fields + body (Markdown), related: RelatedContent[]; 기존 renderer 호환·허용 자산만; excerpt 중복 강제 없음.
- search: title, body. filters: types, seriesId(단일 publicId), years(발행 연도), technologyIds, tagIds; facets: type/series/year/technology/tag. sortBy publishedAt(desc 기본/asc); seriesId가 있으면 연결 sort_order asc, 공개 글만. 제목 없는 Note의 제목을 DB에 임의 생성하지 않음.
- SeriesSummary: publicId, title, summary?, coverUrl?, writingCount(공개 글 수). SeriesDetail = 위 + writingIds: string[] (공개 글 순서); Web의 이전/다음 탐색 유지. 공개 글 없는 Published Series 상세의 공개 여부는 [Surface](../product/experience/public-surfaces.md)에 따라 노출 없음; 존재 여부는 별도 공개하지 않는다.

### Resume
한 개 GET /resume. Admin public 구성의 공통 정보 + 선택된 섹션 및 공개 원본 연표를 제공한다. 역할별 Endpoint/DB 설정 추가하지 않는다.
- name, headline, summary, imageUrl?(Character only), links: Link[](공개 허용 링크만), roleIntros: {developer?,educator?,entrepreneur?}.
- sections: 순서 있는 공개 구성. id(내부 View 연결용 문자열), key(string | null, 역할별 Web 구성 식별자), type, title?, groups: {id?, title?, event?: {publicId,title,period}, rows: ResumeRow[]}[]; 기존 groupBy/layout 및 항목별 표시 설정을 소비한다. key는 필수 응답 필드이며 값이 없으면 null이다. 조직 섹션은 공개 자격 충족한 NamedReference 항목과 그 순서를 제공한다. 공개되지 않은 원본 ID/설정/행을 전달하지 않는다.
- timeline: 공개된 WorkExperience, Teaching, Activity, Project, Education(academic/course), Certification 원본 전체를 표시용 관계/기간과 함께 조회. 고정 경력·학력·자격 및 주요 프로젝트를 기존 Surface에 맞게 Web이 선택/조합할 수 있도록 별도 적절한 공개 Projection을 제공한다. Home Featured가 아니라 지정 Resume 섹션을 사용한다. Event 그룹은 허용된 event_activity 관계와 공개 Event에서 파생한다. groupBy=event에서 공개 Event가 정확히 하나인 행만 그 Event로 묶으며 첫 해당 행의 위치에 그룹을 놓고 내부 순서를 보존한다. 0개 또는 복수 공개 Event는 개별 행이다. 전체 연표는 연도 단위로 같은 규칙을 적용한다. 명시적 저장 그룹 순서와 행 순서는 유지하고 미분류 행은 그룹 뒤에 저장 순서대로 표시한다. 비공개 Event를 그룹 키로 사용하지 않는다. 별도 Admin 파생 그룹 View는 요구하지 않는다.
- ResumeRow: title, kind(work/teaching/activity/project/course/certification/education), period, organization?: string/organizations?: NamedReference[] (기존 UI 조합 및 실제 연결), role?/roles?, publicId?(독립 상세가 있는 콘텐츠만), summary?, coverUrl?, technologies?: NamedReference[], publishedAt?, performance?: Performance(항목 설정과 원본 공개 flag 모두 확인). Skill/Technology 독립 섹션 행은 이 Projection에서 제외하며 콘텐츠 분류로는 유지한다. Web adapter가 공개 상세 URL을 생성한다. Certification credential_number는 응답에 포함하지 않는다. 임의 경로/실제 사진/연락처/개별 Session 금지.
- Web이 역할별 section key 연결 표, 직함, 회사 표시(기존 제품 결정), 타임라인 고정 영역 및 역할 페이지를 조합한다. key가 없는 섹션과 응답에 없는 설정 key는 선택하지 않으며 제목 매칭/fixture ID 추정은 금지한다. ResumePage.email 필드와 실제 개인정보 전달 경로 제거.

## 4. 공급과 검증 경계

- 새 Column/View/GRANT는 Admin이 공급한다. Public은 `portfolio_public_api` 역할로만 읽고 admin schema·Resume 구성 원본 접근, 데이터 추정, 권한 확대를 하지 않는다. 공급이 없으면 Admin에 요청하고 Public에서 대체값을 만들지 않는다.
- 기존 Product 행동을 바꾸는 결정은 구현 중에 임의로 내리지 않는다.
- 아직 검증하지 않은 범위(2026-12-19): 공개 전환·삭제 직후 응답, Project overview Markdown, 비공개 asset locator·다른 owner Markdown 참조의 실제 데이터, Production·Cloudinary 직접 접근, 사용자 시각 확인. 이 범위는 [Backlog](../backlog.md) #15에서 추적한다.
