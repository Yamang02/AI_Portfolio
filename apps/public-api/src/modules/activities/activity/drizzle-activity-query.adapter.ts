import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, inArray, isNotNull, or, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE } from '../../../database/database.tokens';
import {
  activity,
  activityPublicPerformance,
  activityType,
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
  writing,
} from '../../../database/schema';
import {
  normalizeManagedAssetUrl,
  sanitizeManagedMarkdown,
} from '../../../shared/application/markdown';
import { MANAGED_ASSET_TENANT } from '../../../shared/application/markdown/managed-asset.module';
import {
  mapContentReference,
  mapPerformance,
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
  type NamedRow,
} from '../shared/activity-mappers';
import type { ActivityDetail, Link, RelatedContent, Session } from '../shared/activity.types';
import { publicOrganization } from '../shared/organization-visibility';
import type { ActivityReadPort } from './activity.read-port';

type Database = NodePgDatabase<typeof publicReadSchema>;

@Injectable()
export class DrizzleActivityQueryAdapter implements ActivityReadPort {
  constructor(
    @Inject(DATABASE) private readonly db: Database,
    @Inject(MANAGED_ASSET_TENANT) private readonly managedCloudName: string | undefined,
  ) {}

  async detail(publicId: string): Promise<ActivityDetail | null> {
    const [root] = await this.db.select({
      id: activity.id,
      publicId: activity.publicId,
      title: activity.title,
      description: activity.description,
      roles: activity.roles,
      startDate: activity.startDate,
      startDatePrecision: activity.startDatePrecision,
      endDate: activity.endDate,
      endDatePrecision: activity.endDatePrecision,
      isEndDateUndetermined: activity.isEndDateUndetermined,
      typeId: activityType.id,
      typeName: activityType.name,
      performanceCount: activityPublicPerformance.count,
      durationMinutes: activityPublicPerformance.durationMinutes,
      coverUrl: asset.deliveryLocator,
    })
      .from(activity)
      .innerJoin(activityType, and(eq(activityType.id, activity.activityTypeId), notDeleted(activityType)))
      .leftJoin(
        activityPublicPerformance,
        eq(activityPublicPerformance.activityId, activity.id),
      )
      .leftJoin(
        asset,
        and(
          eq(asset.id, activity.coverAssetId),
          publicAssetPredicate({ isPublic: sql`true` }, asset),
        ),
      )
      .where(and(eq(activity.publicId, publicId), publishedPredicate(activity)))
      .limit(1);
    if (!root) return null;

    const [organizations, sessions, resources, markdownUrls, events, related] = await Promise.all([
      this.organizations(root.id),
      this.sessions(root.id),
      this.resources(root.id),
      this.ownerMarkdownUrls(root.id),
      this.events(root.id),
      this.related(root.id),
    ]);
    const sessionIds = sessions.map((session) => session.id);
    const [sessionResources, sessionMarkdownUrls] = await Promise.all([
      this.sessionResources(sessionIds),
      this.sessionMarkdownUrls(sessionIds),
    ]);

    const safeDescription = this.sanitize(root.description, markdownUrls);
    const mappedSessions: Session[] = sessions.flatMap((session) => {
      const date = mapDay(session.date);
      if (!date || !session.topic) return [];
      const allowlist = sessionMarkdownUrls.get(session.id) ?? new Set<string>();
      return [{
        date,
        topic: session.topic,
        ...(session.minutes !== null ? { minutes: session.minutes } : {}),
        ...(session.content !== null
          ? { content: this.sanitize(session.content, allowlist) ?? '' }
          : {}),
        ...(session.result !== null
          ? { result: this.sanitize(session.result, allowlist) ?? '' }
          : {}),
        ...(session.reflection !== null
          ? { reflection: this.sanitize(session.reflection, allowlist) ?? '' }
          : {}),
        resources: [
          ...mapJsonLinks(session.externalLinks),
          ...(sessionResources.get(session.id) ?? []),
        ],
      }];
    });

    return {
      publicId: root.publicId,
      title: root.title,
      type: { id: String(root.typeId), name: root.typeName },
      ...(mapActivityPeriod(root) ? { period: mapActivityPeriod(root) } : {}),
      organizations: mapNamedRows(organizations),
      roles: root.roles ?? [],
      performance: mapPerformance(root.performanceCount, root.durationMinutes) ?? {},
      ...(root.coverUrl ? { coverUrl: root.coverUrl } : {}),
      ...(safeDescription !== undefined ? { description: safeDescription } : {}),
      sessions: mappedSessions,
      resources,
      events,
      related,
    };
  }

  private async organizations(ownerId: number): Promise<NamedRow[]> {
    const rows = await this.db.select({
      id: organization.id,
      name: organization.name,
      relationId: organizationRelation.id,
      sortOrder: organizationRelation.sortOrder,
    })
      .from(organizationRelation)
      .innerJoin(activity, and(
        eq(activity.id, organizationRelation.activityId),
        publishedPredicate(activity),
      ))
      .innerJoin(organization, and(eq(organization.id, organizationRelation.organizationId), notDeleted(organization)))
      .where(and(eq(organizationRelation.activityId, ownerId), publicOrganization()))
      .orderBy(asc(organizationRelation.sortOrder), asc(organizationRelation.id));
    return this.deduplicateOrganizations(rows);
  }

