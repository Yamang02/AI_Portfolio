import { drizzle } from 'drizzle-orm/node-postgres';
import { and, eq } from 'drizzle-orm';
import { createPostgresPool } from '../../../src/database/postgres-pool';
import {
  asset,
  assetReference,
  project,
  publicReadSchema,
} from '../../../src/database/schema';
import { DrizzleProjectQueryAdapter } from '../../../src/modules/content/project/drizzle-project-query.adapter';
import { ProjectQueries } from '../../../src/modules/content/project/project.queries';
import { DrizzleSeriesQueryAdapter } from '../../../src/modules/content/series/drizzle-series-query.adapter';
import { SeriesQueries } from '../../../src/modules/content/series/series.queries';
import { DrizzleWritingQueryAdapter } from '../../../src/modules/content/writing/drizzle-writing-query.adapter';
import { WritingQueries } from '../../../src/modules/content/writing/writing.queries';

const fixtures = {
  // IDs and expectations correspond to database/public-contract/manifest.json entries.
  projectPublic: 'contract-project-public',
  projectDraft: 'contract-project-draft',
  writingArticle: 'contract-writing-article',
  writingNote: 'contract-writing-note',
  writingDraft: 'contract-writing-draft',
  writingUndeliverableCover: 'contract-writing-undeliverable-cover',
  writingHiddenTarget: 'contract-writing-hidden-target',
  seriesPublic: 'contract-series-public',
  seriesHidden: 'contract-series-hidden',
} as const;

let queryCount = 0;

