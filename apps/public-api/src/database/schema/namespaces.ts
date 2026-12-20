import { pgEnum } from 'drizzle-orm/pg-core';

export const publicationStatus = pgEnum('publication_status', [
  'draft',
  'published',
  'unpublished',
] as const);
export const projectStatus = pgEnum('project_status', [
  'in_progress',
  'completed',
  'on_hold',
] as const);
export const projectParticipation = pgEnum('project_participation', [
  'individual',
  'team',
] as const);
export const writingType = pgEnum('writing_type', [
  'article',
  'dev_log',
  'essay',
  'note',
] as const);
export const datePrecision = pgEnum('date_precision', [
  'year',
  'month',
  'day',
] as const);
export const assetType = pgEnum('asset_type', [
  'image',
  'video',
  'audio',
  'document',
  'file',
] as const);
export const assetState = pgEnum('asset_state', ['active', 'deleting'] as const);
export const assetReferenceSource = pgEnum('asset_reference_source', [
  'structured',
  'markdown',
] as const);
