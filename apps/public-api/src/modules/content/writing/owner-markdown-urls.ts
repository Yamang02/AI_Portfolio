import { and, eq, inArray, isNotNull } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { asset, assetReference, publicReadSchema, writing } from '../../../database/schema';
import { notDeleted, publishedPredicate } from '../../../shared/application/query';
import type { OwnerMarkdownAssetUrl } from './markdown-projection';

/** Public asset URLs that each published writing's markdown may embed; anything else is stripped by the sanitizer. */
export async function readWritingMarkdownUrls(
  db: NodePgDatabase<typeof publicReadSchema>,
  ids: readonly number[],
): Promise<OwnerMarkdownAssetUrl[]> {
  if (!ids.length) return [];
  const rows = await db
    .select({ ownerId: assetReference.writingId, url: asset.deliveryLocator })
    .from(assetReference)
    .innerJoin(writing, and(eq(writing.id, assetReference.writingId), publishedPredicate(writing)))
    .innerJoin(
      asset,
      and(
        eq(asset.id, assetReference.assetId),
        eq(asset.state, 'active'),
        eq(asset.isPubliclyDeliverable, true),
        notDeleted(asset),
      ),
    )
    .where(and(
      inArray(assetReference.writingId, [...ids]),
      eq(assetReference.source, 'markdown'),
      eq(assetReference.isPublic, true),
      isNotNull(asset.deliveryLocator),
    ));
  return rows.flatMap((row) => row.ownerId !== null && row.url !== null
    ? [{ ownerId: row.ownerId, url: row.url }]
    : []);
}
