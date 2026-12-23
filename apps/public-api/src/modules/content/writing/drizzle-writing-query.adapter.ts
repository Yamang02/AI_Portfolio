import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  and,
  asc,
  desc,
  eq,
  exists,
  ilike,
  inArray,
  isNotNull,
  or,
  sql,
} from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE } from '../../../database/database.tokens';
import {
  activity,
  asset,
  event,
  eventActivity,
  project,
  publicReadSchema,
  relatedContent,
  series,
  seriesWriting,
  tag,
  tagReference,
  teaching,
  technology,
  technologyReference,
  writing,
} from '../../../database/schema';
import { MANAGED_ASSET_TENANT } from '../../../shared/application/markdown/managed-asset.module';
import { sanitizeOwnerMarkdown } from './markdown-projection';
import { readWritingMarkdownUrls } from './owner-markdown-urls';
import { projectWritingListSummary } from './writing-list-projection';
import { mapWritingRelatedRows, mergeWritingRelated } from './writing-related';
import { mapNamedReference, mapPublication, notDeleted, publicAssetPredicate, publishedPredicate } from '../../../shared/application/query';
import type { NamedReference } from '../../../shared/application/query';
import { toExcerpt } from '../content.types';
import type {
  WritingListQuery,
  WritingReadPort,
} from './writing.read-port';

@Injectable()
export class DrizzleWritingQueryAdapter implements WritingReadPort {
  constructor(
    @Inject(DATABASE) private readonly db: NodePgDatabase<typeof publicReadSchema>,
    @Inject(MANAGED_ASSET_TENANT)
    private readonly managedCloudName: string | undefined,
  ) {}

  async list(input: WritingListQuery) {
    const roots = await this.listRoots(input);
    const count = await this.db
      .select({ count: sql<number>`count(distinct ${writing.id})::int` })
      .from(writing)
      .where(and(...this.filters(input)));
    const ids = roots.map((row) => row.id);
    const [technologies, tags, memberships, allowedUrls, covers] = await Promise.all([
      ids.length > 0 ? this.technologiesFor(ids) : [],
      ids.length > 0 ? this.tagsFor(ids) : [],
      ids.length > 0 ? this.membershipsFor(ids) : [],
      this.ownerMarkdownUrls(ids),
      this.covers(roots.map((row) => ({ id: row.id, coverAssetId: row.coverAssetId }))),
    ]);
    const techById = group(technologies, (row) => row.writingId);
    const tagById = group(tags, (row) => row.writingId);
    const seriesById = group(memberships, (row) => row.writingId);
    const items = roots.map((row) => {
      const coverUrl = covers.get(row.id);
      return {
        publicId: row.publicId,
        type: row.type,
        ...(row.title !== null ? { title: row.title } : {}),
        ...projectWritingListSummary(row, allowedUrls, this.managedCloudName),
        ...(coverUrl !== undefined ? { coverUrl } : {}),
        ...mapPublication(row.publishedAt),
        technologies: (techById.get(row.id) ?? [])
          .map((item) => mapNamedReference(item.id, item.name))
          .filter((item): item is NamedReference => item !== undefined),
        tags: (tagById.get(row.id) ?? [])
          .map((item) => mapNamedReference(item.id, item.name))
          .filter((item): item is NamedReference => item !== undefined),
        series: (seriesById.get(row.id) ?? []).map((membership) => ({
          publicId: membership.publicId,
          title: membership.title,
          order: membership.order,
        })),
      };
    });
    return {
      items,
      total: Number(count[0]?.count ?? 0),
      offset: input.offset,
      limit: input.limit,
      categoryCounts: await this.facets(input),
    };
  }

