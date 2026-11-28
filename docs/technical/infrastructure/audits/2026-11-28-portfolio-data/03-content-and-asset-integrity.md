# Content and Asset Integrity

**기준일:** 2026-11-28 · 운영 DB·공개 API·저장소 코드·현재 Cloudinary 목록을 읽기 전용으로 대조했다.

## Project Overview Article

`project-overview` category Article은 6건이다. 여섯 건은 모두 Published이며 Project와 연결되어 있고, 각각 독립 Article `business_id` 및 `/articles/:businessId` 공개 URL을 가진다. 여섯 건 모두 `articles.summary`와 연결 Project의 `projects.description`이 완전히 동일하다. 다만 Article 본문은 description과 같지 않다.

나머지 Project 9건에는 Overview Article이 없다. 현재 상세 화면은 `projectOverviewArticle.content`가 있을 때 이를 우선 표시하고, 없으면 `projects.description`을 사용한다. 이 fallback 구조에서는 15개 Project가 모두 본문을 보여주지만 기존 상세 본문과 metadata를 합치거나 제거하기 전, 여섯 개의 중복 Summary 처리 및 나머지 description 보존 결정을 해야 한다. 실제 콘텐츠 원문은 이 보고서에 포함하지 않았다.

## Project Technical Cards

운영 Technical Card는 9건이다. Category는 architecture 3, database 1, implementation 2, infrastructure 1, quality 1, refactoring 1이다. 9건 모두 content 필드를 갖고 analysis가 비어 있지 않으며, 3건은 pinned 상태다.

- 7건은 Article과 연결되지 않아 독립 Writing 후보이다.
- 2건은 Article과 연결되어 있다. 연결 Article은 둘 다 Published다.
- 연결된 2건 중 한 Article은 같은 Project를 가리키며, 다른 한 Article의 `project_id`는 NULL이다.
- 연결 Article과 제목 또는 본문 필드가 정확히 중복되는 사례는 0건이다. 의미상 중복/부분 중복은 원문 검토 전까지 UNKNOWN이다.

7건을 신규 Writing으로 복제하거나 연결 Article과 합치는 것은 현재 증거만으로 결정하지 않는다. 고유 ID, 순서, pinned 값을 포함한 기존 정보의 보존 여부도 이관 결정에 남긴다.

## Screenshot / Asset 관계

운영 `project_screenshots` 행은 0개, `projects.screenshots`의 비어 있지 않은 배열은 0개, 배열 원소는 0개다. 즉 기존 Screenshot 데이터로 두 표현 중 무엇이 실제 데이터 정본인지 판단할 수 없다.

현재 코드에서 Project의 `screenshots bigint[]`는 `project_screenshots` 행 ID를 보유하고 mapper가 해당 ID를 사용한다. Schema에는 양쪽 표현이 있지만 현재 운영 값에는 실제 연결이 없다. 신규 Asset 관계 정본이나 삭제 정책은 여기서 설계하지 않는다. DB에서 발견되지 않았다는 사실만으로 Cloudinary 자산이 필요 없거나 미사용이라고 판단하지 않는다.

## Markdown 내부 Article 링크

Article 본문 전체를 출력하지 않고 Markdown 경로 패턴만 집계했다. 50개 Article 행에서 `/articles/...` Markdown 링크 형식이 발견되었고 총 241회 나타났다.

| 검사 결과 | 발생 횟수 | 해석 |
|---|---:|---|
| 경로 끝이 문자 그대로 `content`인 대상 | 237 | 기존 Article business ID와 일치하지 않음. 샘플/placeholder인지 의미가 있는 경로인지 UNKNOWN |
| 현재 Published Article ID로 해석되는 대상 | 4 | 3개 고유 ID를 가리킴. 한 ID는 2회, 나머지는 각 1회 |

이 패턴은 요청 URL의 실제 응답 성공을 검증한 것이 아니다. 237건을 모두 깨진 링크로 분류하거나 일괄 수정하지 않는다. 콘텐츠를 보존한 상태에서 소유자/문맥을 수동 확인해야 한다.

## Cloudinary 및 외부 이미지 참조

현재 production 설정 계정의 Admin 목록을 GET으로 조회했다. Image 331개, Video 4개, Raw 0개가 반환되었고 Image 페이지에 다음 페이지 cursor가 없었다. Public ID와 원문 URL은 집계 비교에만 사용하고 이 문서에는 기록하지 않았다.

| 참조 집합 | 관찰 |
|---|---|
| Project `image_url` | URL 15개 중 13개가 현재 설정 계정의 활성 Image Public ID와 일치. 나머지 2개 URL은 다른 Cloudinary cloud name 사용 |
| Published Article 본문 | 이미지 URL 237회, 고유 Public ID 194개 |
| Draft Article 본문 | 이미지 URL 37회, 고유 Public ID 37개 |
| 전체 Article 본문 | 고유 Public ID 225개. Published와 Draft 사이에 6개 ID가 겹침 |
| 설정 계정 활성 Image와 Article 참조 | Article에서 발견한 225개 ID 중 일치 0개 |
| 활성 Image의 스캔 DB 참조 | Project와 일치하는 13개 외 318개는 이번 스캔 대상에서 참조가 발견되지 않음 |

이 대조는 설정 계정의 현재 관리 목록과 데이터에 남은 참조가 일치하는지 확인한 것이다. Article URL 전달 가능성, CDN/cache, 삭제·보관 자산, 다른 서비스나 외부 Consumer 사용 여부는 확인하지 못했다. 따라서 “URL이 깨졌다”, “318개가 미사용이다”, “225개를 복구할 수 없다”는 결론을 내릴 수 없다. 특히 Draft에 포함된 Asset을 포함해 어떤 자산도 삭제하지 않았다.

현재 Article의 image 참조는 본문 Markdown에서 발견한 URL이며 별도 정형 Asset 테이블은 없다. Project 대표 이미지는 `image_url` 문자열로 저장된다. 재사용 Asset 정본은 운영 자료만으로 확인할 수 없다.

## 보존·정리 전에 필요한 확인

1. 6개 Overview Summary와 15개 설명의 원본 역할, 9개 fallback Project의 공개 본문을 확정한다.
2. Technical Card 9건의 Project/Article 관계와 Writing 승격 여부를 원문 단위로 검토한다.
3. 241개 내부 링크 경로와 Cloudinary URL을 문맥과 실제 공개 요청으로 검증한다. Draft 및 Private(현재 0건) 참조를 공개 데이터와 같은 방식으로 판정하지 않는다.
4. Project 이미지의 다른 cloud name 2건과 Article 참조의 현재 계정 미일치 225 ID를 소유 계정·외부 사용처 포함해 대조한다.
5. 실제 소비자가 포함된 완전한 참조 인벤토리와 백업/복구 가능성을 확인한 뒤에만 별도 처분 승인을 검토한다.

어떠한 URL 정정, 콘텐츠 변경, Cloudinary 이동/삭제도 이 감사에서 실행하지 않았다.