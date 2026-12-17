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
