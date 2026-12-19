import "server-only";
import type { components } from "@/shared/api/generated/public-api";
import { assertFixtureAdapter } from "@/entities/common/api";
import { createPublicApiClient, isPublicApiNotFound, requestPublicApi } from "@/shared/api";
import { getDataMode } from "@/shared/config";
import { events } from "./fixture";
import { mapApiEvent } from "./mapping";

export async function getEvent(publicId: string) {
  if (getDataMode() === "fixture") {
    assertFixtureAdapter();
    return events.find((event) => event.publicId === publicId) ?? null;
  }
  const client = createPublicApiClient();
  try {
    const dto = await requestPublicApi<components["schemas"]["EventDetailResponseDto"]>(
      () => client.GET("/api/v1/events/{publicId}", { params: { path: { publicId } } }),
    );
    return mapApiEvent(dto);
  } catch (error) {
    if (isPublicApiNotFound(error)) return null;
    throw error;
  }
}
