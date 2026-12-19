import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

describe('composed Public API HTTP boundary without database access', () => {
  it('checks validation, envelopes, request metadata, throttling and unavailable readiness', () => {
    const runtimePath = resolve(process.cwd(), 'test/e2e/app.http.runtime.cjs');
    const result = spawnSync(process.execPath, [runtimePath], { encoding: 'utf8', timeout: 15_000 });
    expect(result.status).toBe(0);
    const output = result.stdout.split('\n').find((line) => line.startsWith('P06_RESULT='));
    expect(output).toBeDefined();
    const response = JSON.parse(output!.slice('P06_RESULT='.length)) as {
      invalidQueryStatuses: number[];
      live: { status: number; body: { code: string; data: { status: string } }; cacheControl: string; requestId: string };
      missing: { status: number; body: { code: string; data: unknown } };
      ready: { status: number; body: { code: string; data: unknown } };
      limited: { status: number; body: { code: string; data: unknown } };
    };
    expect(response.invalidQueryStatuses).toEqual([400, 400, 400, 400]);
    expect(response.live).toMatchObject({
      status: 200,
      body: { code: 'SUCCESS', data: { status: 'ok' } },
      cacheControl: 'no-store',
      requestId: 'p06-live-1',
    });
    expect(response.missing).toMatchObject({ status: 404, body: { code: 'NOT_FOUND', data: null } });
    expect(response.ready).toMatchObject({ status: 503, body: { code: 'SERVICE_UNAVAILABLE', data: null } });
    expect(response.limited).toMatchObject({ status: 429, body: { code: 'TOO_MANY_REQUESTS', data: null } });
  });
});
