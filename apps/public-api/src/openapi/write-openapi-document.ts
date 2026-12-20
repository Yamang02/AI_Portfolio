import 'reflect-metadata';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Type } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject, type SchemaObject } from '@nestjs/swagger';

type JsonObject = Record<string, unknown>;
type OpenApiResponseContent = {
  description: string;
  content: Record<string, { schema?: SchemaObject }>;
};

const ERROR_CODES_BY_STATUS: Record<string, string> = {
  '400': 'VALIDATION_ERROR',
  '404': 'NOT_FOUND',
  '429': 'TOO_MANY_REQUESTS',
  '500': 'INTERNAL_ERROR',
  '503': 'SERVICE_UNAVAILABLE',
};
const LIST_QUERY_MODELS = {
  '/api/v1/projects': 'ProjectListQueryDto',
  '/api/v1/writings': 'WritingListQueryDto',
  '/api/v1/series': 'SeriesListQueryDto',
  '/api/v1/teachings': 'TeachingListRequest',
} as const;

async function main(): Promise<void> {
  // The document-only process creates a lazy Pool but never connects or listens.
  process.env.PUBLIC_API_DATABASE_URL ??= 'postgresql://127.0.0.1/openapi_document_only';
  process.env.PUBLIC_API_OPENAPI_DOCUMENT_ONLY = 'true';
  process.env.NODE_ENV ??= 'development';

  const { createApp } = await import('../main');
  const app = await createApp();
  try {
    await app.init();
    const config = new DocumentBuilder()
      .setTitle('AI Portfolio Public API')
      .setDescription('Read-only public portfolio API. All routes use the /api/v1 URI prefix.')
      .setVersion('1')
      .addServer('/')
      .build();
    const document = SwaggerModule.createDocument(app, config, {
      operationIdFactory: (controllerKey, methodKey) => `${controllerKey}_${methodKey}`,
      extraModels: await loadQueryModels(),
    });
    document.paths = sortObject(document.paths) as OpenAPIObject['paths'];
    addQueryParameters(document);
    wrapOperations(document);
    const outputPath = resolve(__dirname, '../../openapi/public-api.openapi.json');
    await mkdir(resolve(__dirname, '../../openapi'), { recursive: true });
    await writeFile(outputPath, `${JSON.stringify(sortObject(document), null, 2)}\n`, { encoding: 'utf8' });
  } finally {
    await app.close();
  }
}

async function loadQueryModels(): Promise<Type<unknown>[]> {
  const project = await import('../modules/content/project/project.dto');
  const writing = await import('../modules/content/writing/writing.dto');
  const series = await import('../modules/content/series/series.dto');
  const teaching = await import('../modules/activities/teaching/teaching.controller');
  return [project.ProjectListQueryDto, writing.WritingListQueryDto, series.SeriesListQueryDto, teaching.TeachingListRequest];
}

function addQueryParameters(document: OpenAPIObject): void {
  for (const [path, modelName] of Object.entries(LIST_QUERY_MODELS)) {
    const operation = document.paths[path]?.get as (JsonObject | undefined);
    const model = document.components?.schemas?.[modelName] as SchemaObject | undefined;
    if (!operation) continue;
    if (modelName === 'TeachingListRequest') {
      operation.parameters = teachingQueryParameters();
      continue;
    }
    if (!model?.properties) continue;
    const required = new Set(model.required ?? []);
    const parameters = Object.entries(model.properties).map(([name, schema]) => {
      const parameterSchema = { ...(schema as SchemaObject) };
      delete parameterSchema.nullable;
      if (name === 'offset' || name === 'limit') parameterSchema.type = 'integer';
      const parameter: JsonObject = {
        name,
        in: 'query',
        required: required.has(name),
        schema: parameterSchema,
      };
      if (Array.isArray(parameterSchema.type) || parameterSchema.type === 'array') {
        parameter.style = 'form';
        parameter.explode = true;
      }
      return parameter;
    });
    operation.parameters = parameters;
  }
}

function teachingQueryParameters(): JsonObject[] {
  const string = (options: SchemaObject = {}): SchemaObject => ({ type: 'string', ...options });
  const integer = (options: SchemaObject = {}): SchemaObject => ({ type: 'integer', ...options });
  return [
    { name: 'search', in: 'query', required: false, schema: string({ maxLength: 200 }) },
    { name: 'typeIds', in: 'query', required: false, style: 'form', explode: true, schema: { type: 'array', items: string({ pattern: '^\\d+$' }) } },
    { name: 'years', in: 'query', required: false, style: 'form', explode: true, schema: { type: 'array', items: string({ pattern: '^\\d{4}$' }) } },
    { name: 'organizationIds', in: 'query', required: false, style: 'form', explode: true, schema: { type: 'array', items: string({ pattern: '^\\d+$' }) } },
    { name: 'roles', in: 'query', required: false, style: 'form', explode: true, schema: { type: 'array', maxItems: 100, items: string({ maxLength: 100 }) } },
    { name: 'sortBy', in: 'query', required: false, schema: string({ enum: ['startDate'] }) },
    { name: 'sortOrder', in: 'query', required: false, schema: string({ enum: ['asc', 'desc'] }) },
    { name: 'offset', in: 'query', required: false, schema: integer({ minimum: 0, default: 0 }) },
    { name: 'limit', in: 'query', required: false, schema: integer({ minimum: 1, maximum: 100, default: 20 }) },
  ];
}

function wrapOperations(document: OpenAPIObject): void {
  for (const pathItem of Object.values(document.paths)) {
    if (!pathItem) continue;
    for (const method of ['get', 'post', 'put', 'patch', 'delete'] as const) {
      const operation = pathItem[method];
      if (!operation) continue;
      const responses = operation.responses as unknown as Record<string, OpenApiResponseContent>;
      const success = responses['200']?.content?.['application/json'];
      const dataSchema = success?.schema ?? {};
      responses['200'] = {
        description: 'Successful response envelope.',
        content: { 'application/json': { schema: successEnvelope(dataSchema) } },
      };
      for (const status of ['400', '404', '429', '500', '503']) {
        responses[status] = {
          description: errorDescription(status),
          content: { 'application/json': { schema: errorEnvelope(status) } },
        };
      }
    }
  }
}

function successEnvelope(data: SchemaObject): SchemaObject {
  return {
    type: 'object',
    required: ['code', 'data'],
    properties: {
      code: { type: 'string', enum: ['SUCCESS'] },
      data,
      message: { type: 'string' },
    },
  };
}

function errorEnvelope(status: string): SchemaObject {
  return {
    type: 'object',
    required: ['code', 'message', 'data'],
    properties: {
      code: { type: 'string', enum: [ERROR_CODES_BY_STATUS[status]] },
      message: { type: 'string' },
      data: { type: 'object', nullable: true, additionalProperties: true },
    },
  };
}

function errorDescription(status: string): string {
  return ({
    '400': 'Invalid request input.',
    '404': 'Resource not found or not public.',
    '429': 'Request rate limit exceeded.',
    '500': 'Unexpected server error.',
    '503': 'Required service unavailable.',
  } satisfies Record<string, string>)[status] ?? 'Request failed.';
}

function sortObject<T>(value: T): T {
  if (Array.isArray(value)) return value.map((entry) => sortObject(entry)) as T;
  if (!value || typeof value !== 'object') return value;
  const sorted: JsonObject = {};
  for (const key of Object.keys(value).sort()) sorted[key] = sortObject((value as JsonObject)[key]);
  return sorted as T;
}

void main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : 'OpenAPI generation failed.'}\n`);
  process.exitCode = 1;
});
