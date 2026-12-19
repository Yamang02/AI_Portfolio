import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

describe('Resume HTTP projection', () => {
  it('returns a 404 envelope when the public Resume view has no row', () => {
    const runtimePath = resolve(
      process.cwd(),
      '.test-dist/test/modules/presentation/resume-http.runtime.js',
    );
    const result = spawnSync(process.execPath, [runtimePath], {
      encoding: 'utf8',
      env: process.env,
      timeout: 30_000,
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('RESUME_HTTP_OK');
  }, 35_000);
});
