# Public 읽기 모델 (초안)

상태: 2026-12-18 초안. Public Web(`public-web/`)이 화면을 그리려고 기대하는 데이터 모양과 조회 의미를 적는다. Public이 소비 요구로서 정본을 갖고([ownership](./ownership.md)), Admin은 이를 원본 모델과 대응시킨다. API 형식(REST/RPC)·경로·DDL·권한의 승인이 아니며, 그것은 후속 Public API Epic에서 정한다. 공개 차단 규칙은 [Repository 계약](./README.md) "공개 조회에서 반드시 차단할 정보"가 우선한다.

기준 코드: `public-web/src/entities/*/model/index.ts`(타입), `public-web/src/entities/*/api/fixture.ts`(지금의 조회 의미를 fixture로 구현), `public-web/src/features/list-query/query.ts`(주소 상태). 화면 의미: [공개 Surface](../product/experience/public-surfaces.md).

## 1. 공통 규칙

- 모든 응답은 공개 조건(Published + 개별 공개 조건 + 참조 원본의 공개 여부)을 통과한 값만 담는다. 비공개 값은 키째 빠지거나 빈 배열이며, "비공개"라는 표시를 따로 보내지 않는다.
- 식별자는 공개 ID(`publicId`, 분류·기관은 `id`) 문자열이다. 내부 integer PK를 보내지 않는다.
- 선택 필드(`?`)는 값이 없으면 키를 생략한다. 배열 필드는 없으면 `[]`다.
- 이미지(`coverUrl`, `imageUrl`)는 공개 전달이 허용된 Asset의 URL이다. 대표 이미지는 16:9로 잘라 보이므로 원본 비율은 자유다.

### 공통 타입

| 타입 | 필드 | 의미 |
|---|---|---|
| `PartialDate` | `value: string`, `precision: "year" \| "month" \| "day"` | 정밀도만큼만 기록된 날짜. `value`는 `YYYY`, `YYYY-MM`, `YYYY-MM-DD` |
| `Period` | `start: PartialDate`, `end?`, `ongoing?: boolean` | `end`가 없고 `ongoing`이면 진행 중 |
| `Named` | `id`, `name` | 분류·기관·행사처럼 이름과 공개 ID만 필요한 참조 |
| `Link` | `label`, `url` | 외부 링크·자료 |
| `RelatedContent` | `kind: "project" \| "teaching" \| "activity" \| "writing"`, `publicId`, `title`, `date?` | 상세 하단 관련 콘텐츠 |
| `Session` | `date`, `topic`, `summary?`, `minutes?`, `content?`, `result?`, `reflection?`, `resources: Link[]` | 공개 회차. 시작·종료 시각은 보내지 않는다. `content`·`result`·`reflection`·`resources` 중 하나라도 있으면 화면에서 펼칠 수 있다 |
| `Performance` | `count?`, `hours?` | Admin이 산출한 공개 실적. 미기록·비공개면 생략 |
| `CategoryCount` | `Named` + `count` | 필터 선택지와 건수 |
| `ListResult<T>` | `items`, `total`, `categoryCounts: Record<facet, CategoryCount[]>` | 목록 응답 |

## 2. 목록 조회 공통 의미

- 검색(`search`): 부분 일치, 대소문자 무시. 대상 필드는 자원별 표에 있다.
- 필터: 한 facet 안의 여러 값은 OR, facet 사이는 AND다.
- `categoryCounts`: facet마다 **그 facet 자신의 선택만 뺀** 나머지 조건(검색 포함)으로 센 건수다(선택해도 같은 facet의 다른 선택지 건수가 0으로 사라지지 않게). 선택지 목록과 순서는 기준 순서(연도는 최신순)이며 건수 0인 선택지도 포함한다.
- `total`: 모든 조건을 적용한 전체 건수(페이지와 무관).
- 끝 처리(`LIST_ENDINGS`): 프로젝트는 전체 한 번에, 교육은 "더 보기" 누적(`page=N`이면 앞에서 N×24건), 글은 페이지(`page=N`의 12건 + `pageCount`, `page`).
- 보기 전환 `view=table`(교육)은 주소 상태일 뿐 조회 조건이 아니다.

