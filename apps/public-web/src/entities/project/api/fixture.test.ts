import { describe, expect, it } from "vitest";
import { listProjectsFixture } from "./fixture";

describe("project list", () => {
  it("combines OR within a group and AND between groups", () => {
    const result = listProjectsFixture({
      search: "아카이브",
      participation: ["team", "individual"],
      technology: ["React"],
    });
    expect(result.items.map((item) => item.publicId)).toEqual(["archive"]);
    expect(result.categoryCounts.participation?.find((item) => item.id === "individual")?.count).toBe(0);
    expect(result.categoryCounts.status?.find((item) => item.id === "on_hold")?.count).toBe(0);
  });
  it("returns every matching project regardless of page", () => {
    expect(listProjectsFixture({ page: 1 }).items).toHaveLength(15);
    expect(listProjectsFixture({ page: 2 }).items).toHaveLength(15);
  });
});
