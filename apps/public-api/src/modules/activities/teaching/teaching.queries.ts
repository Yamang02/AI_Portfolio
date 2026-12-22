import { Inject, Injectable } from '@nestjs/common';
import {
  validatePagination,
  validateSort,
  type QueryInputIssue,
} from '../../../shared/application/query';
import { TEACHING_READ_PORT, type TeachingReadPort } from './teaching.read-port';

export interface TeachingListInput {
  readonly search?: string;
  readonly typeIds?: readonly string[];
  readonly years?: readonly string[];
  readonly organizationIds?: readonly string[];
  readonly roles?: readonly string[];
  readonly sortBy?: unknown;
  readonly sortOrder?: unknown;
  readonly offset?: unknown;
  readonly limit?: unknown;
}

export class TeachingQueryInputError extends Error {
  constructor(readonly issue: QueryInputIssue) {
    super('Invalid Teaching query input.');
  }
}

@Injectable()
export class TeachingQueries {
  constructor(@Inject(TEACHING_READ_PORT) private readonly port: TeachingReadPort) {}

  list(input: TeachingListInput) {
    const pagination = validatePagination({ offset: input.offset, limit: input.limit });
    if (!pagination.ok) throw new TeachingQueryInputError(pagination.issue);

    const sorting = validateSort({
      sortBy: input.sortBy,
      sortOrder: input.sortOrder,
      allowed: ['startDate'] as const,
      defaultBy: 'startDate',
      defaultOrder: 'desc',
    });
    if (!sorting.ok) throw new TeachingQueryInputError(sorting.issue);

    return this.port.list({
      search: input.search,
      typeIds: input.typeIds,
      years: input.years,
      organizationIds: input.organizationIds,
      roles: input.roles,
      sortOrder: sorting.value.sortOrder,
      offset: pagination.value.offset,
      limit: pagination.value.limit,
    });
  }

  detail(publicId: string) {
    return this.port.detail(publicId);
  }

  statistics() {
    return this.port.statistics();
  }
}
