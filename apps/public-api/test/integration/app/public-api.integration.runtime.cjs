/* eslint-disable @typescript-eslint/no-require-imports */
process.env.NODE_ENV = 'test';
process.env.PUBLIC_API_DATABASE_URL = process.env.PUBLIC_API_TEST_DATABASE_URL;
process.env.PUBLIC_API_THROTTLE_LIMIT = '1000';
process.env.PUBLIC_API_DB_CONNECTION_TIMEOUT_MS = '2000';

const request = require('supertest');
const { Client, Pool } = require('pg');
let queryCount = 0;
const clientQuery = Client.prototype.query;
Client.prototype.query = function countedQuery(...args) {
  queryCount += 1;
  return clientQuery.apply(this, args);
};
const { createApp } = require('../../../.test-dist/src/main.js');

const listPaths = [
  '/api/v1/projects',
  '/api/v1/writings',
  '/api/v1/series',
  '/api/v1/teachings',
];
const positiveDetails = [
  // manifest: entity=project, public_id=contract-project-public, expected=public
  ['/api/v1/projects/contract-project-public', 'contract-project-public'],
  // manifest: entity=project, public_id=contract-resume-project-public, expected=public
  ['/api/v1/projects/contract-resume-project-public', 'contract-resume-project-public'],
  // manifest: entity=writing, public_id=contract-writing-article, expected=public
  ['/api/v1/writings/contract-writing-article', 'contract-writing-article'],
  // manifest: entity=writing, public_id=contract-writing-note, expected=public
  ['/api/v1/writings/contract-writing-note', 'contract-writing-note'],
  // manifest: entity=writing, public_id=contract-writing-undeliverable-cover, expected=public
  ['/api/v1/writings/contract-writing-undeliverable-cover', 'contract-writing-undeliverable-cover'],
  // manifest: entity=series, public_id=contract-series-public, expected=public
  ['/api/v1/series/contract-series-public', 'contract-series-public'],
  // manifest: entity=teaching, public_id=contract-teaching-public, expected=public
  ['/api/v1/teachings/contract-teaching-public', 'contract-teaching-public'],
  // manifest: entity=teaching, public_id=contract-resume-teaching-event-a, expected=grouped
  ['/api/v1/teachings/contract-resume-teaching-event-a', 'contract-resume-teaching-event-a'],
  // manifest: entity=teaching, public_id=contract-resume-teaching-event-b, expected=grouped
  ['/api/v1/teachings/contract-resume-teaching-event-b', 'contract-resume-teaching-event-b'],
  // manifest: entity=teaching, public_id=contract-resume-teaching-private-event, expected=individual
  ['/api/v1/teachings/contract-resume-teaching-private-event', 'contract-resume-teaching-private-event'],
  // manifest: entity=activity, public_id=contract-activity-public, expected=public
  ['/api/v1/activities/contract-activity-public', 'contract-activity-public'],
  // manifest: entity=activity, public_id=contract-resume-activity-event-group, expected=individual
  ['/api/v1/activities/contract-resume-activity-event-group', 'contract-resume-activity-event-group'],
  // manifest: entity=activity, public_id=contract-resume-activity-second, expected=public
  ['/api/v1/activities/contract-resume-activity-second', 'contract-resume-activity-second'],
  // manifest: entity=event, public_id=contract-event-public, expected=public
  ['/api/v1/events/contract-event-public', 'contract-event-public'],
  // manifest: entity=event, public_id=contract-resume-event-teaching-group, expected=public
  ['/api/v1/events/contract-resume-event-teaching-group', 'contract-resume-event-teaching-group'],
  // manifest: entity=event, public_id=contract-resume-event-activity-one, expected=public
  ['/api/v1/events/contract-resume-event-activity-one', 'contract-resume-event-activity-one'],
  // manifest: entity=event, public_id=contract-resume-event-activity-two, expected=public
  ['/api/v1/events/contract-resume-event-activity-two', 'contract-resume-event-activity-two'],
];
const hiddenDetails = [
  // manifest: entity=project, public_id=contract-project-draft, expected=hidden
  '/api/v1/projects/contract-project-draft',
  // manifest: entity=writing, public_id=contract-writing-draft, expected=hidden
  '/api/v1/writings/contract-writing-draft',
  // manifest: entity=writing, public_id=contract-writing-hidden-target, expected=hidden
  '/api/v1/writings/contract-writing-hidden-target',
  // manifest: entity=series, public_id=contract-series-hidden, expected=hidden
  '/api/v1/series/contract-series-hidden',
  // manifest: entity=teaching, public_id=contract-teaching-draft, expected=hidden
  '/api/v1/teachings/contract-teaching-draft',
  // manifest: entity=teaching, public_id=contract-resume-teaching-private-source, expected=hidden
  '/api/v1/teachings/contract-resume-teaching-private-source',
  // manifest: entity=activity, public_id=contract-activity-draft, expected=hidden
  '/api/v1/activities/contract-activity-draft',
  // manifest: entity=event, public_id=contract-resume-event-private, expected=hidden
  '/api/v1/events/contract-resume-event-private',
];
const hiddenPublicIds = [
  'contract-project-draft',
  'contract-writing-draft',
  'contract-writing-hidden-target',
  'contract-series-hidden',
  'contract-teaching-draft',
  'contract-resume-teaching-private-source',
  'contract-activity-draft',
  'contract-resume-event-private',
];
const forbiddenKeys = new Set([
  'credential_number', 'credentialNumber', 'start_time', 'startTime', 'end_time', 'endTime',
  'private_note', 'privateNote', 'external_links', 'externalLinks', 'assetId', 'home',
  'home_featured', 'homeFeatured', 'email', 'phone', 'settings',
]);

