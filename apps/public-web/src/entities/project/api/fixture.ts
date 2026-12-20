import { LIST_ENDINGS } from "@/entities/common";
import type { Project, ProjectQuery, ProjectList } from "../model";
import { counts, matches, searchMatches } from "@/shared/lib/list-query";
const month = (value: string) => ({
  value,
  precision: "month" as const
});

export const projects: readonly Project[] = [
  // Abstract cover image; bidirectional Related Content with Writing, Teaching and Activity; Markdown extensions body.
  {
    publicId: "archive",
    title: "기록 아카이브",
    summary: "기록을 탐색하는 도구",
    overview: [
      "## 구조", "기록을 연결합니다.", "", "```mermaid", "graph LR", " A-->B", "```", "",
      "> [!NOTE]", "> 예시 안내", "", "<details><summary>자세히</summary>내용</details>"
    ].join("\n"),
    contributions: "화면 설계",
    participation: "team",
    status: "completed",
    period: {
      start: month("2023-03"),
      end: month("2024-02")
    },
    roles: ["개발"],
    technologies: ["TypeScript", "React"],
    technologyIds: ["TypeScript", "React"],
    coverUrl: "/fixtures/archive-cover.svg",
    links: [{ label: "Repository", url: "https://github.com/example/archive" }],
    tags: ["기록"],
    tagIds: ["기록"],
    featuredWritings: [{
      publicId: "archive-story",
      type: "article",
      title: "아카이브 만들기",
      summary: "가상의 아카이브를 만든 과정을 정리한 글입니다.",
      excerpt: "기록을 모으는 일에서 시작해 찾기 쉬운 구조를 만드는 데까지의 과정을 적었습니다."
    }],
    related: [
      {
        kind: "writing",
        publicId: "archive-story",
        title: "아카이브 만들기"
      },
      {
        kind: "teaching",
        publicId: "workshop",
        title: "기록 워크숍"
      },
      {
        kind: "activity",
        publicId: "community",
        title: "기록 모임"
      }
    ],
    publishedAt: "2024-04-01",
    order: 1
  },
  // Year-only date; empty optional area.
  {
    publicId: "garden",
    title: "작은 정원",
    period: {
      start: {
        value: "2021",
        precision: "year"
      },
      ongoing: true
    },
    participation: "individual",
    status: "in_progress",
    roles: [],
    technologies: ["TypeScript"],
    technologyIds: ["TypeScript"],
    links: [],
    related: [],
    featuredWritings: [],
    tags: [],
    tagIds: [],
    publishedAt: "2023-01-01",
    order: 2
  },
  {
    publicId: "map",
    title: "동네 지도",
    summary: "가상의 장소를 잇는 지도",
    period: {
      start: month("2020-02"),
      end: month("2020-10")
    },
    participation: "individual",
    status: "completed",
    roles: ["개발"],
    technologies: ["React"],
    technologyIds: ["React"],
    links: [],
    related: [],
    featuredWritings: [],
    tags: [],
    tagIds: [],
    publishedAt: "2021-01-01",
    order: 3
  },
  ...Array.from({ length: 12 }, (_, index): Project => ({
    publicId: `project-example-${index + 1}`,
    title: `가상 프로젝트 ${index + 1}`,
    summary: "가상의 작업 기록",
    period: {
      start: month(`${2010 + index}-01`),
      end: month(`${2010 + index}-06`)
    },
    participation: index % 2 === 0 ? "team" : "individual",
    status: index % 3 === 0 ? "on_hold" : "completed",
    roles: ["개발"],
    technologies: [index % 2 === 0 ? "React" : "TypeScript"],
    technologyIds: [index % 2 === 0 ? "React" : "TypeScript"],
    links: [],
    related: [],
    featuredWritings: [],
    tags: [],
    tagIds: [],
    publishedAt: `${2010 + index}-07-01`,
    order: index + 4,
  })),
];
const options = {
  participation: [
    {
      id: "individual",
      name: "개인"
    },
    {
      id: "team",
      name: "팀"
    }
  ],
  status: [
    {
      id: "in_progress",
      name: "진행 중"
    },
    {
      id: "completed",
      name: "완료"
    },
    {
      id: "on_hold",
      name: "보류"
    }
  ],
  technology: [
    {
      id: "TypeScript",
      name: "TypeScript"
    },
    {
      id: "React",
      name: "React"
    }
  ]
};

export function listProjectsFixture(q: ProjectQuery = {}): ProjectList {
  const filter = (omit?: keyof typeof options) => projects.filter((project) =>
    searchMatches(q.search, [project.title, project.summary]) &&
    (omit === "participation" || matches(q.participation, project.participation ? [project.participation] : [])) &&
    (omit === "status" || matches(q.status, project.status ? [project.status] : [])) &&
    (omit === "technology" || matches(q.technology, project.technologies))
  );
  const items = [...filter()].sort((a, b) => {
    if (q.sort === "recent") {
      const aStart = a.period.start?.value;
      const bStart = b.period.start?.value;
      if (!aStart && !bStart) return a.publicId.localeCompare(b.publicId);
      if (!aStart) return 1;
      if (!bStart) return -1;
      return bStart.localeCompare(aStart) || a.publicId.localeCompare(b.publicId);
    }
    if (q.sort === "published") {
      if (!a.publishedAt) return b.publishedAt ? 1 : a.publicId.localeCompare(b.publicId);
      if (!b.publishedAt) return -1;
      return b.publishedAt.localeCompare(a.publishedAt);
    }
    return a.order - b.order;
  });
  return {
    items: LIST_ENDINGS.projects.kind === "all" ? items : [],
    total: items.length,
    categoryCounts: {
      participation: counts(
        options.participation, filter("participation"), p => p.participation ? [p.participation] : []
      ),
      status: counts(options.status, filter("status"), p => p.status ? [p.status] : []),
      technology: counts(options.technology, filter("technology"), p => p.technologies)
    }
  };
}
