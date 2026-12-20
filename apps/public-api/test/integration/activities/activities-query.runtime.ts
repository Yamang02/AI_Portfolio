import assert from 'node:assert/strict';
import { Module, ValidationPipe, VersioningType, type DynamicModule } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { and, asc, eq, inArray, isNotNull, or } from 'drizzle-orm';
import request from 'supertest';
import { DATABASE } from '../../../src/database/database.tokens';
import { ApiExceptionFilter } from '../../../src/http/api-exception.filter';
import { ResponseEnvelopeInterceptor } from '../../../src/http/response-envelope.interceptor';
import { DrizzleActivityQueryAdapter } from '../../../src/modules/activities/activity/drizzle-activity-query.adapter';
import { ActivityController } from '../../../src/modules/activities/activity/activity.controller';
import { ActivityQueries } from '../../../src/modules/activities/activity/activity.queries';
import { ACTIVITY_QUERY_PORT } from '../../../src/modules/activities/activity/activity.read-port';
import { DrizzleEventQueryAdapter } from '../../../src/modules/activities/event/drizzle-event-query.adapter';
import { EventController } from '../../../src/modules/activities/event/event.controller';
import { EventQueries } from '../../../src/modules/activities/event/event.queries';
import { EVENT_QUERY_PORT } from '../../../src/modules/activities/event/event.read-port';
import { DrizzleTeachingQueryAdapter } from '../../../src/modules/activities/teaching/drizzle-teaching-query.adapter';
import { TeachingController } from '../../../src/modules/activities/teaching/teaching.controller';
import { TeachingQueries } from '../../../src/modules/activities/teaching/teaching.queries';
import { TEACHING_READ_PORT } from '../../../src/modules/activities/teaching/teaching.read-port';
import { MANAGED_ASSET_TENANT } from '../../../src/shared/application/markdown/managed-asset.module';
import {
  activity,
  asset,
  assetReference,
  event,
  organization,
  organizationRelation,
  performedSession,
  publicReadSchema,
  teaching,
} from '../../../src/database/schema';

// Manifest P04 entries: public/hidden Teaching and Activity, public/hidden Event,
// public/hidden Activity sessions, ordered Teaching organizations, both performance views,
// and the public Event-to-Teaching membership.
const fixtureIds = {
  teachingPublic: 'contract-teaching-public',
  teachingHidden: 'contract-teaching-draft',
  activityPublic: 'contract-activity-public',
  activityHidden: 'contract-activity-draft',
  eventPublic: 'contract-event-public',
  eventHidden: 'contract-resume-event-private',
} as const;

@Module({})
class ContractActivitiesTestModule {}

