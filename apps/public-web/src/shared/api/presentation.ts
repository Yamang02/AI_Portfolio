import { PublicApiError } from "./api-error";

export function getPublicApiErrorMessage(error: unknown): string {
  if (!(error instanceof PublicApiError)) {
    return "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
  }

  switch (error.kind) {
    case "validation":
      return "요청한 조건을 확인해 주세요.";
    case "too-many-requests":
      return error.retryAfterSeconds === undefined
        ? "요청이 많습니다. 잠시 후 다시 시도해 주세요."
        : `요청이 많습니다. ${error.retryAfterSeconds}초 후 다시 시도해 주세요.`;
    case "service-unavailable":
      return "서비스를 잠시 사용할 수 없습니다. 잠시 후 다시 시도해 주세요.";
    case "internal":
      return "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
    case "network":
    case "timeout":
      return "서비스에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.";
    case "malformed-envelope":
    case "http":
      return "응답을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
    case "not-found":
      return "요청한 콘텐츠를 찾을 수 없습니다.";
  }
}
