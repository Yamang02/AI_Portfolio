import type { NamedReference, Period } from '../../../shared/application/query';

export const PROJECT_READ_PORT = Symbol('PROJECT_READ_PORT');

export interface ProjectListQuery {
  readonly search?: string;
  readonly offset: number;
  readonly limit: number;
  readonly sortBy: 'order' | 'startDate' | 'publishedAt';
  readonly sortOrder?: 'asc' | 'desc';
  readonly participations?: readonly ('individual' | 'team')[];
  readonly statuses?: readonly ('in_progress' | 'completed' | 'on_hold')[];
  readonly technologyIds?: readonly string[];
}

export interface ProjectSummaryReadModel {
  readonly publicId: string;
  readonly title: string;
  readonly summary?: string;
  readonly coverUrl?: string;
  readonly participation?: 'individual' | 'team';
  readonly status?: 'in_progress' | 'completed' | 'on_hold';
  readonly period?: Period;
  readonly roles: readonly string[];
  readonly technologies: readonly NamedReference[];
  readonly publishedAt?: string;
  readonly order: number;
}

export interface ProjectRelatedReadModel {
  readonly kind: 'project' | 'writing';
  readonly publicId: string;
  readonly title: string;
}

/** A post marked as featured for the project, in either link direction, for the detail's post cards. */
export interface ProjectFeaturedWritingReadModel {
  readonly publicId: string;
  readonly type: 'article' | 'dev_log' | 'essay' | 'note';
  readonly title?: string;
  /** The post's own summary, sanitized like the post body. */
  readonly summary?: string;
  /** Plain text from the start of the sanitized body. */
  readonly excerpt?: string;
}

export interface ProjectDetailReadModel extends ProjectSummaryReadModel {
  readonly overview?: string;
  readonly contributions?: string;
  readonly links: readonly { readonly label: string; readonly url: string }[];
  readonly related: readonly ProjectRelatedReadModel[];
  readonly featuredWritings: readonly ProjectFeaturedWritingReadModel[];
  readonly tags: readonly NamedReference[];
}

export interface ProjectCategoryCounts {
  readonly participation: readonly { readonly id: string; readonly name: string; readonly count: number }[];
  readonly status: readonly { readonly id: string; readonly name: string; readonly count: number }[];
  readonly technology: readonly { readonly id: string; readonly name: string; readonly count: number }[];
}

export interface ProjectListReadModel {
  readonly items: readonly ProjectSummaryReadModel[];
  readonly total: number;
  readonly offset: number;
  readonly limit: number;
  readonly categoryCounts: ProjectCategoryCounts;
}

export interface ProjectReadPort {
  list(query: ProjectListQuery): Promise<ProjectListReadModel>;
  detail(publicId: string): Promise<ProjectDetailReadModel>;
  featured(): Promise<readonly ProjectSummaryReadModel[]>;
}
