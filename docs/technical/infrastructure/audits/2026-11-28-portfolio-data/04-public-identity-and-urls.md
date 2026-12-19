# Public Identity and URLs

**기준일:** 2026-11-28 · 현재 Production API와 `sitemap.xml`을 GET으로 읽고 현재 route 생성 코드를 대조했다.

## Public identity 규칙

| Resource | 현재 public route | 응답에서 쓰는 식별자 | 확인된 의미 |
|---|---|---|---|
| Project | `/projects/:id` | `projects.business_id` (`prj-...`) | API response의 `id`가 숫자 내부 PK가 아니라 business ID |
| Article | `/articles/:businessId` | `articles.business_id` (`article-...`, Overview는 별도 `ovw-...` 형식) | Project Overview도 독립 Article 주소를 가짐 |
| Series | 독립 경로 없음 | `series_id`는 Article 문맥에서 사용 | 현재 구현에서 `/series/:id` route를 찾지 못함 |

`frontend/src/main/app/MainAppRoutes.tsx`가 Project 및 Article 상세 경로를 정의한다. `DataController`, `ProjectDataResponse`, Article 조회 구현은 public lookup에서 business ID를 쓴다. 기존 route ID를 내부 numeric ID로 치환하거나 재발급하면 주소 의미가 달라질 수 있으므로 이 감사에서는 안정적인 기존 식별자로 취급한다.

## API 대 sitemap 대조

| Source | Project | Published Article | Static |
|---|---:|---:|---:|
| Production API | 15 | 65 | — |
| 현재 Production sitemap | 14 | 47 | 4 |
| sitemap에 빠진 API 항목 | 1 | 18 | — |

Sitemap은 `/`, `/profile`, `/projects`, `/articles`의 정적 경로 4개와 상세 Project/Article 경로를 포함한다. API 응답의 Published Article 65개와 sitemap의 47개를 business ID 기준으로 비교했다. sitemap의 기존 상세 ID는 모두 현재 API에서 조회되었다. 따라서 누락은 현재 데이터가 제거되었거나 기존 sitemap 경로가 일괄 무효라는 뜻은 아니다.

### sitemap에 빠진 상세 경로

- Project 1개: `/projects/prj-015` (현재 상태 `IN_PROGRESS`)
- Article 18개: `article-048`, `article-049`, `article-050`, `article-051`, `article-053`, `article-054`, `article-055`, `article-056`, `article-057`, `article-058`, `article-059`, `article-061`, `article-064`, `article-065`, `article-066`, `article-067`, `article-068`, `article-069`

Article 누락 분포는 `development-timeline` 12, `sns-posts` 3, `architecture` 1, `tutorial` 1, `insight` 1이다. 이 보고서에는 제목이나 본문을 기록하지 않았다.

`frontend/scripts/generate-sitemap-routes.mjs`는 빌드 시 API에서 Project 및 Published Article 목록을 읽어 상세 URL을 생성한다. API 집합에는 있으나 sitemap 집합에서 빠진 현재 상태는 sitemap snapshot이 API 데이터보다 오래된 것과 일치하는 정황(**INFERRED**)이다. Sitemap 재생성 또는 배포는 실행하지 않았다. `sitemap.xml`에 아직 없다는 것만으로 누락된 URL의 HTTP 응답 실패를 주장하지 않는다.

## 안정성 및 이관 요구

- 기존 Project business ID와 Article business ID를 각각 기존 상세 URL의 lookup key로 유지할지, 재구성 후 모든 기존 주소에 매핑/redirect할지를 이관 설계 전에 확정한다.
- Overview Article의 `ovw-...` ID도 Project ID와 별개인 공개 Writing ID다. Project URL과 Article URL을 하나로 축약할 근거는 없다.
- Series ID는 Article 관계에서 사용되지만 독립 route는 없다. Series를 public resource로 바꾸는 동작은 현재 URL 보존 증거만으로 정당화되지 않는다.
- sitemap 집합 비교는 API snapshot이며 검색 엔진 수집/색인 상태, canonical tag, robots 정책, 모든 이전 URL 및 외부 inbound link를 포함하지 않는다. 이 항목들은 UNKNOWN이다.
- 신규 주소 규칙을 채택할 경우 old→new 전체 매핑, redirect/status 정책, sitemap 포함 기준, 기존 검색 색인 보존을 별도 검증해야 한다. 이 감사에서는 URL 정책을 새로 정하지 않았다.

## 확인한 경로와 한계

- 읽은 공개 주소: `https://portfolio.yamang02.com/sitemap.xml` (HTTP 200).
- 데이터 비교: production `/api/data/projects`, `/api/articles?page=0&size=2000&sortBy=publishedAt&sortOrder=desc`의 ID 및 상태/category 집합.
- 코드: `frontend/scripts/generate-sitemap-routes.mjs`, `frontend/src/main/app/MainAppRoutes.tsx`, backend Project DTO/controller 및 Article 조회.
- 응답의 원문 제목, Summary, 본문은 이 보고서에 복사하지 않았다. URL 접근성 비교를 위한 추가 크롤링이나 외부 검색 엔진 조회는 하지 않았다.