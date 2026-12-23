import type { WritingRelatedReadModel } from './writing.read-port';

export interface WritingRelatedRow {
  readonly projectPublicId: string | null;
  readonly projectTitle: string | null;
  readonly writingPublicId: string | null;
  readonly writingTitle: string | null;
  readonly teachingId?: number | null;
  readonly teachingPublicId?: string | null;
  readonly teachingTitle?: string | null;
  readonly activityId?: number | null;
  readonly activityPublicId?: string | null;
  readonly activityTitle?: string | null;
}

export function mergeWritingRelated(
  selfPublicId: string,
  groups: readonly (readonly WritingRelatedReadModel[])[],
): WritingRelatedReadModel[] {
  const seen = new Set<string>();
  const related: WritingRelatedReadModel[] = [];
  for (const item of groups.flat()) {
    if (item.kind === 'writing' && item.publicId === selfPublicId) continue;
    const key = `${item.kind}:${item.publicId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    related.push(item);
  }
  return related;
}

export function mapWritingRelatedRows(
  rows: readonly WritingRelatedRow[],
): WritingRelatedReadModel[] {
  const related: WritingRelatedReadModel[] = [];
  for (const row of rows) {
    if (row.projectPublicId !== null && row.projectTitle !== null) {
      related.push({ kind: 'project', publicId: row.projectPublicId, title: row.projectTitle });
    } else if (row.writingPublicId !== null && row.writingTitle !== null) {
      related.push({ kind: 'writing', publicId: row.writingPublicId, title: row.writingTitle });
    } else if (row.teachingPublicId && row.teachingTitle) {
      related.push({ kind: 'teaching', publicId: row.teachingPublicId, title: row.teachingTitle });
    } else if (row.activityPublicId && row.activityTitle) {
      related.push({ kind: 'activity', publicId: row.activityPublicId, title: row.activityTitle });
    }
  }
  return related;
}
