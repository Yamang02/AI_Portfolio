import { LIST_ENDINGS } from "@/entities/common";
import type { Teaching, TeachingList, TeachingQuery, TeachingSummary } from "../model";
import { counts, matches, paginateCumulative, searchMatches } from "@/shared/lib/list-query";
const month = (value: string) => ({
  value,
  precision: "month" as const
});

export const teachings: readonly Teaching[] = [
  // Multiple organizations; Teaching linked to multiple Events; bidirectional Related Content.
  {
    publicId: "workshop",
    title: "기록 워크숍",
    type: {
      id: "workshop",
      name: "워크숍"
    },
    period: {
      start: month("2024-03"),
      end: month("2024-05")
    },
    organizations: [
      {
        id: "library",
        name: "가상 도서관"
      },
      {
        id: "center",
        name: "가상 배움터"
      }
    ],
    roles: ["강사"],
    performance: {
      count: 3,
      hours: 6
    },
    description: "기록을 함께 살펴봅니다.",
    sessions: [
      {
        date: {
          value: "2024-03-10",
          precision: "day"
        },
        topic: "기록",
        minutes: 120,
        resources: []
      }
    ],
    resources: [],
    topics: ["설계"],
    technologies: ["TypeScript"],
    events: [
      {
        id: "spring",
        name: "봄 행사"
      },
      {
        id: "autumn",
        name: "가을 행사"
      }
    ],
    related: [
      {
        kind: "project",
        publicId: "archive",
        title: "기록 아카이브"
      },
      {
        kind: "writing",
        publicId: "archive-story",
        title: "아카이브 만들기"
      }
    ]
  },
  // Unrecorded performance; year-only date; empty optional area.
  {
    publicId: "mentoring",
    title: "작은 멘토링",
    type: {
      id: "mentoring",
      name: "멘토링"
    },
    period: {
      start: {
        value: "2022",
        precision: "year"
      }
    },
    organizations: [
      {
        id: "center",
        name: "가상 배움터"
      }
    ],
    roles: ["멘토"],
    performance: {},
    sessions: [],
    resources: [],
    topics: [],
    technologies: [],
    events: [],
    related: []
  },
  {
    publicId: "teaching-many-sessions",
    title: "열두 회차 워크숍",
    type: { id: "workshop", name: "워크숍" },
    period: { start: month("2023-03"), end: month("2023-06") },
    organizations: [{ id: "library", name: "가상 도서관" }],
    roles: ["강사"],
    performance: { count: 12, hours: 24 },
    description: "회차별 실습과 기록으로 구성한 워크숍입니다.",
    coverUrl: "/fixtures/archive-cover.svg",
    sessions: Array.from({ length: 12 }, (_, index) => ({
      date: { value: `2023-${String(Math.floor(index / 4) + 3).padStart(2, "0")}-${String((index % 4) * 7 + 3).padStart(2, "0")}`, precision: "day" as const },
      topic: `워크숍 주제 ${index + 1}`,
      summary: index % 2 === 0 ? `실습과 기록 ${index + 1}` : undefined,
      minutes: 120,
      ...(index % 3 === 0 ? { content: `회차 ${index + 1}의 실습 내용입니다.` } : {}),
      ...(index % 4 === 0 ? { result: `회차 ${index + 1}의 결과입니다.` } : {}),
      resources: [],
    })),
    resources: [],
    topics: ["설계", "기록", "진행", "협업"],
    technologies: ["Google Docs", "Miro"],
    events: [],
    related: [],
  },
  ...Array.from({ length: 27 }, (_, index): Teaching => ({
    publicId: `teaching-example-${index + 1}`,
    title: `가상 교육 ${index + 1}`,
    type: index % 2 === 0 ? {
      id: "course",
      name: "강좌"
    } : {
      id: "lecture",
      name: "특강"
    },
    period: {
      start: month(`${2009 + index}-04`),
      end: month(`${2009 + index}-05`)
    },
    organizations: index === 1 ? [] : [
      {
        id: "library",
        name: "가상 도서관"
      }
    ],
    roles: [index % 2 === 0 ? "강사" : "멘토"],
    performance: {},
    sessions: [],
    resources: [],
    topics: index % 4 === 0 ? ["설계", "기록", "진행", "협업"] : index % 3 === 0 ? ["진행"] : [],
    technologies: [],
    events: [],
    related: [],
  })),
];

export const teachingSummary: TeachingSummary = {
  count: 3,
  hours: 6,
  organizationCount: 2,
  organizations: [
    {
      id: "library",
      name: "가상 도서관"
    }
  ],
  types: [
    {
      id: "workshop",
      name: "워크숍"
    },
    {
      id: "mentoring",
      name: "멘토링"
    },
    {
      id: "course",
      name: "강좌"
    },
    {
      id: "lecture",
      name: "특강"
    }
  ],
  calculatedAt: "2024-06-01"
};
const options = {
  type: [
    {
      id: "course",
      name: "강좌"
    },
    {
      id: "lecture",
      name: "특강"
    },
    {
      id: "workshop",
      name: "워크숍"
    },
    {
      id: "mentoring",
      name: "멘토링"
    },
    {
      id: "tutoring",
      name: "개인 지도"
    }
  ],
  year: [
    {
      id: "2024",
      name: "2024"
    },
    {
      id: "2022",
      name: "2022"
    },
    ...Array.from({ length: 13 }, (_, index) => ({
      id: String(2021 - index),
      name: String(2021 - index)
    }))
  ],
  organization: [
    {
      id: "library",
      name: "가상 도서관"
    },
    {
      id: "center",
      name: "가상 배움터"
    }
  ],
  role: [
    {
      id: "강사",
      name: "강사"
    },
    {
      id: "멘토",
      name: "멘토"
    }
  ]
};

export function listTeachingFixture(q: TeachingQuery = {}): TeachingList {
  const values = {
    type: (t: Teaching) => [t.type.id],
    year: (t: Teaching) => t.period.start ? [t.period.start.value.slice(0, 4)] : [],
    organization: (t: Teaching) => t.organizations.map(o => o.id),
    role: (t: Teaching) => t.roles
  };
  const filter = (omit?: keyof typeof options) => teachings.filter((teaching) =>
    searchMatches(q.search, [teaching.title, ...teaching.organizations.map((organization) => organization.name)]) &&
    (Object.keys(options) as (keyof typeof options)[])
      .every((key) => key === omit || matches(q[key], values[key](teaching)))
  );
  const items = [...filter()].sort((a, b) => {
    const left = a.period.start?.value;
    const right = b.period.start?.value;
    if (!left || !right) return left ? -1 : right ? 1 : 0;
    return q.sort === "oldest" ? left.localeCompare(right) : right.localeCompare(left);
  });
  return {
    items: paginateCumulative(items, q.page, LIST_ENDINGS.teaching.size),
    total: items.length,
    summary: teachingSummary,
    categoryCounts: {
      type: counts(options.type, filter("type"), values.type),
      year: counts(options.year, filter("year"), values.year),
      organization: counts(options.organization, filter("organization"), values.organization),
      role: counts(options.role, filter("role"), values.role)
    }
  };
}
