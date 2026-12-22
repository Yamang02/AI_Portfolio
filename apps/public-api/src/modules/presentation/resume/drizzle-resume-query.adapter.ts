import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, inArray, isNotNull, or, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  activity,
  activityPublicPerformance,
  asset,
  certification,
  education,
  event,
  eventActivity,
  organization,
  organizationRelation,
  project,
  publicReadSchema,
  relatedContent,
  resumePublic,
  resumePublicIdentity,
  resumePublicSection,
  resumePublicSectionItem,
  resumeTechnologyReference,
  teaching,
  teachingPublicPerformance,
  technology,
  workExperience,
  workExperiencePoint,
} from '../../../database/schema';
import { DATABASE } from '../../../database/database.tokens';
import {
  mapNamedReference,
  mapPeriod,
  mapPerformance,
  mapPublication,
  notDeleted,
  publishedPredicate,
} from '../../../shared/application/query';
import type { ResumeReadModel, ResumeRow, ResumeSection } from './resume.read-model';
import type { ResumeReadPort } from './resume.read-port';
import { mapPublicLinks, mapRoleIntros } from './resume-projection';
import { isPublicOrganization } from '../../activities/shared/organization-visibility';
import { technologyDisplayOrder } from '../../../shared/application/query/technology-order';

type Database = NodePgDatabase<typeof publicReadSchema>;

@Injectable()
export class DrizzleResumeQueryAdapter implements ResumeReadPort {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async get(): Promise<ResumeReadModel | null> {
    const [configuration] = await this.db.select({
      id: resumePublic.id,
      headline: resumePublic.headline,
      summary: resumePublic.summary,
      roleIntroDeveloper: resumePublic.roleIntroDeveloper,
      roleIntroEducator: resumePublic.roleIntroEducator,
      roleIntroEntrepreneur: resumePublic.roleIntroEntrepreneur,
    }).from(resumePublic).orderBy(asc(resumePublic.id)).limit(1);
    if (!configuration) return null;

    const [identity, sectionRows] = await Promise.all([
      this.db.select({
        name: resumePublicIdentity.name,
        characterAssetId: resumePublicIdentity.characterAssetId,
        links: resumePublicIdentity.links,
        nickname: resumePublicIdentity.nickname,
      }).from(resumePublicIdentity).limit(1),
      this.db.select({
        id: resumePublicSection.id,
        sectionKey: resumePublicSection.sectionKey,
        type: resumePublicSection.type,
        title: resumePublicSection.title,
        sortOrder: resumePublicSection.sortOrder,
        groupBy: resumePublicSection.groupBy,
        layout: resumePublicSection.layout,
        groups: resumePublicSection.groups,
      }).from(resumePublicSection)
        .where(eq(resumePublicSection.resumeId, configuration.id))
        .orderBy(asc(resumePublicSection.sortOrder), asc(resumePublicSection.id)),
    ]);
    if (!identity[0]) return null;

    const [items, timelineEntries] = await Promise.all([
      sectionRows.length === 0
        ? Promise.resolve([])
        : this.db.select({
            id: resumePublicSectionItem.id,
            resumeSectionId: resumePublicSectionItem.resumeSectionId,
            sectionType: resumePublicSectionItem.sectionType,
            workExperienceId: resumePublicSectionItem.workExperienceId,
            educationId: resumePublicSectionItem.educationId,
            teachingId: resumePublicSectionItem.teachingId,
            activityId: resumePublicSectionItem.activityId,
            certificationId: resumePublicSectionItem.certificationId,
            projectId: resumePublicSectionItem.projectId,
            technologyId: resumePublicSectionItem.technologyId,
            organizationId: resumePublicSectionItem.organizationId,
            sortOrder: resumePublicSectionItem.sortOrder,
            groupId: resumePublicSectionItem.groupId,
            showPeriod: resumePublicSectionItem.showPeriod,
            showCount: resumePublicSectionItem.showCount,
            showDuration: resumePublicSectionItem.showDuration,
          }).from(resumePublicSectionItem)
          .where(inArray(resumePublicSectionItem.resumeSectionId, sectionRows.map(({ id }) => id)))
          .orderBy(asc(resumePublicSectionItem.sortOrder), asc(resumePublicSectionItem.id)),
      this.readTimeline(),
    ]);

