import createClient from "openapi-fetch";
import { createPublicApiTransportError } from "./api-error";
import type { paths } from "./generated/public-api";
import { cacheTagsForPath, PUBLIC_CACHE_REVALIDATE_SECONDS } from "../cache/cache-tags";

export const PUBLIC_API_REQUEST_TIMEOUT_MS = 10_000;
export type PublicApiClient = ReturnType<typeof createClient<paths>>;

/** What a caller needs from a read. How that maps to the Next.js cache is decided only in this adapter. */
export type PublicApiFreshness = "cached" | "latest";

/** A cached read must carry its tags and lifetime; without them nothing but a redeploy clears the entry. */
export type PublicApiCacheInit =
  | Readonly<{ cache: "force-cache"; next: { tags: string[]; revalidate: number } }>
  | Readonly<{ cache: "no-store" }>;
export type PublicApiFetch = (request: Request, init: PublicApiCacheInit) => Promise<Response>;
export type PublicApiClientCoreOptions = Readonly<{
  baseUrl: string;
  fetch?: PublicApiFetch;
  timeoutMs?: number;
  freshness?: PublicApiFreshness;
}>;

function cacheInitFor(request: Request, freshness: PublicApiFreshness): PublicApiCacheInit {
  if (freshness === "latest" || request.method !== "GET" || process.env.PUBLIC_CACHE_DISABLED === "true") {
    return { cache: "no-store" };
  }
  return {
    cache: "force-cache",
    next: {
      tags: cacheTagsForPath(new URL(request.url).pathname),
      revalidate: PUBLIC_CACHE_REVALIDATE_SECONDS,
    },
  };
}

export function createPublicApiClientCore(options: PublicApiClientCoreOptions): PublicApiClient {
  const timeoutMs = options.timeoutMs ?? PUBLIC_API_REQUEST_TIMEOUT_MS;
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1) {
    throw new RangeError("Public API timeout must be a positive safe integer.");
  }

  const fetcher: PublicApiFetch = options.fetch ?? globalThis.fetch;
  const freshness = options.freshness ?? "cached";
  return createClient<paths>({
    baseUrl: options.baseUrl,
    fetch: async (request) => {
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(timeoutMs)]);
      try {
        // The cache policy is the second argument on purpose: `new Request()` silently drops the Next.js-only `next`
        // field, and its type does not say so.
        return await fetcher(new Request(request, { signal }), cacheInitFor(request, freshness));
      } catch (error) {
        throw createPublicApiTransportError(error);
      }
    },
  });
}
