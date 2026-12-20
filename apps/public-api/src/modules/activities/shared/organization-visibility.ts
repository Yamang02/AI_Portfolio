import { sql, type SQL } from 'drizzle-orm';
import { organizationRelation } from '../../../database/schema';

/**
 * Organization role that marks the company that arranged a Teaching (for example the agency
 * that hired the instructor). Clients care about who was taught, so these relations stay in
 * Admin but never reach the public Teaching and Resume reads (2026-12-20 JJ).
 */
export const HOST_ORGANIZATION_ROLE = '주관';

/** True when a Teaching organization relation may be shown publicly. */
export const publicTeachingOrganization: SQL = sql`NOT coalesce(${organizationRelation.roles} @> ARRAY[${HOST_ORGANIZATION_ROLE}]::text[], false)`;

/** Same rule for relations already loaded into memory. */
export const isPublicTeachingOrganization = (roles: readonly string[] | null): boolean =>
  !(roles ?? []).includes(HOST_ORGANIZATION_ROLE);
