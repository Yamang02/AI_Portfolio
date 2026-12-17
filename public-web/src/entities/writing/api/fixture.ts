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
    technologies: ["TypeScript"],
    tags: ["기록"],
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
    tags: ["기록"],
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
    tags: [],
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
    title: `가상 글 ${index + 1}`,
    body: "가상의 본문입니다.",
    publishedAt: `${2010 + index}-08-01`,
    technologies: index % 2 === 0 ? ["React"] : [],
    tags: index % 2 === 0 ? ["개발"] : [],
    series: [],
    related: [],
  })),
];
const options = {
  type: [
    {
      id: "article",
      name: "글"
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
  ]
};

export function listWritingFixture(q: WritingQuery = {}): WritingList {
  const values = {
    type: (w: Writing) => [w.type],
    series: (w: Writing) => w.series.map(s => s.publicId),
    year: (w: Writing) => [w.publishedAt.slice(0, 4)],
    technology: (w: Writing) => w.technologies,
    tag: (w: Writing) => w.tags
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
      tag: counts(options.tag, filter("tag"), values.tag)
    }
  };
}
