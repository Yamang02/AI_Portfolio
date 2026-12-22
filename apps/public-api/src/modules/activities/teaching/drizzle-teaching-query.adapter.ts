import { Inject, Injectable } from '@nestjs/common';
import {
  and,
  asc,
  countDistinct,
  desc,
  eq,
  exists,
  inArray,
  isNotNull,
  or,
  sql,
} from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE } from '../../../database/database.tokens';
import {
  asset,
  assetReference,
  event,
  eventActivity,
  organization,
  organizationRelation,
  performedSession,
  project,
  publicReadSchema,
  relatedContent,
  tag,
  tagReference,
  teaching,
  teachingPublicPerformance,
  teachingType,
  technology,
  technologyReference,
  writing,
} from '../../../database/schema';
import { publicTeachingOrganization } from '../shared/organization-visibility';
import { MANAGED_ASSET_TENANT } from '../../../shared/application/markdown/managed-asset.module';
import { normalizeManagedAssetUrl } from '../../../shared/application/markdown';
import {
  mapContentReference,
  notDeleted,
  publicAssetPredicate,
  publicSessionPredicate,
  publishedPredicate,
} from '../../../shared/application/query';
import {
  mapActivityPeriod,
  mapDay,
  mapJsonLinks,
  mapNamedRows,
  mapRelatedContent,
  mapTeachingPerformance,
  sanitizeMarkdown,
  toPlainTextExcerpt,
  type NamedRow,
} from '../shared/activity-mappers';
import type {
  CategoryCount,
  Link,
  ListResult,
  Session,
  TeachingDetail,
  TeachingStatistics,
  TeachingSummary,
} from '../shared/activity.types';
import type { TeachingListCriteria, TeachingReadPort } from './teaching.read-port';

type Database = NodePgDatabase<typeof publicReadSchema>;

const yearExpression = sql<string>`EXTRACT(YEAR FROM ${teaching.startDate})::text`;
const safeTextPattern = (value: string) => `%${value.replace(/[!%_]/g, '!$&')}%`;

@Injectable()
export class DrizzleTeachingQueryAdapter implements TeachingReadPort {
  constructor(
    @Inject(DATABASE) private readonly db: Database,
    @Inject(MANAGED_ASSET_TENANT) private readonly managedCloudName: string | undefined,
  ) {}

  async list(criteria: TeachingListCriteria): Promise<ListResult<TeachingSummary>> {
    const where = this.filters(criteria);
    const startDateOrder = criteria.sortOrder === 'asc'
      ? asc(teaching.startDate)
      : desc(teaching.startDate);
    const [roots, totalRows, categoryCounts] = await Promise.all([
      this.db.select({
        id: teaching.id,
        publicId: teaching.publicId,
        title: teaching.title,
        description: teaching.description,
        roles: teaching.roles,
        startDate: teaching.startDate,
        startDatePrecision: teaching.startDatePrecision,
        endDate: teaching.endDate,
        endDatePrecision: teaching.endDatePrecision,
        isEndDateUndetermined: teaching.isEndDateUndetermined,
        typeId: teachingType.id,
        typeName: teachingType.name,
        performanceCount: teachingPublicPerformance.count,
        durationMinutes: teachingPublicPerformance.durationMinutes,
        coverUrl: asset.deliveryLocator,
      })
        .from(teaching)
        .innerJoin(teachingType, and(eq(teachingType.id, teaching.teachingTypeId), notDeleted(teachingType)))
        .leftJoin(
          teachingPublicPerformance,
          eq(teachingPublicPerformance.teachingId, teaching.id),
        )
        .leftJoin(
          asset,
          and(
            eq(asset.id, teaching.coverAssetId),
            publicAssetPredicate({ isPublic: sql`true` }, asset),
          ),
        )
        .where(where)
        .orderBy(
          // Drizzle's PostgreSQL order helper does not expose NULLS LAST for ordinary columns.
          sql`${startDateOrder} NULLS LAST`,
          asc(teaching.id),
        )
        .limit(criteria.limit)
        .offset(criteria.offset),
      this.db.select({ total: countDistinct(teaching.id) })
        .from(teaching)
        .innerJoin(teachingType, and(eq(teachingType.id, teaching.teachingTypeId), notDeleted(teachingType)))
        .where(where),
      this.facets(criteria),
    ]);

    const expansions = await this.expand(roots);
    const items = roots.map((row) => this.mapSummary(row, expansions.get(row.id)));
    return {
      items,
      total: Number(totalRows[0]?.total ?? 0),
      offset: criteria.offset,
      limit: criteria.limit,
      categoryCounts,
    };
  }

