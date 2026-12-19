import { beforeEach, describe, expect, it, vi } from "vitest";

const { get, mode } = vi.hoisted(() => ({ get: vi.fn(), mode: vi.fn(() => "api") }));
vi.mock("server-only", () => ({}));
vi.mock("@/shared/config", () => ({ getDataMode: mode }));
vi.mock("@/shared/api", async () => {
  const actual = await vi.importActual<typeof import("@/shared/api")>("@/shared/api");
  return { ...actual, createPublicApiClient: () => ({ GET: get }) };
});

import { getActivity } from "./index";

function apiResult(status: number, data: unknown) {
  return { data, response: new Response(null, { status }) };
}

describe("Activity API adapter", () => {
  beforeEach(() => get.mockReset());

  it("maps an activity detail projection and optional period without creating values", async () => {
    get.mockResolvedValue(apiResult(200, { code: "SUCCESS", data: {
      publicId: "activity-public", title: "공개 활동", type: { id: "2", name: "모임" },
      organizations: [], roles: [], performance: {}, sessions: [], resources: [], events: [], related: [],
    } }));
    await expect(getActivity("activity-public")).resolves.toMatchObject({
      publicId: "activity-public", period: {}, sessions: [],
    });
    expect(get.mock.calls[0]?.[0]).toBe("/api/v1/activities/{publicId}");
  });

  it("maps 404 to missing and leaves 400, 429, 503 and network errors as errors", async () => {
    get.mockResolvedValueOnce(apiResult(404, { code: "NOT_FOUND", data: null, message: "Not found" }));
    await expect(getActivity("hidden-activity")).resolves.toBeNull();
    for (const status of [400, 429, 503]) {
      get.mockResolvedValueOnce(apiResult(status, { code: "ERROR", data: null, message: "Unavailable" }));
      await expect(getActivity("activity-public")).rejects.toBeTruthy();
    }
    get.mockRejectedValueOnce(new Error("network down"));
    await expect(getActivity("activity-public")).rejects.toThrow(/could not be reached/i);
  });
});
