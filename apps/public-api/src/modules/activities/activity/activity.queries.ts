import { Inject, Injectable } from '@nestjs/common';
import { ACTIVITY_QUERY_PORT, type ActivityReadPort } from './activity.read-port';

@Injectable()
export class ActivityQueries {
  constructor(@Inject(ACTIVITY_QUERY_PORT) private readonly port: ActivityReadPort) {}

  detail(publicId: string) {
    return this.port.detail(publicId);
  }
}
