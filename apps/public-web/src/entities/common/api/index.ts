import "server-only";
import { getDataAdapterName } from "@/shared/config";

export function assertFixtureAdapter(): void {
  const name = getDataAdapterName();
  if (name !== "fixture") {
    throw new Error(`Unknown public data adapter: ${name}`);
  }
}