async function run(): Promise<void> {
  const connectionString = process.env.PUBLIC_API_TEST_DATABASE_URL;
  if (!connectionString) {
    throw new Error('Integration runner must require PUBLIC_API_TEST_DATABASE_URL before launching this runtime.');
  }
  const pool = new Pool({ connectionString, max: 1, connectionTimeoutMillis: 3_000 });
  try {
    const actualDatabase = drizzle(pool, { schema: publicReadSchema });
    let queryCount = 0;
    const database = drizzle(pool, {
      schema: publicReadSchema,
      logger: {
        logQuery: () => {
          queryCount += 1;
        },
      },
    });
    const activityQueries = new DrizzleActivityQueryAdapter(database, undefined);
    const eventQueries = new DrizzleEventQueryAdapter(database);
    const teachingQueries = new DrizzleTeachingQueryAdapter(database, undefined);

    queryCount = 0;
    const one = await teachingQueries.list({ limit: 1, offset: 0, sortOrder: 'desc' });
    const firstQueryCount = queryCount;
    assert.ok(firstQueryCount <= 15, `Teaching list made ${firstQueryCount} fixed/batched queries.`);
    assert.equal(one.offset, 0);
    assert.equal(one.limit, 1);
    assert.ok(Array.isArray(one.categoryCounts.type));
    for (const item of one.items) {
      assert.equal('id' in item, false);
      assert.equal('description' in item, false);
      assert.equal('sessions' in item, false);
    }
    const filtered = await teachingQueries.list({
      search: 'a',
      typeIds: ['0'],
      years: ['1900'],
      organizationIds: ['0'],
      roles: ['none'],
      limit: 5,
      offset: 0,
      sortOrder: 'asc',
    });
    assert.equal(filtered.total, 0);
    assert.equal(filtered.limit, 5);
    queryCount = 0;
    assert.ok((await teachingQueries.statistics()).calculatedAt.length > 0);
    const statisticsQueryCount = queryCount;

    const teachingIds = await actualDatabase.select({ publicId: teaching.publicId })
      .from(teaching)
      .where(and(
        eq(teaching.publicationStatus, 'published'),
        isNotNull(teaching.publishedAt),
      ))
      .orderBy(asc(teaching.id))
      .limit(1);
    const teachingId = teachingIds[0]?.publicId;
    if (teachingId) {
      queryCount = 0;
      assert.equal((await teachingQueries.detail(teachingId))?.publicId, teachingId);
      assert.ok(queryCount <= 15, `Teaching detail made ${queryCount} fixed/batched queries.`);
    }

    const activityIds = await actualDatabase.select({ publicId: activity.publicId })
      .from(activity)
      .where(and(
        eq(activity.publicationStatus, 'published'),
        isNotNull(activity.publishedAt),
      ))
      .orderBy(asc(activity.id))
      .limit(1);
    const eventIds = await actualDatabase.select({ publicId: event.publicId })
      .from(event)
      .where(and(
        eq(event.publicationStatus, 'published'),
        isNotNull(event.publishedAt),
      ))
      .orderBy(asc(event.id))
      .limit(1);
    const activityId = activityIds[0]?.publicId;
    const eventId = eventIds[0]?.publicId;
    if (activityId) {
      queryCount = 0;
      const detail = await activityQueries.detail(activityId);
      assert.equal(detail?.publicId, activityId);
      assert.equal('topics' in (detail ?? {}), false);
      assert.ok(queryCount <= 10, `Activity detail made ${queryCount} fixed/batched queries.`);
    }
    if (eventId) {
      queryCount = 0;
      const detail = await eventQueries.detail(eventId);
      assert.equal(detail?.publicId, eventId);
      assert.equal('performance' in (detail ?? {}), false);
      assert.ok(queryCount <= 4, `Event detail made ${queryCount} fixed/batched queries.`);
    }

    // Manifest: teaching public/draft, ordered organization relations, and NULL-vs-zero performance.
    queryCount = 0;
    const fixtureTeaching = await teachingQueries.detail(fixtureIds.teachingPublic);
    const fixtureTeachingQueryCount = queryCount;
    assert.ok(fixtureTeaching);
    assert.deepEqual(fixtureTeaching.performance, { count: 0 });
    assert.equal('id' in fixtureTeaching, false);
    assert.equal(await teachingQueries.detail(fixtureIds.teachingHidden), null);
    const fixtureTeachingList = await teachingQueries.list({
      limit: 100,
      offset: 0,
      sortOrder: 'desc',
    });
    assert.ok(fixtureTeachingList.items.some((item) => item.publicId === fixtureIds.teachingPublic));
    assert.ok(!fixtureTeachingList.items.some((item) => item.publicId === fixtureIds.teachingHidden));
    const fixtureTeachingRoot = await actualDatabase.select({ id: teaching.id })
      .from(teaching)
      .where(eq(teaching.publicId, fixtureIds.teachingPublic))
      .limit(1);
    const expectedOrganizations = await actualDatabase.select({ name: organization.name })
      .from(organizationRelation)
      .innerJoin(teaching, and(
        eq(teaching.id, organizationRelation.teachingId),
        eq(teaching.publicationStatus, 'published'),
        isNotNull(teaching.publishedAt),
      ))
      .innerJoin(organization, eq(organization.id, organizationRelation.organizationId))
      .where(eq(organizationRelation.teachingId, fixtureTeachingRoot[0]?.id ?? -1))
      .orderBy(asc(organizationRelation.sortOrder), asc(organizationRelation.id));
    assert.deepEqual(
      fixtureTeaching.organizations.map((item) => item.name),
      expectedOrganizations.map((item) => item.name),
    );

    // Manifest: Activity has one public and one private performed_session.
    queryCount = 0;
    const fixtureActivity = await activityQueries.detail(fixtureIds.activityPublic);
    const fixtureActivityQueryCount = queryCount;
    assert.ok(fixtureActivity);
    assert.deepEqual(fixtureActivity.performance, {});
    assert.equal('id' in fixtureActivity, false);
    assert.equal(fixtureActivity.sessions.length, 1);
    assert.equal(await activityQueries.detail(fixtureIds.activityHidden), null);
    const fixtureSessionVisibility = await actualDatabase.select({ isPublic: performedSession.isPublic })
      .from(performedSession)
      .innerJoin(activity, eq(activity.id, performedSession.activityId))
      .where(eq(activity.publicId, fixtureIds.activityPublic))
      .orderBy(asc(performedSession.sortOrder));
    assert.deepEqual(fixtureSessionVisibility.map((session) => session.isPublic), [true, false]);
    const sessionDetails = await actualDatabase.select({
      isPublic: performedSession.isPublic,
      content: performedSession.content,
      result: performedSession.result,
      reflection: performedSession.reflection,
      externalLinks: performedSession.externalLinks,
    })
      .from(performedSession)
      .innerJoin(activity, eq(activity.id, performedSession.activityId))
      .where(eq(activity.publicId, fixtureIds.activityPublic));
    const privateSessionDetails = sessionDetails.filter((session) => !session.isPublic);
    const fixtureActivityJson = JSON.stringify(fixtureActivity);
    for (const session of privateSessionDetails) {
      for (const value of [session.content, session.result, session.reflection]) {
        if (value) assert.ok(!fixtureActivityJson.includes(value));
      }
      if (session.externalLinks) {
        assert.ok(!fixtureActivityJson.includes(JSON.stringify(session.externalLinks)));
      }
    }
    assert.ok(!fixtureActivityJson.includes('"credentialNumber"'));
    assert.ok(!fixtureActivityJson.includes('"credential_number"'));
    assert.ok(!fixtureActivityJson.includes('"privateNote"'));
    assert.equal('id' in fixtureActivity, false);
    for (const session of fixtureActivity.sessions) {
      assert.equal('id' in session, false);
    }

    const activityRoot = await actualDatabase.select({ id: activity.id })
      .from(activity)
      .where(eq(activity.publicId, fixtureIds.activityPublic))
      .limit(1);
    const allSessionIds = await actualDatabase.select({ id: performedSession.id })
      .from(performedSession)
      .where(eq(performedSession.activityId, activityRoot[0]?.id ?? -1));
    const referenceRows = await actualDatabase.select({
      source: assetReference.source,
      isPublic: assetReference.isPublic,
      state: asset.state,
      deliverable: asset.isPubliclyDeliverable,
      url: asset.deliveryLocator,
      sessionId: assetReference.performedSessionId,
    })
      .from(assetReference)
      .innerJoin(asset, eq(asset.id, assetReference.assetId))
      .where(or(
        eq(assetReference.activityId, activityRoot[0]?.id ?? -1),
        inArray(assetReference.performedSessionId, allSessionIds.map((row) => row.id)),
      ));
    const allowedStructuredUrls = new Set(referenceRows.flatMap((row) => (
      row.source === 'structured'
      && row.isPublic
      && row.state === 'active'
      && row.deliverable
      && row.url
        ? [row.url]
        : []
    )));
    const externalSessionUrls = new Set(sessionDetails
      .filter((session) => session.isPublic)
      .flatMap((session) => {
        if (!Array.isArray(session.externalLinks)) return [];
        return session.externalLinks.flatMap((link) => (
          typeof link === 'object'
          && link !== null
          && 'url' in link
          && typeof link.url === 'string'
            ? [link.url]
            : []
        ));
      }));
    const approvedUrls = new Set([...allowedStructuredUrls, ...externalSessionUrls]);
    for (const resource of fixtureActivity.resources) {
      assert.ok(approvedUrls.has(resource.url));
    }
    for (const session of fixtureActivity.sessions) {
      for (const resource of session.resources) {
        assert.ok(approvedUrls.has(resource.url));
      }
    }
    const disallowedAssetReferences = referenceRows.filter((row) => (
      row.source === 'structured'
      && (!row.isPublic || row.state !== 'active' || !row.deliverable)
    ));
    for (const reference of disallowedAssetReferences) {
      if (reference.url) assert.ok(!fixtureActivityJson.includes(reference.url));
    }
    const localMarkdownUrls = new Set(referenceRows.flatMap((row) => (
      row.source === 'markdown'
      && row.isPublic
      && row.state === 'active'
      && row.deliverable
      && row.url
        ? [row.url]
        : []
    )));
    const allMarkdownReferences = await actualDatabase.select({
      activityId: assetReference.activityId,
      performedSessionId: assetReference.performedSessionId,
      source: assetReference.source,
      isPublic: assetReference.isPublic,
      state: asset.state,
      deliverable: asset.isPubliclyDeliverable,
      url: asset.deliveryLocator,
    })
      .from(assetReference)
      .innerJoin(asset, eq(asset.id, assetReference.assetId))
      .where(and(
        eq(assetReference.source, 'markdown'),
        eq(assetReference.isPublic, true),
        eq(asset.state, 'active'),
        eq(asset.isPubliclyDeliverable, true),
        isNotNull(asset.deliveryLocator),
      ));
    const otherOwnerManagedUrls = allMarkdownReferences.filter((row) => {
      if (!row.url) return false;
      let isManagedCloudinary = false;
      try {
        isManagedCloudinary = new URL(row.url).hostname === 'res.cloudinary.com';
      } catch {
        return false;
      }
      const isLocalOwner = row.activityId === activityRoot[0]?.id
        || (row.performedSessionId !== null
          && allSessionIds.some((session) => session.id === row.performedSessionId));
      return isManagedCloudinary && !isLocalOwner && !localMarkdownUrls.has(row.url);
    });
    for (const reference of otherOwnerManagedUrls) {
      assert.ok(reference.url);
      assert.ok(!fixtureActivityJson.includes(reference.url));
    }

    // Manifest: public Event groups the public Teaching through event_activity.
    queryCount = 0;
    const fixtureEvent = await eventQueries.detail(fixtureIds.eventPublic);
    const fixtureEventQueryCount = queryCount;
    assert.ok(fixtureEvent);
    assert.deepEqual(
      fixtureEvent.activities.map((item) => item.publicId),
      [fixtureIds.teachingPublic],
    );
    assert.equal('performance' in fixtureEvent, false);
    assert.equal(await eventQueries.detail(fixtureIds.eventHidden), null);

    queryCount = 0;
    const fixtureStatistics = await teachingQueries.statistics();
    assert.equal(fixtureStatistics.count, 0);
    assert.equal(fixtureStatistics.organizations.some((item) =>
      item.name === 'Contract Resume Host Organization'), false);
    assert.equal('hours' in fixtureStatistics, false);
    const fixtureStatisticsQueryCount = queryCount;

    const httpApp = await NestFactory.create({
      module: ContractActivitiesTestModule,
      controllers: [TeachingController, ActivityController, EventController],
      providers: [
        { provide: DATABASE, useValue: database },
        { provide: MANAGED_ASSET_TENANT, useValue: undefined },
        TeachingQueries,
        DrizzleTeachingQueryAdapter,
        { provide: TEACHING_READ_PORT, useExisting: DrizzleTeachingQueryAdapter },
        ActivityQueries,
        DrizzleActivityQueryAdapter,
        { provide: ACTIVITY_QUERY_PORT, useExisting: DrizzleActivityQueryAdapter },
        EventQueries,
        DrizzleEventQueryAdapter,
        { provide: EVENT_QUERY_PORT, useExisting: DrizzleEventQueryAdapter },
      ],
    } as DynamicModule, {
      logger: false,
    });
    httpApp.setGlobalPrefix('api');
    httpApp.enableVersioning({ type: VersioningType.URI });
    httpApp.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    }));
    httpApp.useGlobalInterceptors(new ResponseEnvelopeInterceptor());
    httpApp.useGlobalFilters(new ApiExceptionFilter());
    try {
      await httpApp.listen(0, '127.0.0.1');
      queryCount = 0;
      const teachingResponse = await request(httpApp.getHttpServer())
        .get(`/api/v1/teachings/${fixtureIds.teachingPublic}`);
      const teachingHttpQueries = queryCount;
      assert.equal(teachingResponse.status, 200);
      assert.equal(teachingResponse.body.data.publicId, fixtureIds.teachingPublic);
      assert.ok(teachingHttpQueries <= 15);

      queryCount = 0;
      const activityResponse = await request(httpApp.getHttpServer())
        .get(`/api/v1/activities/${fixtureIds.activityPublic}`);
      const activityHttpQueries = queryCount;
      assert.equal(activityResponse.status, 200);
      assert.equal(activityResponse.body.data.sessions.length, 1);
      assert.ok(activityHttpQueries <= 10);

      queryCount = 0;
      const eventResponse = await request(httpApp.getHttpServer())
        .get(`/api/v1/events/${fixtureIds.eventPublic}`);
      const eventHttpQueries = queryCount;
      assert.equal(eventResponse.status, 200);
      assert.equal(eventResponse.body.data.activities.length, 1);
      assert.ok(eventHttpQueries <= 4);

      assert.equal((await request(httpApp.getHttpServer())
        .get(`/api/v1/teachings/${fixtureIds.teachingHidden}`)).status, 404);
      assert.equal((await request(httpApp.getHttpServer())
        .get(`/api/v1/activities/${fixtureIds.activityHidden}`)).status, 404);
      assert.equal((await request(httpApp.getHttpServer())
        .get(`/api/v1/events/${fixtureIds.eventHidden}`)).status, 404);
    } finally {
      await httpApp.close();
    }

    queryCount = 0;
    assert.equal(await teachingQueries.detail('__missing__'), null);
    const missingTeachingQueryCount = queryCount;
    queryCount = 0;
    assert.equal(await activityQueries.detail('__missing__'), null);
    const missingActivityQueryCount = queryCount;
    queryCount = 0;
    assert.equal(await eventQueries.detail('__missing__'), null);
    const missingEventQueryCount = queryCount;
    process.stdout.write(
      `ACTIVITIES_QUERY_OK teaching=${one.items.length > 0}`
      + ` activity=${Boolean(activityId)} event=${Boolean(eventId)}`
      + ` teachingListQueries=${firstQueryCount}`
      + ` teachingStatisticsQueries=${statisticsQueryCount}`
      + ` missingDetailQueries=${missingTeachingQueryCount}/${missingActivityQueryCount}/${missingEventQueryCount}`
      + ` fixtureDetailQueries=${fixtureTeachingQueryCount}/${fixtureActivityQueryCount}/${fixtureEventQueryCount}`
      + ` fixtureStatisticsQueries=${fixtureStatisticsQueryCount}`
      + ` activityAssetRefs=${referenceRows.length}`
      + ` disallowedAssetRefs=${disallowedAssetReferences.length}`
      + ` otherOwnerManagedUrls=${otherOwnerManagedUrls.length}`
      + ` httpDetailQueries=<=15/<=10/<=4\n`,
    );
  } finally {
    await pool.end();
  }
}

void run().catch((error: unknown) => {
  const message = error instanceof Error
    ? `${error.name}: ${error.message}\n`
    : 'Unknown activity query integration failure.\n';
  process.stderr.write(message);
  process.exitCode = 1;
});