    const organizationIds = [...new Set(items.flatMap((item) =>
      item.sectionType === 'organization' && item.organizationId !== null
        ? [item.organizationId] : []))];
    const [organizationRows, publicEvents] = await Promise.all([organizationIds.length
      ? await this.db.select({ id: organization.id, name: organization.name })
        .from(organization).where(and(inArray(organization.id, organizationIds), notDeleted(organization)))
      : Promise.resolve([]),
    this.db.select({
      eventId: event.id,
      publicId: event.publicId,
      title: event.title,
      startDate: event.startDate,
      startDatePrecision: event.startDatePrecision,
      endDate: event.endDate,
      endDatePrecision: event.endDatePrecision,
      ongoing: event.isEndDateUndetermined,
      teachingId: eventActivity.teachingId,
      activityId: eventActivity.activityId,
    }).from(eventActivity).innerJoin(event, eq(event.id, eventActivity.eventId))
        .where(publishedPredicate(event)),
    ]);
    const organizationsById = new Map(organizationRows.map((row) => [row.id, row.name]));
    const eventsBySource = new Map<string, typeof publicEvents>();
    for (const eventRow of publicEvents) {
      const sourceKey = eventRow.teachingId !== null
        ? `teaching:${eventRow.teachingId}`
        : eventRow.activityId !== null ? `activity:${eventRow.activityId}` : undefined;
      if (!sourceKey) continue;
      const matches = eventsBySource.get(sourceKey) ?? [];
      matches.push(eventRow);
      eventsBySource.set(sourceKey, matches);
    }

    const rowsBySource = new Map<string, ResumeRow>();
    for (const entry of timelineEntries) rowsBySource.set(`${entry.sourceKind}:${entry.sourceId}`, entry.row);
    const selected = new Map<number, Array<{
      row: ResumeRow;
      groupId: string | null;
      sourceKey?: string;
    }>>();
    for (const item of items) {
      const row = this.selectedRow(item, rowsBySource, organizationsById);
      if (!row) continue;
      const sectionItems = selected.get(item.resumeSectionId) ?? [];
      const source = this.selectedSource(item);
      const performance = row.performance ? {
        ...(item.showCount === false ? {} : { count: row.performance.count }),
        ...(item.showDuration === false ? {} : { hours: row.performance.hours }),
      } : undefined;
      sectionItems.push({
        row: {
          ...row,
          ...(performance && Object.keys(performance).length > 0 ? { performance } : {}),
          ...(item.showPeriod !== null ? { showPeriod: item.showPeriod } : {}),
          ...(item.showCount !== null ? { showCount: item.showCount } : {}),
          ...(item.showDuration !== null ? { showDuration: item.showDuration } : {}),
        },
        groupId: item.groupId,
        sourceKey: source ? `${source.kind}:${source.id}` : undefined,
      });
      selected.set(item.resumeSectionId, sectionItems);
    }

    const sections = sectionRows.map((section): ResumeSection => {
      const rows = selected.get(section.id) ?? [];
      const configuredGroups = section.groups ?? [];
      const groups: ResumeSection['groups'][number][] = section.groupBy === 'event'
        ? this.groupEvents(rows, configuredGroups, eventsBySource)
        : configuredGroups.map((group) => ({
            id: group.id,
            title: group.title,
            rows: rows.filter((entry) => entry.groupId === group.id).map(({ row }) => row),
          }));
      const ungrouped = rows.filter((entry) => !entry.groupId
        || !configuredGroups.some((group) => group.id === entry.groupId));
      if (section.groupBy !== 'event' && (ungrouped.length > 0 || groups.length === 0)) {
        groups.push({ rows: ungrouped.map(({ row }) => row) });
      }
      return {
        id: String(section.id),
        key: section.sectionKey,
        type: section.type,
        ...(section.title ? { title: section.title } : {}),
        ...(section.groupBy ? { groupBy: section.groupBy } : {}),
        ...(section.layout ? { layout: section.layout } : {}),
        groups,
      };
    }).filter((section) => section.groups.some((group) => group.rows.length > 0));

