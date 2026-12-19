import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

describe('content projections with Public role contract fixtures', () => {
  it('checks public and hidden manifest entries, leaks and detail query counts', () => {
    const runtimePath = resolve(process.cwd(), '.test-dist/test/integration/content/content-query.runtime.js');
    const result = spawnSync(process.execPath, [runtimePath], { encoding: 'utf8', env: process.env, timeout: 30_000 });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('CONTENT_FIXTURES_OK');
  }, 35_000);
});
