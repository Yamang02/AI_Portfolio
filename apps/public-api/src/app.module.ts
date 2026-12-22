import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { resolve } from 'node:path';
import { HealthController } from './health/health.controller';
import { READINESS_CHECK } from './health/readiness.token';
import { validatePublicApiConfig } from './config/public-api.config';
import { DatabaseModule } from './database/database.module';
import { DATABASE_POOL } from './database/database.tokens';
import { createReadinessCheck } from './database/readiness-check';
import { ProjectModule } from './modules/content/project/project.module';
import { WritingModule } from './modules/content/writing/writing.module';
import { SeriesModule } from './modules/content/series/series.module';
import { TeachingModule, ActivityModule, EventModule } from './modules/activities';
import { ResumeModule } from './modules/presentation/resume/resume.module';
import type { Pool } from 'pg';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: process.env.PUBLIC_API_OPENAPI_DOCUMENT_ONLY === 'true',
      envFilePath: [resolve(__dirname, '../.env'), '.env'],
      validate: (env) => ({ ...env, ...validatePublicApiConfig(env) }),
    }),
    DatabaseModule,
    ProjectModule,
    WritingModule,
    SeriesModule,
    TeachingModule,
    ActivityModule,
    EventModule,
    ResumeModule,
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [{
          ttl: config.getOrThrow<number>('throttleTtlMs'),
          limit: config.getOrThrow<number>('throttleLimit'),
        }],
      }),
    }),
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: READINESS_CHECK,
      inject: [DATABASE_POOL],
      useFactory: (pool: Pool) => createReadinessCheck(pool),
    },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