    const character = identity[0].characterAssetId === null
      ? []
      : await this.db.select({ url: asset.deliveryLocator }).from(asset)
        .where(and(
          eq(asset.id, identity[0].characterAssetId),
          eq(asset.state, 'active'),
          eq(asset.isPubliclyDeliverable, true),
          notDeleted(asset),
          isNotNull(asset.deliveryLocator),
        )).limit(1);
    const roleIntros = mapRoleIntros({
      developer: configuration.roleIntroDeveloper,
      educator: configuration.roleIntroEducator,
      entrepreneur: configuration.roleIntroEntrepreneur,
    });
    const links = mapPublicLinks(identity[0].links);

    return {
      name: identity[0].name,
      ...(identity[0].nickname ? { nickname: identity[0].nickname } : {}),
      ...(configuration.headline ? { headline: configuration.headline } : {}),
      ...(configuration.summary ? { summary: configuration.summary } : {}),
      ...(roleIntros ? { roleIntros } : {}),
      links,
      ...(character[0]?.url ? { characterAssetUrl: character[0].url } : {}),
      sections,
      timeline: this.groupTimeline(
        await this.withLinkedProjects(this.applyTimelinePerformance(timelineEntries, items)), eventsBySource),
    };
  }

  private applyTimelinePerformance(
    entries: readonly { sourceKind: string; sourceId: number; row: ResumeRow }[],
    items: readonly {
      readonly workExperienceId: number | null;
      readonly educationId: number | null;
      readonly teachingId: number | null;
      readonly activityId: number | null;
      readonly certificationId: number | null;
      readonly projectId: number | null;
      readonly showCount: boolean | null;
      readonly showDuration: boolean | null;
    }[],
  ) {
    return entries.map((entry) => {
      const selectedItems = items.filter((item) => {
        const source = this.selectedSource(item);
        return source?.kind === entry.sourceKind && source.id === entry.sourceId;
      });
      if (!entry.row.performance || selectedItems.length === 0) {
        return { ...entry, row: { ...entry.row, performance: undefined } };
      }
      const showCount = selectedItems.some((item) => item.showCount === true);
      const showDuration = selectedItems.some((item) => item.showDuration === true);
      const performance = {
        ...(showCount && entry.row.performance.count !== undefined
          ? { count: entry.row.performance.count } : {}),
        ...(showDuration && entry.row.performance.hours !== undefined
          ? { hours: entry.row.performance.hours } : {}),
      };
      return {
        ...entry,
        row: {
          ...entry.row,
          ...(Object.keys(performance).length ? { performance } : {}),
          showCount,
          showDuration,
        },
      };
    });
  }

  private groupTimeline(
    entries: readonly { sourceKind: string; sourceId: number; row: ResumeRow }[],
    eventsBySource: ReadonlyMap<string, readonly {
      readonly publicId: string;
      readonly title: string;
      readonly startDate: string | null;
      readonly startDatePrecision: string | null;
      readonly endDate: string | null;
      readonly endDatePrecision: string | null;
      readonly ongoing: boolean;
    }[]>,
  ): ResumeSection['groups'][number][] {
    const groups: ResumeSection['groups'][number][] = [];
    const groupsByEvent = new Map<string, number>();
    for (const entry of entries) {
      const events = eventsBySource.get(`${entry.sourceKind}:${entry.sourceId}`) ?? [];
      if (events.length !== 1) {
        groups.push({ rows: [entry.row] });
        continue;
      }
      const eventRow = events[0]!;
      const existingIndex = groupsByEvent.get(eventRow.publicId);
      if (existingIndex !== undefined) {
        const existing = groups[existingIndex]!;
        groups[existingIndex] = { ...existing, rows: [...existing.rows, entry.row] };
        continue;
      }
      const period = mapPeriod({
        startDate: eventRow.startDate,
        startDatePrecision: eventRow.startDatePrecision,
        endDate: eventRow.endDate,
        endDatePrecision: eventRow.endDatePrecision,
        isEndDateUndetermined: eventRow.ongoing,
      });
      groupsByEvent.set(eventRow.publicId, groups.length);
      groups.push({
        event: {
          publicId: eventRow.publicId,
          title: eventRow.title,
          ...(period ? { period } : {}),
        },
        rows: [entry.row],
      });
    }
    return groups;
  }

