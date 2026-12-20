import { once } from 'node:events';
import { spawn, type ChildProcess } from 'node:child_process';
import { resolve } from 'node:path';
import request from 'supertest';

describe('isolated Teaching, Activity and Event HTTP modules', () => {
  let child: ChildProcess;
  let baseUrl: string;

  beforeAll(async () => {
    const serverPath = resolve(__dirname, '../../../.test-dist/test/modules/activities/http-main.js');
    child = spawn(process.execPath, [serverPath], { env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    const port = await new Promise<number>((resolvePort, reject) => {
      const timeout = setTimeout(() => reject(new Error(`Activity test server startup timed out: ${output}`)), 10_000);
      child.stdout?.on('data', (chunk: Buffer) => {
        output += chunk.toString();
        const match = output.match(/ACTIVITIES_TEST_PORT=(\d+)/);
        if (match) { clearTimeout(timeout); resolvePort(Number(match[1])); }
      });
      child.stderr?.on('data', (chunk: Buffer) => { output += chunk.toString(); });
      child.once('error', (error) => { clearTimeout(timeout); reject(error); });
      child.once('exit', (code) => {
        clearTimeout(timeout);
        reject(new Error(`Activity test server exited (${code}): ${output}`));
      });
    });
    baseUrl = `http://127.0.0.1:${port}`;
  }, 15_000);

  afterAll(async () => {
    if (child && child.exitCode === null) { child.kill(); await once(child, 'exit'); }
  });

  it('keeps the statistics route ahead of the teaching publicId route', async () => {
    const response = await request(baseUrl).get('/api/v1/teachings/statistics');
    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ organizationCount: 0, organizations: [], types: [] });
    expect(response.body.data).toHaveProperty('calculatedAt');
  });

  it('returns the Teaching list envelope and rejects invalid pagination input', async () => {
    const list = await request(baseUrl).get('/api/v1/teachings?typeIds=1&typeIds=2');
    expect(list.status).toBe(200);
    expect(list.body.data).toMatchObject({ items: [], total: 0, offset: 0, limit: 20 });
    const invalid = await request(baseUrl).get('/api/v1/teachings?offset=-1');
    expect(invalid.status).toBe(400);
    expect(invalid.body.code).toBe('VALIDATION_ERROR');
  });

  it('returns public detail fields and maps hidden or unknown IDs to the shared 404 envelope', async () => {
    const detail = await request(baseUrl).get('/api/v1/teachings/known');
    expect(detail.status).toBe(200);
    expect(detail.body.data).toMatchObject({ publicId: 'known', title: 'Public teaching', sessions: [], related: [] });
    expect(detail.body.data).not.toHaveProperty('id');
    const hidden = await request(baseUrl).get('/api/v1/activities/private-id');
    expect(hidden.status).toBe(404);
    expect(hidden.body).toMatchObject({ code: 'NOT_FOUND', data: null, message: 'Resource not found.' });
    const oversized = await request(baseUrl).get(`/api/v1/events/${'x'.repeat(257)}`);
    expect(oversized.status).toBe(400);
    const event = await request(baseUrl).get('/api/v1/events/private-id');
    expect(event.status).toBe(404);
  });
});
