import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../../database/database.module';
import { ManagedAssetModule } from '../../../shared/application/markdown/managed-asset.module';
import { ActivityController } from './activity.controller';
import { ActivityQueries } from './activity.queries';
import { ACTIVITY_QUERY_PORT } from './activity.read-port';
import { DrizzleActivityQueryAdapter } from './drizzle-activity-query.adapter';

@Module({
  imports: [DatabaseModule, ManagedAssetModule],
  controllers: [ActivityController],
  providers: [
    ActivityQueries,
    DrizzleActivityQueryAdapter,
    { provide: ACTIVITY_QUERY_PORT, useExisting: DrizzleActivityQueryAdapter },
  ],
})
export class ActivityModule {}
