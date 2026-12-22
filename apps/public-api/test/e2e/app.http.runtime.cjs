/* eslint-disable @typescript-eslint/no-require-imports */
process.env.NODE_ENV = 'test';
process.env.PUBLIC_API_DATABASE_URL = 'postgresql://127.0.0.1:1/public_api_e2e';
process.env.PUBLIC_API_DB_CONNECTION_TIMEOUT_MS = '100';
process.env.PUBLIC_API_ASSET_MANAGED_CLOUD_NAME = 'p06-test';
process.env.PUBLIC_API_THROTTLE_LIMIT = '7';

const request = require('supertest');
const { createApp } = require('../../.test-dist/src/main.js');

(async () => {
  const app = await createApp();
  try {
    await app.init();
    const server = app.getHttpServer();
    const invalidQueries = await Promise.all([
      request(server).get('/api/v1/projects?statuses=invalid'),
      request(server).get('/api/v1/writings?types=invalid'),
      request(server).get('/api/v1/series?limit=101'),
      request(server).get('/api/v1/teachings?years=invalid'),
    ]);
    const live = await request(server).get('/api/v1/health/live').set('x-request-id', 'p06-live-1');
    const missing = await request(server).get('/api/v1/missing-resource');
    const ready = await request(server).get('/api/v1/health/ready');
    const limited = await request(server).get('/api/v1/health/live');
    const result = {
      invalidQueryStatuses: invalidQueries.map((response) => response.status),
      live: {
        status: live.status,
        body: live.body,
        cacheControl: live.headers['cache-control'],
        requestId: live.headers['x-request-id'],
      },
      missing: { status: missing.status, body: missing.body },
      ready: { status: ready.status, body: ready.body },
      limited: { status: limited.status, body: limited.body },
    };
    process.stdout.write(`P06_RESULT=${JSON.stringify(result)}\n`);
  } finally {
    await app.close();
  }
})().catch(() => {
  process.stderr.write('Public API HTTP probe failed.\n');
  process.exitCode = 1;
});
