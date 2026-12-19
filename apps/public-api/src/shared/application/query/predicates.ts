import { sql, type SQL, type SQLWrapper } from 'drizzle-orm';

export interface PublicationColumns {
  readonly publicationStatus: SQLWrapper;
  readonly publishedAt: SQLWrapper;
}

export interface AssetReferenceColumns {
  readonly isPublic: SQLWrapper;
}

export interface PublicAssetColumns {
  readonly state: SQLWrapper;
  readonly isPubliclyDeliverable: SQLWrapper;
}

export interface SessionVisibilityColumns {
  readonly isPublic: SQLWrapper;
}

export function publishedPredicate(columns: PublicationColumns): SQL {
  return sql`${columns.publicationStatus} = ${'published'} AND ${columns.publishedAt} IS NOT NULL`;
}

export function publicAssetPredicate(
  reference: AssetReferenceColumns,
  asset: PublicAssetColumns,
): SQL {
  return sql`${reference.isPublic} = ${true} AND ${asset.state} = ${'active'} AND ${asset.isPubliclyDeliverable} = ${true}`;
}

export function publicSessionPredicate(
  session: SessionVisibilityColumns,
  parent: PublicationColumns,
): SQL {
  return sql`${session.isPublic} = ${true} AND ${publishedPredicate(parent)}`;
}
