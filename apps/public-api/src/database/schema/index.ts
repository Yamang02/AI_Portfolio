import { getTableConfig, type PgTable } from 'drizzle-orm/pg-core';
import {
  activity,
  activityPublicPerformance,
  activityType,
  event,
  organization,
  performedSession,
  teaching,
  teachingPublicPerformance,
  teachingType,
} from './activities.schema';
import {
  homeFeatured,
  project,
  projectLink,
  series,
  seriesWriting,
  tag,
  tagReference,
  technology,
  technologyReference,
  writing,
} from './content.schema';
import {
  asset,
  assetReference,
  eventActivity,
  eventRelation,
  organizationRelation,
  relatedContent,
  skill,
  skillReference,
} from './relations.schema';
import {
  certification,
  education,
  resumePublic,
  resumePublicIdentity,
  resumePublicSection,
  resumePublicSectionItem,
  resumeTechnologyReference,
  workExperience,
} from './resume.schema';

export const publicReadTables = {
  project,
  homeFeatured,
  projectLink,
  writing,
  series,
  seriesWriting,
  technology,
  tag,
  technologyReference,
  tagReference,
  teaching,
  activity,
  event,
  performedSession,
  organization,
  teachingType,
  activityType,
  asset,
  assetReference,
  skill,
  skillReference,
  relatedContent,
  organizationRelation,
  eventActivity,
  eventRelation,
  resumePublic,
  resumePublicIdentity,
  resumePublicSection,
  resumePublicSectionItem,
  workExperience,
  education,
  certification,
} as const;

export const publicReadViews = {
  teachingPublicPerformance,
  activityPublicPerformance,
} as const;

export const publicReadSchema = {
  ...publicReadTables,
  resumeTechnologyReference,
  ...publicReadViews,
};

export interface PublicReadRelation {
  readonly name: string;
  readonly kind: 'table' | 'view';
  readonly columns: readonly string[];
}

function tableRelation(table: PgTable): PublicReadRelation {
  const config = getTableConfig(table);
  return {
    name: config.name,
    kind: 'table',
    columns: config.columns.map((column) => column.name),
  };
}

function viewRelation(name: string, columns: readonly string[]): PublicReadRelation {
  return {
    name,
    kind: 'view',
    columns,
  };
}

const tableEntries = Object.entries(publicReadTables);
const resumeTechnologyColumns = getTableConfig(resumeTechnologyReference)
  .columns.map((column) => column.name);
const viewRelations = [
  viewRelation('teaching_public_performance', ['teaching_id', 'count', 'duration_minutes']),
  viewRelation('activity_public_performance', ['activity_id', 'count', 'duration_minutes']),
];

export const publicReadRelations: readonly PublicReadRelation[] = [
  ...tableEntries.map(([, table]) => {
    const relation = tableRelation(table);
    if (relation.name !== 'technology_reference') return relation;
    return {
      ...relation,
      columns: [...new Set([...relation.columns, ...resumeTechnologyColumns])],
    };
  }),
  ...viewRelations,
];

export {
  activity,
  activityPublicPerformance,
  activityType,
  asset,
  assetReference,
  event,
  homeFeatured,
  eventActivity,
  eventRelation,
  organization,
  organizationRelation,
  performedSession,
  project,
  projectLink,
  relatedContent,
  series,
  seriesWriting,
  skill,
  skillReference,
  tag,
  tagReference,
  teaching,
  teachingPublicPerformance,
  teachingType,
  technology,
  technologyReference,
  writing,
  certification,
  education,
  resumePublic,
  resumePublicIdentity,
  resumePublicSection,
  resumePublicSectionItem,
  resumeTechnologyReference,
  workExperience,
};
