import { beforeEach, describe, expect, it, vi } from "vitest";

const { get, mode } = vi.hoisted(() => ({ get: vi.fn(), mode: vi.fn(() => "api") }));
vi.mock("server-only", () => ({}));
vi.mock("@/shared/config", () => ({ getDataMode: mode }));
vi.mock("@/shared/api", async () => {
  const actual = await vi.importActual<typeof import("@/shared/api")>("@/shared/api");
  return { ...actual, createPublicApiClient: () => ({ GET: get }) };
});

import { getResumePage, getTeachingRepresentativeOrganizations } from "./index";

function apiResult(status: number, body: unknown) {
  return { data: body, response: new Response(null, { status }) };
}

const resumeBody = {
  code: "SUCCESS",
  data: {
    name: "Public Name",
    headline: "Public headline",
    summary: "Public summary",
    roleIntros: { educator: "Educator intro" },
    links: [{ label: "Portfolio", url: "https://example.org" }],
    sections: [{ id: "section-a", type: "teaching", title: "Education", groups: [{ rows: [{ kind: "teaching", title: "Public teaching", publicId: "teaching-public" }] }] }],
    timeline: [{ rows: [{ kind: "education", title: "Public education", period: { start: { value: "2020", precision: "year" } } }] }],
  },
};

describe("Resume API adapter", () => {
  beforeEach(() => {
    get.mockReset();
    mode.mockReturnValue("api");
  });

  it("fetches one Resume projection and maps head, links, and the full timeline", async () => {
    get.mockResolvedValue(apiResult(200, resumeBody));

    const page = await getResumePage("timeline");

    expect(page).toMatchObject({
      source: "api",
      name: "Public Name",
      headline: "Public headline",
      summary: "Public summary",
      links: [{ label: "Portfolio", url: "https://example.org" }],
      sections: [{ title: "2020", groups: [{ rows: [{ kind: "education" }] }] }],
    });
    expect(get).toHaveBeenCalledTimes(1);
    expect(get.mock.calls[0]?.[0]).toBe("/api/v1/resume");
    expect(JSON.stringify(page)).not.toContain("email");
  });

  it("uses the fixture adapter independently of API responses", async () => {
    mode.mockReturnValue("fixture");
    get.mockRejectedValue(new Error("API must not be called in fixture mode"));

    const page = await getResumePage("timeline");

    expect(page?.source).toBeUndefined();
    expect(page?.sections.length).toBeGreaterThan(0);
    expect(get).not.toHaveBeenCalled();
    expect(JSON.stringify(page)).not.toContain("hello@example.com");
  });

  it("returns null for a hidden or missing Resume and propagates API failures", async () => {
    get.mockResolvedValueOnce(apiResult(404, { code: "NOT_FOUND", data: null, message: "Not found" }));
    await expect(getResumePage("timeline")).resolves.toBeNull();

    get.mockResolvedValueOnce(apiResult(400, { code: "VALIDATION_ERROR", data: null, message: "Invalid" }));
    await expect(getResumePage("timeline")).rejects.toMatchObject({ status: 400 });
    get.mockResolvedValueOnce(apiResult(429, { code: "TOO_MANY_REQUESTS", data: null, message: "Slow down" }));
    await expect(getResumePage("timeline")).rejects.toMatchObject({ status: 429 });
    get.mockResolvedValueOnce(apiResult(503, { code: "SERVICE_UNAVAILABLE", data: null, message: "Unavailable" }));
    await expect(getResumePage("timeline")).rejects.toMatchObject({ status: 503 });
    get.mockRejectedValueOnce(new Error("network down"));
    await expect(getResumePage("timeline")).rejects.toThrow(/could not be reached/i);
  });

  it("returns no representative organizations without a public Resume and propagates other failures", async () => {
    get.mockResolvedValueOnce(apiResult(404, { code: "NOT_FOUND", data: null, message: "Not found" }));
    await expect(getTeachingRepresentativeOrganizations()).resolves.toEqual([]);

    get.mockResolvedValueOnce(apiResult(503, { code: "SERVICE_UNAVAILABLE", data: null, message: "Unavailable" }));
    await expect(getTeachingRepresentativeOrganizations()).rejects.toMatchObject({ status: 503 });
  });
});
