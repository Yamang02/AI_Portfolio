export type PublicApiErrorKind =
  | "validation"
  | "not-found"
  | "too-many-requests"
  | "service-unavailable"
  | "internal"
  | "network"
  | "timeout"
  | "malformed-envelope"
  | "http";

export class PublicApiError extends Error {
  readonly kind: PublicApiErrorKind;
  readonly status?: number;
  readonly code: string;
  readonly retryAfterSeconds?: number;

  constructor(kind: PublicApiErrorKind, code: string, message: string, status?: number, retryAfterSeconds?: number) {
    super(message);
    this.name = "PublicApiError";
    this.kind = kind;
    this.code = code;
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

const EXPECTED_ERROR_CODES: Readonly<Record<number, Readonly<{ code: string; kind: PublicApiErrorKind }>>> = {
  400: { code: "VALIDATION_ERROR", kind: "validation" },
  404: { code: "NOT_FOUND", kind: "not-found" },
  429: { code: "TOO_MANY_REQUESTS", kind: "too-many-requests" },
  500: { code: "INTERNAL_ERROR", kind: "internal" },
  503: { code: "SERVICE_UNAVAILABLE", kind: "service-unavailable" },
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function createPublicApiResponseError(status: number, body: unknown, retryAfterSeconds?: number): PublicApiError {
  if (status >= 200 && status < 300) {
    return new PublicApiError(
      "malformed-envelope",
      "MALFORMED_SUCCESS_ENVELOPE",
      "The Public API returned an invalid success response.",
      status,
    );
  }
  if (!isRecord(body) || typeof body["code"] !== "string" ||
      typeof body["message"] !== "string" || !Object.hasOwn(body, "data")) {
    return new PublicApiError(
      "malformed-envelope",
      "MALFORMED_ERROR_ENVELOPE",
      "The Public API returned an invalid error response.",
      status,
    );
  }

  const expected = EXPECTED_ERROR_CODES[status];
  if (expected && body["code"] !== expected.code) {
    return new PublicApiError(
      "malformed-envelope",
      "MALFORMED_ERROR_ENVELOPE",
      "The Public API error code did not match its HTTP status.",
      status,
    );
  }
  if (!expected) {
    return new PublicApiError("http", body["code"], body["message"], status);
  }
  return new PublicApiError(expected.kind, body["code"], body["message"], status, retryAfterSeconds);
}

export function createPublicApiTransportError(error: unknown): PublicApiError {
  if (error instanceof PublicApiError) return error;
  const name = isRecord(error) && typeof error["name"] === "string" ? error["name"] : "";
  const code = isRecord(error) && typeof error["code"] === "string" ? error["code"] : "";
  if (name === "TimeoutError" || code === "ETIMEDOUT") {
    return new PublicApiError("timeout", "REQUEST_TIMEOUT", "The Public API request timed out.");
  }
  return new PublicApiError("network", "NETWORK_ERROR", "The Public API could not be reached.");
}

export const isPublicApiNotFound = (error: unknown): error is PublicApiError =>
  error instanceof PublicApiError && error.kind === "not-found" && error.status === 404;