  async detail(publicId: string): Promise<TeachingDetail | null> {
    const [root] = await this.db.select({
      id: teaching.id,
      publicId: teaching.publicId,
      title: teaching.title,
      description: teaching.description,
      roles: teaching.roles,
      startDate: teaching.startDate,
      startDatePrecision: teaching.startDatePrecision,
      endDate: teaching.endDate,
      endDatePrecision: teaching.endDatePrecision,
      isEndDateUndetermined: teaching.isEndDateUndetermined,
      typeId: teachingType.id,
      typeName: teachingType.name,
      performanceCount: teachingPublicPerformance.count,
      durationMinutes: teachingPublicPerformance.durationMinutes,
      coverUrl: asset.deliveryLocator,
    })
      .from(teaching)
      .innerJoin(teachingType, and(eq(teachingType.id, teaching.teachingTypeId), notDeleted(teachingType)))
      .leftJoin(
        teachingPublicPerformance,
        eq(teachingPublicPerformance.teachingId, teaching.id),
      )
      .leftJoin(
        asset,
        and(
          eq(asset.id, teaching.coverAssetId),
          publicAssetPredicate({ isPublic: sql`true` }, asset),
        ),
      )
      .where(and(eq(teaching.publicId, publicId), publishedPredicate(teaching)))
      .limit(1);
    if (!root) return null;

    const expansions = await this.expand([root]);
    const expanded = expansions.get(root.id);
    const sessionRows = await this.db.select({
      id: performedSession.id,
      date: performedSession.performedDate,
      topic: performedSession.topic,
      minutes: performedSession.durationMinutes,
      content: performedSession.content,
      result: performedSession.result,
      reflection: performedSession.reflection,
      externalLinks: performedSession.externalLinks,
    })
      .from(performedSession)
      .innerJoin(teaching, eq(teaching.id, performedSession.teachingId))
      .where(and(
        eq(performedSession.teachingId, root.id),
        publicSessionPredicate(performedSession, teaching),
      ))
      .orderBy(
        asc(performedSession.performedDate),
        asc(performedSession.sortOrder),
        asc(performedSession.id),
      );
    const sessionIds = sessionRows.map((row) => row.id);
    const [sessionResources, sessionAllowedUrls, related] = await Promise.all([
      this.sessionResources(sessionIds),
      this.sessionMarkdownUrls(sessionIds),
      this.related(root.id),
    ]);
    const base = this.mapSummary(root, expanded);
    const sessions: Session[] = sessionRows.flatMap((row) => {
      const date = mapDay(row.date);
      if (!date || !row.topic) return [];
      const allowedUrls = sessionAllowedUrls.get(row.id) ?? new Set<string>();
      return [{
        date,
        topic: row.topic,
        ...(row.minutes !== null ? { minutes: row.minutes } : {}),
        ...(row.content !== null
          ? { content: sanitizeMarkdown(row.content, allowedUrls, this.managedCloudName) ?? '' }
          : {}),
        ...(row.result !== null
          ? { result: sanitizeMarkdown(row.result, allowedUrls, this.managedCloudName) ?? '' }
          : {}),
        ...(row.reflection !== null
          ? { reflection: sanitizeMarkdown(row.reflection, allowedUrls, this.managedCloudName) ?? '' }
          : {}),
        resources: [
          ...mapJsonLinks(row.externalLinks),
          ...(sessionResources.get(row.id) ?? []),
        ],
      }];
    });
    const description = sanitizeMarkdown(
      root.description,
      expanded?.markdownUrls ?? new Set(),
      this.managedCloudName,
    );
    return {
      ...base,
      ...(description !== undefined ? { description } : {}),
      sessions,
      related,
    };
  }

