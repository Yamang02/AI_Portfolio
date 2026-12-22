import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { mapApiEvent } from "./mapping";

describe("Event API projection", () => {
  it("keeps activity periods optional and maps related events from the safe reference projection", () => {
    const event = mapApiEvent({
      publicId: "event-public", title: "공개 행사", organizations: [],
      activities: [{ kind: "teaching", publicId: "teaching-public", title: "공개 교육", roles: [], organizations: [] }],
      relatedEvents: [{ publicId: "related-public", title: "연관 행사" }],
    });
    expect(event.period).toEqual({});
    expect(event.activities[0]?.period).toEqual({});
    expect(event.relatedEvents).toEqual([{ id: "related-public", name: "연관 행사" }]);
  });
});
