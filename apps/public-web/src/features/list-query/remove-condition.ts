import type { ListQuery } from './query';

export function removeConditionById(query: ListQuery, id: string): ListQuery | undefined {
  const separator = id.indexOf(':');
  if (separator < 1) return undefined;

  const groupKey = id.slice(0, separator);
  const valueId = id.slice(separator + 1);
  return {
    ...query,
    selections: {
      ...query.selections,
      [groupKey]: (query.selections[groupKey] ?? []).filter((value) => value !== valueId),
    },
  };
}
