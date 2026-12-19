import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

describe('content module HTTP boundaries', () => {
  it('validates list requests and returns allowlisted responses through isolated controllers', () => {
    const runtimePath = resolve(process.cwd(), '.test-dist/test/modules/content/content-http.runtime.js');
    const result = spawnSync(process.execPath, [runtimePath], { encoding: 'utf8', env: process.env, timeout: 30_000 });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('CONTENT_HTTP_OK');
  }, 35_000);
});