(async () => {
  if (!process.env.PUBLIC_API_DATABASE_URL) throw new Error('Integration database key is required.');
  const app = await createApp();
  const diagnostics = new Pool({ connectionString: process.env.PUBLIC_API_TEST_DATABASE_URL, max: 1 });
  const bodies = [];
  const queryCounts = {};
  try {
    await app.init();
    const server = app.getHttpServer();
    for (const path of listPaths) {
      const response = await request(server).get(`${path}?limit=100`);
      assert(response.status === 200, `Expected 200 for ${path}.`);
      assert(response.body?.code === 'SUCCESS', `Expected success envelope for ${path}.`);
      assertSafe(response.body);
      bodies.push(response.body);
    }
    const statistics = await request(server).get('/api/v1/teachings/statistics');
    assertSuccess(statistics, '/api/v1/teachings/statistics');
    bodies.push(statistics.body);

    for (const [path, publicId] of positiveDetails) {
      queryCount = 0;
      const response = await request(server).get(path);
      assertSuccess(response, path);
      assert(response.body.data?.publicId === publicId, `Unexpected detail identity for ${path}.`);
      assert(queryCount <= 30, `Positive detail ${path} used ${queryCount} SQL queries.`);
      queryCounts[path] = queryCount;
      bodies.push(response.body);
    }

    const activityDetail = bodies.find((body) => body.data?.publicId === 'contract-activity-public')?.data;
    assert(Array.isArray(activityDetail?.sessions) && activityDetail.sessions.length === 1,
      'The manifest private Activity session must be excluded from detail JSON.');
    const writingCoverDetail = bodies.find((body) => body.data?.publicId === 'contract-writing-undeliverable-cover')?.data;
    assert(!writingCoverDetail?.coverUrl, 'A non-deliverable cover must not appear in detail JSON.');

    for (const path of hiddenDetails) {
      const response = await request(server).get(path);
      assert(response.status === 404, `Expected 404 for hidden detail ${path}.`);
      assert(response.body?.code === 'NOT_FOUND' && response.body.data === null,
        `Expected safe 404 envelope for ${path}.`);
      assertSafe(response.body);
      bodies.push(response.body);
    }

    queryCount = 0;
    const resume = await request(server).get('/api/v1/resume');
    assertSuccess(resume, '/api/v1/resume');
    assert(Array.isArray(resume.body.data.sections), 'Resume sections must be present.');
    assert(Array.isArray(resume.body.data.timeline) && resume.body.data.timeline.length > 0,
      'Resume timeline fixtures must be present.');
    assert(queryCount <= 30, `Resume projection used ${queryCount} SQL queries.`);
    queryCounts['/api/v1/resume'] = queryCount;
    assertSafe(resume.body);
    bodies.push(resume.body);

    const serializedBodies = JSON.stringify(bodies);
    for (const publicId of hiddenPublicIds) {
      assert(!serializedBodies.includes(publicId), `Hidden fixture ${publicId} appeared in an API response.`);
    }
    const unavailableAssets = await diagnostics.query(
      `SELECT DISTINCT a.delivery_locator
       FROM public.asset_reference AS r
       JOIN public.asset AS a ON a.id = r.asset_id
       WHERE r.is_public = false
          OR a.state <> 'active'
          OR a.is_publicly_deliverable = false`,
    );
    let withheldLocatorCount = 0;
    for (const row of unavailableAssets.rows) {
      if (row.delivery_locator) {
        withheldLocatorCount += 1;
        assert(!serializedBodies.includes(row.delivery_locator), 'A private or non-deliverable asset URL appeared in an API response.');
      }
    }
    const hiddenSessions = await diagnostics.query(
      `SELECT s.content, s.result, s.reflection, s.external_links
       FROM public.performed_session AS s
       JOIN public.activity AS a ON a.id = s.activity_id
       WHERE a.public_id = $1 AND s.is_public = false`,
      ['contract-activity-public'],
    );
    assert(hiddenSessions.rows.length > 0, 'The manifest hidden Activity session fixture must be present.');
    for (const row of hiddenSessions.rows) {
      for (const value of Object.values(row)) {
        if (value !== null && value !== undefined) {
          assert(!serializedBodies.includes(typeof value === 'string' ? value : JSON.stringify(value)),
            'Hidden session data appeared in an API response.');
        }
      }
    }
    process.stdout.write(`PUBLIC_API_APP_INTEGRATION_OK ${JSON.stringify({
      queryCounts,
      withheldAssetLocatorsChecked: withheldLocatorCount,
      hiddenActivitySessionsChecked: hiddenSessions.rows.length,
    })}\n`);
  } finally {
    await diagnostics.end();
    await app.close();
  }
})().catch(() => {
  process.stderr.write('Public API app integration probe failed.\n');
  process.exitCode = 1;
});

function assertSuccess(response, path) {
  assert(response.status === 200, `Expected 200 for ${path}.`);
  assert(response.body?.code === 'SUCCESS', `Expected success envelope for ${path}.`);
  assertSafe(response.body);
}

function assertSafe(value) {
  if (Array.isArray(value)) return value.forEach(assertSafe);
  if (!value || typeof value !== 'object') return;
  for (const [key, nested] of Object.entries(value)) {
    assert(!forbiddenKeys.has(key), 'Forbidden response field found.');
    if (key === 'id') assert(typeof nested === 'string', 'Numeric internal ID found in response JSON.');
    assertSafe(nested);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
