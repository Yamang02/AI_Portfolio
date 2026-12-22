import type { ActivityDetail } from '../shared/activity.types';

export const ACTIVITY_QUERY_PORT = Symbol('ACTIVITY_QUERY_PORT');

export interface ActivityReadPort {
  detail(publicId: string): Promise<ActivityDetail | null>;
}
