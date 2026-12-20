import type { Activity } from '@/entities/activity';
import { extractHeadings } from '@/features/markdown';

export function activitySections(activity: Activity) {
  return [
    ...(activity.description ? [{ id: 'overview', label: '개요' }] : []),
    ...(activity.description ? extractHeadings(activity.description, 'overview-') : []),
    activity.sessions.length > 0 && { id: 'sessions', label: '회차' },
    activity.related.length > 0 && { id: 'related', label: '관련 콘텐츠' },
  ].filter((item) => item !== false && item !== undefined);
}
