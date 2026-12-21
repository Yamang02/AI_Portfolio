import { LIST_ENDINGS } from "@/entities/common";
import type { Writing, WritingList, WritingQuery } from "../model";
import { counts, matches, paginatePage, searchMatches } from "@/shared/lib/list-query";

export const writings: readonly Writing[] = [
  // No cover image; bidirectional Related Content; writing in multiple Series; Series first and last writing.
  {
    publicId: "archive-story",
    type: "article",
    title: "아카이브 만들기",
    summary: "작은 기록의 연결",
    body: "## 시작\n기록을 연결합니다.",
    publishedAt: "2024-05-01",
    kdcCode: "004.73",
    createdAt: "2024-04-20",
    updatedAt: "2024-05-02",
    technologies: ["TypeScript"],
    technologyIds: ["TypeScript"],
    tags: ["기록"],
    tagIds: ["기록"],
    series: [
      {
        publicId: "building",
        title: "만드는 과정",
        order: 1
      },
      {
        publicId: "notes",
        title: "기록 노트",
        order: 2
      }
    ],
    related: [
      {
        kind: "project",
        publicId: "archive",
        title: "기록 아카이브"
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
    ]
  },
  // Untitled Note; writing with no summary; heading-less writing; multiple Series; Series first writing.
  {
    publicId: "note",
    type: "note",
    body: "제목 없이 남기는 짧은 기록입니다.",
    publishedAt: "2023-02-01",
    technologies: [],
    technologyIds: [],
    tags: ["기록"],
    tagIds: ["기록"],
    series: [
      {
        publicId: "building",
        title: "만드는 과정",
        order: 2
      },
      {
        publicId: "notes",
        title: "기록 노트",
        order: 1
      }
    ],
    related: []
  },
  // Heading-less writing; Series last writing.
  {
    publicId: "essay",
    type: "essay",
    title: "느린 관찰",
    body: "소박한 관찰을 적습니다.",
    publishedAt: "2022-01-01",
    technologies: [],
    technologyIds: [],
    tags: [],
    tagIds: [],
    series: [
      {
        publicId: "building",
        title: "만드는 과정",
        order: 3
      }
    ],
    related: []
  },
  ...Array.from({ length: 24 }, (_, index): Writing => ({
    publicId: `writing-example-${index + 1}`,
    type: index % 2 === 0 ? "dev_log" : "essay",
    title: index === 0 ? "긴 제목을 가진 가상 개발 일지에서 한 줄 말줄임 동작을 확인하기 위한 긴 제목입니다. 화면 너비보다 긴 문장으로 제목 전체 접근성 이름을 확인합니다." : `가상 글 ${index + 1}`,
    summary: index === 0 ? "요약이 두 줄을 넘을 때 목록 행에서는 두 줄까지만 보이도록 확인하는 예시 문장입니다. 여러 문장을 이어 요약이 길어지는 경우를 만들고, 자세한 내용은 상세 화면에서 읽도록 합니다. 행의 제목과 요약이 길어도 다른 열의 정렬은 유지됩니다." : undefined,
    body: "가상의 본문입니다.",
    publishedAt: index === 0 ? '2025-08-01' : `${2010 + index}-08-01`,
    coverUrl: index === 0 ? '/fixtures/archive-cover.svg' : undefined,
    technologies: index % 2 === 0 ? ["React"] : [],
    technologyIds: index % 2 === 0 ? ["React"] : [],
    tags: index % 2 === 0 ? ["개발"] : [],
    tagIds: index % 2 === 0 ? ["개발"] : [],
    series: [],
    related: [],
  })),
];
const options = {
  type: [
    {
      id: "article",
      name: "기술 글"
    },
    {
      id: "dev_log",
      name: "개발 일지"
    },
    {
      id: "essay",
      name: "수필"
    },
    {
      id: "note",
      name: "메모"
    }
  ],
  series: [
    {
      id: "building",
      name: "만드는 과정"
    },
    {
      id: "notes",
      name: "기록 노트"
    }
  ],
  year: [
    {
      id: "2024",
      name: "2024"
    },
    {
      id: "2023",
      name: "2023"
    },
    {
      id: "2022",
      name: "2022"
    },
    ...Array.from({ length: 12 }, (_, index) => ({
      id: String(2021 - index),
      name: String(2021 - index)
    }))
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
  ],
  tag: [
    {
      id: "기록",
      name: "기록"
    },
    {
      id: "개발",
      name: "개발"
    }
  ],
  project: [
    {
      id: "archive",
      name: "기록 아카이브"
    }
  ]
};

export function listWritingFixture(q: WritingQuery = {}): WritingList {
  const values = {
    type: (w: Writing) => [w.type],
    series: (w: Writing) => w.series.map(s => s.publicId),
    year: (w: Writing) => w.publishedAt ? [w.publishedAt.slice(0, 4)] : [],
    technology: (w: Writing) => w.technologies,
    tag: (w: Writing) => w.tags,
    project: (w: Writing) => w.related.filter((item) => item.kind === "project").map((item) => item.publicId)
  };
  const filter = (omit?: keyof typeof options) => writings.filter((writing) =>
    searchMatches(q.search, [writing.title, writing.body]) &&
    (Object.keys(options) as (keyof typeof options)[]).every((key) => {
      const selected = key === "series" ? (q.series ? [q.series] : []) : q[key];
      return key === omit || matches(selected, values[key](writing));
    })
  );
  const items = [...filter()].sort((a, b) => {
    if (q.series) {
      return (a.series.find((s) => s.publicId === q.series)?.order ?? 0) -
        (b.series.find((s) => s.publicId === q.series)?.order ?? 0);
    }
    if (!a.publishedAt) return b.publishedAt ? 1 : a.publicId.localeCompare(b.publicId);
    if (!b.publishedAt) return -1;
    return q.sort === "oldest"
      ? a.publishedAt.localeCompare(b.publishedAt)
      : b.publishedAt.localeCompare(a.publishedAt);
  });
  const page = paginatePage(items, q.page, LIST_ENDINGS.writing.size);
  return {
    ...page,
    total: items.length,
    categoryCounts: {
      type: counts(options.type, filter("type"), values.type),
      series: counts(options.series, filter("series"), values.series),
      year: counts(options.year, filter("year"), values.year),
      technology: counts(options.technology, filter("technology"), values.technology),
      tag: counts(options.tag, filter("tag"), values.tag),
      project: counts(options.project, filter("project"), values.project)
    }
  };
}
