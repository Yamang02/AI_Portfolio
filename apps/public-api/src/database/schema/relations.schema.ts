import { boolean, integer, pgTable, text } from 'drizzle-orm/pg-core';
import { assetReferenceSource, assetState, assetType } from './namespaces';

export const asset = pgTable('asset', {
  id: integer('id').notNull(),
  deliveryLocator: text('delivery_locator'),
  type: assetType('type').notNull(),
  state: assetState('state').notNull(),
  isPubliclyDeliverable: boolean('is_publicly_deliverable').notNull(),
});

export const assetReference = pgTable('asset_reference', {
  id: integer('id').notNull(),
  assetId: integer('asset_id').notNull(),
  projectId: integer('project_id'),
  writingId: integer('writing_id'),
  teachingId: integer('teaching_id'),
  activityId: integer('activity_id'),
  performedSessionId: integer('performed_session_id'),
  source: assetReferenceSource('source').notNull(),
  description: text('description'),
  sortOrder: integer('sort_order'),
  isPublic: boolean('is_public').notNull(),
});

export const skill = pgTable('skill', {
  id: integer('id').notNull(),
  name: text('name').notNull(),
  description: text('description'),
});

export const skillReference = pgTable('skill_reference', {
  id: integer('id').notNull(),
  skillId: integer('skill_id').notNull(),
  teachingId: integer('teaching_id'),
});

export const relatedContent = pgTable('related_content', {
  id: integer('id').notNull(),
  ownerProjectId: integer('owner_project_id'),
  ownerWritingId: integer('owner_writing_id'),
  ownerTeachingId: integer('owner_teaching_id'),
  ownerActivityId: integer('owner_activity_id'),
  ownerWorkExperienceId: integer('owner_work_experience_id'),
  ownerEducationId: integer('owner_education_id'),
  targetProjectId: integer('target_project_id'),
  targetWritingId: integer('target_writing_id'),
  description: text('description'),
});

export const organizationRelation = pgTable('organization_relation', {
  id: integer('id').notNull(),
  organizationId: integer('organization_id').notNull(),
  teachingId: integer('teaching_id'),
  activityId: integer('activity_id'),
  eventId: integer('event_id'),
  roles: text('roles').array(),
  sortOrder: integer('sort_order').notNull(),
});

export const eventActivity = pgTable('event_activity', {
  id: integer('id').notNull(),
  eventId: integer('event_id').notNull(),
  teachingId: integer('teaching_id'),
  activityId: integer('activity_id'),
});

export const eventRelation = pgTable('event_relation', {
  eventAId: integer('event_a_id').notNull(),
  eventBId: integer('event_b_id').notNull(),
});
