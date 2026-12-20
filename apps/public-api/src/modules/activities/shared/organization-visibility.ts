import { sql, type SQL } from 'drizzle-orm';
import { organizationRelation } from '../../../database/schema';

/**
 * Organization role that marks the company that operated a Teaching on the instructor's behalf
 * (for example 아이코어이앤씨). Clients care about who was taught, so these relations stay in
 * Admin but never reach the public Teaching and Resume reads (2026-12-20 JJ). Hosts of a public
 * programme (주최·주관) do not use this role and stay visible.
 */
export const OPERATOR_ORGANIZATION_ROLE = '운영';

/** True when a Teaching organization relation may be shown publicly. */
export const publicTeachingOrganization: SQL = sql`NOT coalesce(${organizationRelation.roles} @> ARRAY[${OPERATOR_ORGANIZATION_ROLE}]::text[], false)`;

/** Same rule for relations already loaded into memory. */
export const isPublicTeachingOrganization = (roles: readonly string[] | null): boolean =>
  !(roles ?? []).includes(OPERATOR_ORGANIZATION_ROLE);