  private async readTimeline(): Promise<Array<{ sourceKind: string; sourceId: number; row: ResumeRow }>> {
    const [work, educationRows, certifications, projects, teachings, activities, points] = await Promise.all([
      this.db.select({
        id: workExperience.id,
        publicId: workExperience.publicId,
        title: workExperience.title,
        position: workExperience.position,
        responsibilities: workExperience.responsibilities,
        achievements: workExperience.achievements,
        organizationId: workExperience.organizationId,
        organizationName: organization.name,
        startDate: workExperience.startDate,
        startDatePrecision: workExperience.startDatePrecision,
        endDate: workExperience.endDate,
        endDatePrecision: workExperience.endDatePrecision,
        ongoing: workExperience.isEndDateUndetermined,
        publishedAt: workExperience.publishedAt,
      }).from(workExperience).leftJoin(organization, and(eq(organization.id, workExperience.organizationId), notDeleted(organization)))
        .where(publishedPredicate(workExperience)),
      this.db.select({
        id: education.id,
        publicId: education.publicId,
        type: education.type,
        title: education.title,
        organizationName: organization.name,
        organizationId: education.organizationId,
        startDate: education.startDate,
        startDatePrecision: education.startDatePrecision,
        endDate: education.endDate,
        endDatePrecision: education.endDatePrecision,
        ongoing: education.isEndDateUndetermined,
        publishedAt: education.publishedAt,
      }).from(education).leftJoin(organization, and(eq(organization.id, education.organizationId), notDeleted(organization)))
        .where(publishedPredicate(education)),
      this.db.select({
        id: certification.id,
        publicId: certification.publicId,
        title: certification.title,
        organizationName: organization.name,
        organizationId: certification.organizationId,
        acquiredDate: certification.acquiredDate,
        acquiredDatePrecision: certification.acquiredDatePrecision,
        expiresDate: certification.expiresDate,
        expiresDatePrecision: certification.expiresDatePrecision,
        publishedAt: certification.publishedAt,
      }).from(certification).leftJoin(organization, and(eq(organization.id, certification.organizationId), notDeleted(organization)))
        .where(publishedPredicate(certification)),
      this.db.select({
        id: project.id,
        publicId: project.publicId,
        title: project.title,
        summary: project.summary,
        coverAssetId: project.coverAssetId,
        startDate: project.startDate,
        startDatePrecision: project.startDatePrecision,
        endDate: project.endDate,
        endDatePrecision: project.endDatePrecision,
        ongoing: project.isEndDateUndetermined,
        publishedAt: project.publishedAt,
      }).from(project).where(publishedPredicate(project)),
      this.db.select({
        id: teaching.id,
        publicId: teaching.publicId,
        title: teaching.title,
        description: teaching.description,
        roles: teaching.roles,
        coverAssetId: teaching.coverAssetId,
        startDate: teaching.startDate,
        startDatePrecision: teaching.startDatePrecision,
        endDate: teaching.endDate,
        endDatePrecision: teaching.endDatePrecision,
        ongoing: teaching.isEndDateUndetermined,
        publishedAt: teaching.publishedAt,
        count: teachingPublicPerformance.count,
        durationMinutes: teachingPublicPerformance.durationMinutes,
      }).from(teaching).leftJoin(teachingPublicPerformance,
        eq(teachingPublicPerformance.teachingId, teaching.id))
        .where(publishedPredicate(teaching)),
      this.db.select({
        id: activity.id,
        publicId: activity.publicId,
        title: activity.title,
        description: activity.description,
        roles: activity.roles,
        coverAssetId: activity.coverAssetId,
        startDate: activity.startDate,
        startDatePrecision: activity.startDatePrecision,
        endDate: activity.endDate,
        endDatePrecision: activity.endDatePrecision,
        ongoing: activity.isEndDateUndetermined,
        publishedAt: activity.publishedAt,
        count: activityPublicPerformance.count,
        durationMinutes: activityPublicPerformance.durationMinutes,
      }).from(activity).leftJoin(activityPublicPerformance,
        eq(activityPublicPerformance.activityId, activity.id))
        .where(publishedPredicate(activity)),
      this.db.select({
        workExperienceId: workExperiencePoint.workExperienceId,
        kind: workExperiencePoint.kind,
        isPublic: workExperiencePoint.isPublic,
        // Private bullets only tell that a career has bullets; their text never leaves the database.
        content: sql<string | null>`CASE WHEN ${workExperiencePoint.isPublic} THEN ${workExperiencePoint.content} END`,
      }).from(workExperiencePoint)
        .orderBy(asc(workExperiencePoint.workExperienceId), asc(workExperiencePoint.sortOrder),
          asc(workExperiencePoint.id)),
    ]);

    const sourceRows: Array<{
      sourceKind: string;
      sourceId: number;
      coverAssetId?: number | null;
      row: ResumeRow;
    }> = [
      ...work.map((row) => ({ sourceKind: 'workExperience', sourceId: row.id, row: {
        ...this.row('work', row.title ?? row.position ?? '', row.publicId, row.publishedAt,
        { startDate: row.startDate, startDatePrecision: row.startDatePrecision,
          endDate: row.endDate, endDatePrecision: row.endDatePrecision,
          isEndDateUndetermined: row.ongoing }, row.organizationName ?? undefined),
        ...(row.position ? { roles: [row.position] } : {}),
        // The company description and long text stay in Admin; the public row carries short highlights only.
        ...careerHighlights(row.achievements, row.responsibilities,
          points.filter((point) => point.workExperienceId === row.id)),
      } })),
      ...educationRows.map((row) => ({ sourceKind: 'education', sourceId: row.id,
        row: this.row(
        row.type, row.title, row.publicId, row.publishedAt,
        { startDate: row.startDate, startDatePrecision: row.startDatePrecision,
          endDate: row.endDate, endDatePrecision: row.endDatePrecision,
          isEndDateUndetermined: row.ongoing }, row.organizationName ?? undefined) })),
      ...certifications.map((row) => ({ sourceKind: 'certification', sourceId: row.id,
        row: this.row(
        'certification', row.title, row.publicId, row.publishedAt,
        { startDate: row.acquiredDate, startDatePrecision: row.acquiredDatePrecision,
          endDate: row.expiresDate, endDatePrecision: row.expiresDatePrecision,
          isEndDateUndetermined: false }, row.organizationName ?? undefined) })),
      ...projects.map((row) => ({ sourceKind: 'project', sourceId: row.id,
        coverAssetId: row.coverAssetId, row: this.row('project', row.title, row.publicId, row.publishedAt,
        { startDate: row.startDate, startDatePrecision: row.startDatePrecision,
          endDate: row.endDate, endDatePrecision: row.endDatePrecision,
          isEndDateUndetermined: row.ongoing }, undefined, row.summary ?? undefined) })),
      ...teachings.map((row) => ({ sourceKind: 'teaching', sourceId: row.id,
        coverAssetId: row.coverAssetId, row: {
        ...this.row('teaching', row.title, row.publicId, row.publishedAt,
          { startDate: row.startDate, startDatePrecision: row.startDatePrecision,
            endDate: row.endDate, endDatePrecision: row.endDatePrecision,
            isEndDateUndetermined: row.ongoing }, undefined, row.description ?? undefined),
        ...(row.roles ? { roles: row.roles } : {}),
        ...(mapPerformance(row.count, row.durationMinutes)
          ? { performance: mapPerformance(row.count, row.durationMinutes) } : {}),
      } })),
      ...activities.map((row) => ({ sourceKind: 'activity', sourceId: row.id,
        coverAssetId: row.coverAssetId, row: {
        ...this.row('activity', row.title, row.publicId, row.publishedAt,
          { startDate: row.startDate, startDatePrecision: row.startDatePrecision,
            endDate: row.endDate, endDatePrecision: row.endDatePrecision,
            isEndDateUndetermined: row.ongoing }, undefined, row.description ?? undefined),
        ...(row.roles ? { roles: row.roles } : {}),
        ...(mapPerformance(row.count, row.durationMinutes)
          ? { performance: mapPerformance(row.count, row.durationMinutes) } : {}),
      } })),
    ];
    const coverAssetIds = [...new Set(sourceRows.flatMap(({ coverAssetId }) =>
      coverAssetId === null || coverAssetId === undefined ? [] : [coverAssetId]))];
    const publicAssets = coverAssetIds.length
      ? await this.db.select({ id: asset.id, url: asset.deliveryLocator }).from(asset)
        .where(and(inArray(asset.id, coverAssetIds), eq(asset.state, 'active'),
          eq(asset.isPubliclyDeliverable, true), notDeleted(asset), isNotNull(asset.deliveryLocator)))
      : [];
    const urlsByAssetId = new Map(publicAssets.map(({ id, url }) => [id, url]));
    const withCovers = sourceRows.map((entry) => ({
      ...entry,
      row: {
        ...entry.row,
        ...(entry.coverAssetId && urlsByAssetId.get(entry.coverAssetId)
          ? { coverUrl: urlsByAssetId.get(entry.coverAssetId)! } : {}),
      },
    }));
    return this.addOrganizationsAndTechnologies(withCovers);
  }