  async detail(publicId: string) {
    const [root] = await this.db
      .select({
        id: writing.id,
        publicId: writing.publicId,
        type: writing.type,
        title: writing.title,
        summary: writing.summary,
        content: writing.content,
        publishedAt: writing.publishedAt,
        coverAssetId: writing.coverAssetId,
        kdcCode: writing.kdcCode,
        createdAt: writing.createdAt,
        updatedAt: writing.updatedAt,
      })
      .from(writing)
      .where(and(eq(writing.publicId, publicId), publishedPredicate(writing)))
      .limit(1);
    if (!root) throw new NotFoundException();
    const [technologies, tags, memberships, cover, allowedUrls, related] = await Promise.all([
      this.db
        .select({ id: technology.id, name: technology.name })
        .from(technologyReference)
        .innerJoin(
          writing,
          and(
            eq(writing.id, technologyReference.writingId),
            publishedPredicate(writing),
          ),
        )
        .innerJoin(technology, and(eq(technology.id, technologyReference.technologyId), notDeleted(technology)))
        .where(eq(technologyReference.writingId, root.id))
        .orderBy(asc(technology.name), asc(technology.id)),
      this.db
        .select({ id: tag.id, name: tag.name })
        .from(tagReference)
        .innerJoin(
          writing,
          and(
            eq(writing.id, tagReference.writingId),
            publishedPredicate(writing),
          ),
        )
        .innerJoin(tag, and(eq(tag.id, tagReference.tagId), notDeleted(tag)))
        .where(eq(tagReference.writingId, root.id))
        .orderBy(asc(tag.name), asc(tag.id)),
      this.db
        .select({
          publicId: series.publicId,
          title: series.title,
          order: seriesWriting.sortOrder,
        })
        .from(seriesWriting)
        .innerJoin(
          writing,
          and(
            eq(writing.id, seriesWriting.writingId),
            publishedPredicate(writing),
          ),
        )
        .innerJoin(
          series,
          and(
            eq(series.id, seriesWriting.seriesId),
            publishedPredicate(series),
          ),
        )
        .where(eq(seriesWriting.writingId, root.id))
        .orderBy(asc(seriesWriting.sortOrder), asc(series.id)),
      this.cover(root.id),
      this.ownerMarkdownUrls([root.id]),
      this.related(root.id, root.publicId),
    ]);
    const safeContent = root.content === null
      ? null
      : sanitizeOwnerMarkdown(root.content, root.id, allowedUrls, this.managedCloudName);
    const safeSummary = root.summary === null
      ? null
      : sanitizeOwnerMarkdown(root.summary, root.id, allowedUrls, this.managedCloudName);
    return {
      publicId: root.publicId,
      type: root.type,
      ...(root.title !== null ? { title: root.title } : {}),
      ...(safeSummary !== null ? { summary: safeSummary } : {}),
      ...(root.summary === null && root.type === 'note' && safeContent
        ? { excerpt: toExcerpt(safeContent) }
        : {}),
      ...(cover ? { coverUrl: cover } : {}),
      ...mapPublication(root.publishedAt),
      technologies: technologies
        .map((item) => mapNamedReference(item.id, item.name))
        .filter((item): item is NamedReference => item !== undefined),
      tags: tags
        .map((item) => mapNamedReference(item.id, item.name))
        .filter((item): item is NamedReference => item !== undefined),
      series: memberships,
      ...(root.kdcCode !== null ? { kdcCode: root.kdcCode } : {}),
      ...(root.createdAt !== null ? { createdAt: root.createdAt.toISOString() } : {}),
      ...(root.updatedAt !== null ? { updatedAt: root.updatedAt.toISOString() } : {}),
      ...(safeContent !== null ? { body: safeContent } : {}),
      related,
    };
  }

  private selectRootRows() {
    return this.db.select({
      id: writing.id,
      publicId: writing.publicId,
      type: writing.type,
      title: writing.title,
      summary: writing.summary,
      content: writing.content,
      publishedAt: writing.publishedAt,
      coverAssetId: writing.coverAssetId,
    }).from(writing);
  }

