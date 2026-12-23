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

export function notDeleted(columns: SoftDeleteColumns): SQL {
  return sql`${columns.deletedAt} IS NULL`;
}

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
