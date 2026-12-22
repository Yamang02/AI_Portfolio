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
import { DATABASE } from '../../../database/database.tokens';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  asset,
  homeFeatured,
  project,
  projectLink,
  relatedContent,
  tag,
  tagReference,
  technology,
  technologyReference,
  writing,
  publicReadSchema,
} from '../../../database/schema';
import {
  mapNamedReference,
  mapPeriod,
  mapPublication,
  notDeleted,
  publicAssetPredicate,
  publishedPredicate,
} from '../../../shared/application/query';
import type { NamedReference } from '../../../shared/application/query';
import type {
  ProjectFeaturedWritingReadModel,
  ProjectListQuery,
  ProjectRelatedReadModel,
  ProjectReadPort,
} from './project.read-port';
import { technologyDisplayOrder } from '../../../shared/application/query/technology-order';
import { MANAGED_ASSET_TENANT } from '../../../shared/application/markdown/managed-asset.module';
import { toExcerpt } from '../content.types';
import { sanitizeOwnerMarkdown } from '../writing/markdown-projection';
import { readWritingMarkdownUrls } from '../writing/owner-markdown-urls';

interface ProjectSummaryRow {
  readonly id: number;
  readonly publicId: string;
  readonly title: string;
  readonly summary: string | null;
  readonly status: 'in_progress' | 'completed' | 'on_hold' | null;
  readonly participation: 'individual' | 'team' | null;
  readonly roles: string[] | null;
  readonly startDate: string | null;
  readonly startDatePrecision: 'year' | 'month' | 'day' | null;
  readonly endDate: string | null;
  readonly endDatePrecision: 'year' | 'month' | 'day' | null;
  readonly isEndDateUndetermined: boolean;
  readonly publishedAt: Date | null;
  readonly order: number;
}

const summaryColumns = {
  id: project.id,
  publicId: project.publicId,
  title: project.title,
  summary: project.summary,
  status: project.status,
  participation: project.participation,
  roles: project.roles,
  startDate: project.startDate,
  startDatePrecision: project.startDatePrecision,
  endDate: project.endDate,
  endDatePrecision: project.endDatePrecision,
  isEndDateUndetermined: project.isEndDateUndetermined,
  publishedAt: project.publishedAt,
  order: project.sortOrder,
};

@Injectable()
export class DrizzleProjectQueryAdapter implements ProjectReadPort {
  constructor(
    @Inject(DATABASE) private readonly db: NodePgDatabase<typeof publicReadSchema>,
    @Inject(MANAGED_ASSET_TENANT)
    private readonly managedCloudName: string | undefined,
  ) {}

  async list(input: ProjectListQuery) {
    const where = and(...this.filters(input));
    const sortOrder = input.sortOrder ?? (input.sortBy === 'order' ? 'asc' : 'desc');
    const sortDate = input.sortBy === 'publishedAt' ? project.publishedAt : project.startDate;
    const order = input.sortBy === 'order'
      ? sortOrder === 'desc' ? desc(project.sortOrder) : asc(project.sortOrder)
      : input.sortBy === 'startDate'
        ? sortOrder === 'asc' ? asc(project.startDate) : desc(project.startDate)
        : sortOrder === 'asc' ? asc(project.publishedAt) : desc(project.publishedAt);
    const [rows, totalRows] = await Promise.all([
      this.db
        .select({
          id: project.id,
          publicId: project.publicId,
          title: project.title,
          summary: project.summary,
          status: project.status,
          participation: project.participation,
          roles: project.roles,
          startDate: project.startDate,
          startDatePrecision: project.startDatePrecision,
          endDate: project.endDate,
          endDatePrecision: project.endDatePrecision,
          isEndDateUndetermined: project.isEndDateUndetermined,
          publishedAt: project.publishedAt,
          order: project.sortOrder,
          cover: asset.deliveryLocator,
        })
        .from(project)
        .leftJoin(
          asset,
          and(
            eq(asset.id, project.coverAssetId),
            publicAssetPredicate({ isPublic: sql`true` }, asset),
          ),
        )
        .where(where)
        .orderBy(sql`${sortDate} IS NULL`, order, asc(project.id))
        .limit(input.limit)
        .offset(input.offset),
      this.db
        .select({ count: sql<number>`count(distinct ${project.id})::int` })
        .from(project)
        .where(where),
    ]);
    const rootRows = dedupe(rows, (row) => row.id);
    const items = await this.summaries(rootRows);
    return {
      items,
      total: Number(totalRows[0]?.count ?? 0),
      offset: input.offset,
      limit: input.limit,
      categoryCounts: await this.facets(input),
    };
  }

