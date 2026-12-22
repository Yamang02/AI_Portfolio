import type { WritingType } from './model';

/** One label per writing type, shared by the writing list and detail and the project's featured-post cards. */
export const writingTypeLabels: Record<WritingType, string> = { article: '기술 글', dev_log: '개발 일지', essay: '수필', note: '메모' };
