export function matches(selected: readonly string[] | undefined, values: readonly string[]): boolean {
  return !selected?.length || selected.some((value) => values.includes(value));
}

export function searchMatches(search: string | undefined, values: readonly (string | undefined)[]): boolean {
  const term = search?.trim().toLocaleLowerCase();
  return !term || values.some((value) => value?.toLocaleLowerCase().includes(term));
}

function safePage(page: number | undefined): number {
  return page !== undefined && Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function paginateCumulative<T>(items: readonly T[], page: number | undefined, pageSize: number): readonly T[] {
  return items.slice(0, safePage(page) * pageSize);
}

export function paginatePage<T>(items: readonly T[], page: number | undefined, pageSize: number) {
  const pageCount = Math.ceil(items.length / pageSize);
  const currentPage = Math.min(safePage(page), Math.max(pageCount, 1));
  const start = (currentPage - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), page: currentPage, pageCount };
}

export function counts<T>(
  options: readonly { readonly id: string; readonly name: string }[],
  items: readonly T[],
  values: (item: T) => readonly string[],
) {
  return options.map((option) => ({
    ...option,
    count: items.filter((item) => values(item).includes(option.id)).length,
  }));
}

export const MAX_LIST_DATA_REQUESTS = 10;
export const MAX_LIST_ROWS = 1000;
export const MAX_API_LIST_LIMIT = 100;

export type ApiListPage<TItem> = Readonly<{
  items: readonly TItem[];
  total: number;
  offset: number;
  limit: number;
  categoryCounts: Readonly<Record<string, readonly unknown[]>>;
}>;

export type ListRequestCounter = {
  dataRequests: number;
  dataRows: number;
  metadataRequests: number;
};

export function createListRequestCounter(): ListRequestCounter {
  return { dataRequests: 0, dataRows: 0, metadataRequests: 0 };
}

export type ListQueryErrorCode =
  | "INVALID_PAGE"
  | "INVALID_PAGE_SIZE"
  | "INVALID_RESPONSE"
  | "PARTIAL_RESPONSE"
  | "TOTAL_CHANGED"
  | "REQUEST_CAP_EXCEEDED"
  | "ROW_CAP_EXCEEDED"
  | "METADATA_CAP_EXCEEDED";

export class ListQueryError extends Error {
  constructor(readonly code: ListQueryErrorCode, message: string) {
    super(message);
    this.name = "ListQueryError";
  }
}

export type ApiListRequest = Readonly<{ offset: number; limit: number }>;
/** `latest` asks the adapter to skip its cache; the list readers use it only to repair an inconsistent read. */
export type ListFreshness = "cached" | "latest";
export type FetchApiListPage<TItem> = (request: ApiListRequest, freshness: ListFreshness) => Promise<ApiListPage<TItem>>;

export type ListBudget = Readonly<{
  maxDataRequests?: number;
  maxRows?: number;
}>;

export type BoundedListResult<TItem> = Readonly<{
  items: readonly TItem[];
  total: number;
  page: number;
  pageCount: number;
  categoryCounts: Readonly<Record<string, readonly unknown[]>>;
  requestCounter: ListRequestCounter;
}>;

function checkedPage(page: number): number {
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new ListQueryError("INVALID_PAGE", "Page must be a positive safe integer.");
  }
  return page;
}

function checkedPageSize(pageSize: number): number {
  if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > MAX_API_LIST_LIMIT) {
    throw new ListQueryError("INVALID_PAGE_SIZE", `Page size must be between 1 and ${MAX_API_LIST_LIMIT}.`);
  }
  return pageSize;
}

function checkedBudget(budget: ListBudget): Required<ListBudget> {
  const maxDataRequests = budget.maxDataRequests ?? MAX_LIST_DATA_REQUESTS;
  const maxRows = budget.maxRows ?? MAX_LIST_ROWS;
  if (!Number.isSafeInteger(maxDataRequests) || maxDataRequests < 1 || maxDataRequests > MAX_LIST_DATA_REQUESTS ||
      !Number.isSafeInteger(maxRows) || maxRows < 1 || maxRows > MAX_LIST_ROWS) {
    throw new RangeError("List budgets may only lower the configured maximums.");
  }
  return { maxDataRequests, maxRows };
}

