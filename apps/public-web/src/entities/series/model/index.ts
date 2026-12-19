export type SeriesSummary = {
  readonly publicId: string;
  readonly title: string;
  readonly summary?: string;
  readonly coverUrl?: string;
  readonly writingCount: number;
};

export type Series = SeriesSummary & { readonly writingIds: readonly string[] };
