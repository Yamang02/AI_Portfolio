/* eslint-disable @typescript-eslint/no-require-imports */
process.env.NODE_ENV = 'development';
process.env.PUBLIC_API_PORT = '3201';
process.env.PUBLIC_API_ASSET_MANAGED_CLOUD_NAME = 'p06-smoke';
process.env.PUBLIC_API_THROTTLE_LIMIT = '100';
process.env.PUBLIC_API_DB_CONNECTION_TIMEOUT_MS = '2000';

const { createApp } = require('../../dist/main.js');

(async () => {
  const app = await createApp();
  try {
    await app.listen(3201, '127.0.0.1');
    const checks = [
      ['/api/v1/health/ready', 200],
      ['/api/v1/projects', 200],
      ['/api/v1/teachings/statistics', 200],
      ['/api/v1/resume', 200],
    ];
    const results = [];
    for (const [path, expectedStatus] of checks) {
      const response = await fetch(`http://127.0.0.1:3201${path}`);
      results.push(`${path}=${response.status}`);
      if (response.status !== expectedStatus) throw new Error('Smoke status mismatch.');
    }
    process.stdout.write(`${results.join('\n')}\n`);
  } finally {
    await app.close();
  }
})().catch(() => {
  process.stderr.write('Built Public API smoke failed.\n');
  process.exitCode = 1;
});