  async statistics(): Promise<TeachingStatistics> {
    const [performanceRows, organizations, types] = await Promise.all([
      this.db.select({
        count: sql<number | null>`sum(${teachingPublicPerformance.count})::int`,
        durationMinutes: sql<number | null>`sum(${teachingPublicPerformance.durationMinutes})::int`,
      })
        .from(teaching)
        .innerJoin(
          teachingPublicPerformance,
          eq(teachingPublicPerformance.teachingId, teaching.id),
        )
        .where(publishedPredicate(teaching)),
      this.db.selectDistinct({ id: organization.id, name: organization.name })
        .from(teaching)
        .innerJoin(
          organizationRelation,
          and(eq(organizationRelation.teachingId, teaching.id), publicTeachingOrganization),
        )
        .innerJoin(
          organization,
          and(eq(organization.id, organizationRelation.organizationId), notDeleted(organization)),
        )
        .where(publishedPredicate(teaching))
        .orderBy(asc(organization.name), asc(organization.id)),
      this.db.selectDistinct({ id: teachingType.id, name: teachingType.name })
        .from(teaching)
        .innerJoin(teachingType, and(eq(teachingType.id, teaching.teachingTypeId), notDeleted(teachingType)))
        .where(publishedPredicate(teaching))
        .orderBy(asc(teachingType.name), asc(teachingType.id)),
    ]);
    const totals = performanceRows[0];
    const performance = mapTeachingPerformance(
      totals?.count ?? null,
      totals?.durationMinutes ?? null,
    );
    return {
      ...performance,
      organizationCount: organizations.length,
      organizations: organizations.map((row) => ({ id: String(row.id), name: row.name })),
      types: types.map((row) => ({ id: String(row.id), name: row.name })),
      calculatedAt: new Date().toISOString(),
    };
  }

  private filters(criteria: TeachingListCriteria, excluded?: 'type' | 'year' | 'organization' | 'role') {
    const conditions: SQL[] = [publishedPredicate(teaching)];
    if (criteria.search) {
      const pattern = safeTextPattern(criteria.search);
      const organizationSearch = this.db.select({ id: organizationRelation.id })
        .from(organizationRelation)
        .innerJoin(
          organization,
          and(eq(organization.id, organizationRelation.organizationId), notDeleted(organization)),
        )
        .where(and(
          and(eq(organizationRelation.teachingId, teaching.id), publicTeachingOrganization),
          sql`${organization.name} ILIKE ${pattern} ESCAPE '!'`,
        ));
      conditions.push(or(
        sql`${teaching.title} ILIKE ${pattern} ESCAPE '!'`,
        exists(organizationSearch),
      )!);
    }
    if (excluded !== 'type' && criteria.typeIds?.length) {
      conditions.push(inArray(teachingType.id, criteria.typeIds.map(Number)));
    }
    if (excluded !== 'year' && criteria.years?.length) {
      conditions.push(inArray(yearExpression, criteria.years));
    }
    if (excluded !== 'organization' && criteria.organizationIds?.length) {
      const matchingOrganization = this.db.select({ id: organizationRelation.id })
        .from(organizationRelation)
        .innerJoin(
          organization,
          and(eq(organization.id, organizationRelation.organizationId), notDeleted(organization)),
        )
        .where(and(
          and(eq(organizationRelation.teachingId, teaching.id), publicTeachingOrganization),
          inArray(
            organizationRelation.organizationId,
            criteria.organizationIds.map(Number),
          ),
        ));
      conditions.push(exists(matchingOrganization));
    }
    if (excluded !== 'role' && criteria.roles?.length) {
      const roleArray = sql`ARRAY[${sql.join(
        criteria.roles.map((role) => sql`${role}`),
        sql`, `,
      )}]::text[]`;
      conditions.push(sql`${teaching.roles} && ${roleArray}`);
    }
    return and(...conditions);
  }

  private async facets(criteria: TeachingListCriteria) {
    const [type, year, organizationFacet, role] = await Promise.all([
      this.typeFacet(criteria),
      this.yearFacet(criteria),
      this.organizationFacet(criteria),
      this.roleFacet(criteria),
    ]);
    return { type, year, organization: organizationFacet, role };
  }

  private async typeFacet(criteria: TeachingListCriteria): Promise<readonly CategoryCount[]> {
    const candidates = this.db.selectDistinct({ id: teachingType.id, name: teachingType.name })
      .from(teaching)
      .innerJoin(teachingType, and(eq(teachingType.id, teaching.teachingTypeId), notDeleted(teachingType)))
      .where(publishedPredicate(teaching))
      .as('type_candidates');
    const counts = this.db.select({
      typeId: teachingType.id,
      count: countDistinct(teaching.id).as('count'),
    })
      .from(teaching)
      .innerJoin(teachingType, and(eq(teachingType.id, teaching.teachingTypeId), notDeleted(teachingType)))
      .where(this.filters(criteria, 'type'))
      .groupBy(teachingType.id)
      .as('type_counts');
    const rows = await this.db.select({
      id: candidates.id,
      name: candidates.name,
      count: sql<number>`coalesce(${counts.count}, 0)::int`,
    })
      .from(candidates)
      .leftJoin(counts, eq(counts.typeId, candidates.id))
      .orderBy(asc(candidates.name), asc(candidates.id));
    return rows.map((row) => ({ id: String(row.id), name: row.name, count: row.count }));
  }

