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
}>;

export function parseListQuery(raw: RawSearchParams, config: QueryConfig): ListQuery {
  const first = (key: string) => {
    const value = raw[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const selections: Record<string, readonly string[]> = {};
  for (const [key, options] of Object.entries(config.groups)) {
    const value = raw[key];
    const values = typeof value === 'string' ? [value] : value ?? [];
    const allowed = new Set(options.map((option) => option.id));
    selections[key] = [...new Set(values.filter((item) => allowed.has(item)))];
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
