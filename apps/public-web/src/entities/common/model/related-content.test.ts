import { describe, expect, it } from "vitest";
import { relatedContentHref, sortRelatedContent } from "./index";
import type { RelatedContent } from "./index";

describe("related content ordering", () => {
  it("orders project, writing, then the event group stably", () => {
    const relations: readonly RelatedContent[] = [
      { kind: "activity", publicId: "a-1", title: "활동" },
      { kind: "writing", publicId: "w-1", title: "글" },
      { kind: "teaching", publicId: "t-1", title: "교육" },
      { kind: "project", publicId: "p-1", title: "프로젝트" },
      { kind: "event", publicId: "e-1", title: "행사" },
      { kind: "project", publicId: "p-2", title: "다른 프로젝트" },
    ];
    expect(sortRelatedContent(relations).map((item) => item.publicId))
      .toEqual(["p-1", "p-2", "w-1", "e-1", "t-1", "a-1"]);
  });

  it("builds detail hrefs per kind", () => {
    expect(relatedContentHref({ kind: "project", publicId: "p 1", title: "프로젝트" })).toBe("/projects/p%201");
    expect(relatedContentHref({ kind: "writing", publicId: "w-1", title: "글" })).toBe("/writing/w-1");
    expect(relatedContentHref({ kind: "event", publicId: "e-1", title: "행사" })).toBe("/events/e-1");
    expect(relatedContentHref({ kind: "teaching", publicId: "t-1", title: "교육" })).toBe("/teaching/t-1");
    expect(relatedContentHref({ kind: "activity", publicId: "a-1", title: "활동" })).toBe("/activities/a-1");
  });
});
