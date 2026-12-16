export type Series = {
  readonly publicId: string;
  readonly title: string;
  readonly summary?: string;
  readonly coverUrl?: string;
  readonly writingIds: readonly string[]
};