  async featured() {
    const rows = await this.db
      .select({
        ...summaryColumns,
        cover: asset.deliveryLocator,
        featuredOrder: homeFeatured.sortOrder,
      })
      .from(homeFeatured)
      .innerJoin(project, and(eq(project.id, homeFeatured.projectId), publishedPredicate(project)))
      .leftJoin(
        asset,
        and(
          eq(asset.id, project.coverAssetId),
          publicAssetPredicate({ isPublic: sql`true` }, asset),
        ),
      )
      .where(isNotNull(homeFeatured.projectId))
      .orderBy(asc(homeFeatured.sortOrder), asc(homeFeatured.id));
    return this.summaries(dedupe(rows, (row) => row.id));
  }

  private async summaries(
    rootRows: readonly (ProjectSummaryRow & { readonly cover: string | null })[],
  ) {
    const ids = rootRows.map((row) => row.id);
    const techRows = ids.length > 0
      ? await this.db
        .select({
          projectId: technologyReference.projectId,
          id: technology.id,
          name: technology.name,
        })
        .from(technologyReference)
        .innerJoin(
          project,
          and(
            eq(project.id, technologyReference.projectId),
            publishedPredicate(project),
          ),
        )
        .innerJoin(technology, and(eq(technology.id, technologyReference.technologyId), notDeleted(technology)))
        .where(inArray(technologyReference.projectId, ids))
        .orderBy(...technologyDisplayOrder(technologyReference.sortOrder, technology.id, technology.name))
      : [];
    const techByProject = group(techRows, (row) => row.projectId);
    return rootRows.map((row) => this.toSummary(row, techByProject));
  }

  private toSummary(
    row: ProjectSummaryRow & { readonly cover: string | null },
    techByProject: ReadonlyMap<
      number | null,
      readonly { readonly id: number; readonly name: string }[]
    >,
  ) {
    const period = mapPeriod(row);
    const technologies = (techByProject.get(row.id) ?? [])
      .map((technologyRow) => mapNamedReference(technologyRow.id, technologyRow.name))
      .filter((technologyRow): technologyRow is NamedReference => technologyRow !== undefined);
    return {
      publicId: row.publicId,
      title: row.title,
      ...(row.summary !== null ? { summary: row.summary } : {}),
      ...(row.cover !== null ? { coverUrl: row.cover } : {}),
      ...(row.participation !== null ? { participation: row.participation } : {}),
      ...(row.status !== null ? { status: row.status } : {}),
      ...(period !== undefined ? { period } : {}),
      roles: row.roles ?? [],
      technologies,
      ...mapPublication(row.publishedAt),
      order: row.order,
    };
  }

