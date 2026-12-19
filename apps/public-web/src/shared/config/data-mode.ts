export type PublicDataMode = "fixture" | "api";

export class PublicApiConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PublicApiConfigurationError";
  }
}

export function getDataMode(value = process.env.PUBLIC_WEB_DATA_ADAPTER): PublicDataMode {
  const mode = value?.trim() || "fixture";
  if (mode === "fixture" || mode === "api") return mode;
  throw new PublicApiConfigurationError(
    "PUBLIC_WEB_DATA_ADAPTER must be either 'fixture' or 'api'.",
  );
}