  private async addOrganizationsAndTechnologies(
    entries: readonly {
      sourceKind: string;
      sourceId: number;
      coverAssetId?: number | null;
      row: ResumeRow;
    }[],
  ): Promise<Array<{
    sourceKind: string;
    sourceId: number;
    coverAssetId?: number | null;
    row: ResumeRow;
  }>> {
    if (entries.length === 0) return [];
    const [relations, technologies] = await Promise.all([
      this.db.select({
        teachingId: organizationRelation.teachingId,
        activityId: organizationRelation.activityId,
        organizationId: organizationRelation.organizationId,
        organizationName: organization.name,
        sortOrder: organizationRelation.sortOrder,
        roles: organizationRelation.roles,
      }).from(organizationRelation).innerJoin(organization,
        and(eq(organization.id, organizationRelation.organizationId), notDeleted(organization)))
        .where(or(isNotNull(organizationRelation.teachingId), isNotNull(organizationRelation.activityId)))
        .orderBy(asc(organizationRelation.sortOrder), asc(organizationRelation.organizationId)),
      this.db.select({
        projectId: resumeTechnologyReference.projectId,
        workExperienceId: resumeTechnologyReference.workExperienceId,
        educationId: resumeTechnologyReference.educationId,
        teachingId: resumeTechnologyReference.teachingId,
        activityId: resumeTechnologyReference.activityId,
        certificationId: resumeTechnologyReference.certificationId,
        technologyId: resumeTechnologyReference.technologyId,
        name: technology.name,
      }).from(resumeTechnologyReference).innerJoin(technology,
        and(eq(technology.id, resumeTechnologyReference.technologyId), notDeleted(technology)))
        .orderBy(...technologyDisplayOrder(resumeTechnologyReference.sortOrder, technology.id, technology.name)),
    ]);
    return entries.map((entry) => {
      const { row } = entry;
      const id = entry.sourceId;
      const relatedOrganizations = row.kind === 'teaching' || row.kind === 'activity'
        ? relations.filter((relation) =>
            (row.kind === 'teaching' ? relation.teachingId : relation.activityId) === id
            && isPublicOrganization(relation.roles))
            .map((relation) => mapNamedReference(relation.organizationId, relation.organizationName))
            .filter((value) => value !== undefined)
        : [];
      const techRows = technologies.filter((item) => {
        if (entry.sourceKind === 'workExperience') return item.workExperienceId === id;
        if (entry.sourceKind === 'project') return item.projectId === id;
        if (entry.sourceKind === 'education') return item.educationId === id;
        if (entry.sourceKind === 'teaching') return item.teachingId === id;
        if (entry.sourceKind === 'activity') return item.activityId === id;
        if (entry.sourceKind === 'certification') return item.certificationId === id;
        return false;
      });
      return {
        ...entry,
        row: {
          ...row,
          ...(relatedOrganizations.length ? { organizations: relatedOrganizations } : {}),
          ...(techRows.length ? { technologies: techRows.map((item) => ({
            id: String(item.technologyId), name: item.name,
          })) } : {}),
        },
      };
    }).sort((left, right) => this.timelineSortKey(right.row).localeCompare(this.timelineSortKey(left.row))
      || (left.row.publicId ?? '').localeCompare(right.row.publicId ?? ''));
  }