async function run(): Promise<void> {
  const integrationDatabaseUrl = process.env.PUBLIC_API_TEST_DATABASE_URL;
  if (!integrationDatabaseUrl) {
    throw new Error('Integration DB configuration is missing.');
  }

  const pool = createPostgresPool({
    connectionString: integrationDatabaseUrl,
    max: 1,
    connectionTimeoutMillis: 2_000,
    idleTimeoutMillis: 10_000,
    statementTimeoutMillis: 5_000,
  });
  const database = drizzle(pool, {
    schema: publicReadSchema,
    logger: { logQuery: () => { queryCount += 1; } },
  });

  try {
    const projects = new ProjectQueries(new DrizzleProjectQueryAdapter(database, process.env.PUBLIC_API_ASSET_MANAGED_CLOUD_NAME));
    const projectPageCounts = await countListQueries(projects);
    const allProjects = await projects.list({
      offset: 0,
      limit: 100,
      sortBy: 'order',
    });
    assertContains(allProjects.items, fixtures.projectPublic, 'public Project list');
    assertAbsent(allProjects.items, fixtures.projectDraft, 'Project list');
    assertCategory(
      allProjects.categoryCounts.technology,
      'Contract Technology Used',
      'Project technology facets',
    );
    assertCategory(
      allProjects.categoryCounts.technology,
      'Contract Technology Secondary',
      'Project technology facets',
    );
    assertAbsent(
      allProjects.categoryCounts.technology,
      'Contract Technology Unused',
      'Project technology facets',
    );
    assertNoInternalIds(allProjects);

    queryCount = 0;
    const projectDetail = await projects.detail(fixtures.projectPublic);
    const projectDetailQueries = queryCount;
    assert(projectDetail.links.length > 0, 'public Project link was not projected');
    assert(
      projectDetail.technologies.some((item) => item.name === 'Contract Technology Used'),
      'public Project technology was not projected',
    );
    assert(
      projectDetail.period?.start?.value === '2020' &&
      projectDetail.period.start.precision === 'year',
      'Project year precision date was not preserved',
    );
    assertAbsent(projectDetail.related, fixtures.writingHiddenTarget, 'Project related content');
    // The contract fixture links the published article to the project from the article's side and marks it featured.
    assert(
      projectDetail.featuredWritings.length === 1 && projectDetail.featuredWritings[0]?.publicId === fixtures.writingArticle,
      'featured post linked from the post side was not projected',
    );
    assertContains(projectDetail.related, fixtures.writingArticle, 'Project related content (post-owned link)');
    assertAbsent(projectDetail.featuredWritings, fixtures.writingHiddenTarget, 'Project featured posts');
    assert(
      projectDetail.tags.length === 1 && projectDetail.tags[0]?.name === 'Contract Tag Used',
      'project tag was not projected',
    );
    assertNoInternalIds(projectDetail);
    const projectAssetReferences = await database
      .select({
        locator: asset.deliveryLocator,
        isPublic: assetReference.isPublic,
        state: asset.state,
        isDeliverable: asset.isPubliclyDeliverable,
      })
      .from(assetReference)
      .innerJoin(project, eq(project.id, assetReference.projectId))
      .innerJoin(asset, eq(asset.id, assetReference.assetId))
      .where(and(
        eq(project.publicId, fixtures.projectPublic),
        eq(assetReference.projectId, project.id),
      ));
    for (const reference of projectAssetReferences) {
      const isDeliverable = reference.isPublic &&
        reference.state === 'active' &&
        reference.isDeliverable;
      if (!isDeliverable && reference.locator !== null) {
        assert(
          !JSON.stringify(projectDetail).includes(reference.locator),
          'Private or non-deliverable Project asset URL was exposed',
        );
      }
    }
    assert(
      projectAssetReferences.some((reference) =>
        reference.isPublic &&
        reference.state === 'active' &&
        reference.isDeliverable,
      ),
      'Public Project asset reference fixture was not found',
    );
    assert(
      projectAssetReferences.some((reference) => !reference.isPublic),
      'Hidden Project asset reference fixture was not found',
    );
    await expectNotFound(() => projects.detail(fixtures.projectDraft));

    const writings = new WritingQueries(
      new DrizzleWritingQueryAdapter(
        database,
        process.env.PUBLIC_API_ASSET_MANAGED_CLOUD_NAME,
      ),
    );
    const writingPageCounts = await countListQueries(writings);
    const allWritings = await writings.list({
      offset: 0,
      limit: 100,
      sortBy: 'publishedAt',
      sortOrder: 'desc',
    });
    assertContains(allWritings.items, fixtures.writingArticle, 'public Writing list');
    assertContains(allWritings.items, fixtures.writingNote, 'public Writing list');
    assertContains(
      allWritings.items,
      fixtures.writingUndeliverableCover,
      'public Writing list',
    );
    assertAbsent(allWritings.items, fixtures.writingDraft, 'Writing list');
    assertAbsent(allWritings.items, fixtures.writingHiddenTarget, 'Writing list');
    assertAbsent(
      allWritings.categoryCounts.series,
      fixtures.seriesHidden,
      'Writing Series facets',
    );
    assertCategory(
      allWritings.categoryCounts.tag,
      'Contract Tag Used',
      'Writing tag facets',
    );
    assertCategory(
      allWritings.categoryCounts.tag,
      'Contract Tag Secondary',
      'Writing tag facets',
    );
    assertAbsent(
      allWritings.categoryCounts.tag,
      'Contract Tag Unused',
      'Writing tag facets',
    );
    assertNoInternalIds(allWritings);

    queryCount = 0;
    const projectWritings = await writings.list({
      offset: 0,
      limit: 100,
      sortBy: 'publishedAt',
      sortOrder: 'desc',
      projectIds: [fixtures.projectPublic],
    });
    assertContains(projectWritings.items, fixtures.writingArticle, 'writings filtered by project (post-owned link)');
    assertAbsent(projectWritings.items, fixtures.writingHiddenTarget, 'writings filtered by project');
    assert(
      projectWritings.categoryCounts.project.some((item) => item.id === fixtures.projectPublic && item.count >= 1),
      'project facet did not count the post-owned link',
    );
    const articleDetail = await writings.detail(fixtures.writingArticle);
    const articleDetailQueries = queryCount;
    assert(articleDetail.coverUrl !== undefined, 'deliverable Writing cover was omitted');
    assert(
      articleDetail.tags.some((item) => item.name === 'Contract Tag Used'),
      'public Writing tag was not projected',
    );
    assert(
      articleDetail.series.some(
        (item) => item.publicId === fixtures.seriesPublic && item.order === 0,
      ),
      'public Writing Series membership/order was not projected',
    );
    assertAbsent(articleDetail.related, fixtures.writingHiddenTarget, 'Writing related content');
    assertNoInternalIds(articleDetail);

    queryCount = 0;
    const noteDetail = await writings.detail(fixtures.writingNote);
    const noteDetailQueries = queryCount;
    assert(noteDetail.title === undefined, 'titleless Note gained a title');
    assert(noteDetail.excerpt !== undefined, 'titleless Note excerpt was omitted');
    assertNoInternalIds(noteDetail);

    queryCount = 0;
    const undeliverableWriting = await writings.detail(
      fixtures.writingUndeliverableCover,
    );
    const undeliverableDetailQueries = queryCount;
    assert(
      undeliverableWriting.coverUrl === undefined,
      'non-deliverable cover URL was exposed',
    );
    assertNoInternalIds(undeliverableWriting);
    await expectNotFound(() => writings.detail(fixtures.writingDraft));
    await expectNotFound(() => writings.detail(fixtures.writingHiddenTarget));

    const seriesQueries = new SeriesQueries(new DrizzleSeriesQueryAdapter(database));
    const allSeries = await seriesQueries.list({ offset: 0, limit: 100 });
    assertContains(allSeries.items, fixtures.seriesPublic, 'public Series list');
    assertAbsent(allSeries.items, fixtures.seriesHidden, 'Series list');
    assertNoInternalIds(allSeries);

    queryCount = 0;
    const seriesDetail = await seriesQueries.detail(fixtures.seriesPublic);
    const seriesDetailQueries = queryCount;
    assert(
      seriesDetail.writingIds.length === 1 &&
      seriesDetail.writingIds[0] === fixtures.writingArticle,
      'Series leaked hidden Writing membership or lost its public order',
    );
    assert(seriesDetail.writingCount === 1, 'Series public Writing count is incorrect');
    assertNoInternalIds(seriesDetail);
    await expectNotFound(() => seriesQueries.detail(fixtures.seriesHidden));

    process.stdout.write(
      `CONTENT_FIXTURES_OK project_list_queries=${projectPageCounts[0]} ` +
      `writing_list_queries=${writingPageCounts[0]} ` +
      `project_detail_queries=${projectDetailQueries} ` +
      `writing_detail_queries=${articleDetailQueries}/${noteDetailQueries}/` +
      `${undeliverableDetailQueries} series_detail_queries=${seriesDetailQueries}\n`,
    );
  } finally {
    await pool.end();
  }
}

