import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../../database/database.module';
import { ManagedAssetModule } from '../../../shared/application/markdown/managed-asset.module';
import { EventController } from './event.controller';
import { EventQueries } from './event.queries';
import { EVENT_QUERY_PORT } from './event.read-port';
import { DrizzleEventQueryAdapter } from './drizzle-event-query.adapter';

@Module({
  imports: [DatabaseModule, ManagedAssetModule],
  controllers: [EventController],
  providers: [
    EventQueries,
    DrizzleEventQueryAdapter,
    { provide: EVENT_QUERY_PORT, useExisting: DrizzleEventQueryAdapter },
  ],
})
export class EventModule {}
