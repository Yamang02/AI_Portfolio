import type { EventDetail } from '../shared/activity.types';

export const EVENT_QUERY_PORT = Symbol('EVENT_QUERY_PORT');

export interface EventReadPort {
  detail(publicId: string): Promise<EventDetail | null>;
}
