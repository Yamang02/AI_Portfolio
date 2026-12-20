import { sql, type Column, type SQL } from 'drizzle-orm';
import { organizationRelation } from '../../../database/schema';

/**
 * Organization role that marks the company that operated a Teaching or an Activity on the instructor's behalf
 * (for example 아이코어이앤씨). Clients care about who was taught, so these relations stay in Admin but never reach
 * a public read: Teaching, Activity, Event or Resume (2026-12-20 JJ). Hosts of a public programme (주최·주관) do not
 * use this role and stay visible.
 */
export const OPERATOR_ORGANIZATION_ROLE = '운영';

/** True when an organization relation may be shown publicly. Pass an alias when the query joins the table twice. */
export const publicOrganization = (relation: { roles: Column } = organizationRelation): SQL =>
  sql`NOT coalesce(${relation.roles} @> ARRAY[${OPERATOR_ORGANIZATION_ROLE}]::text[], false)`;

/** The same rule on the plain relation table, kept for the Teaching reads. */
export const publicTeachingOrganization: SQL = publicOrganization();

/** Same rule for relations already loaded into memory. */
export const isPublicOrganization = (roles: readonly string[] | null): boolean =>
  !(roles ?? []).includes(OPERATOR_ORGANIZATION_ROLE);
