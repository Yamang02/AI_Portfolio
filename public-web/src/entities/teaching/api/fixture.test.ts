import { describe, expect, it } from "vitest";
import { listTeachingFixture } from "./fixture";

describe("teaching list", () => {
  it("applies OR and AND while keeping zero counts and the overall summary", () => {
    const result = listTeachingFixture({
      type: ["workshop", "mentoring"],
      organization: ["center"],
      role: ["강사", "멘토"],
    });
    expect(result.total).toBe(2);
    expect(result.categoryCounts.type?.find((item) => item.id === "course")?.count).toBe(0);
    expect(result.summary.organizationCount).toBe(2);
  });
  it("returns accumulated pages from the real fixture", () => {
    expect(listTeachingFixture({ page: 1 }).items).toHaveLength(12);
    expect(listTeachingFixture({ page: 2 }).items).toHaveLength(15);
  });
});
