import { beforeEach, describe, expect, it, vi } from "vitest";

const { get, mode } = vi.hoisted(() => ({ get: vi.fn(), mode: vi.fn(() => "api") }));
vi.mock("server-only", () => ({}));
vi.mock("@/shared/config", () => ({ getDataMode: mode }));
vi.mock("@/shared/api", async () => {
  const actual = await vi.importActual<typeof import("@/shared/api")>("@/shared/api");
  return { ...actual, createPublicApiClient: () => ({ GET: get }) };
});

import { getEvent } from "./index";

function apiResult(status: number, data: unknown) {
  return { data, response: new Response(null, { status }) };
}

describe("Event API adapter", () => {
  beforeEach(() => get.mockReset());

  it("maps a successful safe projection using the requested publicId", async () => {
    get.mockResolvedValue(apiResult(200, { code: "SUCCESS", data: {
      publicId: "event-public", title: "공개 행사", organizations: [], activities: [],
      relatedEvents: [{ publicId: "related-public", title: "연관 행사" }],
    } }));
    await expect(getEvent("event-public")).resolves.toMatchObject({
      publicId: "event-public", relatedEvents: [{ id: "related-public", name: "연관 행사" }],
    });
    expect(get.mock.calls[0]?.[0]).toBe("/api/v1/events/{publicId}");
    expect(get.mock.calls[0]?.[1]).toMatchObject({ params: { path: { publicId: "event-public" } } });
  });

  it("maps 404 to a missing detail and propagates service errors", async () => {
    get.mockResolvedValueOnce(apiResult(404, { code: "NOT_FOUND", data: null, message: "Not found" }));
    await expect(getEvent("hidden-event")).resolves.toBeNull();
    get.mockResolvedValueOnce(apiResult(503, { code: "SERVICE_UNAVAILABLE", data: null, message: "Unavailable" }));
    await expect(getEvent("event-public")).rejects.toMatchObject({ status: 503 });
    get.mockResolvedValueOnce(apiResult(400, { code: "VALIDATION_ERROR", data: null, message: "Invalid" }));
    await expect(getEvent("event-public")).rejects.toMatchObject({ status: 400 });
    get.mockResolvedValueOnce(apiResult(429, { code: "TOO_MANY_REQUESTS", data: null, message: "Slow down" }));
    await expect(getEvent("event-public")).rejects.toMatchObject({ status: 429 });
    get.mockRejectedValueOnce(new Error("network down"));
    await expect(getEvent("event-public")).rejects.toThrow(/could not be reached/i);
  });
});
