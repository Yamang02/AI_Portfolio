import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { VersioningType } from '@nestjs/common';
import request from 'supertest';
import { ApiExceptionFilter } from '../../../src/http/api-exception.filter';
import { ResponseEnvelopeInterceptor } from '../../../src/http/response-envelope.interceptor';
import { ResumeController } from '../../../src/modules/presentation/resume/resume.controller';
import { RESUME_READ_PORT } from '../../../src/modules/presentation/resume/resume.read-port';
import { ResumeQueries } from '../../../src/modules/presentation/resume/resume.queries';

async function run(): Promise<void> {
  let configured = true;
  const fixture = {
    name: 'Public name',
    headline: 'Public headline',
    summary: 'Public summary',
    roleIntros: { developer: 'Developer introduction' },
    links: [{ label: 'Portfolio', url: 'https://example.invalid' }],
    sections: [
      { id: '1', key: 'work', type: 'work', groups: [] },
      { id: '2', key: null, type: 'technology', groups: [] },
    ],
    timeline: [],
  };
  const module = await Test.createTestingModule({
    controllers: [ResumeController],
    providers: [
      ResumeQueries,
      {
        provide: RESUME_READ_PORT,
        useValue: { get: async () => configured ? fixture : null },
      },
    ],
  }).compile();
  const app = module.createNestApplication({ logger: false });
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI });
  app.useGlobalInterceptors(new ResponseEnvelopeInterceptor());
  app.useGlobalFilters(new ApiExceptionFilter());
  await app.listen(0, '127.0.0.1');
  try {
    const address = app.getHttpServer().address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind.');
    const response = await request(`http://127.0.0.1:${address.port}`).get('/api/v1/resume');
    if (response.status !== 200 || response.body.data.name !== 'Public name'
      || response.body.data.roleIntros.developer !== 'Developer introduction'
      || response.body.data.sections[0]?.key !== 'work'
      || response.body.data.sections[1]?.key !== null
      || 'email' in response.body.data) {
      throw new Error('Resume response projection did not preserve the explicit public fields.');
    }
    configured = false;
    const missing = await request(`http://127.0.0.1:${address.port}`).get('/api/v1/resume');
    if (missing.status !== 404 || missing.body.code !== 'NOT_FOUND' || missing.body.data !== null) {
      throw new Error('Missing public Resume did not return the standard 404 envelope.');
    }
    process.stdout.write('RESUME_HTTP_OK\n');
  } finally {
    await app.close();
  }
}

void run().catch((error: unknown) => {
  const name = error instanceof Error ? error.name : 'UnknownError';
  process.stderr.write(`RESUME_HTTP_FAILED ${name}\n`);
  process.exitCode = 1;
});