  private async yearFacet(criteria: TeachingListCriteria): Promise<readonly CategoryCount[]> {
    const candidates = this.db.selectDistinct({ id: yearExpression.as('id') })
      .from(teaching)
      .where(and(publishedPredicate(teaching), isNotNull(teaching.startDate)))
      .as('year_candidates');
    const counts = this.db.select({
      yearId: yearExpression.as('yearId'),
      count: countDistinct(teaching.id).as('count'),
    })
      .from(teaching)
      .innerJoin(teachingType, and(eq(teachingType.id, teaching.teachingTypeId), notDeleted(teachingType)))
      .where(and(this.filters(criteria, 'year'), isNotNull(teaching.startDate)))
      .groupBy(yearExpression)
      .as('year_counts');
    const rows = await this.db.select({
      id: candidates.id,
      count: sql<number>`coalesce(${counts.count}, 0)::int`,
    })
      .from(candidates)
      .leftJoin(counts, eq(counts.yearId, candidates.id))
      .orderBy(desc(candidates.id));
    return rows.map((row) => ({ id: row.id, name: row.id, count: row.count }));
  }

  private async organizationFacet(criteria: TeachingListCriteria): Promise<readonly CategoryCount[]> {
    const candidates = this.db.selectDistinct({ id: organization.id, name: organization.name })
      .from(teaching)
      .innerJoin(
        organizationRelation,
        and(eq(organizationRelation.teachingId, teaching.id), publicTeachingOrganization),
      )
      .innerJoin(organization, and(eq(organization.id, organizationRelation.organizationId), notDeleted(organization)))
      .where(publishedPredicate(teaching))
      .as('organization_candidates');
    const counts = this.db.select({
      organizationId: organization.id,
      count: countDistinct(teaching.id).as('count'),
    })
      .from(teaching)
      .innerJoin(teachingType, and(eq(teachingType.id, teaching.teachingTypeId), notDeleted(teachingType)))
      .innerJoin(
        organizationRelation,
        and(eq(organizationRelation.teachingId, teaching.id), publicTeachingOrganization),
      )
      .innerJoin(organization, and(eq(organization.id, organizationRelation.organizationId), notDeleted(organization)))
      .where(this.filters(criteria, 'organization'))
      .groupBy(organization.id)
      .as('organization_counts');
    const rows = await this.db.select({
      id: candidates.id,
      name: candidates.name,
      count: sql<number>`coalesce(${counts.count}, 0)::int`,
    })
      .from(candidates)
      .leftJoin(counts, eq(counts.organizationId, candidates.id))
      .orderBy(asc(candidates.name), asc(candidates.id));
    return rows.map((row) => ({ id: String(row.id), name: row.name, count: row.count }));
  }

  private async roleFacet(criteria: TeachingListCriteria): Promise<readonly CategoryCount[]> {
    const candidateRows = await this.db.select({ roles: teaching.roles })
      .from(teaching)
      .where(publishedPredicate(teaching));
    const counts = this.db.select({ id: teaching.id, roles: teaching.roles })
      .from(teaching)
      .innerJoin(teachingType, and(eq(teachingType.id, teaching.teachingTypeId), notDeleted(teachingType)))
      .where(this.filters(criteria, 'role'));
    const rows = await counts;
    const values = new Set<string>();
    for (const row of candidateRows) {
      for (const value of row.roles ?? []) values.add(value);
    }
    const countByRole = new Map<string, number>();
    for (const row of rows) {
      for (const value of new Set(row.roles ?? [])) {
        countByRole.set(value, (countByRole.get(value) ?? 0) + 1);
      }
    }
    return [...values].sort().map((value) => ({
      id: value,
      name: value,
      count: countByRole.get(value) ?? 0,
    }));
  }

