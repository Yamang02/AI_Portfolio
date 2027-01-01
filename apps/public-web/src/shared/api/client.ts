import "server-only";

import { getPublicApiBaseUrl } from "@/shared/config";
import { createPublicApiClientCore } from "./client-core";
import type { PublicApiClient, PublicApiClientCoreOptions } from "./client-core";

export type { PublicApiClient, PublicApiFetch, PublicApiFreshness } from "./client-core";
export { PUBLIC_API_REQUEST_TIMEOUT_MS } from "./client-core";

export type PublicApiClientOptions = Omit<PublicApiClientCoreOptions, "baseUrl"> & Readonly<{
  baseUrl?: string;
}>;

export function createPublicApiClient(options: PublicApiClientOptions = {}): PublicApiClient {
  return createPublicApiClientCore({ ...options, baseUrl: options.baseUrl ?? getPublicApiBaseUrl() });
}
