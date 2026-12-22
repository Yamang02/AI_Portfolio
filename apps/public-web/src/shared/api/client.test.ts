import { describe, expect, it, vi } from "vitest";
import type { components } from "./generated/public-api";
import { createPublicApiClientCore as createPublicApiClient } from "./client-core";
import { isPublicApiNotFound } from "./api-error";
import { requestPublicApi } from "./envelope";

const success = (data: unknown) => new Response(JSON.stringify({ code: "SUCCESS", data }), {
  status: 200,
  headers: { "content-type": "application/json" },
});

describe("server-only Public API client contract", () => {
  it("uses generated paths, unwraps only SUCCESS.data, and sends cached requests", async () => {
    const fetch = vi.fn(async (request: Request) => {
      expect(new URL(request.url).origin).toBe("https://api.example.test");
      expect(request.cache).toBe("force-cache");
      return success({ name: "Public" });
    });
    const client = createPublicApiClient({ baseUrl: "https://api.example.test", fetch });
    const data = await requestPublicApi<components["schemas"]["ResumeReadModelDto"]>(
      () => client.GET("/api/v1/resume"),
    );
    expect(data).toEqual({ name: "Public" });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each([
    [400, "VALIDATION_ERROR", "validation"],
    [404, "NOT_FOUND", "not-found"],
    [429, "TOO_MANY_REQUESTS", "too-many-requests"],
    [503, "SERVICE_UNAVAILABLE", "service-unavailable"],
    [500, "INTERNAL_ERROR", "internal"],
  ] as const)("maps %i %s without substituting fixture data", async (status, code, kind) => {
    const fetch = vi.fn(async () => new Response(JSON.stringify({ code, message: "failed", data: null }), {
      status,
      headers: { "content-type": "application/json" },
    }));
    const client = createPublicApiClient({ baseUrl: "https://api.example.test", fetch });
    await expect(requestPublicApi(() => client.GET("/api/v1/resume")))
      .rejects.toMatchObject({ status, code, kind });
    expect(fetch).toHaveBeenCalledTimes(1);
    if (status === 404) {
      const error = await requestPublicApi(() => client.GET("/api/v1/resume")).catch((value: unknown) => value);
      expect(isPublicApiNotFound(error)).toBe(true);
    }
  });

  it("rejects malformed success envelopes", async () => {
    const client = createPublicApiClient({
      baseUrl: "https://api.example.test",
      fetch: async () => new Response(JSON.stringify({ code: "SUCCESS" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    });
    await expect(requestPublicApi(() => client.GET("/api/v1/resume")))
      .rejects.toMatchObject({ kind: "malformed-envelope" });
  });

  it("maps network and timeout failures to real errors and does not retry through fixtures", async () => {
    const networkClient = createPublicApiClient({
      baseUrl: "https://api.example.test",
      fetch: async () => { throw new TypeError("socket failure"); },
    });
    await expect(requestPublicApi(() => networkClient.GET("/api/v1/resume")))
      .rejects.toMatchObject({ kind: "network", code: "NETWORK_ERROR" });

    const timeout = new DOMException("deadline", "TimeoutError");
    const timeoutClient = createPublicApiClient({
      baseUrl: "https://api.example.test",
      fetch: async () => { throw timeout; },
    });
    await expect(requestPublicApi(() => timeoutClient.GET("/api/v1/resume")))
      .rejects.toMatchObject({ kind: "timeout", code: "REQUEST_TIMEOUT" });

  });
});
