import {
  mapNamedReference,
  mapPartialDate,
  mapPerformance,
  mapPeriod,
  type NamedReference,
  type Period,
} from '../../../shared/application/query';
import { sanitizeManagedMarkdown } from '../../../shared/application/markdown';
import type { Link, RelatedContent } from './activity.types';

export interface PeriodColumns {
  readonly startDate: string | null;
  readonly startDatePrecision: string | null;
  readonly endDate: string | null;
  readonly endDatePrecision: string | null;
  readonly isEndDateUndetermined: boolean;
}

export interface NamedRow {
  readonly id: number;
  readonly name: string;
}

export interface LinkRow {
  readonly label: string | null;
  readonly url: string;
}

export function mapActivityPeriod(row: PeriodColumns): Period | undefined {
  return mapPeriod(row);
}

export function mapNamedRows(rows: readonly NamedRow[]): readonly NamedReference[] {
  return rows.flatMap((row) => {
    const mapped = mapNamedReference(row.id, row.name);
    return mapped ? [mapped] : [];
  });
}

export function mapLinkRows(rows: readonly LinkRow[]): readonly Link[] {
  return rows.map((row) => ({
    ...(row.label ? { label: row.label } : {}),
    url: row.url,
  }));
}

export function mapJsonLinks(value: unknown): readonly Link[] {
  if (!Array.isArray(value)) return [];
  const links: Link[] = [];
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue;
    const row = item as Record<string, unknown>;
    if (typeof row.url !== 'string') continue;
    links.push({
      ...(typeof row.label === 'string' && row.label ? { label: row.label } : {}),
      url: row.url,
    });
  }
  return links;
}

export function mapTeachingPerformance(
  count: number | null,
  durationMinutes: number | null,
) {
  return mapPerformance(count, durationMinutes) ?? {};
}

export function sanitizeMarkdown(
  markdown: string | null,
  allowedUrls: ReadonlySet<string>,
  managedCloudName: string | undefined,
): string | undefined {
  return markdown === null
    ? undefined
    : sanitizeManagedMarkdown(markdown, { allowedUrls, managedCloudName });
}

export function toPlainTextExcerpt(markdown: string): string | undefined {
  const plainText = markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#>*_`~\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const excerpt = Array.from(plainText).slice(0, 280).join('');
  return excerpt || undefined;
}

export function mapRelatedContent(
  rows: readonly {
    readonly projectPublicId: string | null;
    readonly projectTitle: string | null;
    readonly writingPublicId: string | null;
    readonly writingTitle: string | null;
  }[],
): readonly RelatedContent[] {
  const result: RelatedContent[] = [];
  for (const row of rows) {
    if (row.projectPublicId && row.projectTitle) {
      result.push({ kind: 'project', publicId: row.projectPublicId, title: row.projectTitle });
      continue;
    }
    if (row.writingPublicId && row.writingTitle) {
      result.push({ kind: 'writing', publicId: row.writingPublicId, title: row.writingTitle });
    }
  }
  return result;
}

export function mapDay(
  value: string,
): { readonly value: string; readonly precision: 'day' } | undefined {
  const date = mapPartialDate(value, 'day');
  return date?.precision === 'day'
    ? { value: date.value, precision: 'day' }
    : undefined;
}

export function groupByOwner<T>(
  rows: readonly T[],
  ownerId: (row: T) => number,
): ReadonlyMap<number, readonly T[]> {
  const grouped = new Map<number, T[]>();
  for (const row of rows) {
    const key = ownerId(row);
    const bucket = grouped.get(key) ?? [];
    bucket.push(row);
    grouped.set(key, bucket);
  }
  return grouped;
}
