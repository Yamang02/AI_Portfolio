import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  pgView,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import { datePrecision, publicationStatus } from './namespaces';

export interface PublicSessionLink {
  readonly label?: string;
  readonly url: string;
}

export const teaching = pgTable('teaching', {
  id: integer('id').notNull(),
  publicId: text('public_id').notNull(),
  title: text('title').notNull(),
  teachingTypeId: integer('teaching_type_id').notNull(),
  coverAssetId: integer('cover_asset_id'),
  description: text('description'),
  roles: text('roles').array(),
  startDate: date('start_date', { mode: 'string' }),
  startDatePrecision: datePrecision('start_date_precision'),
  endDate: date('end_date', { mode: 'string' }),
  endDatePrecision: datePrecision('end_date_precision'),
  isEndDateUndetermined: boolean('is_end_date_undetermined').notNull(),
  publicationStatus: publicationStatus('publication_status').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true, precision: 3, mode: 'date' }),
  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

export const activity = pgTable('activity', {
  id: integer('id').notNull(),
  publicId: text('public_id').notNull(),
  title: text('title').notNull(),
  activityTypeId: integer('activity_type_id').notNull(),
  coverAssetId: integer('cover_asset_id'),
  description: text('description'),
  roles: text('roles').array(),
  startDate: date('start_date', { mode: 'string' }),
  startDatePrecision: datePrecision('start_date_precision'),
  endDate: date('end_date', { mode: 'string' }),
  endDatePrecision: datePrecision('end_date_precision'),
  isEndDateUndetermined: boolean('is_end_date_undetermined').notNull(),
  publicationStatus: publicationStatus('publication_status').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true, precision: 3, mode: 'date' }),
  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

export const event = pgTable('event', {
  id: integer('id').notNull(),
  publicId: text('public_id').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  startDate: date('start_date', { mode: 'string' }),
  startDatePrecision: datePrecision('start_date_precision'),
  endDate: date('end_date', { mode: 'string' }),
  endDatePrecision: datePrecision('end_date_precision'),
  isEndDateUndetermined: boolean('is_end_date_undetermined').notNull(),
  publicationStatus: publicationStatus('publication_status').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true, precision: 3, mode: 'date' }),
  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

export const performedSession = pgTable('performed_session', {
  id: integer('id').notNull(),
  teachingId: integer('teaching_id'),
  activityId: integer('activity_id'),
  performedDate: date('performed_date', { mode: 'string' }).notNull(),
  durationMinutes: integer('duration_minutes'),
  topic: text('topic'),
  content: text('content'),
  result: text('result'),
  reflection: text('reflection'),
  externalLinks: jsonb('external_links').$type<readonly PublicSessionLink[]>(),
  isPublic: boolean('is_public').notNull(),
  sortOrder: integer('sort_order').notNull(),
});

export const organization = pgTable('organization', {
  id: integer('id').notNull(),
  name: text('name').notNull(),
  introduction: text('introduction'),
  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

export const teachingType = pgTable('teaching_type', {
  id: integer('id').notNull(),
  name: text('name').notNull(),
  description: text('description'),

  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

export const activityType = pgTable('activity_type', {
  id: integer('id').notNull(),
  name: text('name').notNull(),
  description: text('description'),

  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

export const teachingPublicPerformance = pgView('teaching_public_performance', {
    teachingId: integer('teaching_id'),
    count: integer('count'),
    durationMinutes: integer('duration_minutes'),
  })
  .existing();

export const activityPublicPerformance = pgView('activity_public_performance', {
    activityId: integer('activity_id'),
    count: integer('count'),
    durationMinutes: integer('duration_minutes'),
  })
  .existing();
