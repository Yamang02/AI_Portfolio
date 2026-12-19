import { describe, expect, it } from "vitest";
import { formatDate, formatPeriod } from "./index";
describe("precision-aware dates", () => {
  it("does not invent precision and formats points, ranges and ongoing periods", () => {
    const year = { value: "2020-01-01", precision: "year" } as const;
    const month = { value: "2021-03-01", precision: "month" } as const;
    expect(formatDate(year)).toBe("2020");
    expect(formatDate(month)).toBe("2021.03");
    expect(formatDate({ value: "2021-03-15", precision: "day" })).toBe("2021.03.15");
    expect(formatPeriod({ start: year })).toBe("2020");
    expect(formatPeriod({ start: year, end: month })).toBe("2020 – 2021.03");
    expect(formatPeriod({ start: month, ongoing: true })).toBe("2021.03 – 현재");
    expect(formatPeriod({ end: month })).toBe("2021.03");
    expect(formatPeriod({})).toBe("—");
  });
});
