import type { Activity } from "../model";

export const activities: readonly Activity[] = [
  // Unrecorded performance; bidirectional Related Content with Project and Writing.
  {
    publicId: "community",
    title: "기록 모임",
    type: {
      id: "community",
      name: "모임"
    },
    period: {
      start: {
        value: "2024-03",
        precision: "month"
      },
      end: {
        value: "2024-05",
        precision: "month"
      }
    },
    organizations: [
      {
        id: "library",
        name: "가상 도서관"
      }
    ],
    roles: ["운영"],
    performance: {},
    coverUrl: "/fixtures/archive-cover.svg",
    sessions: [],
    resources: [],
    events: [
      {
        id: "spring",
        name: "봄 행사"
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
  // Empty optional area.
  {
    publicId: "reading",
    title: "가상 독서 모임",
    type: {
      id: "community",
      name: "모임"
    },
    period: {
      start: {
        value: "2020",
        precision: "year"
      }
    },
    organizations: [],
    roles: [],
    performance: {},
    sessions: [],
    resources: [],
    events: [],
    related: []
  }
];
