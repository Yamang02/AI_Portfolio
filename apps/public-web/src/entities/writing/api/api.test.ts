import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getWriting, listWriting } from "./index";

const success = (data: unknown) => new Response(JSON.stringify({ code: "SUCCESS", data }), {
  status: 200,
  headers: { "content-type": "application/json" },
});

const writing = {
  publicId: "w-1",
  type: "note",
  title: "메모",
  excerpt: "앞부분",
  publishedAt: "2024-05-01T12:30:00.000Z",
  technologies: [{ id: "technology-9", name: "TypeScript" }],
  tags: [{ id: "tag-3", name: "기록" }],
  series: [{ publicId: "s-1", title: "Series", order: 2 }],
};

function useApiFetch(handler: (request: Request) => Response | Promise<Response>) {
  vi.stubEnv("PUBLIC_WEB_DATA_ADAPTER", "api");
  vi.stubEnv("PUBLIC_API_BASE_URL", "https://api.example.test");
  vi.stubGlobal("fetch", vi.fn(handler));
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Writing API adapter", () => {
  it("maps legacy list and detail content without inventing a publication date", async () => {
    const legacy = Object.fromEntries(Object.entries(writing).filter(([key]) => key !== "publishedAt"));
    useApiFetch((request) => new URL(request.url).pathname.endsWith("/writings")
      ? success({ items: [legacy], total: 1, offset: 0, limit: 12, categoryCounts: {} })
      : success({ ...legacy, body: "Legacy body", related: [] }));
    const result = await listWriting();
    expect(result.items[0]?.publicId).toBe(writing.publicId);
    expect(result.items[0]).not.toHaveProperty("publishedAt");
    expect(await getWriting(writing.publicId)).not.toHaveProperty("publishedAt");
  });

  it("maps a clamped page, ID filters, excerpts and facet counts", async () => {
    const requests: URL[] = [];
    useApiFetch((request) => {
      const url = new URL(request.url);
      requests.push(url);
      const offset = Number(url.searchParams.get("offset"));
      const limit = Number(url.searchParams.get("limit"));
      const items = Array.from({ length: Math.min(limit, 25 - offset) }, (_, index) => ({
        ...writing,
        publicId: `w-${offset + index}`,
      }));
      return success({
        items,
        total: 25,
        offset,
        limit,
        categoryCounts: {
          type: [{ id: "note", name: "메모", count: 1 }, { id: "article", name: "글", count: 0 }],
          series: [{ id: "s-1", name: "Series", count: 1 }],
          year: [{ id: "2024", name: "2024", count: 1 }],
          technology: [{ id: "technology-9", name: "TypeScript", count: 1 }],
          tag: [{ id: "tag-3", name: "기록", count: 1 }],
        },
      });
    });

    const result = await listWriting({
      page: 99,
      search: "메모",
      series: "s-1",
      type: ["note"],
      technology: ["technology-9"],
      tag: ["tag-3"],
      year: ["2024"],
      sort: "oldest",
    });
    expect(result).toMatchObject({
      page: 3,
      pageCount: 3,
      total: 25,
      items: [{ excerpt: "앞부분", publishedAt: "2024-05-01", technologyIds: ["technology-9"], tagIds: ["tag-3"] }],
    });
    expect(requests).toHaveLength(2);
    expect(requests[0]?.searchParams.getAll("technologyIds")).toEqual(["technology-9"]);
    expect(requests[0]?.searchParams.getAll("tagIds")).toEqual(["tag-3"]);
    expect(requests[0]?.searchParams.get("seriesId")).toBe("s-1");
    expect(requests[0]?.searchParams.get("sortOrder")).toBe("asc");
    expect(result.categoryCounts.type?.find((item) => item.id === "article")?.count).toBe(0);
  });

  it("maps detail Markdown, relation and not-found separately", async () => {
    useApiFetch((request) => {
      if (new URL(request.url).pathname.endsWith("/missing")) {
        return new Response(JSON.stringify({ code: "NOT_FOUND", data: null, message: "Missing" }), {
          status: 404,
          headers: { "content-type": "application/json" },
        });
      }
      return success({ ...writing, body: "## 본문", related: [{ kind: "project", publicId: "p-1", title: "Project" }] });
    });
    expect(await getWriting("w-1")).toMatchObject({
      body: "## 본문",
      related: [{ kind: "project", publicId: "p-1" }],
      series: [{ publicId: "s-1", order: 2 }],
    });
    expect(await getWriting("missing")).toBeNull();
  });

  it.each([
    [400, "VALIDATION_ERROR"],
    [429, "TOO_MANY_REQUESTS"],
    [503, "SERVICE_UNAVAILABLE"],
  ] as const)("propagates API status %i without fixture fallback", async (status, code) => {
    useApiFetch(() => new Response(JSON.stringify({ code, data: null, message: "Failed" }), {
      status,
      headers: { "content-type": "application/json" },
    }));
    await expect(listWriting()).rejects.toMatchObject({ status });
    await expect(getWriting("w-1")).rejects.toMatchObject({ status });
  });

  it("propagates network failures", async () => {
    useApiFetch(async () => { throw new TypeError("offline"); });
    await expect(getWriting("w-1")).rejects.toMatchObject({ kind: "network" });
    await expect(listWriting()).rejects.toMatchObject({ kind: "network" });
  });
});
