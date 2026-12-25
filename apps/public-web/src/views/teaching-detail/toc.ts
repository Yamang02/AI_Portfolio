import type { Teaching } from '@/entities/teaching';
import { extractHeadings } from '@/features/markdown';

export function teachingSections(teaching: Teaching) {
  return [
    ...(teaching.description ? [{ id: 'overview', label: '개요', level: 1 }] : []),
    ...(teaching.description ? extractHeadings(teaching.description, 'overview-', 2) : []),
    teaching.sessions.length > 0 && { id: 'sessions', label: '회차', level: 1 },
    teaching.related.length > 0 && { id: 'related', label: '관련 콘텐츠', level: 1 },
  ].filter((item) => item !== false && item !== undefined);
}
