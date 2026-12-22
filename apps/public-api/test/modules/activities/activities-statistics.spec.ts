import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

describe('TeachingStatistics mapping', () => {
  it('preserves zero separately from unavailable values and deduplicates organizations', () => {
    const runtimePath = resolve(process.cwd(), '.test-dist/test/modules/activities/statistics.runtime.js');
    const result = spawnSync(process.execPath, [runtimePath], { encoding: 'utf8', env: process.env, timeout: 15_000 });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('ACTIVITIES_STATISTICS_OK');
  }, 20_000);
});
