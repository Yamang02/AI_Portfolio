import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, isNotNull, or, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE } from '../../../database/database.tokens';
import {
  event,
  eventActivity,
  eventRelation,
  organization,
  organizationRelation,
  publicReadSchema,
  teaching,
  activity,
} from '../../../database/schema';
import {
  mapContentReference,
  notDeleted,
  publishedPredicate,
} from '../../../shared/application/query';
import { mapActivityPeriod, mapNamedRows, type NamedRow } from '../shared/activity-mappers';
import { publicOrganization } from '../shared/organization-visibility';
import type { EventActivity, EventDetail } from '../shared/activity.types';
import type { EventReadPort } from './event.read-port';

type Database = NodePgDatabase<typeof publicReadSchema>;

const relatedEvent = alias(event, 'related_event');
const teachingOrganizationRelation = alias(organizationRelation, 'teaching_organization_relation');
const activityOrganizationRelation = alias(organizationRelation, 'activity_organization_relation');
const teachingOrganization = alias(organization, 'teaching_organization');
const activityOrganization = alias(organization, 'activity_organization');

@Injectable()
export class DrizzleEventQueryAdapter implements EventReadPort {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async detail(publicId: string): Promise<EventDetail | null> {
    const [root] = await this.db.select({
      id: event.id,
      publicId: event.publicId,
      title: event.title,
      description: event.description,
      startDate: event.startDate,
      startDatePrecision: event.startDatePrecision,
      endDate: event.endDate,
      endDatePrecision: event.endDatePrecision,
      isEndDateUndetermined: event.isEndDateUndetermined,
    })
      .from(event)
      .where(and(eq(event.publicId, publicId), publishedPredicate(event)))
      .limit(1);
    if (!root) return null;

    const [organizations, activities, relatedEvents] = await Promise.all([
      this.organizations(root.id),
      this.activities(root.id),
      this.relatedEvents(root.id),
    ]);
    const period = mapActivityPeriod(root);
    return {
      publicId: root.publicId,
      title: root.title,
      ...(period ? { period } : {}),
      organizations: mapNamedRows(organizations),
      ...(root.description !== null ? { description: root.description } : {}),
      activities,
      relatedEvents,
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
      .innerJoin(event, and(
        eq(event.id, organizationRelation.eventId),
        publishedPredicate(event),
      ))
      .innerJoin(organization, and(eq(organization.id, organizationRelation.organizationId), notDeleted(organization)))
      .where(and(eq(organizationRelation.eventId, ownerId), publicOrganization()))
      .orderBy(asc(organizationRelation.sortOrder), asc(organizationRelation.id));
    return this.deduplicate(rows);
  }