  private listRoots(input: WritingListQuery) {
    if (input.seriesId) {
      return this.selectRootRows()
        .innerJoin(seriesWriting, eq(seriesWriting.writingId, writing.id))
        .innerJoin(
          series,
          and(
            eq(series.id, seriesWriting.seriesId),
            eq(series.publicId, input.seriesId),
            publishedPredicate(series),
          ),
        )
        .where(and(...this.filters(input, 'series')))
        .orderBy(asc(seriesWriting.sortOrder), asc(writing.id))
        .limit(input.limit)
        .offset(input.offset);
    }
    const publicationOrder = input.sortOrder === 'asc'
      ? asc(writing.publishedAt)
      : desc(writing.publishedAt);
    return this.selectRootRows()
      .where(and(...this.filters(input)))
      .orderBy(sql`${writing.publishedAt} IS NULL`, publicationOrder, desc(writing.id))
      .limit(input.limit)
      .offset(input.offset);
  }

  private filters(
    input: WritingListQuery,
    excluded?: 'type' | 'series' | 'year' | 'technology' | 'tag' | 'project',
  ) {
    const conditions = [publishedPredicate(writing)];
    if (input.search) {
      const search = `%${escapeLike(input.search)}%`;
      conditions.push(or(ilike(writing.title, search), ilike(writing.content, search))!);
    }
    if (excluded !== 'type' && input.types?.length) {
      conditions.push(inArray(writing.type, input.types));
    }
    if (excluded !== 'series' && input.seriesId) {
      conditions.push(exists(
        this.db.select({ writingId: seriesWriting.writingId })
          .from(seriesWriting)
          .innerJoin(
            series,
            and(
              eq(series.id, seriesWriting.seriesId),
              eq(series.publicId, input.seriesId),
              publishedPredicate(series),
            ),
          )
          .where(eq(seriesWriting.writingId, writing.id)),
      ));
    }
    if (excluded !== 'year' && input.years?.length) {
      conditions.push(inArray(
        sql<string>`EXTRACT(YEAR FROM ${writing.publishedAt})::text`,
        input.years,
      ));
    }
    if (excluded !== 'technology' && input.technologyIds?.length) {
      conditions.push(exists(
        this.db.select({ writingId: technologyReference.writingId })
          .from(technologyReference)
          .innerJoin(
            technology,
            and(eq(technology.id, technologyReference.technologyId), notDeleted(technology)),
          )
          .where(and(
            eq(technologyReference.writingId, writing.id),
            inArray(
              technologyReference.technologyId,
              input.technologyIds.map(Number),
            ),
          )),
      ));
    }
    if (excluded !== 'tag' && input.tagIds?.length) {
      conditions.push(exists(
        this.db.select({ writingId: tagReference.writingId })
          .from(tagReference)
          .innerJoin(tag, and(eq(tag.id, tagReference.tagId), notDeleted(tag)))
          .where(and(
            eq(tagReference.writingId, writing.id),
            inArray(tagReference.tagId, input.tagIds.map(Number)),
          )),
      ));
    }
    if (excluded !== 'project' && input.projectIds?.length) {
      const linkedProject = alias(project, 'filter_project');
      conditions.push(exists(
        this.db.select({ id: relatedContent.id })
          .from(relatedContent)
          .innerJoin(linkedProject, and(
            or(
              eq(linkedProject.id, relatedContent.targetProjectId),
              eq(linkedProject.id, relatedContent.ownerProjectId),
            ),
            inArray(linkedProject.publicId, [...input.projectIds]),
            publishedPredicate(linkedProject),
          ))
          .where(or(
            and(eq(relatedContent.ownerWritingId, writing.id), eq(relatedContent.targetProjectId, linkedProject.id)),
            and(eq(relatedContent.targetWritingId, writing.id), eq(relatedContent.ownerProjectId, linkedProject.id)),
          )),
      ));
    }
    return conditions;
  }
  private async cover(id: number): Promise<string | null> {
    const [row] = await this.db
      .select({ url: asset.deliveryLocator })
      .from(writing)
      .innerJoin(
        asset,
        and(
          eq(asset.id, writing.coverAssetId),
          publicAssetPredicate({ isPublic: sql`true` }, asset),
        ),
      )
      .where(and(eq(writing.id, id), publishedPredicate(writing)))
      .limit(1);
    return row?.url ?? null;
  }

