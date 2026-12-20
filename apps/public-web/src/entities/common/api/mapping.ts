import type { components } from "@/shared/api/generated/public-api";
import type {
  CategoryCount,
  Link,
  Named,
  PartialDate,
  Performance,
  PeriodProjection,
  RelatedContent,
  Session,
} from "../model";

type ApiPartialDate = components["schemas"]["PartialDateResponseDto"];
type ApiPeriod = components["schemas"]["PeriodResponseDto"];
type ApiLink = components["schemas"]["LinkResponseDto"];
type ApiNamedReference = components["schemas"]["NamedReferenceResponseDto"];
type ApiContentReference = components["schemas"]["ContentReferenceResponseDto"];
type ApiCategoryCount = components["schemas"]["CategoryCountResponseDto"];
type ApiPerformance = components["schemas"]["PerformanceResponseDto"];
type ApiSession = components["schemas"]["SessionResponseDto"];
type ApiRelatedContent = components["schemas"]["RelatedContentResponseDto"];

export function mapApiPartialDate(date: ApiPartialDate): PartialDate {
  return { value: date.value, precision: date.precision };
}

export function mapApiNamedReference(reference: ApiNamedReference): Named {
  return { id: reference.id, name: reference.name };
}

/** Converts an API content reference to the existing Event view's id/name shape. */
export function mapApiContentReference(reference: ApiContentReference): Named {
  return { id: reference.publicId, name: reference.title };
}

export function mapApiCategoryCount(category: ApiCategoryCount): CategoryCount {
  return { id: category.id, name: category.name, count: category.count };
}

export function mapApiPerformance(performance: ApiPerformance): Performance {
  return {
    ...(performance.count !== undefined ? { count: performance.count } : {}),
    ...(performance.hours !== undefined ? { hours: performance.hours } : {}),
  };
}

export function mapApiRelatedContent(relation: ApiRelatedContent): RelatedContent {
  return { kind: relation.kind, publicId: relation.publicId, title: relation.title };
}

export function mapApiPeriod(period: ApiPeriod | undefined): PeriodProjection | undefined {
  if (!period) return undefined;
  return {
    ...(period.start ? { start: mapApiPartialDate(period.start) } : {}),
    ...(period.end ? { end: mapApiPartialDate(period.end) } : {}),
    ...(period.ongoing !== undefined ? { ongoing: period.ongoing } : {}),
  };
}

function fallbackLinkLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "") || url;
  } catch {
    return url;
  }
}

export function mapApiLink(link: ApiLink): Link {
  return { label: link.label?.trim() || fallbackLinkLabel(link.url), url: link.url };
}

export function mapApiSession(session: ApiSession): Session {
  return {
    date: mapApiPartialDate(session.date),
    topic: session.topic,
    ...(session.summary !== undefined ? { summary: session.summary } : {}),
    ...(session.minutes !== undefined ? { minutes: session.minutes } : {}),
    ...(session.content !== undefined ? { content: session.content } : {}),
    ...(session.result !== undefined ? { result: session.result } : {}),
    ...(session.reflection !== undefined ? { reflection: session.reflection } : {}),
    resources: session.resources.map(mapApiLink),
  };
}

export function mapApiCategoryCounts(
  categoryCounts: Readonly<Record<string, readonly ApiCategoryCount[]>>,
): Readonly<Record<string, readonly CategoryCount[]>> {
  return Object.fromEntries(Object.entries(categoryCounts).map(([key, values]) => [key, values.map(mapApiCategoryCount)]));
}
