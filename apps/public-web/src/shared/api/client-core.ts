import createClient from "openapi-fetch";
import { createPublicApiTransportError } from "./api-error";
import type { paths } from "./generated/public-api";
import { cacheTagsForPath, PUBLIC_CACHE_REVALIDATE_SECONDS } from "../cache/cache-tags";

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
      const cacheEnabled = process.env.PUBLIC_CACHE_DISABLED !== "true" && request.method === "GET";
      const cachedRequest = new Request(request, {
        cache: cacheEnabled ? "force-cache" : "no-store",
        signal,
        ...(cacheEnabled ? { next: { tags: cacheTagsForPath(new URL(request.url).pathname), revalidate: PUBLIC_CACHE_REVALIDATE_SECONDS } } : {}),
      } as RequestInit);
      try {
        return await fetcher(cachedRequest);
      } catch (error) {
        throw createPublicApiTransportError(error);
      }
    },
  });
}