async function countListQueries(
  queries: ProjectQueries | WritingQueries,
): Promise<number[]> {
  const counts: number[] = [];
  for (const limit of [1, 5]) {
    queryCount = 0;
    if (queries instanceof ProjectQueries) {
      const page = await queries.list({ offset: 0, limit, sortBy: 'order' });
      assert(page.total >= page.items.length, 'Project root count was amplified');
      assert(queryCount <= 7, 'Project list query count exceeded its bound');
    } else {
      const page = await queries.list({
        offset: 0,
        limit,
        sortBy: 'publishedAt',
        sortOrder: 'desc',
      });
      assert(page.total >= page.items.length, 'Writing root count was amplified');
      assert(queryCount <= 16, 'Writing list query count exceeded its bound');
    }
    counts.push(queryCount);
  }
  assert(counts[0] === counts[1], 'List query count changed with page size');
  return counts;
}

function assertContains(
  rows: readonly { readonly publicId: string }[],
  publicId: string,
  label: string,
): void {
  assert(rows.some((row) => row.publicId === publicId), `${label} omitted ${publicId}`);
}

function assertCategory(
  rows: readonly { readonly name: string }[],
  name: string,
  label: string,
): void {
  assert(rows.some((row) => row.name === name), `${label} omitted ${name}`);
}

function assertAbsent(
  value: unknown,
  forbiddenPublicId: string,
  label: string,
): void {
  assert(
    !JSON.stringify(value).includes(forbiddenPublicId),
    `${label} exposed ${forbiddenPublicId}`,
  );
}

function assertNoInternalIds(value: unknown): void {
  const forbiddenKeys = new Set([
    'assetId',
    'coverAssetId',
    'credentialNumber',
    'credential_number',
    'privateNote',
    'private_note',
    'projectId',
    'writingId',
    'seriesId',
  ]);
  const visit = (current: unknown): void => {
    if (Array.isArray(current)) {
      current.forEach(visit);
      return;
    }
    if (typeof current !== 'object' || current === null) return;
    for (const [key, child] of Object.entries(current)) {
      assert(!forbiddenKeys.has(key), `Internal key ${key} was exposed`);
      if (key === 'id') {
        assert(typeof child !== 'number', 'Numeric internal id was exposed');
      }
      visit(child);
    }
  };
  visit(value);
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

async function expectNotFound(operation: () => Promise<unknown>): Promise<void> {
  try {
    await operation();
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'status' in error &&
      error.status === 404
    ) {
      return;
    }
    throw error;
  }
  throw new Error('Expected non-public content query to return 404.');
}

void run().catch((error: unknown) => {
  const name = error instanceof Error ? error.name : 'UnknownError';
  process.stderr.write(`CONTENT_FIXTURES_FAILED ${name}\n`);
  process.exitCode = 1;
});
