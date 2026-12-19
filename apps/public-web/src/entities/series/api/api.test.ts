import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getSeries, listSeries } from "./index";

const success = (data: unknown) => new Response(JSON.stringify({ code: "SUCCESS", data }), {
  status: 200,
  headers: { "content-type": "application/json" },
});

function useApiFetch(handler: (request: Request) => Response | Promise<Response>) {
  vi.stubEnv("PUBLIC_WEB_DATA_ADAPTER", "api");
  vi.stubEnv("PUBLIC_API_BASE_URL", "https://api.example.test");
  vi.stubGlobal("fetch", vi.fn(handler));
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Series API adapter", () => {
  it("maps complete Series summaries within the bounded page budget", async () => {
    const requests: URL[] = [];
    useApiFetch((request) => {
      const url = new URL(request.url);
      requests.push(url);
      const offset = Number(url.searchParams.get("offset"));
      const limit = Number(url.searchParams.get("limit"));
      const items = Array.from({ length: Math.min(limit, 101 - offset) }, (_, index) => ({
        publicId: `s-${offset + index}`,
        title: "Series",
        writingCount: 2,
      }));
      return success({ items, total: 101, offset, limit, categoryCounts: {} });
    });
    const result = await listSeries();
    expect(result).toHaveLength(101);
    expect(result[0]).toEqual({ publicId: "s-0", title: "Series", writingCount: 2 });
    expect(requests).toHaveLength(2);
    expect(requests.every((url) => url.pathname.endsWith("/series"))).toBe(true);
  });

  it("maps detail member IDs and maps only detail 404 to null", async () => {
    useApiFetch((request) => new URL(request.url).pathname.endsWith("/missing")
      ? new Response(JSON.stringify({ code: "NOT_FOUND", data: null, message: "Missing" }), {
        status: 404,
        headers: { "content-type": "application/json" },
      })
      : success({ publicId: "s-1", title: "Series", writingCount: 2, writingIds: ["w-1", "w-2"] }));
    expect(await getSeries("s-1")).toEqual({
      publicId: "s-1",
      title: "Series",
      writingCount: 2,
      writingIds: ["w-1", "w-2"],
    });
    expect(await getSeries("missing")).toBeNull();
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
    await expect(listSeries()).rejects.toMatchObject({ status });
    await expect(getSeries("s-1")).rejects.toMatchObject({ status });
  });

  it("propagates network failures", async () => {
    useApiFetch(async () => { throw new TypeError("offline"); });
    await expect(getSeries("s-1")).rejects.toMatchObject({ kind: "network" });
    await expect(listSeries()).rejects.toMatchObject({ kind: "network" });
  });
});
