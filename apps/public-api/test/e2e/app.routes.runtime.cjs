/* eslint-disable @typescript-eslint/no-require-imports */
process.env.NODE_ENV = 'test';
process.env.PUBLIC_API_DATABASE_URL = 'postgresql://127.0.0.1:1/public_api_routes';
process.env.PUBLIC_API_ASSET_MANAGED_CLOUD_NAME = 'p06-test';
process.env.PUBLIC_API_THROTTLE_LIMIT = '100';

const { createApp } = require('../../.test-dist/src/main.js');

(async () => {
  const app = await createApp();
  try {
    await app.init();
    const instance = app.getHttpAdapter().getInstance();
    const routes = (instance.router?.stack ?? [])
      .flatMap((layer) => layer.route ? [{
        path: layer.route.path.replace(':publicId', '{publicId}'),
        methods: Object.keys(layer.route.methods),
      }] : []);
    process.stdout.write(`P06_RESULT=${JSON.stringify(routes)}\n`);
  } finally {
    await app.close();
  }
})().catch(() => {
  process.stderr.write('Public API route probe failed.\n');
  process.exitCode = 1;
});
