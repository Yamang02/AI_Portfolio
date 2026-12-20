import createClient from "openapi-fetch";
import { createPublicApiTransportError } from "./api-error";
import type { paths } from "./generated/public-api";

export const PUBLIC_API_REQUEST_TIMEOUT_MS = 10_000;
export type PublicApiClient = ReturnType<typeof createClient<paths>>;
export type PublicApiFetch = (request: Request) => Promise<Response>;
export type PublicApiClientCoreOptions = Readonly<{
  baseUrl: string;
  fetch?: PublicApiFetch;
  timeoutMs?: number;
}>;

export function createPublicApiClientCore(options: PublicApiClientCoreOptions): PublicApiClient {
  const timeoutMs = options.timeoutMs ?? PUBLIC_API_REQUEST_TIMEOUT_MS;
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1) {
    throw new RangeError("Public API timeout must be a positive safe integer.");
  }

  const fetcher = options.fetch ?? globalThis.fetch;
  return createClient<paths>({
    baseUrl: options.baseUrl,
    fetch: async (request) => {
      const timeout = AbortSignal.timeout(timeoutMs);
      const signal = AbortSignal.any([request.signal, timeout]);
      const noStoreRequest = new Request(request, { cache: "no-store", signal });
      try {
        return await fetcher(noStoreRequest);
      } catch (error) {
        throw createPublicApiTransportError(error);
      }
    },
  });
}
