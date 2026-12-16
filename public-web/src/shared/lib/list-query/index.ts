export function matches(selected: readonly string[] | undefined, values: readonly string[]): boolean {
  return !selected?.length || selected.some((value) => values.includes(value));
}

export function searchMatches(search: string | undefined, values: readonly (string | undefined)[]): boolean {
  const term = search?.trim().toLocaleLowerCase();
  return !term || values.some((value) => value?.toLocaleLowerCase().includes(term));
}

export function paginate<T>(items: readonly T[], page: number | undefined, pageSize: number): readonly T[] {
  const safePage = page !== undefined && Number.isSafeInteger(page) && page > 0 ? page : 1;
  return items.slice(0, safePage * pageSize);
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