function validateListPage<TItem>(response: ApiListPage<TItem>, request: ApiListRequest): void {
  if (!Number.isSafeInteger(response.total) || response.total < 0 ||
      response.offset !== request.offset || response.limit !== request.limit ||
      !Array.isArray(response.items) || response.items.length > request.limit) {
    throw new ListQueryError("INVALID_RESPONSE", "The list response did not match its requested range.");
  }
  const expected = Math.min(request.limit, Math.max(response.total - request.offset, 0));
  if (response.items.length !== expected) {
    throw new ListQueryError("PARTIAL_RESPONSE", "The list response did not contain the expected rows.");
  }
}

async function requestListPage<TItem>(
  fetchPage: FetchApiListPage<TItem>,
  request: ApiListRequest,
  counter: ListRequestCounter,
  budget: Required<ListBudget>,
  freshness: ListFreshness,
): Promise<ApiListPage<TItem>> {
  if (counter.dataRequests >= budget.maxDataRequests) {
    throw new ListQueryError("REQUEST_CAP_EXCEEDED", "The list request budget was exceeded.");
  }
  counter.dataRequests += 1;
  const response = await fetchPage(request, freshness);
  validateListPage(response, request);
  counter.dataRows += response.items.length;
  if (counter.dataRows > budget.maxRows) {
    throw new ListQueryError("ROW_CAP_EXCEEDED", "The list row budget was exceeded.");
  }
  return response;
}

function assertStableTotal<TItem>(first: ApiListPage<TItem>, next: ApiListPage<TItem>): void {
  if (next.total !== first.total) {
    throw new ListQueryError("TOTAL_CHANGED", "The list total changed while pages were being read.");
  }
}

/**
 * Each page is cached on its own, so pages read together can come from different moments (a scheduled publication, a
 * lost invalidation). One uncached pass settles that; a list that still changes underneath stays a controlled error.
 */
async function readConsistently<TResult>(read: (freshness: ListFreshness) => Promise<TResult>): Promise<TResult> {
  try {
    return await read("cached");
  } catch (error) {
    if (!(error instanceof ListQueryError) || (error.code !== "TOTAL_CHANGED" && error.code !== "PARTIAL_RESPONSE")) throw error;
    console.warn(JSON.stringify({ event: "list_read_inconsistent", code: error.code }));
    return read("latest");
  }
}

export async function fetchClampedListPage<TItem>(options: Readonly<{
  fetchPage: FetchApiListPage<TItem>;
  page: number;
  pageSize: number;
  requestCounter?: ListRequestCounter;
  budget?: ListBudget;
}>): Promise<BoundedListResult<TItem>> {
  const requestedPage = checkedPage(options.page);
  const pageSize = checkedPageSize(options.pageSize);
  const requestCounter = options.requestCounter ?? createListRequestCounter();
  const budget = checkedBudget(options.budget ?? {});
  return readConsistently(async (freshness) => {
    const first = await requestListPage(options.fetchPage, { offset: 0, limit: pageSize }, requestCounter, budget, freshness);
    const pageCount = Math.ceil(first.total / pageSize);
    const page = pageCount === 0 ? 1 : Math.min(requestedPage, pageCount);
    const offset = (page - 1) * pageSize;
    if (!Number.isSafeInteger(offset)) {
      throw new ListQueryError("INVALID_PAGE", "The requested page offset is not a safe integer.");
    }
    const selected = page === 1
      ? first
      : await requestListPage(options.fetchPage, { offset, limit: pageSize }, requestCounter, budget, freshness);
    if (selected !== first) assertStableTotal(first, selected);
    return {
      items: selected.items,
      total: first.total,
      page,
      pageCount,
      categoryCounts: first.categoryCounts,
      requestCounter,
    };
  });
}

