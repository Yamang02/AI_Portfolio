import { createPublicApiResponseError, createPublicApiTransportError } from "./api-error";

export type OpenApiFetchResult = Readonly<{
  data?: unknown;
  error?: unknown;
  response: Response;
}>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function unwrapPublicApiEnvelope<TData>(result: OpenApiFetchResult): TData {
  const body = result.error ?? result.data;
  if (!result.response.ok) {
    throw createPublicApiResponseError(result.response.status, body);
  }

  if (!isRecord(body) || body["code"] !== "SUCCESS" || !Object.hasOwn(body, "data")) {
    throw createPublicApiResponseError(result.response.status, body);
  }

  return body["data"] as TData;
}

export async function requestPublicApi<TData>(
  operation: () => Promise<OpenApiFetchResult>,
): Promise<TData> {
  let result: OpenApiFetchResult;
  try {
    result = await operation();
  } catch (error) {
    throw createPublicApiTransportError(error);
  }
  return unwrapPublicApiEnvelope<TData>(result);
}
