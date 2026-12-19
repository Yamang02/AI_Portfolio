import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../../database/database.module';
import { SeriesController } from './series.controller';
import { SeriesQueries } from './series.queries';
import { SERIES_READ_PORT } from './series.read-port';
import { DrizzleSeriesQueryAdapter } from './drizzle-series-query.adapter';

@Module({
  imports: [DatabaseModule],
  controllers: [SeriesController],
  providers: [
    SeriesQueries,
    DrizzleSeriesQueryAdapter,
    { provide: SERIES_READ_PORT, useExisting: DrizzleSeriesQueryAdapter },
  ],
  exports: [SeriesQueries],
})
export class SeriesModule {}
