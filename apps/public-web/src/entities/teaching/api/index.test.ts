import { beforeEach, describe, expect, it, vi } from "vitest";

const { get, mode } = vi.hoisted(() => ({ get: vi.fn(), mode: vi.fn(() => "api") }));
vi.mock("server-only", () => ({}));
vi.mock("@/shared/config", () => ({ getDataMode: mode }));
vi.mock("@/shared/api", async () => {
  const actual = await vi.importActual<typeof import("@/shared/api")>("@/shared/api");
  return { ...actual, createPublicApiClient: () => ({ GET: get }) };
});

import { getTeaching, getTeachingStatistics, loadTeachingList } from "./index";

function apiResult(status: number, data: unknown) {
  return { data, response: new Response(null, { status }) };
}

const rows = ["teaching-a", "teaching-b"].map((publicId) => ({
  publicId, title: publicId, type: { id: "workshop", name: "워크숍" },
  period: { end: { value: "2024-06", precision: "month" as const } },
  organizations: [], roles: [], performance: { count: 0 }, topics: [], technologies: [], events: [], resources: [],
}));
const categories = { type: [{ id: "workshop", name: "워크숍", count: 2 }], year: [], organization: [], role: [] };

describe("Teaching API adapter", () => {
  beforeEach(() => get.mockReset());

  it("loads metadata, clamps a huge More page, maps optional summary dates and uses an independent statistics route", async () => {
    get.mockImplementation(async (path: string, options?: { params?: { query?: { offset?: number; limit?: number } } }) => {
      const query = options?.params?.query;
      if (path?.endsWith("/statistics")) {
        return apiResult(200, { code: "SUCCESS", data: {
          calculatedAt: "2024-06-01T00:00:00.000Z", organizationCount: 0,
          organizations: [], types: [], count: 0,
        } });
      }
      const offset = query?.offset ?? 0;
      const limit = query?.limit ?? 1;
      const selected = rows.slice(offset, offset + limit);
      return apiResult(200, { code: "SUCCESS", data: {
        items: selected, total: rows.length, offset, limit, categoryCounts: categories,
      } });
    });

    const result = await loadTeachingList({ page: "100000" });
    expect(result.query.page).toBe(1);
    expect(result.list.items).toHaveLength(2);
    expect(result.list.items[0]?.period).toEqual({ end: { value: "2024-06", precision: "month" } });
    expect(result.overallTotal).toBe(2);
    expect(get.mock.calls.filter(([path]) => path === "/api/v1/teachings")).toHaveLength(2);
    expect(get.mock.calls.some(([path]) => path === "/api/v1/teachings/statistics")).toBe(true);
  });

  it("maps detail 404 to missing but propagates non-404 API failures", async () => {
    get.mockResolvedValueOnce(apiResult(404, { code: "NOT_FOUND", data: null, message: "Not found" }));
    await expect(getTeaching("hidden-teaching")).resolves.toBeNull();
    get.mockResolvedValueOnce(apiResult(429, { code: "TOO_MANY_REQUESTS", data: null, message: "Slow down" }));
    await expect(getTeaching("teaching-a")).rejects.toMatchObject({ status: 429 });
    get.mockResolvedValueOnce(apiResult(400, { code: "VALIDATION_ERROR", data: null, message: "Invalid" }));
    await expect(getTeaching("teaching-a")).rejects.toMatchObject({ status: 400 });
    get.mockResolvedValueOnce(apiResult(503, { code: "SERVICE_UNAVAILABLE", data: null, message: "Unavailable" }));
    await expect(getTeaching("teaching-a")).rejects.toMatchObject({ status: 503 });
    get.mockRejectedValueOnce(new Error("network down"));
    await expect(getTeaching("teaching-a")).rejects.toThrow(/could not be reached/i);
  });

  it("keeps list and statistics API failures as errors without switching to fixtures", async () => {
    for (const status of [400, 404, 429, 503]) {
      get.mockResolvedValueOnce(apiResult(status, { code: "ERROR", data: null, message: "API failure" }));
      await expect(loadTeachingList({})).rejects.toBeTruthy();
    }
    get.mockRejectedValueOnce(new Error("network down"));
    await expect(loadTeachingList({})).rejects.toThrow(/could not be reached/i);
    for (const status of [400, 404, 429, 503]) {
      get.mockResolvedValueOnce(apiResult(status, { code: "ERROR", data: null, message: "API failure" }));
      await expect(getTeachingStatistics()).rejects.toBeTruthy();
    }
    get.mockRejectedValueOnce(new Error("network down"));
    await expect(getTeachingStatistics()).rejects.toThrow(/could not be reached/i);
  });

  it("caps a cumulative page at ten data requests plus one metadata request", async () => {
    const manyRows = Array.from({ length: 1000 }, (_, index) => ({
      ...rows[0]!, publicId: `teaching-${index}`,
    }));
    get.mockImplementation(async (path: string, options?: { params?: { query?: { offset?: number; limit?: number } } }) => {
      const query = options?.params?.query;
      if (path?.endsWith("/statistics")) {
        return apiResult(200, { code: "SUCCESS", data: {
          calculatedAt: "2024-06-01T00:00:00.000Z", organizationCount: 0, organizations: [], types: [],
        } });
      }
      const offset = query?.offset ?? 0;
      const limit = query?.limit ?? 1;
      return apiResult(200, { code: "SUCCESS", data: {
        items: manyRows.slice(offset, offset + limit), total: manyRows.length, offset, limit, categoryCounts: categories,
      } });
    });
    const result = await loadTeachingList({ page: "41" });
    expect(result.list.items).toHaveLength(984);
    expect(get.mock.calls.filter(([path]) => path === "/api/v1/teachings")).toHaveLength(11);
  });

  it("fails with a controlled error when the total changes during cumulative pagination", async () => {
    get.mockImplementation(async (path: string, options?: { params?: { query?: { offset?: number; limit?: number } } }) => {
      const query = options?.params?.query;
      if (path?.endsWith("/statistics")) {
        return apiResult(200, { code: "SUCCESS", data: {
          calculatedAt: "2024-06-01T00:00:00.000Z", organizationCount: 0, organizations: [], types: [],
        } });
      }
      const offset = query?.offset ?? 0;
      const limit = query?.limit ?? 1;
      const total = offset === 100 ? 201 : 200;
      return apiResult(200, { code: "SUCCESS", data: {
        items: Array.from({ length: Math.min(limit, total - offset) }, (_, index) => ({
          ...rows[0]!, publicId: `teaching-${offset + index}`,
        })),
        total, offset, limit, categoryCounts: categories,
      } });
    });
    await expect(loadTeachingList({ page: "5" })).rejects.toMatchObject({ code: "TOTAL_CHANGED" });
  });
});
