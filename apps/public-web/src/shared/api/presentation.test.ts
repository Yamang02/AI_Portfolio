import { describe, expect, it } from "vitest";
import { PublicApiError } from "./api-error";
import { getPublicApiErrorMessage } from "./presentation";

describe("Public API error presentation", () => {
  it("maps transport and response failures to stable user-facing messages", () => {
    expect(getPublicApiErrorMessage(new PublicApiError("validation", "VALIDATION_ERROR", "wire detail", 400)))
      .toBe("요청한 조건을 확인해 주세요.");
    expect(getPublicApiErrorMessage(new PublicApiError("network", "NETWORK_ERROR", "socket detail")))
      .toContain("서비스에 연결하지 못했습니다");
    expect(getPublicApiErrorMessage(new PublicApiError("too-many-requests", "TOO_MANY_REQUESTS", "wire detail", 429, 30)))
      .toBe("요청이 많습니다. 30초 후 다시 시도해 주세요.");
    expect(getPublicApiErrorMessage(new Error("private detail")))
      .not.toContain("private detail");
  });
});
