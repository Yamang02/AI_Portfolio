import { sql, type SQL } from 'drizzle-orm';

const published = (alias: string) =>
  sql.raw(`${alias}.publication_status = 'published' AND (${alias}.published_at IS NULL OR ${alias}.published_at <= now()) AND ${alias}.deleted_at IS NULL`);

const OWNERS: readonly (readonly [table: string, column: string])[] = [
  ['project', 'project_id'],
  ['writing', 'writing_id'],
  ['teaching', 'teaching_id'],
  ['activity', 'activity_id'],
  ['work_experience', 'work_experience_id'],
  ['education', 'education_id'],
  ['certification', 'certification_id'],
];

/**
 * How many published owners across the site use a technology. Links from drafts and unpublished
 * owners don't count, so the order never hints at hidden content.
 */
export function technologyUsageCount(technologyId: SQL | unknown): SQL<number> {
  const ownerChecks = sql.join(
    OWNERS.map(([table, column]) => sql`EXISTS (SELECT 1 FROM ${sql.raw(`public.${table}`)} o WHERE o.id = u.${sql.raw(column)} AND ${published('o')})`),
    sql` OR `,
  );
  return sql<number>`(SELECT count(*)::int FROM public.technology_reference u WHERE u.technology_id = ${technologyId} AND (${ownerChecks}))`;
}

/**
 * Display order of a record's technologies: hand-picked ones first in their order, then the most
 * used across the site, then by name (2026-12-20 JJ).
 */
export function technologyDisplayOrder(
  sortOrder: SQL | unknown,
  technologyId: SQL | unknown,
  name: SQL | unknown,
): SQL[] {
  return [
    sql`${sortOrder} ASC NULLS LAST`,
    sql`${technologyUsageCount(technologyId)} DESC`,
    sql`${name} ASC`,
    sql`${technologyId} ASC`,
  ];
}
