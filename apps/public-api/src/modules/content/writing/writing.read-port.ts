import type { NamedReference } from '../../../shared/application/query';

export const WRITING_READ_PORT = Symbol('WRITING_READ_PORT');

export interface WritingListQuery {
  readonly sortBy?: 'publishedAt';
  readonly search?: string;
  readonly types?: readonly ('article' | 'dev_log' | 'essay' | 'note')[];
  readonly seriesId?: string;
  readonly years?: readonly string[];
  readonly technologyIds?: readonly string[];
  readonly tagIds?: readonly string[];
  /** Project public IDs; a post matches when it links to the project in either direction. */
  readonly projectIds?: readonly string[];
  readonly offset: number;
  readonly limit: number;
  readonly sortOrder: 'asc' | 'desc';
}

export interface WritingSeriesMembership {
  readonly publicId: string;
  readonly title: string;
  readonly order: number;
}

export interface WritingSummaryReadModel {
  readonly publicId: string;
  readonly type: 'article' | 'dev_log' | 'essay' | 'note';
  readonly title?: string;
  readonly summary?: string;
  readonly excerpt?: string;
  readonly coverUrl?: string;
  readonly publishedAt?: string;
  readonly technologies: readonly NamedReference[];
  readonly tags: readonly NamedReference[];
  readonly series: readonly WritingSeriesMembership[];
}

export interface WritingRelatedReadModel {
  readonly kind: 'project' | 'writing';
  readonly publicId: string;
  readonly title: string;
}

export interface WritingDetailReadModel extends WritingSummaryReadModel {
  readonly kdcCode?: string;
  readonly createdAt?: string;
  readonly updatedAt?: string;
  readonly body?: string;
  readonly related: readonly WritingRelatedReadModel[];
}

export interface WritingCategoryCounts {
  readonly type: readonly { readonly id: string; readonly name: string; readonly count: number }[];
  readonly series: readonly { readonly id: string; readonly name: string; readonly count: number }[];
  readonly year: readonly { readonly id: string; readonly name: string; readonly count: number }[];
  readonly technology: readonly { readonly id: string; readonly name: string; readonly count: number }[];
  readonly tag: readonly { readonly id: string; readonly name: string; readonly count: number }[];
  readonly project: readonly { readonly id: string; readonly name: string; readonly count: number }[];
}

export interface WritingListReadModel {
  readonly items: readonly WritingSummaryReadModel[];
  readonly total: number;
  readonly offset: number;
  readonly limit: number;
  readonly categoryCounts: WritingCategoryCounts;
}

export interface WritingReadPort {
  list(query: WritingListQuery): Promise<WritingListReadModel>;
  detail(publicId: string): Promise<WritingDetailReadModel>;
}
