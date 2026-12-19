import type { Link, ListResult, Named, Performance, PeriodProjection, RelatedContent, Session } from "@/entities/common";
export type Teaching = {
  readonly publicId: string;
  readonly title: string;
  readonly type: Named;
  readonly period: PeriodProjection;
  readonly organizations: readonly Named[];
  readonly roles: readonly string[];
  readonly performance: Performance;
  readonly coverUrl?: string;
  readonly description?: string;
  readonly sessions: readonly Session[];
  readonly resources: readonly Link[];
  readonly skills: readonly string[];
  readonly technologies: readonly string[];
  readonly events: readonly Named[];
  readonly related: readonly RelatedContent[]
};
export type TeachingSummary = {
  readonly count?: number;
  readonly hours?: number;
  readonly organizationCount?: number;
  readonly organizations: readonly Named[];
  readonly types: readonly Named[];
  readonly calculatedAt: string
};
export type TeachingListItem = {
  readonly publicId: string;
  readonly title: string;
  readonly type: Named;
  readonly period: PeriodProjection;
  readonly organizations: readonly Named[];
  readonly roles: readonly string[];
  readonly performance: Performance;
  readonly coverUrl?: string;
  readonly description?: string;
  readonly resources: readonly Link[];
  readonly skills: readonly string[];
  readonly technologies: readonly string[];
  readonly events: readonly Named[];
};
export type TeachingQuery = {
  readonly search?: string;
  readonly type?: readonly string[];
  readonly year?: readonly string[];
  readonly organization?: readonly string[];
  readonly role?: readonly string[];
  readonly sort?: "recent" | "oldest";
  readonly page?: number
};
export type TeachingList = ListResult<TeachingListItem> & {
  readonly summary: TeachingSummary
};