  async detail(publicId: string) {
    const [row] = await this.db
      .select({
        id: project.id,
        publicId: project.publicId,
        title: project.title,
        summary: project.summary,
        overview: project.overview,
        contributions: project.contributions,
        status: project.status,
        participation: project.participation,
        roles: project.roles,
        startDate: project.startDate,
        startDatePrecision: project.startDatePrecision,
        endDate: project.endDate,
        endDatePrecision: project.endDatePrecision,
        isEndDateUndetermined: project.isEndDateUndetermined,
        publishedAt: project.publishedAt,
        order: project.sortOrder,
        coverAssetId: project.coverAssetId,
      })
      .from(project)
      .where(and(eq(project.publicId, publicId), publishedPredicate(project)))
      .limit(1);
    if (!row) throw new NotFoundException();
    const ownerProject = alias(project, 'owner_project');
    const targetProject = alias(project, 'target_project');
    const targetWriting = alias(writing, 'target_writing');
    const [links, techs, related, incoming, featuredWritings, tags] = await Promise.all([
      this.db
        .select({ label: projectLink.label, url: projectLink.url })
        .from(projectLink)
        .innerJoin(
          ownerProject,
          and(
            eq(ownerProject.id, projectLink.projectId),
            publishedPredicate(ownerProject),
          ),
        )
        .where(eq(projectLink.projectId, row.id))
        .orderBy(asc(projectLink.sortOrder), asc(projectLink.id)),
      this.db
        .select({ id: technology.id, name: technology.name })
        .from(technologyReference)
        .innerJoin(
          ownerProject,
          and(
            eq(ownerProject.id, technologyReference.projectId),
            publishedPredicate(ownerProject),
          ),
        )
        .innerJoin(technology, and(eq(technology.id, technologyReference.technologyId), notDeleted(technology)))
        .where(eq(technologyReference.projectId, row.id))
        .orderBy(...technologyDisplayOrder(technologyReference.sortOrder, technology.id, technology.name)),
      this.db
        .select({
          projectId: targetProject.publicId,
          projectTitle: targetProject.title,
          writingId: targetWriting.publicId,
          writingTitle: targetWriting.title,
        })
        .from(relatedContent)
        .innerJoin(
          ownerProject,
          and(
            eq(ownerProject.id, relatedContent.ownerProjectId),
            publishedPredicate(ownerProject),
          ),
        )
        .leftJoin(
          targetProject,
          and(
            eq(targetProject.id, relatedContent.targetProjectId),
            publishedPredicate(targetProject),
          ),
        )
        .leftJoin(
          targetWriting,
          and(
            eq(targetWriting.id, relatedContent.targetWritingId),
            publishedPredicate(targetWriting),
          ),
        )
        .where(and(
          eq(relatedContent.ownerProjectId, row.id),
          or(isNotNull(targetProject.id), isNotNull(targetWriting.id)),
        )),
      // Most links are owned by the post and point at the project; read that direction too.
      this.db
        .select({ writingId: writing.publicId, writingTitle: writing.title })
        .from(relatedContent)
        .innerJoin(writing, and(eq(writing.id, relatedContent.ownerWritingId), publishedPredicate(writing)))
        .where(eq(relatedContent.targetProjectId, row.id)),
      this.featuredWritings(row.id),
      // Tags sit under the technologies on the detail and open the writing list filtered by the tag.
      this.db
        .select({ id: tag.id, name: tag.name })
        .from(tagReference)
        .innerJoin(tag, and(eq(tag.id, tagReference.tagId), notDeleted(tag)))
        .where(eq(tagReference.projectId, row.id))
        .orderBy(asc(tag.name), asc(tag.id)),
    ]);
    const base = await this.summaryDetail(row, await this.cover(row.id), techs);
    const relatedItems: ProjectRelatedReadModel[] = [];
    for (const item of [...related, ...incoming.map((item) => ({ projectId: null, projectTitle: null, ...item }))]) {
      if (item.projectId !== null && item.projectTitle !== null) {
        relatedItems.push({
          kind: 'project',
          publicId: item.projectId,
          title: item.projectTitle,
        });
      } else if (item.writingId !== null && item.writingTitle !== null) {
        relatedItems.push({
          kind: 'writing',
          publicId: item.writingId,
          title: item.writingTitle,
        });
      }
    }
    return {
      ...base,
      ...(row.overview !== null ? { overview: row.overview } : {}),
      ...(row.contributions !== null ? { contributions: row.contributions } : {}),
      links,
      related: relatedItems.filter((item, index) => relatedItems.findIndex((other) =>
        other.kind === item.kind && other.publicId === item.publicId) === index),
      featuredWritings,
      tags: tags
        .map((item) => mapNamedReference(item.id, item.name))
        .filter((item): item is NamedReference => item !== undefined),
    };
  }

  /**
   * Posts marked featured for the project, whichever side owns the link, in their set order. Summary and excerpt
   * pass through the same markdown sanitizing as the post's own page.
   */
  private async featuredWritings(projectId: number): Promise<ProjectFeaturedWritingReadModel[]> {
    const rows = await this.db
      .select({
        id: writing.id,
        publicId: writing.publicId,
        type: writing.type,
        title: writing.title,
        summary: writing.summary,
        content: writing.content,
        sortOrder: relatedContent.sortOrder,
        relationId: relatedContent.id,
      })
      .from(relatedContent)
      .innerJoin(writing, and(
        or(
          and(eq(relatedContent.ownerProjectId, projectId), eq(writing.id, relatedContent.targetWritingId)),
          and(eq(relatedContent.targetProjectId, projectId), eq(writing.id, relatedContent.ownerWritingId)),
        ),
        publishedPredicate(writing),
      ))
      .where(eq(relatedContent.isPrimary, true))
      .orderBy(sql`${relatedContent.sortOrder} ASC NULLS LAST`, asc(relatedContent.id));
    const unique = rows.filter((item, index) => rows.findIndex((other) => other.id === item.id) === index);
    const urls = await readWritingMarkdownUrls(this.db, unique.map((item) => item.id));
    return unique.map((item) => {
      const summary = item.summary === null
        ? undefined
        : sanitizeOwnerMarkdown(item.summary, item.id, urls, this.managedCloudName);
      const body = item.content === null
        ? undefined
        : sanitizeOwnerMarkdown(item.content, item.id, urls, this.managedCloudName);
      const excerpt = body ? toExcerpt(body) : undefined;
      return {
        publicId: item.publicId,
        type: item.type,
        ...(item.title !== null ? { title: item.title } : {}),
        ...(summary ? { summary } : {}),
        ...(excerpt ? { excerpt } : {}),
      };
    });
  }

