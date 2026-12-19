import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

describe('Resume query with Public role', () => {
  it('probes Resume source projections and maps every manifest fixture expectation', () => {
    const runtimePath = resolve(
      process.cwd(),
      '.test-dist/test/integration/presentation/resume-query.runtime.js',
    );
    const result = spawnSync(process.execPath, [runtimePath], {
      encoding: 'utf8',
      env: process.env,
      timeout: 30_000,
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('RESUME_QUERY_OK');
  }, 35_000);
});
