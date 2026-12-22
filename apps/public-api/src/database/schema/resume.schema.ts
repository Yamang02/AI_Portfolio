import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import { datePrecision, publicationStatus } from './namespaces';

export interface PublicResumeLink {
  readonly label?: string;
  readonly url: string;
}

export interface PublicResumeGroup {
  readonly id: string;
  readonly title: string;
}

export const resumePublic = pgTable('resume_public', {
  id: integer('id').notNull(),
  headline: text('headline'),
  summary: text('summary'),
  settings: jsonb('settings').$type<Readonly<Record<string, never>>>(),
  roleIntroDeveloper: text('role_intro_developer'),
  roleIntroEducator: text('role_intro_educator'),
  roleIntroEntrepreneur: text('role_intro_entrepreneur'),
});

export const resumePublicIdentity = pgTable('resume_public_identity', {
  name: text('name').notNull(),
  characterAssetId: integer('character_asset_id'),
  links: jsonb('links').$type<readonly PublicResumeLink[]>(),
  nickname: text('nickname'),
});

export const resumePublicSection = pgTable('resume_public_section', {
  id: integer('id').notNull(),
  sectionKey: text('section_key'),
  resumeId: integer('resume_id').notNull(),
  type: text('type').notNull(),
  title: text('title'),
  sortOrder: integer('sort_order').notNull(),
  settings: jsonb('settings').$type<Readonly<Record<string, never>>>(),
  groupBy: text('group_by'),
  layout: text('layout'),
  groups: jsonb('groups').$type<readonly PublicResumeGroup[]>(),
});

export const resumePublicSectionItem = pgTable('resume_public_section_item', {
  id: integer('id').notNull(),
  resumeSectionId: integer('resume_section_id').notNull(),
  sectionType: text('section_type').notNull(),
  workExperienceId: integer('work_experience_id'),
  educationId: integer('education_id'),
  teachingId: integer('teaching_id'),
  activityId: integer('activity_id'),
  certificationId: integer('certification_id'),
  projectId: integer('project_id'),
  technologyId: integer('technology_id'),
  sortOrder: integer('sort_order').notNull(),
  settings: jsonb('settings').$type<Readonly<Record<string, never>>>(),
  organizationId: integer('organization_id'),
  groupId: text('group_id'),
  showPeriod: boolean('show_period'),
  showCount: boolean('show_count'),
  showDuration: boolean('show_duration'),
});

/** Career bullets (2026-12-20). Only rows marked public reach the resume. */
export const workExperiencePoint = pgTable('work_experience_point', {
  id: integer('id').notNull(),
  workExperienceId: integer('work_experience_id').notNull(),
  kind: text('kind').notNull(),
  sortOrder: integer('sort_order').notNull(),
  isPublic: boolean('is_public').notNull(),
  content: text('content').notNull(),
});

export const workExperience = pgTable('work_experience', {
  id: integer('id').notNull(),
  publicId: text('public_id').notNull(),
  title: text('title'),
  position: text('position'),
  organizationId: integer('organization_id'),
  description: text('description'),
  responsibilities: text('responsibilities').array(),
  achievements: text('achievements').array(),
  startDate: date('start_date', { mode: 'string' }),
  startDatePrecision: datePrecision('start_date_precision'),
  endDate: date('end_date', { mode: 'string' }),
  endDatePrecision: datePrecision('end_date_precision'),
  isEndDateUndetermined: boolean('is_end_date_undetermined').notNull(),
  publicationStatus: publicationStatus('publication_status').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true, precision: 3, mode: 'date' }),
  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

export const education = pgTable('education', {
  id: integer('id').notNull(),
  publicId: text('public_id').notNull(),
  type: text('type').notNull(),
  title: text('title').notNull(),
  organizationId: integer('organization_id'),
  startDate: date('start_date', { mode: 'string' }),
  startDatePrecision: datePrecision('start_date_precision'),
  endDate: date('end_date', { mode: 'string' }),
  endDatePrecision: datePrecision('end_date_precision'),
  isEndDateUndetermined: boolean('is_end_date_undetermined').notNull(),
  publicationStatus: publicationStatus('publication_status').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true, precision: 3, mode: 'date' }),
  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

export const certification = pgTable('certification', {
  id: integer('id').notNull(),
  publicId: text('public_id').notNull(),
  title: text('title').notNull(),
  organizationId: integer('organization_id'),
  acquiredDate: date('acquired_date', { mode: 'string' }),
  acquiredDatePrecision: datePrecision('acquired_date_precision'),
  expiresDate: date('expires_date', { mode: 'string' }),
  expiresDatePrecision: datePrecision('expires_date_precision'),
  verificationUrl: text('verification_url'),
  publicationStatus: publicationStatus('publication_status').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true, precision: 3, mode: 'date' }),
  deletedAt: timestamp('deleted_at', { withTimezone: true, precision: 3, mode: 'date' }),
});

// This second, read-only projection adds only the explicitly granted owner FKs
// needed by Resume. The content schema projection remains unchanged.
export const resumeTechnologyReference = pgTable('technology_reference', {
  technologyId: integer('technology_id').notNull(),
  projectId: integer('project_id'),
  workExperienceId: integer('work_experience_id'),
  educationId: integer('education_id'),
  teachingId: integer('teaching_id'),
  activityId: integer('activity_id'),
  certificationId: integer('certification_id'),
  sortOrder: integer('sort_order'),
});