export async function fetchCumulativeList<TItem>(options: Readonly<{
  fetchPage: FetchApiListPage<TItem>;
  page: number;
  pageSize: number;
  requestCounter?: ListRequestCounter;
  budget?: ListBudget;
}>): Promise<BoundedListResult<TItem>> {
  const requestedPage = checkedPage(options.page);
  const pageSize = checkedPageSize(options.pageSize);
  const requestCounter = options.requestCounter ?? createListRequestCounter();
  const budget = checkedBudget(options.budget ?? {});
  return readConsistently(async (freshness) => {
    const first = await requestListPage(options.fetchPage, {
      offset: 0,
      limit: MAX_API_LIST_LIMIT,
    }, requestCounter, budget, freshness);
    const pageCount = Math.ceil(first.total / pageSize);
    const page = pageCount === 0 ? 1 : Math.min(requestedPage, pageCount);
    const rowsNeeded = pageCount === 0 ? 0 : Math.min(first.total, page * pageSize);
    if (!Number.isSafeInteger(rowsNeeded)) {
      throw new ListQueryError("INVALID_PAGE", "The requested cumulative range is not a safe integer.");
    }
    if (rowsNeeded > budget.maxRows) {
      throw new ListQueryError("ROW_CAP_EXCEEDED", "The requested cumulative list exceeds the row budget.");
    }

    const items = [...first.items.slice(0, rowsNeeded)];
    for (let offset = first.limit; offset < rowsNeeded; offset += MAX_API_LIST_LIMIT) {
      const limit = Math.min(MAX_API_LIST_LIMIT, rowsNeeded - offset);
      const next = await requestListPage(options.fetchPage, { offset, limit }, requestCounter, budget, freshness);
      assertStableTotal(first, next);
      items.push(...next.items);
    }
    return {
      items,
      total: first.total,
      page,
      pageCount,
      categoryCounts: first.categoryCounts,
      requestCounter,
    };
  });
}

export async function fetchCompleteList<TItem>(options: Readonly<{
  fetchPage: FetchApiListPage<TItem>;
  requestCounter?: ListRequestCounter;
  budget?: ListBudget;
}>): Promise<Readonly<{
  items: readonly TItem[];
  total: number;
  categoryCounts: Readonly<Record<string, readonly unknown[]>>;
  requestCounter: ListRequestCounter;
}>> {
  const requestCounter = options.requestCounter ?? createListRequestCounter();
  const budget = checkedBudget(options.budget ?? {});
  return readConsistently(async (freshness) => {
    const first = await requestListPage(options.fetchPage, {
      offset: 0,
      limit: MAX_API_LIST_LIMIT,
    }, requestCounter, budget, freshness);
    if (first.total > budget.maxRows) {
      throw new ListQueryError("ROW_CAP_EXCEEDED", "The complete list exceeds the row budget.");
    }
    const items = [...first.items];
    for (let offset = first.limit; offset < first.total; offset += MAX_API_LIST_LIMIT) {
      const limit = Math.min(MAX_API_LIST_LIMIT, first.total - offset);
      const next = await requestListPage(options.fetchPage, { offset, limit }, requestCounter, budget, freshness);
      assertStableTotal(first, next);
      items.push(...next.items);
    }
    return { items, total: first.total, categoryCounts: first.categoryCounts, requestCounter };
  });
}

export async function fetchListMetadata<TItem>(options: Readonly<{
  fetchPage: FetchApiListPage<TItem>;
  firstResponse?: ApiListPage<TItem>;
  unfiltered: boolean;
  requestCounter: ListRequestCounter;
}>): Promise<ApiListPage<TItem>> {
  if (options.unfiltered && options.firstResponse) return options.firstResponse;
  if (options.requestCounter.metadataRequests >= 1) {
    throw new ListQueryError("METADATA_CAP_EXCEEDED", "List metadata may only be requested once.");
  }
  options.requestCounter.metadataRequests += 1;
  const response = await options.fetchPage({ offset: 0, limit: 1 }, "cached");
  validateListPage(response, { offset: 0, limit: 1 });
  return response;
}
