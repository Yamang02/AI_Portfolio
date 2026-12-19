import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../../database/database.module';
import { ManagedAssetModule } from '../../../shared/application/markdown/managed-asset.module';
import { WritingController } from './writing.controller';
import { WritingQueries } from './writing.queries';
import { WRITING_READ_PORT } from './writing.read-port';
import { DrizzleWritingQueryAdapter } from './drizzle-writing-query.adapter';

@Module({
  imports: [DatabaseModule, ManagedAssetModule],
  controllers: [WritingController],
  providers: [
    WritingQueries,
    DrizzleWritingQueryAdapter,
    { provide: WRITING_READ_PORT, useExisting: DrizzleWritingQueryAdapter },
  ],
  exports: [WritingQueries],
})
export class WritingModule {}
