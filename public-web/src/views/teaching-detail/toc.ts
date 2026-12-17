import type { Teaching } from '@/entities/teaching';
import { extractHeadings } from '@/features/markdown';

export function teachingSections(teaching: Teaching) {
  return [
    teaching.description && { id: 'overview', label: '소개' },
    ...(teaching.description ? extractHeadings(teaching.description, 'overview-') : []),
    teaching.sessions.length > 0 && { id: 'sessions', label: '회차' },
    teaching.resources.length > 0 && { id: 'resources', label: '관련 자료' },
    (teaching.skills.length > 0 || teaching.technologies.length > 0) && { id: 'skills', label: '역량과 기술' },
    teaching.related.length > 0 && { id: 'related', label: '관련 콘텐츠' },
  ].filter((item) => item !== false && item !== undefined && item !== '');
}
