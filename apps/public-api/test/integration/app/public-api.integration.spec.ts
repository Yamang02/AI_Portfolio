import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

describe('composed Public API with the Public database role', () => {
  it('serves every list and statistics route and returns missing detail envelopes safely', () => {
    const runtimePath = resolve(process.cwd(), 'test/integration/app/public-api.integration.runtime.cjs');
    const result = spawnSync(process.execPath, [runtimePath], {
      encoding: 'utf8',
      env: process.env,
      timeout: 60_000,
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('PUBLIC_API_APP_INTEGRATION_OK');
  }, 65_000);
});