  private async summaryDetail(
    row: ProjectSummaryRow,
    cover: string | null,
    techs: readonly { id: number; name: string }[],
  ) {
    return {
      publicId: row.publicId,
      title: row.title,
      ...(row.summary ? { summary: row.summary } : {}),
      ...(cover ? { coverUrl: cover } : {}),
      ...(row.participation ? { participation: row.participation } : {}),
      ...(row.status ? { status: row.status } : {}),
      ...(mapPeriod(row) ? { period: mapPeriod(row) } : {}),
      roles: row.roles ?? [],
      technologies: techs
        .map((item) => mapNamedReference(item.id, item.name))
        .filter((item): item is NamedReference => item !== undefined),
      ...mapPublication(row.publishedAt),
      order: row.order,
    };
  }
  private async cover(id: number): Promise<string | null> {
    const [row] = await this.db
      .select({ url: asset.deliveryLocator })
      .from(project)
      .innerJoin(
        asset,
        and(
          eq(asset.id, project.coverAssetId),
          publicAssetPredicate({ isPublic: sql`true` }, asset),
        ),
      )
      .where(and(eq(project.id, id), publishedPredicate(project)))
      .limit(1);
    return row?.url ?? null;
  }
  private async facets(input: ProjectListQuery) {
    const [participation, status, technologies] = await Promise.all([
      this.db
        .select({
          id: project.participation,
          count: sql<number>`count(distinct ${project.id})::int`,
        })
        .from(project)
        .where(and(
          ...this.filters(input, 'participation'),
          isNotNull(project.participation),
        ))
        .groupBy(project.participation),
      this.db
        .select({
          id: project.status,
          count: sql<number>`count(distinct ${project.id})::int`,
        })
        .from(project)
        .where(and(...this.filters(input, 'status'), isNotNull(project.status)))
        .groupBy(project.status),
      this.db
        .select({
          id: technology.id,
          name: technology.name,
          count: sql<number>`count(distinct ${project.id})::int`,
        })
        .from(project)
        .innerJoin(
          technologyReference,
          eq(technologyReference.projectId, project.id),
        )
        .innerJoin(
          technology,
          and(eq(technology.id, technologyReference.technologyId), notDeleted(technology)),
        )
        .where(and(...this.filters(input, 'technology')))
        .groupBy(technology.id, technology.name)
        .orderBy(asc(technology.name), asc(technology.id)),
    ]);
    const toCounts = <T extends { id: string | null; count: number }>(
      rows: readonly T[],
      values: readonly string[],
    ) => {
      const map = new Map(rows.map((row) => [row.id, Number(row.count)]));
      return values.map((id) => ({ id, name: id, count: map.get(id) ?? 0 }));
    };
    return {
      participation: toCounts(participation, ['individual', 'team']),
      status: toCounts(status, ['in_progress', 'completed', 'on_hold']),
      technology: technologies.map((row) => ({ id: String(row.id), name: row.name, count: Number(row.count) })),
    };
  }
  private filters(input: ProjectListQuery, excluded?: 'participation' | 'status' | 'technology') {
    const conditions = [publishedPredicate(project)];
    if (input.search) {
      const search = `%${escapeLike(input.search)}%`;
      conditions.push(or(ilike(project.title, search), ilike(project.summary, search))!);
    }
    if (excluded !== 'participation' && input.participations?.length) {
      conditions.push(inArray(project.participation, input.participations));
    }
    if (excluded !== 'status' && input.statuses?.length) {
      conditions.push(inArray(project.status, input.statuses));
    }
    if (excluded !== 'technology' && input.technologyIds?.length) {
      const technologyIds = input.technologyIds.map(Number);
      conditions.push(exists(
        this.db
          .select({ referenceId: technologyReference.id })
          .from(technologyReference)
          .innerJoin(technology, and(eq(technology.id, technologyReference.technologyId), notDeleted(technology)))
          .where(and(
            eq(technologyReference.projectId, project.id),
            inArray(technologyReference.technologyId, technologyIds),
          )),
      ));
    }
    return conditions;
  }
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

function dedupe<T>(rows: readonly T[], key: (row: T) => number): T[] {
  const seen = new Set<number>();
  return rows.filter((row) => {
    const id = key(row);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

function group<T, K>(rows: readonly T[], key: (row: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>();
  for (const row of rows) {
    const value = key(row);
    map.set(value, [...(map.get(value) ?? []), row]);
  }
  return map;
}
