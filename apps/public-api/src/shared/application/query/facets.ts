import type {
  FacetPredicateGroup,
  FacetPredicatePlan,
  FacetSelections,
} from './query-types';

export function createFacetPredicatePlan<TFacet extends string>(
  selections: FacetSelections<TFacet>,
  excludingFacet?: TFacet,
): FacetPredicatePlan<TFacet> {
  const clauses: FacetPredicateGroup<TFacet>[] = [];

  for (const facet of Object.keys(selections) as TFacet[]) {
    if (facet === excludingFacet) continue;
    const values = selections[facet];
    if (!values || values.length === 0) continue;
    clauses.push({ facet, operator: 'OR', values: [...values] });
  }

  return { operator: 'AND', clauses };
}
