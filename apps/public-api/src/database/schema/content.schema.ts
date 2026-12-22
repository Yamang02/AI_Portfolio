import {
  boolean,
  date,
  integer,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import {
  datePrecision,
  projectParticipation,
  projectStatus,
  publicationStatus,
  writingType,
} from './namespaces';

export const project = pgTable('project', {
  id: integer('id').notNull(),
  publicId: text('public_id').notNull(),
  title: text('title').notNull(),
  summary: text('summary'),
  overview: text('overview'),
  status: projectStatus('status'),
  participation: projectParticipation('participation'),
  roles: text('roles').array(),
  contributions: text('contributions'),
  coverAssetId: integer('cover_asset_id'),
  startDate: date('start_date', { mode: 'string' }),
  startDatePrecision: datePrecision('start_date_precision'),
  endDate: date('end_date', { mode: 'string' }),
  endDatePrecision: datePrecision('end_date_precision'),
  isEndDateUndetermined: boolean('is_end_date_undetermined').notNull(),
  publicationStatus: publicationStatus('publication_status').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true, precision: 3, mode: 'date' }),
  sortOrder: integer('sort_order').notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

// Home featured selections; only project rows are read. Admin owns the order per content type.
export const homeFeatured = pgTable('home_featured', {
  id: integer('id').notNull(),
  homeId: integer('home_id').notNull(),
  projectId: integer('project_id'),
  teachingId: integer('teaching_id'),
  writingId: integer('writing_id'),
  sortOrder: integer('sort_order').notNull(),
});

export const projectLink = pgTable('project_link', {
  id: integer('id').notNull(),
  projectId: integer('project_id').notNull(),
  label: text('label').notNull(),
  url: text('url').notNull(),
  sortOrder: integer('sort_order').notNull(),
});

export const writing = pgTable('writing', {
  id: integer('id').notNull(),
  publicId: text('public_id').notNull(),
  type: writingType('type').notNull(),
  title: text('title'),
  summary: text('summary'),
  content: text('content'),
  coverAssetId: integer('cover_asset_id'),
  publicationStatus: publicationStatus('publication_status').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true, precision: 3, mode: 'date' }),
  kdcCode: text('kdc_code'),
  createdAt: timestamp('created_at', { withTimezone: true, precision: 3, mode: 'date' }),
  updatedAt: timestamp('updated_at', { withTimezone: true, precision: 3, mode: 'date' }),
  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

export const series = pgTable('series', {
  id: integer('id').notNull(),
  publicId: text('public_id').notNull(),
  title: text('title').notNull(),
  summary: text('summary'),
  coverAssetId: integer('cover_asset_id'),
  publicationStatus: publicationStatus('publication_status').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true, precision: 3, mode: 'date' }),
  sortOrder: integer('sort_order').notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

export const seriesWriting = pgTable('series_writing', {
  seriesId: integer('series_id').notNull(),
  writingId: integer('writing_id').notNull(),
  sortOrder: integer('sort_order').notNull(),
});

export const technology = pgTable('technology', {
  id: integer('id').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

export const tag = pgTable('tag', {
  id: integer('id').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

export const technologyReference = pgTable('technology_reference', {
  id: integer('id').notNull(),
  technologyId: integer('technology_id').notNull(),
  projectId: integer('project_id'),
  writingId: integer('writing_id'),
  teachingId: integer('teaching_id'),
  /** Hand-picked representative order; NULL for the rest (2026-12-20). */
  sortOrder: integer('sort_order'),
});

export const tagReference = pgTable('tag_reference', {
  id: integer('id').notNull(),
  tagId: integer('tag_id').notNull(),
  writingId: integer('writing_id'),
  teachingId: integer('teaching_id'),
  projectId: integer('project_id'),
});
