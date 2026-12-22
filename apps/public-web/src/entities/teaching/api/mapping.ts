import type { components } from "@/shared/api/generated/public-api";
import {
  mapApiCategoryCounts,
  mapApiContentReference,
  mapApiLink,
  mapApiNamedReference,
  mapApiPeriod,
  mapApiPerformance,
  mapApiRelatedContent,
  mapApiSession,
} from "@/entities/common/api";
import type { Teaching, TeachingListItem, TeachingSummary } from "../model";

type ApiTeachingSummary = components["schemas"]["TeachingSummaryResponseDto"];
type ApiTeachingDetail = components["schemas"]["TeachingDetailResponseDto"];
type ApiTeachingStatistics = components["schemas"]["TeachingStatisticsResponseDto"];

export function mapApiTeachingListItem(item: ApiTeachingSummary): TeachingListItem {
  return {
    publicId: item.publicId,
    title: item.title,
    type: mapApiNamedReference(item.type),
    period: mapApiPeriod(item.period) ?? {},
    organizations: item.organizations.map(mapApiNamedReference),
    roles: item.roles,
    performance: mapApiPerformance(item.performance),
    ...(item.coverUrl !== undefined ? { coverUrl: item.coverUrl } : {}),
    ...(item.descriptionExcerpt !== undefined ? { description: item.descriptionExcerpt } : {}),
    resources: item.resources.map(mapApiLink),
    topics: item.topics.map(({ name }) => name),
    technologies: item.technologies.map(({ name }) => name),
    events: item.events.map(mapApiContentReference),
  };
}

export function mapApiTeachingDetail(item: ApiTeachingDetail): Teaching {
  return {
    publicId: item.publicId,
    title: item.title,
    type: mapApiNamedReference(item.type),
    period: mapApiPeriod(item.period) ?? {},
    organizations: item.organizations.map(mapApiNamedReference),
    roles: item.roles,
    performance: mapApiPerformance(item.performance),
    ...(item.coverUrl !== undefined ? { coverUrl: item.coverUrl } : {}),
    ...(item.description !== undefined ? { description: item.description } : {}),
    sessions: item.sessions.map(mapApiSession),
    resources: item.resources.map(mapApiLink),
    topics: item.topics.map(({ name }) => name),
    technologies: item.technologies.map(({ name }) => name),
    events: item.events.map(mapApiContentReference),
    related: item.related.map(mapApiRelatedContent),
  };
}

export function mapApiTeachingStatistics(item: ApiTeachingStatistics): TeachingSummary {
  return {
    ...(item.count !== undefined ? { count: item.count } : {}),
    ...(item.hours !== undefined ? { hours: item.hours } : {}),
    organizationCount: item.organizationCount,
    organizations: item.organizations.map(mapApiNamedReference),
    types: item.types.map(mapApiNamedReference),
    calculatedAt: item.calculatedAt,
  };
}

export { mapApiCategoryCounts };
