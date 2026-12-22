export const SERIES_READ_PORT = Symbol('SERIES_READ_PORT');

export interface SeriesListQuery {
  readonly offset: number;
  readonly limit: number;
}

export interface SeriesSummaryReadModel {
  readonly publicId: string;
  readonly title: string;
  readonly summary?: string;
  readonly coverUrl?: string;
  readonly writingCount: number;
}

export interface SeriesListReadModel {
  readonly items: readonly SeriesSummaryReadModel[];
  readonly total: number;
  readonly offset: number;
  readonly limit: number;
  readonly categoryCounts: Readonly<Record<string, never>>;
}

export interface SeriesDetailReadModel extends SeriesSummaryReadModel {
  readonly writingIds: readonly string[];
}

export interface SeriesReadPort {
  list(query: SeriesListQuery): Promise<SeriesListReadModel>;
  detail(publicId: string): Promise<SeriesDetailReadModel>;
}
