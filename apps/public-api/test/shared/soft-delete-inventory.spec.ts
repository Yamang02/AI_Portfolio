import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { sql } from 'drizzle-orm';
import { PgDialect } from 'drizzle-orm/pg-core';
import { publicReadRelations } from '../../src/database/schema';
import { technologyUsageCount } from '../../src/shared/application/query/technology-order';

const SOFT_DELETABLE_PUBLIC_TABLES = [
  'activity',
  'activity_type',
  'asset',
  'certification',
  'education',
  'event',
  'organization',
  'project',
  'series',
  'tag',
  'teaching',
  'teaching_type',
  'technology',
  'work_experience',
  'writing',
] as const;

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return entry.name.endsWith('.ts') ? [path] : [];
  });
}

describe('soft-delete inventory', () => {
  it('models deleted_at on exactly the soft-deletable public tables', () => {
    const modeled = publicReadRelations
      .filter((relation) => relation.columns.includes('deleted_at'))
      .map((relation) => relation.name)
      .sort();
    expect(modeled).toEqual([...SOFT_DELETABLE_PUBLIC_TABLES].sort());
  });

  it('has no bare join to a classification or organization table', () => {
    const bareJoin =
      /Join\((organization|technology|tag|teachingType|activityType|teachingOrganization|activityOrganization),\s*eq\(/;
    const offenders = sourceFiles(resolve(process.cwd(), 'src'))
      .filter((path) => bareJoin.test(readFileSync(path, 'utf8')))
      .map((path) => path.slice(process.cwd().length + 1));
    expect(offenders).toEqual([]);
  });

  it('keeps notDeleted inside the shared published and asset predicates', () => {
    const predicates = readFileSync(
      resolve(process.cwd(), 'src/shared/application/query/predicates.ts'),
      'utf8',
    );
    expect(predicates).toContain('export function notDeleted');
    expect(predicates.match(/notDeleted\(/g)?.length).toBeGreaterThanOrEqual(3);
  });

  it('excludes soft-deleted owners from the technology usage count', () => {
    const query = new PgDialect().sqlToQuery(technologyUsageCount(sql`1`));
    expect(query.sql.match(/deleted_at IS NULL/g)).toHaveLength(7);
  });
});
