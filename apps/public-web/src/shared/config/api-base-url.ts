import { PublicApiConfigurationError } from "./data-mode";

export function validatePublicApiBaseUrl(configured: string | undefined): string {
  const value = configured?.trim();
  if (!value) {
    throw new PublicApiConfigurationError("PUBLIC_API_BASE_URL is required in API mode.");
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new PublicApiConfigurationError("PUBLIC_API_BASE_URL must be an absolute HTTP(S) URL.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new PublicApiConfigurationError("PUBLIC_API_BASE_URL must use HTTP or HTTPS.");
  }
  if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new PublicApiConfigurationError(
      "PUBLIC_API_BASE_URL must contain only the API origin; do not include /api/v1 or credentials.",
    );
  }

  return url.origin;
}
