import 'reflect-metadata';
import { NotFoundException, ValidationPipe, VersioningType } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { ApiExceptionFilter } from '../../../src/http/api-exception.filter';
import { ResponseEnvelopeInterceptor } from '../../../src/http/response-envelope.interceptor';
import { ProjectController } from '../../../src/modules/content/project/project.controller';
import { ProjectQueries } from '../../../src/modules/content/project/project.queries';
import { SeriesController } from '../../../src/modules/content/series/series.controller';
import { SeriesQueries } from '../../../src/modules/content/series/series.queries';
import { WritingController } from '../../../src/modules/content/writing/writing.controller';
import { WritingQueries } from '../../../src/modules/content/writing/writing.queries';

async function run(): Promise<void> {
  const fakeProject = {
    list: async () => ({
      items: [{ publicId: 'p-1', title: 'Public', order: 1 }],
      total: 1,
      offset: 0,
      limit: 20,
      categoryCounts: { participation: [], status: [], technology: [] },
    }),
    detail: async (id: string) => {
      if (id === 'missing') throw new NotFoundException();
      return {
        publicId: id,
        title: 'Public',
        order: 1,
        roles: [],
        technologies: [],
        links: [],
        related: [],
      };
    },
  };
  const fakeWriting = {
    list: async () => ({
      items: [{ publicId: 'w-1', type: 'note', excerpt: 'Public text' }],
      total: 1,
      offset: 0,
      limit: 20,
      categoryCounts: { type: [], series: [], year: [], technology: [], tag: [] },
    }),
    detail: async (id: string) => ({
      publicId: id,
      type: 'note',
      body: 'Public text',
      technologies: [],
      tags: [],
      series: [],
      related: [],
    }),
  };
  const fakeSeries = {
    list: async () => ({
      items: [{ publicId: 's-1', title: 'Public', writingCount: 1 }],
      total: 1,
      offset: 0,
      limit: 20,
      categoryCounts: {},
    }),
    detail: async (id: string) => ({
      publicId: id,
      title: 'Public',
      writingCount: 1,
      writingIds: ['w-1'],
    }),
  };
  const module = await Test.createTestingModule({
    controllers: [ProjectController, WritingController, SeriesController],
    providers: [
      { provide: ProjectQueries, useValue: fakeProject },
      { provide: WritingQueries, useValue: fakeWriting },
      { provide: SeriesQueries, useValue: fakeSeries },
    ],
  }).compile();
  const app = module.createNestApplication({ logger: false });
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: false },
  }));
  app.useGlobalInterceptors(new ResponseEnvelopeInterceptor());
  app.useGlobalFilters(new ApiExceptionFilter());
  await app.listen(0, '127.0.0.1');

  try {
    const address = app.getHttpServer().address();
    if (!address || typeof address === 'string') {
      throw new Error('Test server did not bind.');
    }
    const base = `http://127.0.0.1:${address.port}`;
    const projectResponse = await request(base).get('/api/v1/projects');
    assert(
      projectResponse.status === 200 &&
      projectResponse.body.data.items[0].publicId === 'p-1',
      'project response failed',
    );
    assert(
      Object.keys(projectResponse.body.data.items[0]).sort().join(',') ===
        'order,publicId,title',
      'project DTO allowlist failed',
    );
    const invalid = await request(base)
      .get('/api/v1/writings')
      .query({ limit: 'not-a-number' });
    assert(
      invalid.status === 400 && invalid.body.code === 'VALIDATION_ERROR',
      'request validation failed',
    );
    const missing = await request(base).get('/api/v1/projects/missing');
    assert(
      missing.status === 404 && missing.body.code === 'NOT_FOUND',
      'not-found envelope failed',
    );
    const writingResponse = await request(base).get('/api/v1/writings');
    const seriesResponse = await request(base).get('/api/v1/series');
    assert(
      writingResponse.status === 200 && seriesResponse.status === 200,
      'writing or series routes failed',
    );
    process.stdout.write('CONTENT_HTTP_OK\n');
  } finally {
    await app.close();
  }
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

void run().catch((error: unknown) => {
  const name = error instanceof Error ? error.name : 'UnknownError';
  process.stderr.write(`CONTENT_HTTP_FAILED ${name}\n`);
  process.exitCode = 1;
});
