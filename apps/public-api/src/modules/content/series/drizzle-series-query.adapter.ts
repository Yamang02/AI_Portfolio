import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, eq, inArray, isNotNull, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE } from '../../../database/database.tokens';
import {
  asset,
  publicReadSchema,
  series,
  seriesWriting,
  writing,
} from '../../../database/schema';
import {
  publicAssetPredicate,
  publishedPredicate,
} from '../../../shared/application/query';
import type { SeriesListQuery, SeriesReadPort } from './series.read-port';

@Injectable()
export class DrizzleSeriesQueryAdapter implements SeriesReadPort {
  constructor(
    @Inject(DATABASE)
    private readonly db: NodePgDatabase<typeof publicReadSchema>,
  ) {}

  async list(page: SeriesListQuery) {
    const roots = await this.db
      .select({
        id: series.id,
        publicId: series.publicId,
        title: series.title,
        summary: series.summary,
        coverAssetId: series.coverAssetId,
        sortOrder: series.sortOrder,
        writingCount: sql<number>`count(distinct ${writing.id})::int`,
      })
      .from(series)
      .innerJoin(seriesWriting, eq(seriesWriting.seriesId, series.id))
      .innerJoin(
        writing,
        and(
          eq(writing.id, seriesWriting.writingId),
          publishedPredicate(writing),
        ),
      )
      .where(publishedPredicate(series))
      .groupBy(
        series.id,
        series.publicId,
        series.title,
        series.summary,
        series.coverAssetId,
        series.sortOrder,
      )
      .orderBy(asc(series.sortOrder), asc(series.id))
      .limit(page.limit)
      .offset(page.offset);
    const totalRows = await this.db
      .select({ count: sql<number>`count(distinct ${series.id})::int` })
      .from(series)
      .innerJoin(seriesWriting, eq(seriesWriting.seriesId, series.id))
      .innerJoin(
        writing,
        and(
          eq(writing.id, seriesWriting.writingId),
          publishedPredicate(writing),
        ),
      )
      .where(publishedPredicate(series));
    const coverById = await this.covers(
      roots.flatMap((row) => row.coverAssetId === null ? [] : [row.coverAssetId]),
    );
    const items = roots.map((row) => ({
      ...this.toSummary(row, coverById),
      writingCount: row.writingCount,
    }));

    return {
      items,
      total: Number(totalRows[0]?.count ?? 0),
      offset: page.offset,
      limit: page.limit,
      categoryCounts: {},
    };
  }

  async detail(publicId: string) {
    const [root] = await this.db
      .select({
        id: series.id,
        publicId: series.publicId,
        title: series.title,
        summary: series.summary,
        coverAssetId: series.coverAssetId,
      })
      .from(series)
      .where(and(eq(series.publicId, publicId), publishedPredicate(series)))
      .limit(1);
    if (!root) throw new NotFoundException();

    const rows = await this.db
      .select({ publicId: writing.publicId })
      .from(seriesWriting)
      .innerJoin(
        series,
        and(
          eq(series.id, seriesWriting.seriesId),
          publishedPredicate(series),
        ),
      )
      .innerJoin(
        writing,
        and(
          eq(writing.id, seriesWriting.writingId),
          publishedPredicate(writing),
        ),
      )
      .where(eq(seriesWriting.seriesId, root.id))
      .orderBy(asc(seriesWriting.sortOrder), asc(writing.id));
    const writingIds = [...new Set(rows.map((row) => row.publicId))];
    if (writingIds.length === 0) throw new NotFoundException();

    const covers = await this.covers(
      root.coverAssetId === null ? [] : [root.coverAssetId],
    );

    return {
      publicId: root.publicId,
      title: root.title,
      ...(root.summary !== null ? { summary: root.summary } : {}),
      ...(root.coverAssetId !== null && covers.has(root.coverAssetId)
        ? { coverUrl: covers.get(root.coverAssetId) }
        : {}),
      writingCount: writingIds.length,
      writingIds,
    };
  }

  private toSummary(
    row: {
      readonly publicId: string;
      readonly title: string;
      readonly summary: string | null;
      readonly coverAssetId: number | null;
    },
    covers: ReadonlyMap<number, string>,
  ) {
    const coverUrl = row.coverAssetId === null
      ? undefined
      : covers.get(row.coverAssetId);

    return {
      publicId: row.publicId,
      title: row.title,
      ...(row.summary !== null ? { summary: row.summary } : {}),
      ...(coverUrl !== undefined ? { coverUrl } : {}),
    };
  }

  private async covers(ids: readonly number[]) {
    const output = new Map<number, string>();
    if (ids.length === 0) return output;

    const rows = await this.db
      .select({ id: series.coverAssetId, url: asset.deliveryLocator })
      .from(series)
      .innerJoin(
        asset,
        and(
          eq(asset.id, series.coverAssetId),
          publicAssetPredicate({ isPublic: sql`true` }, asset),
        ),
      )
      .where(and(
        inArray(series.coverAssetId, ids),
        publishedPredicate(series),
        isNotNull(asset.deliveryLocator),
      ));
    for (const row of rows) {
      if (row.id !== null && row.url !== null) output.set(row.id, row.url);
    }
    return output;
  }
}