  private async covers(roots: readonly { readonly id: number; readonly coverAssetId: number | null }[]) {
    const result = new Map<number, string>();
    const ids = roots
      .map((row) => row.coverAssetId)
      .filter((id): id is number => id !== null);
    if (ids.length === 0) return result;

    const rows = await this.db
      .select({
        writingId: writing.id,
        assetId: writing.coverAssetId,
        url: asset.deliveryLocator,
      })
      .from(writing)
      .innerJoin(
        asset,
        and(
          eq(asset.id, writing.coverAssetId),
          publicAssetPredicate({ isPublic: sql`true` }, asset),
        ),
      )
      .where(and(
        inArray(writing.id, roots.map((row) => row.id)),
        publishedPredicate(writing),
      ));
    for (const row of rows) {
      if (row.url !== null) result.set(row.writingId, row.url);
    }
    return result;
  }

  private async ownerMarkdownUrls(ids: readonly number[]) {
    return readWritingMarkdownUrls(this.db, ids);
  }

  private async technologiesFor(ids: readonly number[]) {
    return this.db
      .select({
        writingId: technologyReference.writingId,
        id: technology.id,
        name: technology.name,
      })
      .from(technologyReference)
      .innerJoin(
        writing,
        and(
          eq(writing.id, technologyReference.writingId),
          publishedPredicate(writing),
        ),
      )
      .innerJoin(technology, and(eq(technology.id, technologyReference.technologyId), notDeleted(technology)))
      .where(inArray(technologyReference.writingId, ids))
      .orderBy(asc(technology.name), asc(technology.id));
  }

  private async tagsFor(ids: readonly number[]) {
    return this.db
      .select({
        writingId: tagReference.writingId,
        id: tag.id,
        name: tag.name,
      })
      .from(tagReference)
      .innerJoin(
        writing,
        and(
          eq(writing.id, tagReference.writingId),
          publishedPredicate(writing),
        ),
      )
      .innerJoin(tag, and(eq(tag.id, tagReference.tagId), notDeleted(tag)))
      .where(inArray(tagReference.writingId, ids))
      .orderBy(asc(tag.name), asc(tag.id));
  }

  private async membershipsFor(ids: readonly number[]) {
    return this.db
      .select({
        writingId: seriesWriting.writingId,
        publicId: series.publicId,
        title: series.title,
        order: seriesWriting.sortOrder,
      })
      .from(seriesWriting)
      .innerJoin(
        writing,
        and(
          eq(writing.id, seriesWriting.writingId),
          publishedPredicate(writing),
        ),
      )
      .innerJoin(
        series,
        and(
          eq(series.id, seriesWriting.seriesId),
          publishedPredicate(series),
        ),
      )
      .where(inArray(seriesWriting.writingId, ids))
      .orderBy(asc(seriesWriting.sortOrder), asc(series.id));
  }

