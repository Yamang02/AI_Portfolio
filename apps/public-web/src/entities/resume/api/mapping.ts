import type { components } from "@/shared/api/generated/public-api";
import { selectResumeRoleSections } from "@/entities/common";
import type { ResumeRoleSectionKeyMap } from "@/entities/common";
import { mapApiLink, mapApiPeriod, mapApiPerformance } from "@/entities/common/api";
import type { ResumeGroup, ResumePage, ResumeRow, ResumeRowKind, ResumeSection } from "../model";

type ResumeReadModel = components["schemas"]["ResumeReadModelDto"];
type ResumeSectionDto = components["schemas"]["ResumeSectionDto"];
type ResumeRowDto = components["schemas"]["ResumeRowDto"];

const RESUME_ROW_KINDS = ["work", "teaching", "activity", "project", "course", "certification", "education"] as const;
const RESUME_PATH_BY_KIND = { project: "projects", teaching: "teaching", activity: "activities" } as const;
const UNRECORDED_YEAR = "—";

function isResumeRowKind(kind: string): kind is ResumeRowKind {
  return (RESUME_ROW_KINDS as readonly string[]).includes(kind);
}

function mapResumeRowKind(kind: string): ResumeRowKind | undefined {
  if (kind === "academic") return "education";
  return isResumeRowKind(kind) ? kind : undefined;
}

function getResumeSectionIdentifier(section: ResumeSectionDto): string | null {
  return section.key;
}

function mapResumeRow(dto: ResumeRowDto): ResumeRow | undefined {
  const kind = mapResumeRowKind(dto.kind);
  if (!kind) return undefined;
  const period = mapApiPeriod(dto.period) ?? {};
  const [firstOrganization, ...otherOrganizations] = dto.organizations ?? [];
  const organization = firstOrganization
    ? `${firstOrganization.name}${otherOrganizations.length ? ` 외 ${otherOrganizations.length}곳` : ""}`
    : dto.organization;
  const role = dto.roles?.join(" · ");
  const href = dto.publicId && (kind === "project" || kind === "teaching" || kind === "activity")
    ? `/${RESUME_PATH_BY_KIND[kind]}/${encodeURIComponent(dto.publicId)}`
    : undefined;
  return {
    title: dto.title,
    kind,
    period,
    ...(organization ? { organization } : {}),
    ...(role ? { role } : {}),
    ...(href ? { href } : {}),
    ...(dto.summary !== undefined ? { summary: dto.summary } : {}),
    ...(dto.highlights?.length ? { highlights: dto.highlights } : {}),
    ...(dto.coverUrl !== undefined ? { coverUrl: dto.coverUrl } : {}),
    ...(dto.technologies?.length ? { technologies: dto.technologies.map(({ name }) => name) } : {}),
    ...(dto.publishedAt !== undefined ? { publishedAt: dto.publishedAt } : {}),
    ...(dto.performance !== undefined ? { performance: mapApiPerformance(dto.performance) } : {}),
    ...(dto.showPeriod !== undefined ? { showPeriod: dto.showPeriod } : {}),
    ...(dto.showCount !== undefined ? { showCount: dto.showCount } : {}),
    ...(dto.showDuration !== undefined ? { showDuration: dto.showDuration } : {}),
    ...(dto.projects?.length ? { projects: dto.projects.map((project) => ({
      title: project.title,
      href: `/${RESUME_PATH_BY_KIND.project}/${encodeURIComponent(project.publicId)}`,
      period: mapApiPeriod(project.period) ?? {},
    })) } : {}),
  };
}

function mapResumeGroup(dto: components["schemas"]["ResumeSectionGroupDto"]): ResumeGroup {
  const rows = dto.rows.flatMap((row) => {
    const mapped = mapResumeRow(row);
    return mapped ? [mapped] : [];
  });
  const period = mapApiPeriod(dto.event?.period) ?? {};
  return {
    ...(dto.title !== undefined ? { title: dto.title } : {}),
    ...(dto.event ? { event: { publicId: dto.event.publicId, title: dto.event.title, period } } : {}),
    rows,
  };
}

/** Newest first by start (or end) date; undated rows go last. */
function rowDateKey(row: ResumeRow): string {
  return row.period.start?.value ?? row.period.end?.value ?? "";
}

function groupDateKey(group: ResumeGroup): string {
  const keys = [...group.rows.map(rowDateKey), group.event?.period.start?.value ?? ""];
  return keys.reduce((latest, key) => (key > latest ? key : latest), "");
}