## 3. 자원별 모델

### Project — 목록 `/projects`, 상세 `/projects/{publicId}`

| 필드 | 필수 | 의미 |
|---|---|---|
| `publicId`, `title` | ✓ | |
| `summary?` | | 카드 요약 |
| `overview?`, `contributions?` | | 상세 본문(Markdown, 공개 Renderer 문법) |
| `coverUrl?` | | 대표 이미지. 없으면 화면이 기본 그림 |
| `participation?` | | `"individual" \| "team"` |
| `status?` | | `"in_progress" \| "completed" \| "on_hold"` |
| `period` | ✓ | |
| `roles: string[]` | ✓ | |
| `technologies: string[]` | ✓ | 기술 이름. 프로젝트·글·교육이 함께 쓰는 하나의 기술 목록 |
| `links: Link[]`, `related: RelatedContent[]` | ✓ | |
| `publishedAt` | ✓ | 최초 발행 시각(ISO) |
| `order` | ✓ | Admin 구성 순서(기본 정렬) |

조회: 검색 `title`·`summary`. 필터 `participation`, `status`, `technology`. 정렬 `manual`(기본, `order`), `recent`(시작일 최신), `published`(발행 최신). facet: `participation`, `status`, `technology`.

### Teaching — 목록 `/teaching`, 상세 `/teaching/{publicId}`

| 필드 | 필수 | 의미 |
|---|---|---|
| `publicId`, `title` | ✓ | 과정명 |
| `type: Named` | ✓ | Teaching Type(강좌·특강·워크숍·멘토링·개인 지도) |
| `period` | ✓ | 목록의 연도 묶음과 기간 표시 |
| `organizations: Named[]` | ✓ | 연결 기관, 첫 기관이 대표(화면은 "첫 기관 외 N곳") |
| `roles: string[]` | ✓ | |
| `performance: Performance` | ✓ | 이 교육의 공개 회차 수·시간 |
| `coverUrl?` | | 대표 이미지(목록 패널 왼쪽, 상세 머리 아래) |
| `description?` | | 소개(Markdown). 목록 패널은 앞 두 줄만 |
| `sessions: Session[]` | ✓ | 상세에서만 쓴다. 목록 응답에서는 비워도 된다 |
| `resources: Link[]` | ✓ | 공개 자료 |
| `skills: string[]` | ✓ | **주제**: 어느 도구에나 옮겨 쓰는 역량. 목록 행 배지 |
| `technologies: string[]` | ✓ | **기술**: 강의에서 쓴 서비스. 펼친 패널·상세 |
| `events: Named[]` | ✓ | 연결 행사(모달로 연다) |
| `related: RelatedContent[]` | ✓ | |

목록 응답은 `ListResult<Teaching>` + `summary`:

| `summary` 필드 | 의미 |
|---|---|
| `count?`, `hours?` | 필터와 무관한 전체 공개 Teaching 실적 합(미기록·비공개 제외, Activity 제외) |
| `organizationCount?` | 공개 Teaching에 연결된 서로 다른 기관 수 |
| `organizations: Named[]` | 공개 Resume Organization 섹션에서 고른 기관(나머지는 화면이 "외 N곳") |
| `types: Named[]` | 공개 Teaching에서 사용된 Teaching Type |
| `calculatedAt` | 집계 계산 시각(화면 "기준일") |

조회: 검색 `title`·기관 이름. 필터 `type`, `year`(시작 연도), `organization`(기관 `id`), `role`. 정렬 `recent`(기본, 시작일 최신), `oldest`. facet: `type`, `year`, `organization`, `role`.

### Activity — 상세 `/activities/{publicId}`(목록 없음)

Teaching과 같고 `skills`·`technologies`가 없다. Teaching과 배타적이다(하나의 기록은 둘 중 하나).