  private async expand(roots: readonly TeachingRoot[]) {
    const ids = roots.map((row) => row.id);
    const result = new Map<number, TeachingExpansion>();
    if (!ids.length) return result;

    const [organizations, topics, technologies, events, resources, markdownUrls] =
      await Promise.all([
        this.organizations(ids),
        this.topics(ids),
        this.technologies(ids),
        this.events(ids),
        this.resources(ids),
        this.ownerMarkdownUrls(ids),
      ]);
    for (const root of roots) {
      result.set(root.id, {
        organizations: organizations.get(root.id) ?? [],
        topics: topics.get(root.id) ?? [],
        technologies: technologies.get(root.id) ?? [],
        events: events.get(root.id) ?? [],
        resources: resources.get(root.id) ?? [],
        markdownUrls: markdownUrls.get(root.id) ?? new Set(),
      });
    }
    return result;
  }

  private async organizations(ids: readonly number[]) {
    const rows = await this.db.select({
      ownerId: organizationRelation.teachingId,
      id: organization.id,
      name: organization.name,
      relationId: organizationRelation.id,
    })
      .from(organizationRelation)
      .innerJoin(
        teaching,
        and(
          eq(teaching.id, organizationRelation.teachingId),
          publishedPredicate(teaching),
        ),
      )
      .innerJoin(organization, and(eq(organization.id, organizationRelation.organizationId), notDeleted(organization)))
      .where(and(inArray(organizationRelation.teachingId, ids), publicTeachingOrganization))
      .orderBy(
        asc(organizationRelation.teachingId),
        asc(organizationRelation.sortOrder),
        asc(organizationRelation.id),
      );
    const grouped = new Map<number, NamedRow[]>();
    const seen = new Map<number, Set<number>>();
    for (const row of rows) {
      if (row.ownerId === null) continue;
      const ownerSeen = seen.get(row.ownerId) ?? new Set<number>();
      if (ownerSeen.has(row.id)) continue;
      ownerSeen.add(row.id);
      seen.set(row.ownerId, ownerSeen);
      const bucket = grouped.get(row.ownerId) ?? [];
      bucket.push({ id: row.id, name: row.name });
      grouped.set(row.ownerId, bucket);
    }
    return grouped;
  }

  // Teaching topics are tags (2026-12-20): a short fixed list chosen per teaching in Admin.
  private async topics(ids: readonly number[]) {
    const rows = await this.db.select({
      ownerId: tagReference.teachingId,
      id: tag.id,
      name: tag.name,
    })
      .from(tagReference)
      .innerJoin(
        teaching,
        and(
          eq(teaching.id, tagReference.teachingId),
          publishedPredicate(teaching),
        ),
      )
      .innerJoin(tag, and(eq(tag.id, tagReference.tagId), notDeleted(tag)))
      .where(inArray(tagReference.teachingId, ids))
      .orderBy(asc(tagReference.teachingId), asc(tag.name), asc(tag.id));
    return this.groupNamedRows(rows);
  }

  private async technologies(ids: readonly number[]) {
    const rows = await this.db.select({
      ownerId: technologyReference.teachingId,
      id: technology.id,
      name: technology.name,
    })
      .from(technologyReference)
      .innerJoin(
        teaching,
        and(
          eq(teaching.id, technologyReference.teachingId),
          publishedPredicate(teaching),
        ),
      )
      .innerJoin(technology, and(eq(technology.id, technologyReference.technologyId), notDeleted(technology)))
      .where(inArray(technologyReference.teachingId, ids))
      .orderBy(asc(technologyReference.teachingId), asc(technology.name), asc(technology.id));
    return this.groupNamedRows(rows);
  }

  private async events(ids: readonly number[]) {
    const rows = await this.db.select({
      ownerId: eventActivity.teachingId,
      publicId: event.publicId,
      title: event.title,
    })
      .from(eventActivity)
      .innerJoin(
        teaching,
        and(
          eq(teaching.id, eventActivity.teachingId),
          publishedPredicate(teaching),
        ),
      )
      .innerJoin(
        event,
        and(
          eq(event.id, eventActivity.eventId),
          publishedPredicate(event),
        ),
      )
      .where(inArray(eventActivity.teachingId, ids))
      .orderBy(asc(eventActivity.teachingId), asc(event.publicId));
    const grouped = new Map<number, { readonly publicId: string; readonly title: string }[]>();
    for (const row of rows) {
      if (row.ownerId === null || grouped.has(row.ownerId)) continue;
      grouped.set(row.ownerId, [{ publicId: row.publicId, title: row.title }]);
    }
    return grouped;
  }

