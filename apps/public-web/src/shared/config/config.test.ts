import { afterEach, describe, expect, it, vi } from "vitest";
import { validatePublicApiBaseUrl } from "./api-base-url";
import { getDataMode, PublicApiConfigurationError } from "./data-mode";

describe("server-only public data configuration", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("defaults to API mode and accepts an explicit fixture mode", () => {
    vi.stubEnv("PUBLIC_WEB_DATA_ADAPTER", "");
    expect(getDataMode()).toBe("api");
    vi.stubEnv("PUBLIC_WEB_DATA_ADAPTER", "fixture");
    expect(getDataMode()).toBe("fixture");
    vi.stubEnv("PUBLIC_WEB_DATA_ADAPTER", "api");
    expect(getDataMode()).toBe("api");
  });

  it("rejects unknown modes and API URLs outside the origin root", () => {
    expect(() => getDataMode("automatic")).toThrow(PublicApiConfigurationError);
    expect(() => validatePublicApiBaseUrl("https://api.example.test/api/v1"))
      .toThrow(PublicApiConfigurationError);
  });

  it("normalizes a valid HTTP(S) origin and requires a configured base URL", () => {
    expect(validatePublicApiBaseUrl("https://api.example.test/")).toBe("https://api.example.test");
    expect(() => validatePublicApiBaseUrl(undefined)).toThrow(PublicApiConfigurationError);
    expect(() => validatePublicApiBaseUrl("not-a-url")).toThrow(PublicApiConfigurationError);
  });
});
