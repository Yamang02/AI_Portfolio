import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { mapApiTeachingDetail, mapApiTeachingListItem, mapApiTeachingStatistics } from "./mapping";

const reference = { id: "17", name: "공개 기관" };

describe("Teaching API projections", () => {
  it("maps summary fields without introducing detail sessions and preserves missing period start", () => {
    expect(mapApiTeachingListItem({
      publicId: "teaching-public",
      title: "공개 교육",
      type: reference,
      period: { end: { value: "2024-06", precision: "month" } },
      organizations: [reference],
      roles: ["강사"],
      performance: { count: 0 },
      descriptionExcerpt: "목록 소개",
      topics: [reference],
      technologies: [],
      events: [{ publicId: "event-public", title: "공개 행사" }],
      resources: [{ url: "https://example.org/guide" }],
    })).toEqual({
      publicId: "teaching-public",
      title: "공개 교육",
      type: reference,
      period: { end: { value: "2024-06", precision: "month" } },
      organizations: [reference],
      roles: ["강사"],
      performance: { count: 0 },
      description: "목록 소개",
      topics: ["공개 기관"],
      technologies: [],
      events: [{ id: "event-public", name: "공개 행사" }],
      resources: [{ label: "example.org", url: "https://example.org/guide" }],
    });
  });

  it("maps detail sessions and the separate, filter independent statistics projection", () => {
    const detail = mapApiTeachingDetail({
      publicId: "teaching-public", title: "공개 교육", type: reference,
      period: {}, organizations: [reference], roles: [], performance: { count: 0, hours: 0 },
      sessions: [{ date: { value: "2024", precision: "year" }, topic: "주제", resources: [] }],
      resources: [], topics: [], technologies: [], events: [], related: [],
    });
    expect(detail.period).toEqual({});
    expect(detail.sessions).toHaveLength(1);
    expect(mapApiTeachingStatistics({
      calculatedAt: "2024-06-01T00:00:00.000Z", organizationCount: 1,
      organizations: [reference], types: [reference], count: 0,
    })).toEqual({
      calculatedAt: "2024-06-01T00:00:00.000Z", organizationCount: 1,
      organizations: [reference], types: [reference], count: 0,
    });
  });
});
