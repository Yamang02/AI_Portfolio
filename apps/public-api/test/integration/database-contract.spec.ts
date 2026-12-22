import { and, eq, inArray, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { createPostgresPool } from '../../src/database/postgres-pool';
import { createReadinessCheck } from '../../src/database/readiness-check';
import {
  activity,
  asset,
  assetReference,
  event,
  performedSession,
  project,
  publicReadRelations,
  publicReadSchema,
  series,
  teaching,
  writing,
} from '../../src/database/schema';
import { publicAssetPredicate, publicSessionPredicate, publishedPredicate } from '../../src/shared/application/query';

const integrationDatabaseUrl = process.env.PUBLIC_API_TEST_DATABASE_URL;

const fixtureIds = {
  // manifest: entity=project, public_id=contract-project-public, expected=public
  projectPublic: 'contract-project-public',
  // manifest: entity=project, public_id=contract-project-draft, expected=hidden
  projectDraft: 'contract-project-draft',
  // manifest: entity=writing, public_id=contract-writing-article, expected=public
  writingPublic: 'contract-writing-article',
  // manifest: entity=writing, public_id=contract-writing-draft, expected=hidden
  writingDraft: 'contract-writing-draft',
  // manifest: entity=writing, public_id=contract-writing-hidden-target, expected=hidden
  writingHiddenTarget: 'contract-writing-hidden-target',
  // manifest: entity=series, public_id=contract-series-public, expected=public
  seriesPublic: 'contract-series-public',
  // manifest: entity=series, public_id=contract-series-hidden, expected=hidden
  seriesHidden: 'contract-series-hidden',
  // manifest: entity=teaching, public_id=contract-teaching-public, expected=public
  teachingPublic: 'contract-teaching-public',
  // manifest: entity=teaching, public_id=contract-teaching-draft, expected=hidden
  teachingDraft: 'contract-teaching-draft',
  // manifest: entity=activity, public_id=contract-activity-public, expected=public
  activityPublic: 'contract-activity-public',
  // manifest: entity=activity, public_id=contract-activity-draft, expected=hidden
  activityDraft: 'contract-activity-draft',
  // manifest: entity=event, public_id=contract-event-public, expected=public
  eventPublic: 'contract-event-public',
  // manifest: entity=event, public_id=contract-resume-event-private, expected=hidden
  eventHidden: 'contract-resume-event-private',
} as const;

describe('Public database contract', () => {
  let pool: ReturnType<typeof createPostgresPool> | undefined;

  it('includes published legacy rows with unknown dates while excluding draft, unpublished, future-dated and soft-deleted rows', async () => {
    const database = requireDatabase();
    const result = await database.execute(sql`
      SELECT candidate.label FROM (VALUES
        ('legacy', 'published', NULL::timestamptz, NULL::timestamptz),
        ('dated', 'published', TIMESTAMPTZ '2024-05-01T00:00:00Z', NULL::timestamptz),
        ('draft', 'draft', NULL::timestamptz, NULL::timestamptz),
        ('hidden', 'unpublished', TIMESTAMPTZ '2024-05-01T00:00:00Z', NULL::timestamptz),
        ('scheduled', 'published', now() + interval '1 day', NULL::timestamptz),
        ('deleted', 'published', TIMESTAMPTZ '2024-05-01T00:00:00Z', TIMESTAMPTZ '2024-06-01T00:00:00Z')
      ) AS candidate(label, publication_status, published_at, deleted_at)
      WHERE ${publishedPredicate({
        publicationStatus: sql`candidate.publication_status`,
        publishedAt: sql`candidate.published_at`,
        deletedAt: sql`candidate.deleted_at`,
      })}
      ORDER BY candidate.label
    `);
    expect(result.rows).toEqual([{ label: 'dated' }, { label: 'legacy' }]);
  });

  it('can read deleted_at as portfolio_public_api on every soft-deletable public table', async () => {
    // Admin migration 0007 grants SELECT(deleted_at) on these 15 public tables; without the
    // grant the notDeleted predicate would fail in production instead of excluding rows.
    const softDeletable = [
      'activity', 'activity_type', 'asset', 'certification', 'education', 'event',
      'organization', 'project', 'series', 'tag', 'teaching', 'teaching_type',
      'technology', 'work_experience', 'writing',
    ];
    for (const table of softDeletable) {
      const result = await requiredPool().query<{ readonly allowed: boolean }>(
        'SELECT has_column_privilege(current_user, $1, $2, $3) AS allowed',
        [`public.${table}`, 'deleted_at', 'SELECT'],
      );
      expect({ table, allowed: result.rows[0]?.allowed }).toEqual({ table, allowed: true });
      await requiredPool().query(`SELECT deleted_at FROM public.${table} LIMIT 0`);
    }
  });

  beforeAll(async () => {
    if (!integrationDatabaseUrl) {
      throw new Error('PUBLIC_API_TEST_DATABASE_URL is required for integration tests.');
    }
    pool = createPostgresPool({
      connectionString: integrationDatabaseUrl,
      max: 1,
      connectionTimeoutMillis: 2_000,
      idleTimeoutMillis: 10_000,
      statementTimeoutMillis: 5_000,
    });
    poolForCurrentTest = pool;
    await pool.query('SELECT 1');
  });

  afterAll(async () => {
    await pool?.end();
    poolForCurrentTest = undefined;
  });

  it('connects as the designated Public role to the configured non-production contract database', async () => {
    const result = await requiredPool().query<{
      readonly role_name: string;
      readonly database_name: string;
    }>('SELECT current_user AS role_name, current_database() AS database_name');

    expect(result.rows[0]?.role_name).toBe('portfolio_public_api');
    expect(result.rows[0]?.database_name).toBe(configuredDatabaseName());
    expect(result.rows[0]?.database_name).not.toBe('portfolio');
  });

  it('applies the shared publication predicate to public and draft fixture IDs', async () => {
    const database = requireDatabase();
    const projectFixtureIds = [fixtureIds.projectPublic, fixtureIds.projectDraft];
    const projectFixtures = await database.select({ publicId: project.publicId })
      .from(project)
      .where(inArray(project.publicId, projectFixtureIds));
    expect(sortedIds(projectFixtures.map((row) => row.publicId))).toEqual(sortedIds(projectFixtureIds));
    const projectRows = await database.select({ publicId: project.publicId })
      .from(project)
      .where(and(inArray(project.publicId, projectFixtureIds), publishedPredicate(project)));
    expect(projectRows.map((row) => row.publicId)).toEqual([fixtureIds.projectPublic]);

    const writingFixtureIds = [fixtureIds.writingPublic, fixtureIds.writingDraft, fixtureIds.writingHiddenTarget];
    const writingFixtures = await database.select({ publicId: writing.publicId })
      .from(writing)
      .where(inArray(writing.publicId, writingFixtureIds));
    expect(sortedIds(writingFixtures.map((row) => row.publicId))).toEqual(sortedIds(writingFixtureIds));
    const writingRows = await database.select({ publicId: writing.publicId })
      .from(writing)
      .where(and(inArray(writing.publicId, writingFixtureIds), publishedPredicate(writing)));
    expect(writingRows.map((row) => row.publicId)).toEqual([fixtureIds.writingPublic]);

    const seriesFixtureIds = [fixtureIds.seriesPublic, fixtureIds.seriesHidden];
    const seriesFixtures = await database.select({ publicId: series.publicId })
      .from(series)
      .where(inArray(series.publicId, seriesFixtureIds));
    expect(sortedIds(seriesFixtures.map((row) => row.publicId))).toEqual(sortedIds(seriesFixtureIds));
    const seriesRows = await database.select({ publicId: series.publicId })
      .from(series)
      .where(and(inArray(series.publicId, seriesFixtureIds), publishedPredicate(series)));
    expect(seriesRows.map((row) => row.publicId)).toEqual([fixtureIds.seriesPublic]);

    const teachingFixtureIds = [fixtureIds.teachingPublic, fixtureIds.teachingDraft];
    const teachingFixtures = await database.select({ publicId: teaching.publicId })
      .from(teaching)
      .where(inArray(teaching.publicId, teachingFixtureIds));
    expect(sortedIds(teachingFixtures.map((row) => row.publicId))).toEqual(sortedIds(teachingFixtureIds));
    const teachingRows = await database.select({ publicId: teaching.publicId })
      .from(teaching)
      .where(and(inArray(teaching.publicId, teachingFixtureIds), publishedPredicate(teaching)));
    expect(teachingRows.map((row) => row.publicId)).toEqual([fixtureIds.teachingPublic]);

    const activityFixtureIds = [fixtureIds.activityPublic, fixtureIds.activityDraft];
    const activityFixtures = await database.select({ publicId: activity.publicId })
      .from(activity)
      .where(inArray(activity.publicId, activityFixtureIds));
    expect(sortedIds(activityFixtures.map((row) => row.publicId))).toEqual(sortedIds(activityFixtureIds));
    const activityRows = await database.select({ publicId: activity.publicId })
      .from(activity)
      .where(and(inArray(activity.publicId, activityFixtureIds), publishedPredicate(activity)));
    expect(activityRows.map((row) => row.publicId)).toEqual([fixtureIds.activityPublic]);

    const eventFixtureIds = [fixtureIds.eventPublic, fixtureIds.eventHidden];
    const eventFixtures = await database.select({ publicId: event.publicId })
      .from(event)
      .where(inArray(event.publicId, eventFixtureIds));
    expect(sortedIds(eventFixtures.map((row) => row.publicId))).toEqual(sortedIds(eventFixtureIds));
    const eventRows = await database.select({ publicId: event.publicId })
      .from(event)
      .where(and(inArray(event.publicId, eventFixtureIds), publishedPredicate(event)));
    expect(eventRows.map((row) => row.publicId)).toEqual([fixtureIds.eventPublic]);
  });

  it('filters the manifest private Activity session through the shared session predicate', async () => {
    // manifest session entries: contract-activity-public, expected public and hidden.
    const database = requireDatabase();
    const allSessions = await database.select({ id: performedSession.id })
      .from(performedSession)
      .innerJoin(activity, eq(activity.id, performedSession.activityId))
      .where(eq(activity.publicId, fixtureIds.activityPublic));
    const visibleSessions = await database.select({ id: performedSession.id })
      .from(performedSession)
      .innerJoin(activity, eq(activity.id, performedSession.activityId))
      .where(and(
        eq(activity.publicId, fixtureIds.activityPublic),
        publicSessionPredicate(performedSession, activity),
      ));

    expect(allSessions).toHaveLength(2);
    expect(visibleSessions).toHaveLength(1);
  });

  it('filters the manifest private project asset reference through the shared asset predicate', async () => {
    // manifest asset_reference entries: contract-project-public, expected public and hidden.
    const database = requireDatabase();
    const allReferences = await database.select({ id: assetReference.id })
      .from(assetReference)
      .innerJoin(project, eq(project.id, assetReference.projectId))
      .where(eq(project.publicId, fixtureIds.projectPublic));
    const deliverableReferences = await database.select({ locator: asset.deliveryLocator })
      .from(assetReference)
      .innerJoin(project, eq(project.id, assetReference.projectId))
      .innerJoin(asset, eq(asset.id, assetReference.assetId))
      .where(and(
        eq(project.publicId, fixtureIds.projectPublic),
        publicAssetPredicate(assetReference, asset),
      ));

    expect(allReferences.length).toBe(2);
    expect(deliverableReferences).toHaveLength(1);
    expect(deliverableReferences[0]?.locator).toBeTruthy();
  });

  it('can select every explicitly modeled column from each public relation', async () => {
    for (const relation of publicReadRelations) {
      expect(relation.columns.length).toBeGreaterThan(0);
      const columns = relation.columns.map(quoteIdentifier).join(', ');
      const statement = `SELECT ${columns} FROM ${quoteIdentifier('public')}.${quoteIdentifier(relation.name)} LIMIT 0`;
      await requiredPool().query(statement);
    }
  });

  it('reports column-scoped SELECT and denies table-wide access and mutations', async () => {
    for (const relation of publicReadRelations) {
      for (const column of relation.columns) {
        const result = await requiredPool().query<{ readonly allowed: boolean }>(
          'SELECT has_column_privilege(current_user, $1, $2, $3) AS allowed',
          [`public.${relation.name}`, column, 'SELECT'],
        );
        expect(result.rows[0]?.allowed).toBe(true);
      }
    }

    const privileges = await requiredPool().query<{
      readonly tableSelect: boolean;
      readonly insert: boolean;
      readonly update: boolean;
      readonly delete: boolean;
      readonly truncate: boolean;
      readonly create: boolean;
    }>(`
      SELECT
        has_table_privilege(current_user, 'public.project', 'SELECT') AS "tableSelect",
        has_table_privilege(current_user, 'public.project', 'INSERT') AS "insert",
        has_table_privilege(current_user, 'public.project', 'UPDATE') AS "update",
        has_table_privilege(current_user, 'public.project', 'DELETE') AS "delete",
        has_table_privilege(current_user, 'public.project', 'TRUNCATE') AS "truncate",
        has_schema_privilege(current_user, 'public', 'CREATE') AS "create"
    `);

    expect(privileges.rows[0]).toEqual({
      tableSelect: false,
      insert: false,
      update: false,
      delete: false,
      truncate: false,
      create: false,
    });

    await expectDeniedInRolledBackTransaction(
      'INSERT INTO public.project DEFAULT VALUES',
    );
    await expectDeniedInRolledBackTransaction(
      'UPDATE public.project SET title = title WHERE false',
    );
    await expectDeniedInRolledBackTransaction(
      'DELETE FROM public.project WHERE false',
    );
    await expectDeniedInRolledBackTransaction('TRUNCATE TABLE public.project');
    await expectDeniedInRolledBackTransaction(
      'CREATE TABLE public.p02_permission_probe (id integer)',
    );
  });

  it('denies SELECT on an Admin-only session clock column', async () => {
    const result = await requiredPool().query<{ readonly allowed: boolean }>(
      `SELECT has_column_privilege(
        current_user,
        'public.performed_session',
        'start_time',
        'SELECT'
      ) AS allowed`,
    );
    expect(result.rows[0]?.allowed).toBe(false);
    await expectDeniedInRolledBackTransaction(
      'SELECT start_time FROM public.performed_session LIMIT 0',
    );
  });

  it('reports ready after a bounded SELECT 1', async () => {
    await expect(createReadinessCheck(requiredPool())()).resolves.toBe(true);
  });
});

function requiredPool(): NonNullable<ReturnType<typeof createPostgresPool>> {
  if (!poolForCurrentTest) throw new Error('Integration pool was not initialized.');
  return poolForCurrentTest;
}

async function expectDeniedInRolledBackTransaction(statement: string): Promise<void> {
  const pool = requiredPool();
  const client = await pool.connect();
  let probeError: unknown;

  try {
    await client.query('BEGIN');
    try {
      await client.query(statement);
    } catch (error) {
      probeError = error;
    }
  } finally {
    try {
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }
  }

  expect(isPermissionDenied(probeError)).toBe(true);
}

function isPermissionDenied(error: unknown): boolean {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && error.code === '42501';
}

function quoteIdentifier(identifier: string): string {
  return `"${identifier.replaceAll('"', '""')}"`;
}

let poolForCurrentTest: ReturnType<typeof createPostgresPool> | undefined;

function requireDatabase() {
  return drizzle(requiredPool(), { schema: publicReadSchema });
}

function configuredDatabaseName(): string {
  if (!integrationDatabaseUrl) throw new Error('PUBLIC_API_TEST_DATABASE_URL is required for integration tests.');
  return decodeURIComponent(new URL(integrationDatabaseUrl).pathname.slice(1));
}

function sortedIds(ids: readonly string[]): string[] {
  return [...ids].sort();
}
