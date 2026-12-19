import type {
  ContentReference,
  NamedReference,
  Performance,
  Period,
} from '../../../shared/application/query';

export interface Link {
  readonly label?: string;
  readonly url: string;
}

export interface Session {
  readonly date: {
    readonly value: string;
    readonly precision: 'year' | 'month' | 'day';
  };
  readonly topic: string;
  readonly summary?: string;
  readonly minutes?: number;
  readonly content?: string;
  readonly result?: string;
  readonly reflection?: string;
  readonly resources: readonly Link[];
}

export interface TeachingSummary {
  readonly publicId: string;
  readonly title: string;
  readonly type: NamedReference;
  readonly period?: Period;
  readonly organizations: readonly NamedReference[];
  readonly roles: readonly string[];
  readonly performance: Performance;
  readonly coverUrl?: string;
  readonly descriptionExcerpt?: string;
  readonly skills: readonly NamedReference[];
  readonly technologies: readonly NamedReference[];
  readonly events: readonly ContentReference[];
  readonly resources: readonly Link[];
}

export interface TeachingDetail extends TeachingSummary {
  readonly description?: string;
  readonly sessions: readonly Session[];
  readonly related: readonly RelatedContent[];
}

export interface ActivityDetail {
  readonly publicId: string;
  readonly title: string;
  readonly type: NamedReference;
  readonly period?: Period;
  readonly organizations: readonly NamedReference[];
  readonly roles: readonly string[];
  readonly performance: Performance;
  readonly coverUrl?: string;
  readonly description?: string;
  readonly sessions: readonly Session[];
  readonly resources: readonly Link[];
  readonly events: readonly ContentReference[];
  readonly related: readonly RelatedContent[];
}

export interface EventActivity {
  readonly kind: 'teaching' | 'activity';
  readonly publicId: string;
  readonly title: string;
  readonly period?: Period;
  readonly organizations: readonly NamedReference[];
  readonly roles: readonly string[];
}

export interface EventDetail {
  readonly publicId: string;
  readonly title: string;
  readonly period?: Period;
  readonly organizations: readonly NamedReference[];
  readonly description?: string;
  readonly activities: readonly EventActivity[];
  readonly relatedEvents: readonly ContentReference[];
}

export interface TeachingStatistics {
  readonly count?: number;
  readonly hours?: number;
  readonly organizationCount: number;
  readonly organizations: readonly NamedReference[];
  readonly types: readonly NamedReference[];
  readonly calculatedAt: string;
}

export interface TeachingListQuery {
  readonly search?: string;
  readonly typeIds?: readonly string[];
  readonly years?: readonly string[];
  readonly organizationIds?: readonly string[];
  readonly roles?: readonly string[];
  readonly sortBy?: 'startDate';
  readonly sortOrder?: 'asc' | 'desc';
  readonly offset?: string;
  readonly limit?: string;
}

export interface ListResult<T> {
  readonly items: readonly T[];
  readonly total: number;
  readonly offset: number;
  readonly limit: number;
  readonly categoryCounts: Readonly<Record<string, readonly CategoryCount[]>>;
}

export interface CategoryCount {
  readonly id: string;
  readonly name: string;
  readonly count: number;
}

export interface RelatedContent {
  readonly kind: 'project' | 'writing';
  readonly publicId: string;
  readonly title: string;
}
