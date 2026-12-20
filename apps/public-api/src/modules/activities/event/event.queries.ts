import { Inject, Injectable } from '@nestjs/common';
import { EVENT_QUERY_PORT, type EventReadPort } from './event.read-port';

@Injectable()
export class EventQueries {
  constructor(@Inject(EVENT_QUERY_PORT) private readonly port: EventReadPort) {}

  detail(publicId: string) {
    return this.port.detail(publicId);
  }
}