  private async sessions(ownerId: number) {
    return this.db.select({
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
      .innerJoin(activity, eq(activity.id, performedSession.activityId))
      .where(and(
        eq(performedSession.activityId, ownerId),
        publicSessionPredicate(performedSession, activity),
      ))
      .orderBy(
        asc(performedSession.performedDate),
        asc(performedSession.sortOrder),
        asc(performedSession.id),
      );
  }

  private async resources(ownerId: number): Promise<readonly Link[]> {
    const rows = await this.db.select({
      label: assetReference.description,
      url: asset.deliveryLocator,
    })
      .from(assetReference)
      .innerJoin(activity, and(
        eq(activity.id, assetReference.activityId),
        publishedPredicate(activity),
      ))
      .innerJoin(asset, and(
        eq(asset.id, assetReference.assetId),
        publicAssetPredicate(assetReference, asset),
      ))
      .where(and(
        eq(assetReference.activityId, ownerId),
        eq(assetReference.source, 'structured'),
        isNotNull(asset.deliveryLocator),
      ))
      .orderBy(asc(assetReference.sortOrder), asc(assetReference.id));
    return rows.flatMap((row) => row.url
      ? [{ ...(row.label ? { label: row.label } : {}), url: row.url }]
      : []);
  }

  private async ownerMarkdownUrls(ownerId: number): Promise<ReadonlySet<string>> {
    const rows = await this.db.select({ url: asset.deliveryLocator })
      .from(assetReference)
      .innerJoin(activity, and(
        eq(activity.id, assetReference.activityId),
        publishedPredicate(activity),
      ))
      .innerJoin(asset, and(
        eq(asset.id, assetReference.assetId),
        publicAssetPredicate(assetReference, asset),
      ))
      .where(and(
        eq(assetReference.activityId, ownerId),
        eq(assetReference.source, 'markdown'),
        isNotNull(asset.deliveryLocator),
      ));
    return new Set(rows.flatMap((row) => row.url ? [normalizeManagedAssetUrl(row.url)] : []));
  }

  private async sessionResources(sessionIds: readonly number[]): Promise<ReadonlyMap<number, readonly Link[]>> {
    if (sessionIds.length === 0) return new Map();
    const rows = await this.db.select({
      sessionId: assetReference.performedSessionId,
      label: assetReference.description,
      url: asset.deliveryLocator,
    })
      .from(performedSession)
      .innerJoin(activity, and(
        eq(activity.id, performedSession.activityId),
        publishedPredicate(activity),
        publicSessionPredicate(performedSession, activity),
      ))
      .innerJoin(assetReference, eq(
        assetReference.performedSessionId,
        performedSession.id,
      ))
      .innerJoin(asset, and(
        eq(asset.id, assetReference.assetId),
        publicAssetPredicate(assetReference, asset),
      ))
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
    if (sessionIds.length === 0) return new Map<number, ReadonlySet<string>>();
    const rows = await this.db.select({
      sessionId: assetReference.performedSessionId,
      url: asset.deliveryLocator,
    })
      .from(performedSession)
      .innerJoin(activity, and(
        eq(activity.id, performedSession.activityId),
        publishedPredicate(activity),
        publicSessionPredicate(performedSession, activity),
      ))
      .innerJoin(assetReference, eq(
        assetReference.performedSessionId,
        performedSession.id,
      ))
      .innerJoin(asset, and(
        eq(asset.id, assetReference.assetId),
        publicAssetPredicate(assetReference, asset),
      ))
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

  private async events(ownerId: number) {
    const rows = await this.db.select({
      publicId: event.publicId,
      title: event.title,
    })
      .from(eventActivity)
      .innerJoin(activity, and(
        eq(activity.id, eventActivity.activityId),
        publishedPredicate(activity),
      ))
      .innerJoin(event, and(
        eq(event.id, eventActivity.eventId),
        publishedPredicate(event),
      ))
      .where(eq(eventActivity.activityId, ownerId))
      .orderBy(asc(event.publicId));
    const reference = rows[0] && mapContentReference(rows[0].publicId, rows[0].title);
    return reference ? [reference] : [];
  }

  private async related(ownerId: number): Promise<readonly RelatedContent[]> {
    const rows = await this.db.select({
      projectPublicId: project.publicId,
      projectTitle: project.title,
      writingPublicId: writing.publicId,
      writingTitle: writing.title,
    })
      .from(relatedContent)
      .innerJoin(activity, and(
        eq(activity.id, relatedContent.ownerActivityId),
        publishedPredicate(activity),
      ))
      .leftJoin(project, and(
        eq(project.id, relatedContent.targetProjectId),
        publishedPredicate(project),
      ))
      .leftJoin(writing, and(
        eq(writing.id, relatedContent.targetWritingId),
        publishedPredicate(writing),
      ))
      .where(and(
        eq(relatedContent.ownerActivityId, ownerId),
        or(isNotNull(project.id), isNotNull(writing.id)),
      ));
    return mapRelatedContent(rows);
  }

  private deduplicateOrganizations(
    rows: readonly {
      readonly id: number;
      readonly name: string;
      readonly relationId: number;
      readonly sortOrder: number;
    }[],
  ) {
    const seen = new Set<number>();
    return rows.flatMap((row) => {
      if (seen.has(row.id)) return [];
      seen.add(row.id);
      return [{ id: row.id, name: row.name }];
    });
  }

  private sanitize(markdown: string | null, allowedUrls: ReadonlySet<string>) {
    return markdown === null
      ? undefined
      : sanitizeManagedMarkdown(markdown, {
        allowedUrls,
        managedCloudName: this.managedCloudName,
      });
  }
}
