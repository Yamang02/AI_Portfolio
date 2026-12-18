import type { RelatedContent } from '@/entities/common';
import { getActivity } from '@/entities/activity/api';
import { getProject } from '@/entities/project/api';
import { getTeaching } from '@/entities/teaching/api';
import { getWriting } from '@/entities/writing/api';

const lookups = {
  activity: getActivity,
  project: getProject,
  teaching: getTeaching,
  writing: getWriting,
};

/** A relation alone never makes its target public. */
export async function visibleRelations(relations: readonly RelatedContent[]): Promise<readonly RelatedContent[]> {
  const results = await Promise.all(relations.map(async (relation) => ({
    relation,
    target: await lookups[relation.kind](relation.publicId),
  })));
  return results.filter((item) => item.target !== null).map((item) => item.relation);
}