### Event — `/events/{publicId}`(교육·활동·이력에서는 같은 주소를 모달로 연다)

| 필드 | 의미 |
|---|---|
| `publicId`, `title`, `period`, `organizations`, `description?` | |
| `activities: { kind: "teaching" \| "activity", publicId, title, period, organizations, roles }[]` | 행사에 속한 공개 기록 |
| `relatedEvents: Named[]` | |

### Writing — 목록 `/writing`, 상세 `/writing/{publicId}`

| 필드 | 필수 | 의미 |
|---|---|---|
| `publicId` | ✓ | |
| `type` | ✓ | `"article" \| "dev_log" \| "essay" \| "note"` |
| `title?` | | 메모는 제목이 없을 수 있다 |
| `summary?` | | 없으면 화면이 본문 앞부분 |
| `body` | ✓ | Markdown. 목록에서는 요약이 없을 때 앞부분만 쓴다 |
| `coverUrl?` | | |
| `publishedAt` | ✓ | 최초 발행 시각, 불변 |
| `technologies: string[]`, `tags: string[]` | ✓ | 기술 칩과 태그 칩은 화면에서 구별된다 |
| `series: { publicId, title, order }[]` | ✓ | 복수 연재 소속, 연재별 독립 순서 |
| `related: RelatedContent[]` | ✓ | |

목록 응답은 `ListResult<Writing>` + `pageCount`, `page`. 조회: 검색 `title`·`body`. 필터 `type`, `series`(하나만), `year`(발행 연도), `technology`, `tag`. 정렬 `recent`(기본), `oldest`. `series`가 있으면 그 연재 순서가 정렬을 대신한다. facet: `type`, `series`, `year`, `technology`, `tag`.

### Series

`publicId`, `title`, `summary?`, `coverUrl?`, `writingIds: string[]`(연재 순서). 목록(필터 선택지)과 단건 조회가 필요하다.

### Resume — `/resume`, `/resume/{developer|educator|entrepreneur}`

| 필드 | 의미 |
|---|---|
| `page` | `"timeline" \| "developer" \| "educator" \| "entrepreneur"` |
| `name`, `headline`, `summary`, `links` | 머리 |
| `imageUrl?` | Character 이미지만(실제 사진 금지) |
| `sections: { id, title, groups: { title?, event?: { publicId, title, period }, rows: ResumeRow[] }[] }[]` | Admin 공개 구성 순서 그대로 |
| `company?: { name, description, url }` | 창업 페이지 |

`ResumeRow`: `title`, `kind`(`work`·`teaching`·`activity`·`project`·`course`·`certification`·`education`), `period`, `organization?`, `role?`, `href?`(공개 상세가 있을 때 Public 주소), `summary?`, `coverUrl?`, `technologies?`, `publishedAt?`.

## 4. 열린 질문

- **`ResumePage.email?`**: 모델에 선택 필드로 남아 있으나 계약은 본인 이메일 공개를 차단한다. 연락은 공개 폼(EmailJS, 사용자 연결 예정)으로 받으므로 API에서는 보내지 않는 쪽이 맞아 보인다. 모델에서 필드 제거를 결정해야 한다.
- **목록 응답의 크기**: 교육 목록은 `sessions`를 쓰지 않는다. 목록용 요약 모양(`sessions` 제외, `description` 앞부분만)을 따로 둘지 정해야 한다.
- **기술·기관 식별**: `technologies`·`skills`·`roles`는 지금 이름 문자열이고 필터 값도 이름이다. 이름 변경에 주소가 깨지지 않게 하려면 `Named`(공개 ID + 이름)로 바꿀지 정해야 한다(Identity 계약의 "제목 변경과 주소 독립").
- **실적 산출 위치**: `performance`·`summary`는 Admin 산출 값을 그대로 받는 것으로 가정한다. 산출 시점·캐시(`calculatedAt`)를 누가 갱신하는지 미정이다.
- **검색 범위**: 부분 일치 외의 형태소·초성 검색은 요구하지 않는다(현재 fixture 기준).
