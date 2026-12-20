import type { CategoryCount } from "@/entities/common";

/**
 * The list shows three kinds of teaching, matching the icons (2026-12-20 JJ): classes, courses, and mentoring in the
 * wide sense. The stored types stay as they are; only the filter folds them. A type that fits no group keeps its own
 * option, so nothing disappears from the filter.
 */
const GROUPS = [
  { id: "lecture", name: "강의", members: ["강의", "워크숍", "특강", "lecture", "workshop"] },
  { id: "course", name: "과정", members: ["과정", "강좌", "course"] },
  { id: "mentoring", name: "멘토링", members: ["멘토링", "코칭", "심사", "튜터링", "mentoring", "coaching", "judging", "tutoring"] },
] as const;

export type TeachingTypeGroups = Readonly<{
  options: readonly CategoryCount[];
  /** Group id to the stored type ids it stands for. */
  members: ReadonlyMap<string, readonly string[]>;
}>;

const groupOf = (type: CategoryCount) =>
  GROUPS.find((group) => (group.members as readonly string[]).some((member) => member === type.name || member === type.id));

/** Folds stored type counts into the filter's groups, in the groups' order. */
export function groupTeachingTypes(types: readonly CategoryCount[]): TeachingTypeGroups {
  const members = new Map<string, string[]>();
  const counts = new Map<string, number>();
  const ungrouped: CategoryCount[] = [];
  for (const type of types) {
    const group = groupOf(type);
    if (!group) { ungrouped.push(type); members.set(type.id, [type.id]); continue; }
    members.set(group.id, [...(members.get(group.id) ?? []), type.id]);
    counts.set(group.id, (counts.get(group.id) ?? 0) + type.count);
  }
  const options = [
    ...GROUPS.filter((group) => members.has(group.id)).map((group) => ({ id: group.id, name: group.name, count: counts.get(group.id) ?? 0 })),
    ...ungrouped,
  ];
  return { options, members };
}

/** Counts for the filtered list, shown under the same groups as the unfiltered options. */
export function regroupCounts(types: readonly CategoryCount[], groups: TeachingTypeGroups): CategoryCount[] {
  const byId = new Map(types.map((type) => [type.id, type.count]));
  return groups.options.map((option) => ({
    ...option,
    count: (groups.members.get(option.id) ?? []).reduce((sum, id) => sum + (byId.get(id) ?? 0), 0),
  }));
}

/** Turns selected group ids back into the stored type ids the API and fixture filter by. */
export function expandTypeSelection(selected: readonly string[] | undefined, groups: TeachingTypeGroups): string[] {
  return [...new Set((selected ?? []).flatMap((id) => groups.members.get(id) ?? []))];
}