  private selectedRow(
    item: {
      readonly sectionType: string;
      readonly workExperienceId: number | null;
      readonly educationId: number | null;
      readonly teachingId: number | null;
      readonly activityId: number | null;
      readonly certificationId: number | null;
      readonly projectId: number | null;
      readonly organizationId: number | null;
    },
    rowsBySource: ReadonlyMap<string, ResumeRow>,
    organizationsById: ReadonlyMap<number, string>,
  ): ResumeRow | undefined {
    if (item.sectionType === 'organization' && item.organizationId !== null) {
      const name = organizationsById.get(item.organizationId);
      return name
        ? { kind: 'organization', title: name,
            reference: { id: String(item.organizationId), name } }
        : undefined;
    }
    if (item.sectionType === 'technology') return undefined;
    const [kind, id] = item.workExperienceId !== null ? ['workExperience', item.workExperienceId]
      : item.educationId !== null ? ['education', item.educationId]
        : item.teachingId !== null ? ['teaching', item.teachingId]
          : item.activityId !== null ? ['activity', item.activityId]
            : item.certificationId !== null ? ['certification', item.certificationId]
              : item.projectId !== null ? ['project', item.projectId]
                : ['', 0];
    return rowsBySource.get(`${kind}:${id}`);
  }

  private selectedSource(item: {
    readonly workExperienceId: number | null;
    readonly educationId: number | null;
    readonly teachingId: number | null;
    readonly activityId: number | null;
    readonly certificationId: number | null;
    readonly projectId: number | null;
  }): { readonly kind: string; readonly id: number } | undefined {
    if (item.workExperienceId !== null) return { kind: 'workExperience', id: item.workExperienceId };
    if (item.educationId !== null) return { kind: 'education', id: item.educationId };
    if (item.teachingId !== null) return { kind: 'teaching', id: item.teachingId };
    if (item.activityId !== null) return { kind: 'activity', id: item.activityId };
    if (item.certificationId !== null) return { kind: 'certification', id: item.certificationId };
    if (item.projectId !== null) return { kind: 'project', id: item.projectId };
    return undefined;
  }

