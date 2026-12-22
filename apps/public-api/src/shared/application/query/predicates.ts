import { sql, type SQL, type SQLWrapper } from 'drizzle-orm';

export interface SoftDeleteColumns {
  readonly deletedAt: SQLWrapper;
}

export interface PublicationColumns extends SoftDeleteColumns {
  readonly publicationStatus: SQLWrapper;
  readonly publishedAt: SQLWrapper;
}

export interface AssetReferenceColumns {
  readonly isPublic: SQLWrapper;
}

export interface PublicAssetColumns extends SoftDeleteColumns {
  readonly state: SQLWrapper;
  readonly isPubliclyDeliverable: SQLWrapper;
}

export interface SessionVisibilityColumns {
  readonly isPublic: SQLWrapper;
}

/**
 * Soft-deleted rows (Admin migration 0007) never reach a public read. There is no RLS, so every
 * base-table query must carry this predicate; the public views already filter deleted rows.
 * Classification, organization and asset joins apply it directly, while published content and
 * deliverable assets get it through the shared predicates below.
 */
export function notDeleted(columns: SoftDeleteColumns): SQL {
  return sql`${columns.deletedAt} IS NULL`;
}

/**
 * Published, not soft-deleted and not scheduled for later: a future published_at stays out until
 * that time. Legacy published rows with no date stay visible until the base migration requires
 * published_at.
 */
export function publishedPredicate(columns: PublicationColumns): SQL {
  return sql`(${columns.publicationStatus} = ${'published'} AND (${columns.publishedAt} IS NULL OR ${columns.publishedAt} <= now()) AND ${notDeleted(columns)})`;
}

export function publicAssetPredicate(
  reference: AssetReferenceColumns,
  asset: PublicAssetColumns,
): SQL {
  return sql`${reference.isPublic} = ${true} AND ${asset.state} = ${'active'} AND ${asset.isPubliclyDeliverable} = ${true} AND ${notDeleted(asset)}`;
}

export function publicSessionPredicate(
  session: SessionVisibilityColumns,
  parent: PublicationColumns,
): SQL {
  return sql`${session.isPublic} = ${true} AND ${publishedPredicate(parent)}`;
}
