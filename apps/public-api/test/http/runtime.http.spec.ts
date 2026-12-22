import { once } from 'node:events';
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { resolve } from 'node:path';
import request from 'supertest';

describe('Public API HTTP runtime', () => {
  let child: ChildProcess;
  let baseUrl: string;
  let stderrOutput = '';

  beforeAll(async () => {
    const serverPath = resolve(__dirname, '../../.test-dist/test/http/test-main.js');
    child = spawn(process.execPath, [serverPath], {
      env: process.env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    const serverReady = new Promise<number>((resolvePort, reject) => {
      const timeout = setTimeout(() => reject(new Error('Test app startup timed out.')), 10_000);
      child.stdout?.on('data', (chunk: Buffer) => {
        output += chunk.toString();
        const match = output.match(/TEST_SERVER_PORT=(\d+)/);
        if (match) {
          clearTimeout(timeout);
          resolvePort(Number(match[1]));
        }
      });
      child.stderr?.on('data', (chunk: Buffer) => {
        const text = chunk.toString();
        output += text;
        stderrOutput += text;
      });
      child.once('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });
      child.once('exit', (code) => {
        clearTimeout(timeout);
        reject(new Error(`Test app exited before startup (${code}): ${output}`));
      });
    });
    const port = await serverReady;
    baseUrl = `http://127.0.0.1:${port}`;
  }, 15_000);

  afterAll(async () => {
    if (child && child.exitCode === null) {
      child.kill();
      await once(child, 'exit');
    }
  });

  it('returns the success envelope and baseline security headers', async () => {
    const response = await request(baseUrl).get('/api/v1/test/success');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ code: 'SUCCESS', data: { value: 'ok' } });
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.headers['x-request-id']).toMatch(/^[A-Za-z0-9._-]{1,64}$/);
    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  it('validates DTO input at the HTTP boundary', async () => {
    const response = await request(baseUrl)
      .get('/api/v1/test/validation')
      .query({ count: 'not-a-number' });
    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('maps unknown routes and thrown NotFound errors to the same safe 404 contract', async () => {
    const unknown = await request(baseUrl).get('/api/v1/missing-route');
    const thrown = await request(baseUrl).get('/api/v1/test/not-found');
    for (const response of [unknown, thrown]) {
      expect(response.status).toBe(404);
      expect(response.body).toMatchObject({ code: 'NOT_FOUND', data: null });
      expect(response.body.message).toBe('Resource not found.');
    }
    expect(JSON.stringify(thrown.body)).not.toContain('private detail');
  });

  function findErrorLine(requestId: string | undefined): Record<string, unknown> | undefined {
    return stderrOutput.split('\n')
      .map((line) => {
        try {
          return JSON.parse(line) as Record<string, unknown>;
        } catch {
          return undefined;
        }
      })
      .find((line) => line?.requestId === requestId);
  }

  it('hides unknown exception details from the response but logs message and stack server-side', async () => {
    const response = await request(baseUrl).get('/api/v1/test/failure?private-query=do-not-log');
    expect(response.status).toBe(500);
    expect(response.body).toMatchObject({
      code: 'INTERNAL_ERROR',
      message: 'Internal server error.',
      data: null,
    });
    expect(JSON.stringify(response.body)).not.toContain('secret database detail');
    expect(JSON.stringify(response.body)).not.toContain('stack');
    const errorLine = findErrorLine(response.headers['x-request-id']);
    expect(errorLine).toMatchObject({
      level: 'error',
      requestId: response.headers['x-request-id'],
      method: 'GET',
      path: '/api/v1/test/failure',
      status: 500,
      errorName: 'Error',
      message: 'secret database detail',
    });
    expect(errorLine?.stack).toContain('secret database detail');
    expect(JSON.stringify(errorLine)).not.toContain('do-not-log');
  });

  it('logs the PostgreSQL error code and cause chain server-side only', async () => {
    const response = await request(baseUrl).get('/api/v1/test/failure-cause');
    expect(response.status).toBe(500);
    expect(response.body).toMatchObject({
      code: 'INTERNAL_ERROR',
      message: 'Internal server error.',
      data: null,
    });
    expect(JSON.stringify(response.body)).not.toContain('42501');
    expect(JSON.stringify(response.body)).not.toContain('permission denied');
    const errorLine = findErrorLine(response.headers['x-request-id']);
    expect(errorLine).toMatchObject({
      level: 'error',
      path: '/api/v1/test/failure-cause',
      status: 500,
      errorName: 'Error',
      message: 'Failed query: select ... from writing',
      errorCode: '42501',
      causes: [{
        name: 'Error',
        message: 'permission denied for table writing',
        code: '42501',
      }],
    });
    expect(errorLine?.stack).toContain('Failed query');
  });

  it('returns 503 for default readiness and 200 for liveness', async () => {
    const live = await request(baseUrl).get('/api/v1/health/live');
    const ready = await request(baseUrl).get('/api/v1/health/ready');
    expect(live.status).toBe(200);
    expect(live.body).toEqual({ code: 'SUCCESS', data: { status: 'ok' } });
    expect(ready.status).toBe(503);
    expect(ready.body.code).toBe('SERVICE_UNAVAILABLE');
  });

  it('rejects invalid configuration during Nest startup', () => {
    const invalidConfigPath = resolve(__dirname, '../../.test-dist/test/http/invalid-config.js');
    const result = spawnSync(process.execPath, [invalidConfigPath], {
      encoding: 'utf8',
      timeout: 10_000,
      env: {
        ...process.env,
        PUBLIC_API_PORT: 'not-a-port',
        PUBLIC_API_CORS_ORIGINS: 'http://localhost:3100',
      },
    });
    expect(result.status).toBe(1);
  });

  it('throttles repeated calls and ignores forwarded IP headers by default', async () => {
    const limitedPath = '/api/v1/test/limited';
    expect((await request(baseUrl).get(limitedPath)).status).toBe(200);
    expect((await request(baseUrl).get(limitedPath)).status).toBe(200);
    expect((await request(baseUrl).get(limitedPath)).status).toBe(200);
    const fourth = await request(baseUrl)
      .get(limitedPath)
      .set('x-forwarded-for', '203.0.113.10');
    expect(fourth.status).toBe(429);
    expect(fourth.body.code).toBe('TOO_MANY_REQUESTS');
  });

  it('echoes allowed CORS origins and answers GET preflight without credentials', async () => {
    const allowed = await request(baseUrl)
      .get('/api/v1/test/success')
      .set('Origin', 'http://localhost:3100');
    const unknown = await request(baseUrl)
      .get('/api/v1/test/success')
      .set('Origin', 'https://unknown.example');
    const preflight = await request(baseUrl)
      .options('/api/v1/test/success')
      .set('Origin', 'http://localhost:3100')
      .set('Access-Control-Request-Method', 'GET');
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:3100');
    expect(unknown.headers['access-control-allow-origin']).toBeUndefined();
    expect(preflight.status).toBe(204);
    expect(preflight.headers['access-control-allow-methods']).toContain('GET');
    expect(preflight.headers['access-control-allow-credentials']).toBeUndefined();
  });
});