  private groupEvents(
    rows: readonly {
      readonly row: ResumeRow;
      readonly groupId: string | null;
      readonly sourceKey?: string;
    }[],
    definitions: readonly { readonly id: string; readonly title: string }[],
    eventsBySource: ReadonlyMap<string, readonly {
      readonly publicId: string;
      readonly title: string;
      readonly startDate: string | null;
      readonly startDatePrecision: string | null;
      readonly endDate: string | null;
      readonly endDatePrecision: string | null;
      readonly ongoing: boolean;
    }[]>,
  ): ResumeSection['groups'][number][] {
    const output: ResumeSection['groups'][number][] = [];
    const definitionRows = [
      ...definitions.map((definition) => ({
        definition,
        rows: rows.filter((entry) => entry.groupId === definition.id),
      })),
      { definition: undefined, rows: rows.filter((entry) => !entry.groupId
        || !definitions.some((definition) => definition.id === entry.groupId)) },
    ];
    for (const { definition, rows: groupRows } of definitionRows) {
      const groupPrefix = definition ? { id: definition.id, title: definition.title } : {};
      if (definition && groupRows.length === 0) {
        output.push({ ...groupPrefix, rows: [] });
        continue;
      }
      const ordered: Array<{
        event?: NonNullable<ResumeSection['groups'][number]['event']>;
        rows: ResumeRow[];
      }> = [];
      const grouped = new Map<string, {
        event: NonNullable<ResumeSection['groups'][number]['event']>;
        rows: ResumeRow[];
      }>();
      for (const entry of groupRows) {
        const matches = entry.sourceKey ? eventsBySource.get(entry.sourceKey) ?? [] : [];
        if (matches.length !== 1) {
          ordered.push({ rows: [entry.row] });
          continue;
        }
        const eventRow = matches[0]!;
        const key = `${definition?.id ?? ''}:${eventRow.publicId}`;
        let group = grouped.get(key);
        if (!group) {
          const eventPeriod = mapPeriod({
            startDate: eventRow.startDate,
            startDatePrecision: eventRow.startDatePrecision,
            endDate: eventRow.endDate,
            endDatePrecision: eventRow.endDatePrecision,
            isEndDateUndetermined: eventRow.ongoing,
          });
          group = {
          event: {
            publicId: eventRow.publicId,
            title: eventRow.title,
            ...(eventPeriod ? { period: eventPeriod } : {}),
          },
          rows: [],
          };
          ordered.push(group);
        }
        group.rows.push(entry.row);
        grouped.set(key, group);
      }
      for (const group of ordered) {
        output.push({
          ...groupPrefix,
          event: group.event,
          rows: group.rows,
        });
      }
    }
    return output;
  }

