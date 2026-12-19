import type { components } from "@/shared/api/generated/public-api";
import { mapApiContentReference, mapApiNamedReference, mapApiPeriod } from "@/entities/common/api";
import type { Event } from "../model";

export function mapApiEvent(dto: components["schemas"]["EventDetailResponseDto"]): Event {
  return {
    publicId: dto.publicId,
    title: dto.title,
    period: mapApiPeriod(dto.period) ?? {},
    organizations: dto.organizations.map(mapApiNamedReference),
    ...(dto.description !== undefined ? { description: dto.description } : {}),
    activities: dto.activities.map((activity) => ({
      kind: activity.kind,
      publicId: activity.publicId,
      title: activity.title,
      period: mapApiPeriod(activity.period) ?? {},
      organizations: activity.organizations.map(mapApiNamedReference),
      roles: activity.roles,
    })),
    relatedEvents: dto.relatedEvents.map(mapApiContentReference),
  };
}
