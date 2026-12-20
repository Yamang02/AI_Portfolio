import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getProject, listFeaturedProjects, listFeaturedProjectsOrEmpty, listProjectMetadata, listProjects } from "./index";

const success = (data: unknown) => new Response(JSON.stringify({ code: "SUCCESS", data }), {
  status: 200,
  headers: { "content-type": "application/json" },
});

const project = {
  publicId: "p-1",
  title: "Project",
  summary: "Summary",
  coverUrl: "https://cdn.example.test/cover.png",
  participation: "team",
  status: "completed",
  period: { end: { value: "2024-03", precision: "month" } },
  roles: ["개발"],
  technologies: [{ id: "technology-7", name: "TypeScript" }],
  publishedAt: "2024-04-01T00:00:00.000Z",
  order: 4,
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

describe("Featured projects", () => {
  it("maps featured projects in API order and keeps at most three", async () => {
    const items = ["a", "b", "c", "d"].map((publicId, order) => ({ ...project, publicId, order }));
    useApiFetch((request) => {
      expect(new URL(request.url).pathname).toBe("/api/v1/projects/featured");
      return success({ items });
    });
    expect((await listFeaturedProjects()).map((item) => item.publicId)).toEqual(["a", "b", "c"]);
  });

  it("hides the section instead of failing the page when the API errors", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    useApiFetch(() => new Response(JSON.stringify({ code: "NOT_FOUND", message: "Resource not found.", data: null }), {
      status: 404,
      headers: { "content-type": "application/json" },
    }));
    await expect(listFeaturedProjects()).rejects.toThrow();
    expect(await listFeaturedProjectsOrEmpty()).toEqual([]);
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });
});

describe("Project API adapter", () => {
  it("keeps legacy published content without inventing a publication date", async () => {
    const legacy = Object.fromEntries(Object.entries(project).filter(([key]) => key !== "publishedAt"));
    useApiFetch(() => success({ ...legacy, links: [], related: [] }));
    const result = await getProject(project.publicId);
    expect(result?.publicId).toBe(project.publicId);
    expect(result).not.toHaveProperty("publishedAt");
  });

  it("maps all project pages, ID facets, optional periods and query parameters", async () => {
    const requests: URL[] = [];
    useApiFetch((request) => {
      const url = new URL(request.url);
      requests.push(url);
      const offset = Number(url.searchParams.get("offset"));
      const limit = Number(url.searchParams.get("limit"));
      return success({
        items: offset === 0 ? [project] : [],
        total: 1,
        offset,
        limit,
        categoryCounts: {
          participation: [{ id: "team", name: "팀", count: 1 }],
          status: [{ id: "completed", name: "완료", count: 1 }],
          technology: [{ id: "technology-7", name: "TypeScript", count: 1 }],
        },
      });
    });

    const result = await listProjects({
      search: "Project",
      participation: ["team"],
      technology: ["technology-7"],
      sort: "published",
    });
    expect(result).toMatchObject({
      total: 1,
      items: [{
        publicId: "p-1",
        period: { end: { value: "2024-03", precision: "month" } },
        technologies: ["TypeScript"],
        technologyIds: ["technology-7"],
      }],
      categoryCounts: { technology: [{ id: "technology-7", name: "TypeScript", count: 1 }] },
    });
    expect(requests).toHaveLength(1);
    expect(requests[0]?.searchParams.getAll("technologyIds")).toEqual(["technology-7"]);
    expect(requests[0]?.searchParams.get("sortBy")).toBe("publishedAt");
  });

  it.each([
    ["manual", "order", "asc"],
    ["recent", "startDate", "desc"],
    ["published", "publishedAt", "desc"],
  ] as const)("maps %s ordering to the API contract", async (sort, sortBy, sortOrder) => {
    let requestUrl: URL | undefined;
    useApiFetch((request) => {
      requestUrl = new URL(request.url);
      return success({ items: [], total: 0, offset: 0, limit: 100, categoryCounts: { participation: [], status: [], technology: [] } });
    });
    await listProjects({ sort });
    expect(requestUrl?.searchParams.get("sortBy")).toBe(sortBy);
    expect(requestUrl?.searchParams.get("sortOrder")).toBe(sortOrder);
  });

  it("uses a single metadata request, stays within the ten page budget, and maps detail 404s only", async () => {
    const requests: URL[] = [];
    useApiFetch((request) => {
      const url = new URL(request.url);
      requests.push(url);
      if (url.pathname.endsWith("/p-1")) return success({
        ...project,
        overview: "## Overview",
        contributions: "Contribution",
        links: [{ url: "https://example.test/repository" }],
        related: [{ kind: "writing", publicId: "w-1", title: "Writing" }],
      });
      const offset = Number(url.searchParams.get("offset"));
      const limit = Number(url.searchParams.get("limit"));
      if (offset === 0 && limit === 1) {
        return success({ items: [project], total: 201, offset: 0, limit: 1, categoryCounts: { participation: [], status: [], technology: [] } });
      }
      const items = Array.from({ length: Math.min(limit, 201 - offset) }, (_, index) => ({
        ...project,
        publicId: `p-${offset + index}`,
      }));
      return success({ items, total: 201, offset, limit, categoryCounts: { participation: [], status: [], technology: [] } });
    });

    expect((await listProjectMetadata()).total).toBe(201);
    const result = await listProjects();
    expect(result.items).toHaveLength(201);
    const listRequests = requests.filter((url) => url.pathname.endsWith("/projects"));
    expect(listRequests).toHaveLength(4);
    expect(listRequests.map((url) => [url.searchParams.get("offset"), url.searchParams.get("limit")]))
      .toEqual([["0", "1"], ["0", "100"], ["100", "100"], ["200", "1"]]);
    const detail = await getProject("p-1");
    expect(detail).toMatchObject({ links: [{ label: "example.test", url: "https://example.test/repository" }], related: [{ publicId: "w-1" }] });

    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ code: "NOT_FOUND", data: null, message: "Missing" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    })));
    const missing = await getProject("hidden");
    expect(missing).toBeNull();
    await expect(listProjects()).rejects.toMatchObject({ kind: "not-found" });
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
    await expect(listProjects()).rejects.toMatchObject({ status });
    await expect(getProject("p-1")).rejects.toMatchObject({ status });
  });

  it("propagates network failures", async () => {
    useApiFetch(async () => { throw new TypeError("offline"); });
    await expect(getProject("p-1")).rejects.toMatchObject({ kind: "network" });
    await expect(listProjects()).rejects.toMatchObject({ kind: "network" });
    await expect(listProjectMetadata()).rejects.toMatchObject({ kind: "network" });
  });
});