  private row(
    kind: string,
    title: string,
    publicId: string,
    publishedAt: Date | null,
    periodInput: Parameters<typeof mapPeriod>[0],
    organizationName?: string,
    summary?: string,
  ): ResumeRow {
    const period = mapPeriod(periodInput);
    return {
      kind,
      title,
      ...(period ? { period } : {}),
      ...(organizationName ? { organization: organizationName } : {}),
      publicId,
      ...(summary ? { summary } : {}),
      ...mapPublication(publishedAt),
    };
  }

  /** Attaches the published projects that a career or education row links to (owner → target project). */
  private async withLinkedProjects<T extends { sourceKind: string; sourceId: number; row: ResumeRow }>(
    entries: readonly T[],
  ): Promise<T[]> {
    const projects = new Map(entries.filter((entry) => entry.sourceKind === 'project')
      .map((entry) => [entry.sourceId, entry.row]));
    if (projects.size === 0) return [...entries];
    const links = await this.db.select({
      workExperienceId: relatedContent.ownerWorkExperienceId,
      educationId: relatedContent.ownerEducationId,
      projectId: relatedContent.targetProjectId,
    }).from(relatedContent).where(and(isNotNull(relatedContent.targetProjectId),
      or(isNotNull(relatedContent.ownerWorkExperienceId), isNotNull(relatedContent.ownerEducationId))));
    return entries.map((entry) => {
      if (entry.sourceKind !== 'workExperience' && entry.sourceKind !== 'education') return entry;
      const linked = links.filter((link) => (entry.sourceKind === 'workExperience'
        ? link.workExperienceId : link.educationId) === entry.sourceId)
        .flatMap((link) => {
          const row = link.projectId === null ? undefined : projects.get(link.projectId);
          return row?.publicId ? [{ publicId: row.publicId, title: row.title, ...(row.period ? { period: row.period } : {}) }] : [];
        })
        .sort((left, right) => this.timelineSortKey(right).localeCompare(this.timelineSortKey(left)));
      return linked.length ? { ...entry, row: { ...entry.row, projects: linked } } : entry;
    });
  }

  private timelineSortKey(row: Pick<ResumeRow, 'period'>): string {
    return row.period?.start?.value ?? row.period?.end?.value ?? '0000';
  }
}

function careerHighlights(
  achievements: readonly string[] | null,
  responsibilities: readonly string[] | null,
  points: readonly { readonly kind: string; readonly isPublic: boolean; readonly content: string | null }[],
): { highlights?: string[] } {
  // Bullets edited in Admin win: only public ones, achievements first, each kind in Admin order.
  // A career that has no bullets yet falls back to the two older lists.
  const highlights = points.length
    ? [...points.filter((point) => point.isPublic && point.kind === 'achievement'),
      ...points.filter((point) => point.isPublic && point.kind !== 'achievement')]
      .flatMap((point) => (point.content === null ? [] : [point.content]))
    : [...(achievements ?? []), ...(responsibilities ?? [])];
  return highlights.length ? { highlights } : {};
}
