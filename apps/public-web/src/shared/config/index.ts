import "server-only";

import { validatePublicApiBaseUrl } from "./api-base-url";
import { getDataMode } from "./data-mode";
import type { PublicDataMode } from "./data-mode";

export { getDataMode, PublicApiConfigurationError } from "./data-mode";
export type { PublicDataMode } from "./data-mode";

/** Kept as a compatibility export for existing fixture adapters. */
export function getDataAdapterName(): PublicDataMode {
  return getDataMode();
}

export function getPublicApiBaseUrl(): string {
  return validatePublicApiBaseUrl(process.env.PUBLIC_API_BASE_URL);
}
