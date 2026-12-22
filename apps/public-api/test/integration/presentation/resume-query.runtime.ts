import assert from 'node:assert/strict';
import { and, asc, eq, isNotNull, or } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { createPostgresPool } from '../../../src/database/postgres-pool';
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
  resumePublic,
  resumePublicIdentity,
  resumePublicSection,
  resumePublicSectionItem,
  resumeTechnologyReference,
  teaching,
  teachingPublicPerformance,
  technology,
  workExperience,
} from '../../../src/database/schema';
import { DrizzleResumeQueryAdapter } from '../../../src/modules/presentation/resume/drizzle-resume-query.adapter';
import { publishedPredicate } from '../../../src/shared/application/query';

// Fixture manifest: entity=work_experience, education, certification, project,
// teaching and activity entries for the Resume projection, keyed by public_id.
const PUBLIC_RESUME_SOURCE_IDS = [
  'contract-resume-work-current',
  'contract-resume-work-former',
  'contract-resume-education',
  'contract-resume-cert-public-number',
  'contract-resume-cert-second',
  'contract-resume-project-public',
  'contract-resume-teaching-event-a',
  'contract-resume-teaching-event-b',
  'contract-resume-teaching-private-event',
  'contract-resume-activity-event-group',
  'contract-resume-activity-second',
] as const;
const HIDDEN_RESUME_SOURCE_IDS = [
  'contract-resume-project-draft',
  'contract-resume-teaching-private-source',
] as const;
const GROUPED_RESUME_SOURCE_IDS = [
  'contract-resume-teaching-event-a',
  'contract-resume-teaching-event-b',
] as const;
const INDIVIDUAL_RESUME_SOURCE_IDS = [
  'contract-resume-teaching-private-event',
  'contract-resume-activity-event-group',
  'contract-resume-activity-second',
] as const;
const RESUME_EVENT_GROUP_PUBLIC_ID = 'contract-resume-event-teaching-group';
const HIDDEN_RESUME_EVENT_PUBLIC_ID = 'contract-resume-event-private';
// Contract DB manifest entries: work, education, certifications, projects,
// teaching, activities, teaching-organizations; the technology section has no key.
const EXPECTED_RESUME_SECTION_KEYS = [
  'work', 'education', 'certifications', 'projects', 'teaching', 'activities', 'teaching-organizations',
] as const;
const EXPECTED_RESUME_SECTION_KEY_BY_TYPE = {
  work_experience: 'work',
  education: 'education',
  certification: 'certifications',
  project: 'projects',
  teaching: 'teaching',
  activity: 'activities',
  organization: 'teaching-organizations',
  technology: null,
} as const;

