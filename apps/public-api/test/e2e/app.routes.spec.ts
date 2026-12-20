import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const EXPECTED_GET_PATHS = [
  '/api/v1/activities/{publicId}',
  '/api/v1/events/{publicId}',
  '/api/v1/health/live',
  '/api/v1/health/ready',
  '/api/v1/projects',
  '/api/v1/projects/featured',
  '/api/v1/projects/{publicId}',
  '/api/v1/resume',
  '/api/v1/series',
  '/api/v1/series/{publicId}',
  '/api/v1/teachings',
  '/api/v1/teachings/statistics',
  '/api/v1/teachings/{publicId}',
  '/api/v1/writings',
  '/api/v1/writings/{publicId}',
];

describe('composed Public API routes', () => {
  it('registers exactly the public GET route set and orders statistics before detail', () => {
    const runtimePath = resolve(process.cwd(), 'test/e2e/app.routes.runtime.cjs');
    const result = spawnSync(process.execPath, [runtimePath], { encoding: 'utf8', timeout: 15_000 });
    expect(result.status).toBe(0);
    const output = result.stdout.split('\n').find((line) => line.startsWith('P06_RESULT='));
    expect(output).toBeDefined();
    const routes = JSON.parse(output!.slice('P06_RESULT='.length)) as Array<{ path: string; methods: string[] }>;
    expect(routes.map((route) => route.path).sort()).toEqual(EXPECTED_GET_PATHS);
    for (const route of routes) expect(route.methods).toEqual(['get']);
    const routePaths = routes.map((route) => route.path);
    expect(routePaths.indexOf('/api/v1/teachings/statistics'))
      .toBeLessThan(routePaths.indexOf('/api/v1/teachings/{publicId}'));
    expect(routePaths.indexOf('/api/v1/projects/featured'))
      .toBeLessThan(routePaths.indexOf('/api/v1/projects/{publicId}'));
  });
});
