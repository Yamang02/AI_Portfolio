import { sql, type Column, type SQL } from 'drizzle-orm';
import { organizationRelation } from '../../../database/schema';

const OPERATOR_ORGANIZATION_ROLE = '운영';

export const publicOrganization = (relation: { roles: Column } = organizationRelation): SQL =>
  sql`NOT coalesce(${relation.roles} @> ARRAY[${OPERATOR_ORGANIZATION_ROLE}]::text[], false)`;

export const publicTeachingOrganization: SQL = publicOrganization();

export const isPublicOrganization = (roles: readonly string[] | null): boolean =>
  !(roles ?? []).includes(OPERATOR_ORGANIZATION_ROLE);
