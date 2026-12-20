import type { CategoryCount } from '@/entities/common';

export type RawSearchParams = Record<string, string | string[] | undefined>;
export type ListQuery = Readonly<{
  search?: string;
  sort?: string;
  page?: number;
  view?: 'table';
  series?: string;
  selections: Readonly<Record<string, readonly string[]>>;
}>;
export type QueryConfig = Readonly<{
  groups: Readonly<Record<string, readonly CategoryCount[]>>;
  sorts: Readonly<Record<string, string>>;
  single?: readonly string[];
  ignorePage?: boolean;
  legacyNameGroups?: readonly string[];
}>;

export type ListSelectionApiParameters = Readonly<Record<string, string>>;
export type ApiSortValue = Readonly<{ by: string; order?: "asc" | "desc" }>;
export type ApiListQueryMapping = Readonly<{
  selectionParameters: ListSelectionApiParameters;
  searchParameter?: string;
  sortByParameter?: string;
  sortOrderParameter?: string;
  sortValues?: Readonly<Record<string, ApiSortValue>>;
}>;

export function parseListQuery(raw: RawSearchParams, config: QueryConfig): ListQuery {
  const first = (key: string) => {
    const value = raw[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const selections: Record<string, readonly string[]> = {};
  const legacyNameGroups = new Set(config.legacyNameGroups ?? []);
  for (const [key, options] of Object.entries(config.groups)) {
    const value = raw[key];
    const values = typeof value === 'string' ? [value] : value ?? [];
    const allowed = new Set(options.map((option) => option.id));
    const mapped = values.flatMap((item) => {
      if (allowed.has(item)) return [item];
      if (!legacyNameGroups.has(key)) return [];
      const matches = options.filter((option) => option.name === item);
      return matches.length === 1 ? [matches[0]!.id] : [];
    });
    selections[key] = [...new Set(mapped)];
  }
  const series = selections.series?.[0];
  if (series) selections.series = [series];
  const pageValue = first('page');
  const page = pageValue && /^[1-9]\d*$/.test(pageValue) ? Number(pageValue) : 1;
  const sort = first('sort');
  const view = first('view') === 'table' ? 'table' : undefined;
  return {
    search: first('search')?.trim() || undefined,
    sort: sort && Object.hasOwn(config.sorts, sort) ? sort : undefined,
    page: config.ignorePage ? undefined : Number.isSafeInteger(page) ? page : 1,
    view,
    series,
    selections,
  };
}

/** Maps validated URL selections to repeated API query parameters (same-facet OR, cross-facet AND). */
export function mapListSelectionsToApiParams(
  selections: ListQuery['selections'],
  parameterBySelection: ListSelectionApiParameters,
): URLSearchParams {
  const params = new URLSearchParams();
  for (const [selection, values] of Object.entries(selections)) {
    const parameter = parameterBySelection[selection];
    if (!parameter) continue;
    for (const value of values) params.append(parameter, value);
  }
  return params;
}

export function mapListQueryToApiParams(query: ListQuery, mapping: ApiListQueryMapping): URLSearchParams {
  const params = mapListSelectionsToApiParams(query.selections, mapping.selectionParameters);
  if (query.search && mapping.searchParameter) params.set(mapping.searchParameter, query.search);
  const sort = query.sort ? mapping.sortValues?.[query.sort] : undefined;
  if (sort && mapping.sortByParameter) params.set(mapping.sortByParameter, sort.by);
  if (sort?.order && mapping.sortOrderParameter) params.set(mapping.sortOrderParameter, sort.order);
  return params;
}

export function serializeListQuery(query: ListQuery, includePage = true): string {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  for (const [key, values] of Object.entries(query.selections)) {
    for (const value of values) params.append(key, value);
  }
  if (query.sort) params.set('sort', query.sort);
  if (query.view) params.set('view', query.view);
  if (includePage && query.page && query.page > 1) params.set('page', String(query.page));
  const result = params.toString();
  return result ? `?${result}` : '';
}