function newestFirst<T>(items: readonly T[], key: (item: T) => string): T[] {
  return [...items].sort((left, right) => key(right).localeCompare(key(left)));
}

/**
 * Teaching sections show newest first whatever order Admin saved (2027-01-01 user decision).
 * User-defined groups keep their saved order; rows, and derived event groups, are dated within each group.
 */
function sortTeachingSection(groups: readonly ResumeGroup[]): ResumeGroup[] {
  const runs: ResumeGroup[][] = [];
  for (const group of groups) {
    const run = runs.at(-1);
    if (run && run[0]?.title === group.title) run.push(group);
    else runs.push([group]);
  }
  return runs.flatMap((run) => newestFirst(run, groupDateKey)
    .map((group) => (group.event ? group : { ...group, rows: newestFirst(group.rows, rowDateKey) })));
}

function mapResumeSection(dto: ResumeSectionDto): ResumeSection {
  const groups = dto.groups.map(mapResumeGroup);
  return {
    id: dto.id,
    key: getResumeSectionIdentifier(dto),
    ...(dto.title !== undefined ? { title: dto.title } : {}),
    type: dto.type,
    ...(dto.layout !== undefined ? { layout: dto.layout } : {}),
    ...(dto.groupBy !== undefined ? { groupBy: dto.groupBy } : {}),
    groups: dto.type === "teaching" ? sortTeachingSection(groups) : groups,
  };
}

function getRowYear(row: ResumeRow): string {
  const date = row.period.start ?? row.period.end;
  return date?.value.slice(0, 4) ?? UNRECORDED_YEAR;
}

function mapTimeline(groups: readonly components["schemas"]["ResumeSectionGroupDto"][]): readonly ResumeSection[] {
  const years = new Map<string, ResumeGroup[]>();
  for (const dtoGroup of groups) {
    const mappedGroup = mapResumeGroup(dtoGroup);
    const rowsByYear = new Map<string, ResumeRow[]>();
    for (const row of mappedGroup.rows) {
      const year = getRowYear(row);
      const rows = rowsByYear.get(year) ?? [];
      rows.push(row);
      rowsByYear.set(year, rows);
    }
    for (const [year, rows] of rowsByYear) {
      const yearGroups = years.get(year) ?? [];
      yearGroups.push({
        ...(mappedGroup.title !== undefined ? { title: mappedGroup.title } : {}),
        ...(mappedGroup.event ? { event: mappedGroup.event } : {}),
        rows,
      });
      years.set(year, yearGroups);
    }
  }
  return [...years].map(([year, yearGroups]) => ({ id: `timeline-${year}`, title: year, type: "timeline", groups: yearGroups }));
}

export function mapApiResume(
  dto: ResumeReadModel,
  page: ResumePage["page"],
  sectionKeysByRole?: ResumeRoleSectionKeyMap,
): ResumePage {
  const sections = dto.sections
    .filter((section) => section.type !== "technology")
    .map(mapResumeSection);
  const timelineSections = mapTimeline(dto.timeline);
  let selectedSections: readonly ResumeSection[];
  if (page === "timeline") selectedSections = timelineSections;
  else if (sectionKeysByRole) selectedSections = selectResumeRoleSections(sections, page, sectionKeysByRole);
  else selectedSections = [];
  const roleIntro = page === "timeline" ? undefined : dto.roleIntros?.[page];
  return {
    page,
    source: "api",
    name: dto.name,
    ...(dto.characterAssetUrl !== undefined ? { imageUrl: dto.characterAssetUrl } : {}),
    ...(dto.nickname ? { nickname: dto.nickname } : {}),
    headline: dto.headline ?? "",
    summary: page === "timeline" ? dto.summary ?? "" : roleIntro ?? "",
    links: dto.links.map(mapApiLink),
    sections: selectedSections,
    timelineSections,
    ...(page !== "timeline" && !sectionKeysByRole ? { showTimelineFallback: true } : {}),
  };
}

export function getResumeSectionOrganizations(
  sections: readonly ResumeSectionDto[],
  sectionKey: string,
) {
  const section = sections.find(({ key }) => key === sectionKey);
  return section?.groups.flatMap(({ rows }) => rows.flatMap(({ reference }) =>
    reference ? [{ id: reference.id, name: reference.name }] : [])) ?? [];
}