  private async resources(ids: readonly number[]) {
    const rows = await this.db.select({
      ownerId: assetReference.teachingId,
      label: assetReference.description,
      url: asset.deliveryLocator,
    })
      .from(assetReference)
      .innerJoin(
        teaching,
        and(
          eq(teaching.id, assetReference.teachingId),
          publishedPredicate(teaching),
        ),
      )
      .innerJoin(
        asset,
        and(
          eq(asset.id, assetReference.assetId),
          publicAssetPredicate(assetReference, asset),
        ),
      )
      .where(and(
        inArray(assetReference.teachingId, ids),
        eq(assetReference.source, 'structured'),
        isNotNull(asset.deliveryLocator),
      ))
      .orderBy(
        asc(assetReference.teachingId),
        asc(assetReference.sortOrder),
        asc(assetReference.id),
      );
    const grouped = new Map<number, Link[]>();
    for (const row of rows) {
      if (row.ownerId === null || row.url === null) continue;
      const bucket = grouped.get(row.ownerId) ?? [];
      bucket.push({ ...(row.label ? { label: row.label } : {}), url: row.url });
      grouped.set(row.ownerId, bucket);
    }
    return grouped;
  }

  private async ownerMarkdownUrls(ids: readonly number[]) {
    const rows = await this.db.select({
      ownerId: assetReference.teachingId,
      url: asset.deliveryLocator,
    })
      .from(assetReference)
      .innerJoin(
        teaching,
        and(
          eq(teaching.id, assetReference.teachingId),
          publishedPredicate(teaching),
        ),
      )
      .innerJoin(
        asset,
        and(
          eq(asset.id, assetReference.assetId),
          publicAssetPredicate(assetReference, asset),
        ),
      )
      .where(and(
        inArray(assetReference.teachingId, ids),
        eq(assetReference.source, 'markdown'),
        isNotNull(asset.deliveryLocator),
      ));
    const grouped = new Map<number, Set<string>>();
    for (const row of rows) {
      if (row.ownerId === null || row.url === null) continue;
      const bucket = grouped.get(row.ownerId) ?? new Set<string>();
      bucket.add(normalizeManagedAssetUrl(row.url));
      grouped.set(row.ownerId, bucket);
    }
    return grouped;
  }

  private async sessionResources(sessionIds: readonly number[]) {
    if (!sessionIds.length) return new Map<number, readonly Link[]>();
    const rows = await this.db.select({
      sessionId: assetReference.performedSessionId,
      label: assetReference.description,
      url: asset.deliveryLocator,
    })
      .from(performedSession)
      .innerJoin(teaching, and(
        eq(teaching.id, performedSession.teachingId),
        publishedPredicate(teaching),
        publicSessionPredicate(performedSession, teaching),
      ))
      .innerJoin(assetReference, eq(
        assetReference.performedSessionId,
        performedSession.id,
      ))
      .innerJoin(
        asset,
        and(
          eq(asset.id, assetReference.assetId),
          publicAssetPredicate(assetReference, asset),
        ),
      )
      .where(and(
        inArray(performedSession.id, sessionIds),
        eq(assetReference.source, 'structured'),
        isNotNull(asset.deliveryLocator),
      ))
      .orderBy(
        asc(performedSession.id),
        asc(assetReference.sortOrder),
        asc(assetReference.id),
      );
    const grouped = new Map<number, Link[]>();
    for (const row of rows) {
      if (row.sessionId === null || row.url === null) continue;
      const bucket = grouped.get(row.sessionId) ?? [];
      bucket.push({ ...(row.label ? { label: row.label } : {}), url: row.url });
      grouped.set(row.sessionId, bucket);
    }
    return grouped;
  }

