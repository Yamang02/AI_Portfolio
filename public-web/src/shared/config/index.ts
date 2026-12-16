import "server-only";
export function getDataAdapterName(): string {
  return process.env.PUBLIC_WEB_DATA_ADAPTER ?? "fixture";
}
