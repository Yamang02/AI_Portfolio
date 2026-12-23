export type PartialDate = {
  readonly value: string;
  readonly precision: "year" | "month" | "day"
};
export type Period = {
  readonly start: PartialDate;
  readonly end?: PartialDate;
  readonly ongoing?: boolean
};
export type PeriodProjection = {
  readonly start?: PartialDate;
  readonly end?: PartialDate;
  readonly ongoing?: boolean
};
export type Named = {
  readonly id: string;
  readonly name: string
};
export type Link = {
  readonly label: string;
  readonly url: string
};
export type RelatedContentKind = "project" | "writing" | "event" | "teaching" | "activity";
export type RelatedContent = {
  readonly kind: RelatedContentKind;
  readonly publicId: string;
  readonly title: string;
  readonly date?: PartialDate
};

export const RELATED_CONTENT_KIND_LABELS: Readonly<Record<RelatedContentKind, string>> = {
  project: "프로젝트",
  writing: "글",
  event: "행사",
  teaching: "교육",
  activity: "활동",
};

const RELATED_CONTENT_PATHS: Readonly<Record<RelatedContentKind, string>> = {
  project: "projects",
  writing: "writing",
  event: "events",
  teaching: "teaching",
  activity: "activities",
};

const RELATED_CONTENT_PRIORITY: Readonly<Record<RelatedContentKind, number>> = {
  project: 0,
  writing: 1,
  event: 2,
  teaching: 3,
  activity: 4,
};

export function relatedContentHref(relation: RelatedContent): string {
  return `/${RELATED_CONTENT_PATHS[relation.kind]}/${encodeURIComponent(relation.publicId)}`;
}

export function sortRelatedContent(relations: readonly RelatedContent[]): readonly RelatedContent[] {
  return relations
    .map((relation, index) => ({ relation, index }))
    .sort((left, right) =>
      RELATED_CONTENT_PRIORITY[left.relation.kind] - RELATED_CONTENT_PRIORITY[right.relation.kind]
      || left.index - right.index)
    .map(({ relation }) => relation);
}
export type Session = {
  readonly date: PartialDate;
  readonly topic: string;
  readonly summary?: string;
  readonly minutes?: number;
  readonly content?: string;
  readonly result?: string;
  readonly reflection?: string;
  readonly resources: readonly Link[]
};
export type Performance = {
  readonly count?: number;
  readonly hours?: number
};
export type CategoryCount = Named & {
  readonly count: number
};
export type ListResult<T> = {
  readonly items: readonly T[];
  readonly total: number;
  readonly categoryCounts: Readonly<Record<string, readonly CategoryCount[]>>
};

export type ResumeAudienceRole = "developer" | "educator" | "entrepreneur";
export type ResumeRoleSectionKeyMap = Readonly<Record<ResumeAudienceRole, readonly string[]>>;
export type ResumeSectionIdentity = Readonly<{ key?: string | null }>;

export function selectResumeRoleSections<TSection extends ResumeSectionIdentity>(
  sections: readonly TSection[],
  role: ResumeAudienceRole,
  sectionKeysByRole: ResumeRoleSectionKeyMap,
): readonly TSection[] {
  return sectionKeysByRole[role].flatMap((key) => {
    const section = sections.find((candidate) => candidate.key === key);
    return section ? [section] : [];
  });
}

export function selectRepresentativeTeachingOrganizations(
  publicTeachingOrganizations: readonly Named[],
  resumeSectionOrganizations: readonly Named[],
): readonly Named[] {
  const publicById = new Map(publicTeachingOrganizations.map((organization) => [organization.id, organization]));
  const selected: Named[] = [];
  const seen = new Set<string>();
  for (const reference of resumeSectionOrganizations) {
    const organization = publicById.get(reference.id);
    if (organization && !seen.has(organization.id)) {
      selected.push(organization);
      seen.add(organization.id);
    }
  }
  return selected;
}