  private async sessionMarkdownUrls(sessionIds: readonly number[]) {
    if (!sessionIds.length) return new Map<number, ReadonlySet<string>>();
    const rows = await this.db.select({
      sessionId: assetReference.performedSessionId,
      url: asset.deliveryLocator,
    })
      .from(performedSession)
      .innerJoin(teaching, and(
        eq(teaching.id, performedSession.teachingId),
        publishedPredicate(teaching),
        publicSessionPredicate(performedSession, teaching),
      ))
      .innerJoin(assetReference, eq(
        assetReference.performedSessionId,
        performedSession.id,
      ))
      .innerJoin(
        asset,
        and(
          eq(asset.id, assetReference.assetId),
          publicAssetPredicate(assetReference, asset),
        ),
      )
      .where(and(
        inArray(performedSession.id, sessionIds),
        eq(assetReference.source, 'markdown'),
        isNotNull(asset.deliveryLocator),
      ));
    const grouped = new Map<number, Set<string>>();
    for (const row of rows) {
      if (row.sessionId === null || row.url === null) continue;
      const bucket = grouped.get(row.sessionId) ?? new Set<string>();
      bucket.add(normalizeManagedAssetUrl(row.url));
      grouped.set(row.sessionId, bucket);
    }
    return grouped;
  }

  private async related(ownerId: number) {
    const rows = await this.db.select({
      projectPublicId: project.publicId,
      projectTitle: project.title,
      writingPublicId: writing.publicId,
      writingTitle: writing.title,
    })
      .from(relatedContent)
      .innerJoin(
        teaching,
        and(
          eq(teaching.id, relatedContent.ownerTeachingId),
          publishedPredicate(teaching),
        ),
      )
      .leftJoin(
        project,
        and(
          eq(project.id, relatedContent.targetProjectId),
          publishedPredicate(project),
        ),
      )
      .leftJoin(
        writing,
        and(
          eq(writing.id, relatedContent.targetWritingId),
          publishedPredicate(writing),
        ),
      )
      .where(and(
        eq(relatedContent.ownerTeachingId, ownerId),
        or(isNotNull(project.id), isNotNull(writing.id)),
      ));
    return mapRelatedContent(rows);
  }

  private mapSummary(root: TeachingRoot, expansion?: TeachingExpansion): TeachingSummary {
    const markdown = sanitizeMarkdown(
      root.description,
      expansion?.markdownUrls ?? new Set(),
      this.managedCloudName,
    );
    const excerpt = markdown ? toPlainTextExcerpt(markdown) : undefined;
    const organizations = expansion?.organizations ?? [];
    return {
      publicId: root.publicId,
      title: root.title,
      type: { id: String(root.typeId), name: root.typeName },
      ...(mapActivityPeriod(root) ? { period: mapActivityPeriod(root) } : {}),
      organizations: mapNamedRows(organizations),
      roles: root.roles ?? [],
      performance: mapTeachingPerformance(root.performanceCount, root.durationMinutes),
      ...(root.coverUrl ? { coverUrl: root.coverUrl } : {}),
      ...(excerpt ? { descriptionExcerpt: excerpt } : {}),
      topics: mapNamedRows(expansion?.topics ?? []),
      technologies: mapNamedRows(expansion?.technologies ?? []),
      events: (expansion?.events ?? []).flatMap((row) => {
        const reference = mapContentReference(row.publicId, row.title);
        return reference ? [reference] : [];
      }),
      resources: expansion?.resources ?? [],
    };
  }

  private groupNamedRows(
    rows: readonly { readonly ownerId: number | null; readonly id: number; readonly name: string }[],
  ) {
    const grouped = new Map<number, NamedRow[]>();
    for (const row of rows) {
      if (row.ownerId === null) continue;
      const bucket = grouped.get(row.ownerId) ?? [];
      bucket.push({ id: row.id, name: row.name });
      grouped.set(row.ownerId, bucket);
    }
    return grouped;
  }
}

type TeachingRoot = {
  readonly id: number;
  readonly publicId: string;
  readonly title: string;
  readonly description: string | null;
  readonly roles: string[] | null;
  readonly startDate: string | null;
  readonly startDatePrecision: 'year' | 'month' | 'day' | null;
  readonly endDate: string | null;
  readonly endDatePrecision: 'year' | 'month' | 'day' | null;
  readonly isEndDateUndetermined: boolean;
  readonly typeId: number;
  readonly typeName: string;
  readonly performanceCount: number | null;
  readonly durationMinutes: number | null;
  readonly coverUrl: string | null;
};

type TeachingExpansion = {
  readonly organizations: readonly NamedRow[];
  readonly topics: readonly NamedRow[];
  readonly technologies: readonly NamedRow[];
  readonly events: readonly { readonly publicId: string; readonly title: string }[];
  readonly resources: readonly Link[];
  readonly markdownUrls: ReadonlySet<string>;
};
