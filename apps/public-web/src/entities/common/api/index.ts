import "server-only";
import { getDataMode } from "@/shared/config";
import { assertFixtureMode } from "./assert-mode";
export {
  mapApiCategoryCounts,
  mapApiContentReference,
  mapApiLink,
  mapApiNamedReference,
  mapApiPeriod,
  mapApiPerformance,
  mapApiRelatedContent,
  mapApiSession,
} from "./mapping";

export function assertFixtureAdapter(): void {
  assertFixtureMode(getDataMode());
}
