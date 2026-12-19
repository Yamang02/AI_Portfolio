export type PartialDate = {
  readonly value: string;
  readonly precision: "year" | "month" | "day"
};
export type Period = {
  readonly start: PartialDate;
  readonly end?: PartialDate;
  readonly ongoing?: boolean
};
/** Public API period projection. Missing dates stay missing until a view decides how to display them. */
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
export type RelatedContent = {
  readonly kind: "project" | "teaching" | "activity" | "writing";
  readonly publicId: string;
  readonly title: string;
  readonly date?: PartialDate
};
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

/** Selects configured public section keys in configuration order; unknown and NULL keys are skipped. */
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

/** Keeps only organizations present in both public Teaching statistics and the selected Resume section. */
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
