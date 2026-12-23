import type { Event } from "../model";
const period = {
  start: {
    value: "2024-03",
    precision: "month" as const
  },
  end: {
    value: "2024-05",
    precision: "month" as const
  }
};

export const events: readonly Event[] = [
  {
    publicId: "spring",
    title: "봄 행사",
    period,
    organizations: [
      {
        id: "library",
        name: "가상 도서관"
      }
    ],
    description: "가상의 기록 행사",
    activities: [
      {
        kind: "teaching",
        publicId: "workshop",
        title: "기록 워크숍",
        period,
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
        roles: ["강사"]
      },
      {
        kind: "activity",
        publicId: "community",
        title: "기록 모임",
        period,
        organizations: [
          {
            id: "library",
            name: "가상 도서관"
          }
        ],
        roles: ["운영"]
      }
    ],
    relatedEvents: [
      {
        id: "autumn",
        name: "가을 행사"
      }
    ]
  },
  {
    publicId: "autumn",
    title: "가을 행사",
    period: {
      start: {
        value: "2024-10",
        precision: "month"
      }
    },
    organizations: [],
    activities: [
      {
        kind: "teaching",
        publicId: "workshop",
        title: "기록 워크숍",
        period,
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
        roles: ["강사"]
      }
    ],
    relatedEvents: [
      {
        id: "spring",
        name: "봄 행사"
      }
    ]
  }
];
