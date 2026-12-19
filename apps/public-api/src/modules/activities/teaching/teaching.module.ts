import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../../database/database.module';
import { ManagedAssetModule } from '../../../shared/application/markdown/managed-asset.module';
import { TEACHING_READ_PORT } from './teaching.read-port';
import { TeachingQueries } from './teaching.queries';
import { DrizzleTeachingQueryAdapter } from './drizzle-teaching-query.adapter';
import { TeachingController } from './teaching.controller';

@Module({
  imports: [DatabaseModule, ManagedAssetModule],
  controllers: [TeachingController],
  providers: [
    TeachingQueries,
    DrizzleTeachingQueryAdapter,
    {
      provide: TEACHING_READ_PORT,
      useExisting: DrizzleTeachingQueryAdapter,
    },
  ],
  exports: [TeachingQueries],
})
export class TeachingModule {}
