import 'reflect-metadata';
import { NotFoundException, ValidationPipe, VersioningType } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { ApiExceptionFilter } from '../../../src/http/api-exception.filter';
import { ResponseEnvelopeInterceptor } from '../../../src/http/response-envelope.interceptor';
import { TeachingController } from '../../../src/modules/activities/teaching/teaching.controller';
import { TeachingQueries } from '../../../src/modules/activities/teaching/teaching.queries';
import { ProjectController } from '../../../src/modules/content/project/project.controller';
import { ProjectQueries } from '../../../src/modules/content/project/project.queries';
import { SeriesController } from '../../../src/modules/content/series/series.controller';
import { SeriesQueries } from '../../../src/modules/content/series/series.queries';
import { WritingController } from '../../../src/modules/content/writing/writing.controller';
import { WritingQueries } from '../../../src/modules/content/writing/writing.queries';

async function run(): Promise<void> {
  let capturedProjectQuery: unknown;
  let capturedWritingQuery: unknown;
  let capturedTeachingQuery: unknown;
  const fakeProject = {
    list: async (query: unknown) => {
      capturedProjectQuery = query;
      return {
        items: [{ publicId: 'p-1', title: 'Public', order: 1 }],
        total: 1,
        offset: 0,
        limit: 20,
        categoryCounts: { participation: [], status: [], technology: [] },
      };
    },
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
    featured: async () => ({ items: [{ publicId: 'p-featured', title: 'Featured', order: 2 }] }),
  };
  const fakeWriting = {
    list: async (query: unknown) => {
      capturedWritingQuery = query;
      return {
        items: [{ publicId: 'w-1', type: 'note', excerpt: 'Public text' }],
        total: 1,
        offset: 0,
        limit: 20,
        categoryCounts: { type: [], series: [], year: [], technology: [], tag: [] },
      };
    },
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
  const fakeTeaching = {
    list: async (query: unknown) => {
      capturedTeachingQuery = query;
      return {
        items: [],
        total: 0,
        offset: 0,
        limit: 20,
        categoryCounts: {},
      };
    },
    statistics: async () => ({}),
    detail: async () => null,
  };
  const module = await Test.createTestingModule({
    controllers: [ProjectController, WritingController, SeriesController, TeachingController],
    providers: [
      { provide: ProjectQueries, useValue: fakeProject },
      { provide: WritingQueries, useValue: fakeWriting },
      { provide: SeriesQueries, useValue: fakeSeries },
      { provide: TeachingQueries, useValue: fakeTeaching },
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
    const featuredResponse = await request(base).get('/api/v1/projects/featured');
    assert(
      featuredResponse.status === 200 &&
      featuredResponse.body.data.items.length === 1 &&
      featuredResponse.body.data.items[0].publicId === 'p-featured',
      'featured project response failed',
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

    const arrayQueryCases = [
      { path: '/api/v1/projects', field: 'participations', single: 'team', repeated: ['team', 'individual'], invalid: 'unknown', capture: () => capturedProjectQuery },
      { path: '/api/v1/projects', field: 'statuses', single: 'completed', repeated: ['completed', 'on_hold'], invalid: 'unknown', capture: () => capturedProjectQuery },
      { path: '/api/v1/projects', field: 'technologyIds', single: '12', repeated: ['12', '13'], invalid: 'not-a-number', capture: () => capturedProjectQuery },
      { path: '/api/v1/writings', field: 'types', single: 'article', repeated: ['article', 'note'], invalid: 'invalid', capture: () => capturedWritingQuery },
      { path: '/api/v1/writings', field: 'years', single: '2024', repeated: ['2024', '2023'], invalid: '20xx', capture: () => capturedWritingQuery },
      { path: '/api/v1/writings', field: 'technologyIds', single: '12', repeated: ['12', '13'], invalid: 'not-a-number', capture: () => capturedWritingQuery },
      { path: '/api/v1/writings', field: 'tagIds', single: '22', repeated: ['22', '23'], invalid: 'not-a-number', capture: () => capturedWritingQuery },
      { path: '/api/v1/teachings', field: 'typeIds', single: '12', repeated: ['12', '13'], invalid: 'not-a-number', capture: () => capturedTeachingQuery },
      { path: '/api/v1/teachings', field: 'years', single: '2024', repeated: ['2024', '2023'], invalid: '20xx', capture: () => capturedTeachingQuery },
      { path: '/api/v1/teachings', field: 'organizationIds', single: '22', repeated: ['22', '23'], invalid: 'not-a-number', capture: () => capturedTeachingQuery },
      { path: '/api/v1/teachings', field: 'roles', single: 'teacher', repeated: ['teacher', 'mentor'], invalid: 'x'.repeat(101), capture: () => capturedTeachingQuery },
    ] as const;

    for (const queryCase of arrayQueryCases) {
      const singleResponse = await request(base)
        .get(queryCase.path)
        .query({ [queryCase.field]: queryCase.single });
      assert(singleResponse.status === 200, `${queryCase.field} single value returned ${singleResponse.status}`);
      assertQueryArray(queryCase.capture(), queryCase.field, [queryCase.single]);

      const repeatedResponse = await request(base)
        .get(queryCase.path)
        .query({ [queryCase.field]: [...queryCase.repeated] });
      assert(repeatedResponse.status === 200, `${queryCase.field} repeated values returned ${repeatedResponse.status}`);
      assertQueryArray(queryCase.capture(), queryCase.field, [...queryCase.repeated]);

      const invalidResponse = await request(base)
        .get(queryCase.path)
        .query({ [queryCase.field]: queryCase.invalid });
      assert(
        invalidResponse.status === 400 && invalidResponse.body.code === 'VALIDATION_ERROR',
        `${queryCase.field} invalid element was not rejected`,
      );
    }
    process.stdout.write('CONTENT_HTTP_OK\n');
  } finally {
    await app.close();
  }
}

function assertQueryArray(query: unknown, field: string, expected: readonly string[]): void {
  if (!query || typeof query !== 'object') {
    throw new Error(`${field} query was not captured.`);
  }
  const value = (query as Record<string, unknown>)[field];
  assert(
    Array.isArray(value) && JSON.stringify(value) === JSON.stringify(expected),
    `${field} query was not normalized to the expected array`,
  );
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

void run().catch((error: unknown) => {
  const name = error instanceof Error ? error.name : 'UnknownError';
  process.stderr.write(`CONTENT_HTTP_FAILED ${name}\n`);
  process.exitCode = 1;
});
