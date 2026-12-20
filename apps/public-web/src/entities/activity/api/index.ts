import "server-only";
import { cache } from "react";
import type { components } from "@/shared/api/generated/public-api";
import { assertFixtureAdapter, mapApiContentReference, mapApiLink, mapApiNamedReference, mapApiPeriod, mapApiPerformance, mapApiRelatedContent, mapApiSession } from "@/entities/common/api";
import { createPublicApiClient, isPublicApiNotFound, requestPublicApi } from "@/shared/api";
import { getDataMode } from "@/shared/config";
import { activities } from "./fixture";
import type { Activity } from "../model";

function mapActivity(dto: components["schemas"]["ActivityDetailResponseDto"]): Activity {
  return {
    publicId: dto.publicId,
    title: dto.title,
    type: mapApiNamedReference(dto.type),
    period: mapApiPeriod(dto.period) ?? {},
    organizations: dto.organizations.map(mapApiNamedReference),
    roles: dto.roles,
    performance: mapApiPerformance(dto.performance),
    ...(dto.coverUrl !== undefined ? { coverUrl: dto.coverUrl } : {}),
    ...(dto.description !== undefined ? { description: dto.description } : {}),
    sessions: dto.sessions.map(mapApiSession),
    resources: dto.resources.map(mapApiLink),
    events: dto.events.map(mapApiContentReference),
    related: dto.related.map(mapApiRelatedContent),
  };
}

async function loadActivity(publicId: string) {
  if (getDataMode() === "fixture") {
    assertFixtureAdapter();
    return activities.find((activity) => activity.publicId === publicId) ?? null;
  }
  const client = createPublicApiClient();
  try {
    const dto = await requestPublicApi<components["schemas"]["ActivityDetailResponseDto"]>(
      () => client.GET("/api/v1/activities/{publicId}", { params: { path: { publicId } } }),
    );
    return mapActivity(dto);
  } catch (error) {
    if (isPublicApiNotFound(error)) return null;
    throw error;
  }
}

/** Cached per request, so a detail page's metadata and body share one API call. */
export const getActivity = cache(loadActivity);
