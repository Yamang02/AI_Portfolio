import type {
  Pagination,
  PaginationValidation,
  QueryInputIssue,
  Sort,
  SortOrder,
  SortValidation,
} from './query-types';

const DEFAULT_OFFSET = 0;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

type IntegerParse =
  | { readonly ok: true; readonly value: number }
  | { readonly ok: false; readonly reason: 'invalid_format' | 'out_of_range' };

function parseInteger(value: unknown, fallback: number): IntegerParse {
  if (value === undefined) return { ok: true, value: fallback };

  let parsed: number;
  if (typeof value === 'number') {
    parsed = value;
  } else if (typeof value === 'string' && /^\d+$/.test(value)) {
    parsed = Number(value);
  } else {
    return { ok: false, reason: 'invalid_format' };
  }

  if (!Number.isSafeInteger(parsed)) return { ok: false, reason: 'out_of_range' };
  return { ok: true, value: parsed };
}

export function validatePagination(input: {
  readonly offset?: unknown;
  readonly limit?: unknown;
} = {}): PaginationValidation {
  const offset = parseInteger(input.offset, DEFAULT_OFFSET);
  if (!offset.ok) {
    return {
      ok: false,
      issue: { parameter: 'offset', reason: offset.reason },
    };
  }
  if (offset.value < 0) {
    return {
      ok: false,
      issue: { parameter: 'offset', reason: 'out_of_range' },
    };
  }

  const limit = parseInteger(input.limit, DEFAULT_LIMIT);
  if (!limit.ok) {
    return {
      ok: false,
      issue: { parameter: 'limit', reason: limit.reason },
    };
  }
  if (limit.value < 1 || limit.value > MAX_LIMIT) {
    return {
      ok: false,
      issue: { parameter: 'limit', reason: 'out_of_range' },
    };
  }

  return { ok: true, value: { offset: offset.value, limit: limit.value } };
}

export function validateSort<TSort extends string>(input: {
  readonly sortBy?: unknown;
  readonly sortOrder?: unknown;
  readonly allowed: readonly TSort[];
  readonly defaultBy: TSort;
  readonly defaultOrder: SortOrder;
}): SortValidation<TSort> {
  const sortBy = input.sortBy ?? input.defaultBy;
  if (typeof sortBy !== 'string') {
    return { ok: false, issue: invalidSortIssue('sortBy') };
  }
  if (!input.allowed.includes(sortBy as TSort)) {
    return { ok: false, issue: invalidSortIssue('sortBy') };
  }

  const sortOrder = input.sortOrder ?? input.defaultOrder;
  if (sortOrder !== 'asc' && sortOrder !== 'desc') {
    return { ok: false, issue: invalidSortIssue('sortOrder') };
  }

  return {
    ok: true,
    value: { sortBy: sortBy as TSort, sortOrder },
  };
}

function invalidSortIssue(parameter: QueryInputIssue['parameter']): QueryInputIssue {
  return { parameter, reason: 'unsupported_value' };
}

export type { Pagination, Sort };
