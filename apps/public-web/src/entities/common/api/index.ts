import "server-only";
import { getDataMode } from "@/shared/config";
import { assertFixtureMode } from "./assert-mode";
export {
  mapApiCategoryCount,
  mapApiCategoryCounts,
  mapApiContentReference,
  mapApiLink,
  mapApiNamedReference,
  mapApiPartialDate,
  mapApiPeriod,
  mapApiPerformance,
  mapApiRelatedContent,
  mapApiSession,
} from "./mapping";

export function assertFixtureAdapter(): void {
  assertFixtureMode(getDataMode());
}