  private async activities(eventId: number): Promise<readonly EventActivity[]> {
    const rows = await this.db.select({
      membershipId: eventActivity.id,
      teachingId: teaching.id,
      teachingPublicId: teaching.publicId,
      teachingTitle: teaching.title,
      teachingRoles: teaching.roles,
      teachingStartDate: teaching.startDate,
      teachingStartDatePrecision: teaching.startDatePrecision,
      teachingEndDate: teaching.endDate,
      teachingEndDatePrecision: teaching.endDatePrecision,
      teachingOngoing: teaching.isEndDateUndetermined,
      activityId: activity.id,
      activityPublicId: activity.publicId,
      activityTitle: activity.title,
      activityRoles: activity.roles,
      activityStartDate: activity.startDate,
      activityStartDatePrecision: activity.startDatePrecision,
      activityEndDate: activity.endDate,
      activityEndDatePrecision: activity.endDatePrecision,
      activityOngoing: activity.isEndDateUndetermined,
      teachingOrganizationId: teachingOrganization.id,
      teachingOrganizationName: teachingOrganization.name,
      teachingOrganizationOrder: teachingOrganizationRelation.sortOrder,
      teachingOrganizationRelationId: teachingOrganizationRelation.id,
      activityOrganizationId: activityOrganization.id,
      activityOrganizationName: activityOrganization.name,
      activityOrganizationOrder: activityOrganizationRelation.sortOrder,
      activityOrganizationRelationId: activityOrganizationRelation.id,
    })
      .from(eventActivity)
      .innerJoin(event, and(
        eq(event.id, eventActivity.eventId),
        publishedPredicate(event),
      ))
      .leftJoin(teaching, and(
        eq(teaching.id, eventActivity.teachingId),
        publishedPredicate(teaching),
      ))
      .leftJoin(activity, and(
        eq(activity.id, eventActivity.activityId),
        publishedPredicate(activity),
      ))
      .leftJoin(teachingOrganizationRelation, and(
        eq(teachingOrganizationRelation.teachingId, teaching.id),
        publicOrganization(teachingOrganizationRelation),
      ))
      .leftJoin(teachingOrganization, and(
        eq(teachingOrganization.id, teachingOrganizationRelation.organizationId),
        notDeleted(teachingOrganization),
      ))
      .leftJoin(activityOrganizationRelation, and(
        eq(activityOrganizationRelation.activityId, activity.id),
        publicOrganization(activityOrganizationRelation),
      ))
      .leftJoin(activityOrganization, and(
        eq(activityOrganization.id, activityOrganizationRelation.organizationId),
        notDeleted(activityOrganization),
      ))
      .where(and(
        eq(eventActivity.eventId, eventId),
        or(isNotNull(teaching.id), isNotNull(activity.id)),
      ))
      .orderBy(
        asc(eventActivity.id),
        asc(teachingOrganizationRelation.sortOrder),
        asc(teachingOrganizationRelation.id),
        asc(activityOrganizationRelation.sortOrder),
        asc(activityOrganizationRelation.id),
      );

    const mapped = new Map<number, EventActivity & { organizationsById: Map<number, NamedRow> }>();
    for (const row of rows) {
      const hasTeaching = row.teachingId !== null;
      const ownerId = hasTeaching ? row.teachingId : row.activityId;
      const ownerPublicId = hasTeaching ? row.teachingPublicId : row.activityPublicId;
      const ownerTitle = hasTeaching ? row.teachingTitle : row.activityTitle;
      if (ownerId === null || ownerPublicId === null || ownerTitle === null) continue;
      let item = mapped.get(row.membershipId);
      if (!item) {
        const period = mapActivityPeriod({
          startDate: hasTeaching ? row.teachingStartDate : row.activityStartDate,
          startDatePrecision: hasTeaching
            ? row.teachingStartDatePrecision
            : row.activityStartDatePrecision,
          endDate: hasTeaching ? row.teachingEndDate : row.activityEndDate,
          endDatePrecision: hasTeaching
            ? row.teachingEndDatePrecision
            : row.activityEndDatePrecision,
          isEndDateUndetermined: (hasTeaching ? row.teachingOngoing : row.activityOngoing) ?? false,
        });
        item = {
          kind: hasTeaching ? 'teaching' : 'activity',
          publicId: ownerPublicId,
          title: ownerTitle,
          ...(period ? { period } : {}),
          organizations: [],
          roles: (hasTeaching ? row.teachingRoles : row.activityRoles) ?? [],
          organizationsById: new Map(),
        };
        mapped.set(row.membershipId, item);
      }
      const organizationId = hasTeaching
        ? row.teachingOrganizationId
        : row.activityOrganizationId;
      const organizationName = hasTeaching
        ? row.teachingOrganizationName
        : row.activityOrganizationName;
      if (organizationId !== null && organizationName !== null) {
        item.organizationsById.set(organizationId, {
          id: organizationId,
          name: organizationName,
        });
      }
    }

    return [...mapped.values()].map((item) => ({
      kind: item.kind,
      publicId: item.publicId,
      title: item.title,
      ...(item.period ? { period: item.period } : {}),
      organizations: mapNamedRows([...item.organizationsById.values()]),
      roles: item.roles,
    }));
  }

  private async relatedEvents(eventId: number) {
    // event_relation is symmetric, so one CASE expression selects the opposite endpoint.
    const otherId = sql<number>`
      CASE
        WHEN ${eventRelation.eventAId} = ${eventId}
        THEN ${eventRelation.eventBId}
        ELSE ${eventRelation.eventAId}
      END
    `;
    const rows = await this.db.select({
      publicId: relatedEvent.publicId,
      title: relatedEvent.title,
    })
      .from(eventRelation)
      .innerJoin(relatedEvent, and(
        eq(relatedEvent.id, otherId),
        publishedPredicate(relatedEvent),
      ))
      .where(or(
        eq(eventRelation.eventAId, eventId),
        eq(eventRelation.eventBId, eventId),
      ))
      .orderBy(asc(relatedEvent.publicId));
    return rows.flatMap((row) => {
      const reference = mapContentReference(row.publicId, row.title);
      return reference ? [reference] : [];
    });
  }

  private deduplicate(
    rows: readonly {
      readonly id: number;
      readonly name: string;
      readonly relationId: number;
      readonly sortOrder: number;
    }[],
  ): NamedRow[] {
    const seen = new Set<number>();
    return rows.flatMap((row) => {
      if (seen.has(row.id)) return [];
      seen.add(row.id);
      return [{ id: row.id, name: row.name }];
    });
  }
}
