import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, VersioningType, type DynamicModule, type Type } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { ApiExceptionFilter } from './http/api-exception.filter';
import { ResponseEnvelopeInterceptor } from './http/response-envelope.interceptor';
import { requestIdMiddleware } from './http/request-id.middleware';
import { requestLoggerMiddleware } from './http/request-logger.middleware';

export async function createApp(rootModule: Type<unknown> | DynamicModule = AppModule) {
  const app = await NestFactory.create(rootModule, { logger: ['error', 'warn'] });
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
  // Forwarded client headers remain untrusted unless operators explicitly enable this setting.
  app.getHttpAdapter().getInstance().set('trust proxy', config.getOrThrow<boolean>('trustProxy'));
  app.enableShutdownHooks();
  return app;
}

async function bootstrap(): Promise<void> {
  const app = await createApp();
  const config = app.get(ConfigService);
  const port = config.getOrThrow<number>('port');
  await app.listen(port);
  // The Nest logger only shows warnings and errors, so say once where the API listens.
  // PORT, when set (hosting platforms set it), takes precedence over PUBLIC_API_PORT.
  const source = process.env.PORT !== undefined && process.env.PORT.trim() !== '' ? 'PORT' : 'PUBLIC_API_PORT';
  process.stdout.write(`Public API listening on port ${port} (from ${source}).\n`);
}

if (typeof require !== 'undefined' && require.main === module) void bootstrap();
