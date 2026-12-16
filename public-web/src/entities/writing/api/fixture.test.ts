import { describe, expect, it } from "vitest";
import { listWritingFixture } from "./fixture";

describe("writing list", () => {
  it("uses Series order and combines OR and AND filters with zero counts", () => {
    expect(listWritingFixture({ series: "building" }).items.map((item) => item.publicId))
      .toEqual(["archive-story", "note", "essay"]);
    const result = listWritingFixture({ series: "building", type: ["note", "article"], year: ["2023"] });
    expect(result.items.map((item) => item.publicId)).toEqual(["note"]);
    expect(result.categoryCounts.type?.find((item) => item.id === "article")?.count).toBe(0);
    expect(listWritingFixture({ search: "소박한" }).items[0]?.publicId).toBe("essay");
  });
  it("returns accumulated pages from the real fixture", () => {
    expect(listWritingFixture({ page: 1 }).items).toHaveLength(12);
    expect(listWritingFixture({ page: 2 }).items).toHaveLength(15);
  });
});
