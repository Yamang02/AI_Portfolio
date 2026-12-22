import { describe, expect, it } from "vitest";
import {
  mapApiCategoryCounts,
  mapApiContentReference,
  mapApiLink,
  mapApiNamedReference,
  mapApiPeriod,
  mapApiPerformance,
  mapApiRelatedContent,
  mapApiSession,
} from "./mapping";

describe("common Public API projections", () => {
  it("maps optional period dates without inventing a missing start", () => {
    expect(mapApiPeriod({ end: { value: "2020-06", precision: "month" } }))
      .toEqual({ end: { value: "2020-06", precision: "month" } });
    expect(mapApiPeriod(undefined)).toBeUndefined();
  });

  it("supplies a safe display label when an API link omits one", () => {
    expect(mapApiLink({ url: "https://www.example.org/resources" }))
      .toEqual({ label: "example.org", url: "https://www.example.org/resources" });
    expect(mapApiLink({ label: "  Portfolio  ", url: "https://example.org" }))
      .toEqual({ label: "Portfolio", url: "https://example.org" });
  });

  it("maps generated references, facets, performance, relations and sessions to common view types", () => {
    expect(mapApiNamedReference({ id: "8", name: "Public Org" })).toEqual({ id: "8", name: "Public Org" });
    expect(mapApiContentReference({ publicId: "event-id", title: "Event" }))
      .toEqual({ id: "event-id", name: "Event" });
    expect(mapApiCategoryCounts({ type: [{ id: "8", name: "Public Org", count: 0 }] }))
      .toEqual({ type: [{ id: "8", name: "Public Org", count: 0 }] });
    expect(mapApiPerformance({ count: 0, hours: 0 })).toEqual({ count: 0, hours: 0 });
    expect(mapApiRelatedContent({ kind: "project", publicId: "project-id", title: "Project" }))
      .toEqual({ kind: "project", publicId: "project-id", title: "Project" });
    expect(mapApiSession({
      date: { value: "2020", precision: "year" },
      topic: "Topic",
      resources: [{ url: "https://example.org/resource" }],
    })).toEqual({
      date: { value: "2020", precision: "year" },
      topic: "Topic",
      resources: [{ label: "example.org", url: "https://example.org/resource" }],
    });
  });
});
