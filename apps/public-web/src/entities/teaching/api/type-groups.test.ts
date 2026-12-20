import { describe, expect, it } from "vitest";
import { expandTypeSelection, groupTeachingTypes, regroupCounts } from "./type-groups";

describe("teaching type groups", () => {
  const types = [
    { id: "1", name: "과정", count: 3 }, { id: "2", name: "강의", count: 3 }, { id: "3", name: "워크숍", count: 1 },
    { id: "4", name: "멘토링", count: 6 }, { id: "5", name: "튜터링", count: 1 }, { id: "6", name: "코칭", count: 1 },
    { id: "7", name: "심사", count: 1 }, { id: "8", name: "기타", count: 2 },
  ];

  it("folds seven stored types into three groups and keeps an unknown type on its own", () => {
    const groups = groupTeachingTypes(types);
    expect(groups.options).toEqual([
      { id: "lecture", name: "강의", count: 4 }, { id: "course", name: "과정", count: 3 },
      { id: "mentoring", name: "멘토링", count: 9 }, { id: "8", name: "기타", count: 2 },
    ]);
    expect(expandTypeSelection(["mentoring", "8"], groups)).toEqual(["4", "5", "6", "7", "8"]);
  });

  it("recounts a filtered list under the same groups", () => {
    const groups = groupTeachingTypes(types);
    expect(regroupCounts([{ id: "2", name: "강의", count: 1 }], groups).map((item) => item.count)).toEqual([1, 0, 0, 0]);
  });
});
