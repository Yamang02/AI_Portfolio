export interface ListQuery {
  readonly search?: string;
  readonly offset: number;
  readonly limit: number;
}

export interface ContentList<TItem, TFacets extends string> {
  readonly items: readonly TItem[];
  readonly total: number;
  readonly offset: number;
  readonly limit: number;
  readonly categoryCounts: Readonly<Record<TFacets, readonly { id: string; name: string; count: number }[]>>;
}

export function toExcerpt(markdown: string, maximum = 280): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    // A heading line ("## 문제") labels the text under it; the excerpt keeps only the sentences.
    .replace(/^\s{0,3}#{1,6}\s+.*$/gm, ' ')
    .replace(/[*_~`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return Array.from(plain).slice(0, maximum).join('');
}
