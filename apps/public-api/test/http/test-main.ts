import 'reflect-metadata';
import {
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import helmet from 'helmet';
import { READINESS_CHECK } from '../../src/health/readiness.token';
import { ApiExceptionFilter } from '../../src/http/api-exception.filter';
import { ResponseEnvelopeInterceptor } from '../../src/http/response-envelope.interceptor';
import { requestIdMiddleware } from '../../src/http/request-id.middleware';
import { requestLoggerMiddleware } from '../../src/http/request-logger.middleware';
import { HttpTestModule } from './test-app.module';

async function startTestApp(): Promise<void> {
  const testingModule = await Test.createTestingModule({ imports: [HttpTestModule] })
    .overrideProvider(READINESS_CHECK)
    .useValue(async () => false)
    .compile();
  const app = testingModule.createNestApplication({ logger: ['error', 'warn'] });
  const config = app.get(ConfigService);
  app.use(helmet());
  app.use(requestIdMiddleware);
  app.use(requestLoggerMiddleware);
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
  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean | string) => void,
    ) => {
      if (!origin || config.getOrThrow<string[]>('corsOrigins').includes(origin)) {
        callback(null, origin || false);
        return;
      }
      callback(null, false);
    },
    credentials: false,
    methods: ['GET', 'HEAD', 'OPTIONS'],
  });
  app.getHttpAdapter().getInstance().set('trust proxy', config.getOrThrow<boolean>('trustProxy'));
  app.enableShutdownHooks();
  await app.listen(0, '127.0.0.1');
  const address = app.getHttpServer().address();
  if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
  process.stdout.write(`TEST_SERVER_PORT=${address.port}\n`);
}

void startTestApp();
