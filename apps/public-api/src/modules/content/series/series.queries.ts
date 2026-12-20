import { Inject, Injectable } from '@nestjs/common';
import { SERIES_READ_PORT, type SeriesListQuery, type SeriesReadPort } from './series.read-port';

@Injectable()
export class SeriesQueries {
  constructor(
    @Inject(SERIES_READ_PORT)
    private readonly readPort: SeriesReadPort,
  ) {}

  list(query: SeriesListQuery) {
    return this.readPort.list(query);
  }

  detail(publicId: string) {
    return this.readPort.detail(publicId);
  }
}
