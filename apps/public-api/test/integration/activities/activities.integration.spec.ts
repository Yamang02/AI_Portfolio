import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

describe('activity read queries with the Public database role', () => {
  it('runs list, statistics and available detail paths against the real database', () => {
    const runtimePath = resolve(process.cwd(), '.test-dist/test/integration/activities/activities-query.runtime.js');
    const result = spawnSync(process.execPath, [runtimePath], { encoding: 'utf8', env: process.env, timeout: 30_000 });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('ACTIVITIES_QUERY_OK');
  }, 35_000);
});