  private async related(id: number, selfPublicId: string) {
    const ownerWriting = alias(writing, 'owner_writing');
    const targetWriting = alias(writing, 'target_writing');
    const ownerProject = alias(project, 'related_owner_project');
    const [outgoing, incoming] = await Promise.all([
      this.db
        .select({
          projectPublicId: project.publicId,
          projectTitle: project.title,
          writingPublicId: targetWriting.publicId,
          writingTitle: targetWriting.title,
        })
        .from(relatedContent)
        .innerJoin(
          ownerWriting,
          and(
            eq(ownerWriting.id, relatedContent.ownerWritingId),
            publishedPredicate(ownerWriting),
          ),
        )
        .leftJoin(project, and(eq(project.id, relatedContent.targetProjectId), publishedPredicate(project)))
        .leftJoin(
          targetWriting,
          and(
            eq(targetWriting.id, relatedContent.targetWritingId),
            publishedPredicate(targetWriting),
          ),
        )
        .where(and(eq(relatedContent.ownerWritingId, id), or(isNotNull(project.id), isNotNull(targetWriting.id))!))
        .orderBy(sql`${relatedContent.sortOrder} ASC NULLS LAST`, asc(relatedContent.id)),
      this.db
        .select({
          projectPublicId: ownerProject.publicId,
          projectTitle: ownerProject.title,
          writingPublicId: ownerWriting.publicId,
          writingTitle: ownerWriting.title,
          teachingId: teaching.id,
          teachingPublicId: teaching.publicId,
          teachingTitle: teaching.title,
          activityId: activity.id,
          activityPublicId: activity.publicId,
          activityTitle: activity.title,
        })
        .from(relatedContent)
        .leftJoin(
          ownerProject,
          and(eq(ownerProject.id, relatedContent.ownerProjectId), publishedPredicate(ownerProject)),
        )
        .leftJoin(
          ownerWriting,
          and(
            eq(ownerWriting.id, relatedContent.ownerWritingId),
            publishedPredicate(ownerWriting),
          ),
        )
        .leftJoin(
          teaching,
          and(eq(teaching.id, relatedContent.ownerTeachingId), publishedPredicate(teaching)),
        )
        .leftJoin(
          activity,
          and(eq(activity.id, relatedContent.ownerActivityId), publishedPredicate(activity)),
        )
        .where(and(
          eq(relatedContent.targetWritingId, id),
          or(
            isNotNull(ownerProject.id),
            isNotNull(ownerWriting.id),
            isNotNull(teaching.id),
            isNotNull(activity.id),
          )!,
        ))
        .orderBy(sql`${relatedContent.sortOrder} ASC NULLS LAST`, asc(relatedContent.id)),
    ]);
    const teachingIds = incoming.flatMap((row) => row.teachingId !== null ? [row.teachingId] : []);
    const activityIds = incoming.flatMap((row) => row.activityId !== null ? [row.activityId] : []);
    const events = teachingIds.length > 0 || activityIds.length > 0
      ? await this.db
        .select({ publicId: event.publicId, title: event.title })
        .from(eventActivity)
        .innerJoin(event, and(eq(event.id, eventActivity.eventId), publishedPredicate(event)))
        .where(or(
          ...(teachingIds.length > 0 ? [inArray(eventActivity.teachingId, teachingIds)] : []),
          ...(activityIds.length > 0 ? [inArray(eventActivity.activityId, activityIds)] : []),
        ))
        .orderBy(asc(event.publicId))
      : [];
    return mergeWritingRelated(selfPublicId, [
      mapWritingRelatedRows(outgoing),
      mapWritingRelatedRows(incoming),
      events.map((row) => ({ kind: 'event' as const, publicId: row.publicId, title: row.title })),
    ]);
  }
  private async facets(input: WritingListQuery) {
    const facetProject = alias(project, 'facet_project');
    const [types, years, technologies, tags, seriesRows, projects] = await Promise.all([
      this.db.select({ id: writing.type, count: sql<number>`count(distinct ${writing.id})::int` })
        .from(writing)
        .where(and(...this.filters(input, 'type')))
        .groupBy(writing.type),
      this.db.select({
        id: sql<string>`EXTRACT(YEAR FROM ${writing.publishedAt})::text`,
        count: sql<number>`count(distinct ${writing.id})::int`,
      })
        .from(writing)
        .where(and(...this.filters(input, 'year'), isNotNull(writing.publishedAt)))
        .groupBy(sql`EXTRACT(YEAR FROM ${writing.publishedAt})`)
        .orderBy(desc(sql`EXTRACT(YEAR FROM ${writing.publishedAt})`)),
      this.db.select({
        id: technology.id,
        name: technology.name,
        count: sql<number>`count(distinct ${writing.id})::int`,
      })
        .from(writing)
        .innerJoin(technologyReference, eq(technologyReference.writingId, writing.id))
        .innerJoin(technology, and(eq(technology.id, technologyReference.technologyId), notDeleted(technology)))
        .where(and(...this.filters(input, 'technology')))
        .groupBy(technology.id, technology.name)
        .orderBy(asc(technology.name), asc(technology.id)),
      this.db.select({
        id: tag.id,
        name: tag.name,
        count: sql<number>`count(distinct ${writing.id})::int`,
      })
        .from(writing)
        .innerJoin(tagReference, eq(tagReference.writingId, writing.id))
        .innerJoin(tag, and(eq(tag.id, tagReference.tagId), notDeleted(tag)))
        .where(and(...this.filters(input, 'tag')))
        .groupBy(tag.id, tag.name)
        .orderBy(asc(tag.name), asc(tag.id)),
      this.db.select({
        id: series.publicId,
        name: series.title,
        count: sql<number>`count(distinct ${writing.id})::int`,
      })
        .from(writing)
        .innerJoin(seriesWriting, eq(seriesWriting.writingId, writing.id))
        .innerJoin(series, and(eq(series.id, seriesWriting.seriesId), publishedPredicate(series)))
        .where(and(...this.filters(input, 'series')))
        .groupBy(series.id, series.publicId, series.title)
        .orderBy(asc(series.title), asc(series.id)),
      this.db.select({
        id: facetProject.publicId,
        name: facetProject.title,
        count: sql<number>`count(distinct ${writing.id})::int`,
      })
        .from(writing)
        .innerJoin(relatedContent, or(
          eq(relatedContent.ownerWritingId, writing.id),
          eq(relatedContent.targetWritingId, writing.id),
        ))
        .innerJoin(facetProject, and(
          or(
            and(eq(relatedContent.ownerWritingId, writing.id), eq(facetProject.id, relatedContent.targetProjectId)),
            and(eq(relatedContent.targetWritingId, writing.id), eq(facetProject.id, relatedContent.ownerProjectId)),
          ),
          publishedPredicate(facetProject),
        ))
        .where(and(...this.filters(input, 'project')))
        .groupBy(facetProject.id, facetProject.publicId, facetProject.title)
        .orderBy(asc(facetProject.title), asc(facetProject.id)),
    ]);
    const typeValues = ['article', 'dev_log', 'essay', 'note'] as const;
    const typeCounts = new Map(types.map((row) => [row.id, Number(row.count)]));
    return {
      type: typeValues.map((id) => ({
        id,
        name: id,
        count: typeCounts.get(id) ?? 0,
      })),
      series: seriesRows.map((row) => ({
        id: row.id,
        name: row.name,
        count: Number(row.count),
      })),
      year: years.map((row) => ({
        id: row.id,
        name: row.id,
        count: Number(row.count),
      })),
      technology: technologies.map((row) => ({
        id: String(row.id),
        name: row.name,
        count: Number(row.count),
      })),
      tag: tags.map((row) => ({
        id: String(row.id),
        name: row.name,
        count: Number(row.count),
      })),
      project: projects.map((row) => ({
        id: row.id,
        name: row.name,
        count: Number(row.count),
      })),
    };
  }
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

function group<T extends { readonly writingId: number | null }>(
  rows: readonly T[],
  key: (row: T) => number | null,
): Map<number | null, T[]> {
  const result = new Map<number | null, T[]>();
  for (const row of rows) {
    const id = key(row);
    result.set(id, [...(result.get(id) ?? []), row]);
  }
  return result;
}
