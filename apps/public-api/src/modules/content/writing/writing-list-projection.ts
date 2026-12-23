import { toExcerpt } from '../content.types';
import {
  sanitizeOwnerMarkdown,
  type OwnerMarkdownAssetUrl,
} from './markdown-projection';

export interface WritingListSummaryRow {
  readonly id: number;
  readonly type: string;
  readonly title: string | null;
  readonly summary: string | null;
  readonly content: string | null;
}

export function projectWritingListSummary(
  row: WritingListSummaryRow,
  assetUrls: readonly OwnerMarkdownAssetUrl[],
  managedCloudName: string | undefined,
): { readonly summary?: string; readonly excerpt?: string } {
  const summary = row.summary === null
    ? undefined
    : sanitizeOwnerMarkdown(row.summary, row.id, assetUrls, managedCloudName);
  const needsExcerpt = row.summary === null || (row.type === 'note' && row.title === null);
  if (!needsExcerpt) {
    return summary !== undefined ? { summary } : {};
  }
  const excerptSource = summary ?? (row.content === null
    ? undefined
    : sanitizeOwnerMarkdown(row.content, row.id, assetUrls, managedCloudName));
  const excerpt = excerptSource ? toExcerpt(excerptSource) : undefined;
  return {
    ...(summary !== undefined ? { summary } : {}),
    ...(excerpt ? { excerpt } : {}),
  };
}