async function run(): Promise<void> {
  const integrationDatabaseUrl = process.env.PUBLIC_API_TEST_DATABASE_URL;
  if (!integrationDatabaseUrl) throw new Error('Integration DB configuration is missing.');
  const pool = createPostgresPool({
    connectionString: integrationDatabaseUrl,
    max: 1,
    connectionTimeoutMillis: 2_000,
    idleTimeoutMillis: 10_000,
    statementTimeoutMillis: 5_000,
  });
  let queryCount = 0;
  const database = drizzle(pool, {
    schema: publicReadSchema,
    logger: { logQuery: () => { queryCount += 1; } },
  });
  try {
    const schemaProbes = [
      database.select({ id: resumePublic.id, headline: resumePublic.headline,
        summary: resumePublic.summary, roleIntro: resumePublic.roleIntroDeveloper })
        .from(resumePublic).limit(0),
      database.select({ name: resumePublicIdentity.name, links: resumePublicIdentity.links,
        assetId: resumePublicIdentity.characterAssetId }).from(resumePublicIdentity).limit(0),
      database.select({ id: resumePublicSection.id, sectionKey: resumePublicSection.sectionKey,
        groups: resumePublicSection.groups,
        groupBy: resumePublicSection.groupBy }).from(resumePublicSection).limit(0),
      database.select({ id: resumePublicSectionItem.id, organizationId: resumePublicSectionItem.organizationId,
        groupId: resumePublicSectionItem.groupId, showCount: resumePublicSectionItem.showCount })
        .from(resumePublicSectionItem).limit(0),
      database.select({ id: workExperience.id, publicId: workExperience.publicId,
        position: workExperience.position, startDate: workExperience.startDate })
        .from(workExperience).where(publishedPredicate(workExperience)).limit(0),
      database.select({ id: education.id, type: education.type, startDate: education.startDate })
        .from(education).where(publishedPredicate(education)).limit(0),
      database.select({ id: certification.id, title: certification.title,
        acquiredDate: certification.acquiredDate, verificationUrl: certification.verificationUrl })
        .from(certification).where(publishedPredicate(certification)).limit(0),
      database.select({ id: project.id, title: project.title, coverAssetId: project.coverAssetId })
        .from(project).where(publishedPredicate(project)).limit(0),
      database.select({ id: teaching.id, title: teaching.title, count: teachingPublicPerformance.count })
        .from(teaching).leftJoin(teachingPublicPerformance,
          eq(teachingPublicPerformance.teachingId, teaching.id))
        .where(publishedPredicate(teaching)).limit(0),
      database.select({ id: activity.id, title: activity.title, count: activityPublicPerformance.count })
        .from(activity).leftJoin(activityPublicPerformance,
          eq(activityPublicPerformance.activityId, activity.id))
        .where(publishedPredicate(activity)).limit(0),
      database.select({ id: event.id, teachingId: eventActivity.teachingId,
        activityId: eventActivity.activityId }).from(eventActivity)
        .innerJoin(event, eq(event.id, eventActivity.eventId))
        .where(publishedPredicate(event)).limit(0),
      database.select({ organizationId: organizationRelation.organizationId, name: organization.name })
        .from(organizationRelation).innerJoin(organization,
          eq(organization.id, organizationRelation.organizationId))
        .where(or(isNotNull(organizationRelation.teachingId),
          isNotNull(organizationRelation.activityId))).limit(0),
      database.select({ technologyId: resumeTechnologyReference.technologyId, name: technology.name })
        .from(resumeTechnologyReference).innerJoin(technology,
          eq(technology.id, resumeTechnologyReference.technologyId)).limit(0),
      database.select({ url: asset.deliveryLocator }).from(asset)
        .where(and(eq(asset.state, 'active'), eq(asset.isPubliclyDeliverable, true),
          isNotNull(asset.deliveryLocator))).limit(0),
    ];
    await Promise.all(schemaProbes);
    queryCount = 0;
    const projection = await new DrizzleResumeQueryAdapter(database).get();
    const projectionQueryCount = queryCount;
    queryCount = 0;
    assert.ok(projection, 'The supplied contract DB contains a public Resume projection.');
    assert.ok(projectionQueryCount >= 1 && projectionQueryCount <= 16,
      `Resume adapter made ${projectionQueryCount} queries; expected at most 16 fixed/batched queries.`);
    assert.ok(projection.name.length > 0);
    assert.equal(projection.nickname, 'Contract Alias');
    assert.ok(projection.headline);
    assert.ok(projection.summary);
    assert.ok(Array.isArray(projection.links) && projection.links.length >= 2);
    assert.equal(projection.links[0]?.url, 'https://example.com/portfolio');
    assert.equal(projection.links[1]?.url, 'https://example.org/profile');
    assert.ok(projection.roleIntros?.developer);
    assert.ok(projection.roleIntros?.educator);
    assert.equal(projection.roleIntros?.entrepreneur, undefined);
    assert.ok(projection.timeline.length > 0, 'Public Resume fixtures should exercise the timeline.');
    assert.ok(projection.timeline.some((group) => group.event),
      'Exactly-one-public-Event associations should form timeline groups.');
    const publicEventLinks = await database.select({
      eventPublicId: event.publicId,
      teachingId: eventActivity.teachingId,
      activityId: eventActivity.activityId,
    }).from(eventActivity).innerJoin(event, eq(event.id, eventActivity.eventId))
      .where(publishedPredicate(event));
    const publicEventsBySource = new Map<string, string[]>();
    for (const link of publicEventLinks) {
      const key = link.teachingId !== null ? `teaching:${link.teachingId}`
        : link.activityId !== null ? `activity:${link.activityId}` : undefined;
      if (!key) continue;
      const values = publicEventsBySource.get(key) ?? [];
      values.push(link.eventPublicId);
      publicEventsBySource.set(key, values);
    }
    const [multiEventActivitySource] = await database.select({ id: activity.id })
      .from(activity).where(eq(activity.publicId, 'contract-resume-activity-event-group'));
    assert.ok(multiEventActivitySource);
    assert.equal(publicEventsBySource.get(`activity:${multiEventActivitySource.id}`)?.length, 2);
    const [privateEventTeachingSource] = await database.select({ id: teaching.id })
      .from(teaching).where(eq(teaching.publicId, 'contract-resume-teaching-private-event'));
    assert.ok(privateEventTeachingSource);
    assert.equal(publicEventsBySource.get(`teaching:${privateEventTeachingSource.id}`)?.length ?? 0, 0);
    const timelineRows = projection.timeline.flatMap((group) => group.rows.map((row) => ({
      row,
      eventPublicId: group.event?.publicId,
    })));
    for (const row of projection.timeline.flatMap((group) => group.rows)) {
      if ((row.kind !== 'teaching' && row.kind !== 'activity') || !row.publicId) continue;
      const source = row.kind === 'teaching' ? teaching : activity;
      const [sourceRow] = await database.select({ id: source.id })
        .from(source).where(eq(source.publicId, row.publicId)).limit(1);
      if (!sourceRow) continue;
      const associatedEvents = publicEventsBySource.get(`${row.kind}:${sourceRow.id}`) ?? [];
      const placement = timelineRows.find((candidate) => candidate.row.publicId === row.publicId);
      assert.ok(placement);
      if (associatedEvents.length === 1) {
        assert.equal(placement.eventPublicId, associatedEvents[0],
          'One public Event should group the timeline row.');
      } else {
        assert.equal(placement.eventPublicId, undefined,
          'Zero or multiple public Events should leave the timeline row ungrouped.');
      }
    }
    const resumeItemRows = await database.select({
      id: resumePublicSectionItem.id,
      workExperienceId: resumePublicSectionItem.workExperienceId,
      educationId: resumePublicSectionItem.educationId,
      teachingId: resumePublicSectionItem.teachingId,
      activityId: resumePublicSectionItem.activityId,
      certificationId: resumePublicSectionItem.certificationId,
      projectId: resumePublicSectionItem.projectId,
      organizationId: resumePublicSectionItem.organizationId,
    }).from(resumePublicSectionItem).orderBy(asc(resumePublicSectionItem.id));
    assert.deepEqual(resumeItemRows.map(({ id }) => id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14],
      'Public Resume view must retain the unpublished source item but omit the ineligible organization item.');
    const unpublishedItem = resumeItemRows.find(({ id }) => id === 9);
    assert.ok(unpublishedItem?.teachingId);
    const [unpublishedSource] = await database.select({
      publicId: teaching.publicId,
      publicationStatus: teaching.publicationStatus,
    }).from(teaching).where(eq(teaching.id, unpublishedItem.teachingId));
    assert.equal(unpublishedSource?.publicId, 'contract-resume-teaching-private-source');
    assert.notEqual(unpublishedSource?.publicationStatus, 'published');

    const savedSections = await database.select({ id: resumePublicSection.id,
      sortOrder: resumePublicSection.sortOrder, groups: resumePublicSection.groups })
      .from(resumePublicSection)
      .orderBy(resumePublicSection.sortOrder, resumePublicSection.id);
    const sectionRanks = new Map(savedSections.map((section, index) => [section.id, index]));
    const projectedRanks = projection.sections.map((section) => sectionRanks.get(Number(section.id)))
      .filter((rank): rank is number => rank !== undefined);
    assert.deepEqual(projectedRanks, [...projectedRanks].sort((left, right) => left - right),
      'Resume sections must retain saved order.');
    for (const projected of projection.sections) {
      const stored = savedSections.find((section) => section.id === Number(projected.id));
      const expectedGroupIds = stored?.groups?.map((group) => group.id) ?? [];
      const actualGroupIds = [...new Set(projected.groups.flatMap((group) =>
        group.id ? [group.id] : []))];
      assert.deepEqual(actualGroupIds, expectedGroupIds,
        'Resume section groups must retain their stored order.');
    }
    assert.deepEqual(projection.sections.map(({ id }) => id), ['2', '4', '6', '1', '5', '3', '7'],
      'All manifest Resume sections should appear in saved sort order.');
    assert.deepEqual(projection.sections.map(({ key }) => key).filter((key): key is string => key !== null).sort(),
      [...EXPECTED_RESUME_SECTION_KEYS].sort(), 'Resume section keys must match the contract DB manifest entries.');
    const manifestSections = await database.select({ type: resumePublicSection.type,
      key: resumePublicSection.sectionKey }).from(resumePublicSection)
      .orderBy(asc(resumePublicSection.sortOrder), asc(resumePublicSection.id));
    assert.equal(manifestSections.find(({ type }) => type === 'technology')?.key, null,
      'The manifest technology section has no stable section key.');
    assert.deepEqual(manifestSections.map(({ key }) => key).filter((key): key is string => key !== null).sort(),
      [...EXPECTED_RESUME_SECTION_KEYS].sort(), 'All contract DB manifest sections must expose the expected stable keys.');
    assert.deepEqual(Object.fromEntries(manifestSections.map(({ type, key }) => [type, key])),
      EXPECTED_RESUME_SECTION_KEY_BY_TYPE, 'Each contract DB section type must have its expected stable key.');
    const organizationSection = projection.sections.find((section) => section.type === 'organization');
    assert.ok(organizationSection, 'Public organization selection should be present in the fixture.');
    assert.ok(organizationSection.groups.flatMap((group) => group.rows)
      .some((row) => row.reference?.name === 'Contract Resume Organization Eligible'));
    for (const group of organizationSection.groups) {
      for (const row of group.rows) assert.ok(row.reference?.id && row.reference.name);
    }
    const selectedRows = projection.sections.flatMap((section) =>
      section.groups.flatMap((group) => group.rows));
    assert.ok(selectedRows.some((row) => typeof row.showPeriod === 'boolean'));
    assert.ok(selectedRows.some((row) => typeof row.showCount === 'boolean'));
    assert.ok(selectedRows.some((row) => typeof row.showDuration === 'boolean'));
    const eventGroups = projection.sections.flatMap((section) => section.groups)
      .filter((group) => group.event);
    assert.ok(eventGroups.every((group) => group.rows.length > 0));
    const sectionRows = projection.sections.flatMap((section) =>
      section.groups.flatMap((group) => group.rows));
    const timelineRowsForChecks = projection.timeline.flatMap((group) => group.rows);
    const sectionPublicIds = new Set(sectionRows.flatMap((row) => row.publicId ? [row.publicId] : []));
    const timelinePublicIds = new Set(timelineRowsForChecks.flatMap((row) => row.publicId ? [row.publicId] : []));
    for (const publicId of PUBLIC_RESUME_SOURCE_IDS) {
      assert.ok(timelinePublicIds.has(publicId), `Expected public Resume source ${publicId} in timeline.`);
    }
    for (const publicId of HIDDEN_RESUME_SOURCE_IDS) {
      assert.equal(timelinePublicIds.has(publicId), false, `Hidden Resume source ${publicId} reached timeline.`);
      assert.equal(sectionPublicIds.has(publicId), false, `Hidden Resume source ${publicId} reached sections.`);
    }
    for (const publicId of GROUPED_RESUME_SOURCE_IDS) {
      assert.ok(sectionRows.some((row) => row.publicId === publicId));
      assert.ok(projection.sections.some((section) => section.groups.some((group) =>
        group.event?.publicId === RESUME_EVENT_GROUP_PUBLIC_ID
        && group.rows.some((row) => row.publicId === publicId))));
    }
    const teachingSection = projection.sections.find((section) => section.type === 'teaching');
    assert.ok(teachingSection);
    assert.ok(teachingSection.groups.find((group) => group.id === 'group-a')?.rows.some((row) =>
      row.publicId === 'contract-resume-teaching-event-a'));
    assert.ok(teachingSection.groups.find((group) => group.id === 'group-b')?.rows.some((row) =>
      row.publicId === 'contract-resume-teaching-event-b'));
    // A hosting company (organization role 운영) is kept in Admin but never shown publicly.
    const hostedTeachingRows = projection.sections.flatMap((section) => section.groups)
      .flatMap((group) => group.rows)
      .filter((row) => row.publicId === 'contract-resume-teaching-event-b');
    assert.ok(hostedTeachingRows.length > 0);
    for (const row of hostedTeachingRows) assert.equal(row.organizations, undefined);
    for (const publicId of INDIVIDUAL_RESUME_SOURCE_IDS) {
      assert.ok(sectionRows.some((row) => row.publicId === publicId));
      assert.ok(projection.sections.some((section) => section.groups.some((group) =>
        !group.event && group.rows.some((row) => row.publicId === publicId))));
    }
    assert.equal(projection.timeline.some((group) =>
      group.event?.publicId === HIDDEN_RESUME_EVENT_PUBLIC_ID), false);
    const currentWork = timelineRowsForChecks.find((row) =>
      row.publicId === 'contract-resume-work-current');
    const formerWork = timelineRowsForChecks.find((row) =>
      row.publicId === 'contract-resume-work-former');
    const educationRow = timelineRowsForChecks.find((row) =>
      row.publicId === 'contract-resume-education');
    assert.deepEqual(currentWork?.period, {
      start: { value: '2020', precision: 'year' }, ongoing: true,
    });
    assert.deepEqual(formerWork?.period?.start, { value: '2018-04', precision: 'month' });
    // Only public bullets reach the resume, achievements first; private text never leaves the database.
    assert.deepEqual(currentWork?.highlights, ['Contract public win', 'Contract public duty']);
    assert.equal(JSON.stringify(projection).includes('Contract private win'), false);
    assert.deepEqual(educationRow?.period?.start, { value: '2015', precision: 'year' });
    const certificate = timelineRowsForChecks.find((row) =>
      row.publicId === 'contract-resume-cert-public-number');
    assert.deepEqual(certificate?.period?.start, { value: '2023-06', precision: 'month' });
    const multiEventActivity = sectionRows.find((row) =>
      row.publicId === 'contract-resume-activity-event-group');
    assert.equal(multiEventActivity?.showPeriod, true);
    assert.equal(multiEventActivity?.showCount, false);
    assert.equal(multiEventActivity?.showDuration, false);
    assert.equal(multiEventActivity?.performance, undefined);
    const secondActivity = sectionRows.find((row) =>
      row.publicId === 'contract-resume-activity-second');
    assert.equal(secondActivity?.showPeriod, false);
    assert.equal(secondActivity?.showCount, true);
    assert.equal(secondActivity?.showDuration, true);
    assert.equal(organizationSection.groups.flatMap((group) => group.rows)
      .some((row) => row.reference?.name === 'Contract Resume Organization Draft Only'), false);
    assert.deepEqual(projection.timeline.find((group) =>
      group.event?.publicId === RESUME_EVENT_GROUP_PUBLIC_ID)?.rows
      .map(({ publicId }) => publicId).sort(), [...GROUPED_RESUME_SOURCE_IDS].sort());
    const serialized = JSON.stringify(projection);
    for (const forbidden of [
      'credentialNumber', 'credential_number', 'email', 'phone', 'sessions', 'settings',
      'content', 'result', 'reflection', 'externalLinks', 'external_links', 'minutes', 'topic',
    ]) {
      assert.equal(serialized.includes(forbidden), false, `Resume projection exposed forbidden field ${forbidden}.`);
    }
    for (const section of projection.sections) {
      assert.equal(typeof section.id, 'string');
      for (const group of section.groups) {
        if (group.id !== undefined) assert.equal(typeof group.id, 'string');
        if (group.event) assert.ok(group.event.publicId.length > 0);
        for (const row of group.rows) {
          assert.equal('id' in row, false, 'Internal numeric row IDs must stay private.');
          if (row.reference) assert.equal(typeof row.reference.id, 'string');
        }
      }
    }
    process.stdout.write(
      `RESUME_QUERY_OK schema_probes=${schemaProbes.length}`
      + ` projection_queries=${projectionQueryCount} verification_queries=${queryCount}`
      + ` timeline_rows=${projection.timeline.length} sections=${projection.sections.length}\n`,
    );
  } finally {
    await pool.end();
  }
}

void run().catch((error: unknown) => {
  const name = error instanceof Error ? error.name : 'UnknownError';
  const message = error instanceof Error ? error.message : 'unknown failure';
  process.stderr.write(`RESUME_QUERY_FAILED ${name}: ${message}\n`);
  process.exitCode = 1;
});
