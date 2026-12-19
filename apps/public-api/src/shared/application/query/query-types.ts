export type DatePrecision = 'year' | 'month' | 'day';
export type SortOrder = 'asc' | 'desc';

export interface PartialDate {
  readonly value: string;
  readonly precision: DatePrecision;
}

export interface Period {
  readonly start?: PartialDate;
  readonly end?: PartialDate;
  readonly ongoing?: boolean;
}

export interface NamedReference {
  readonly id: string;
  readonly name: string;
}

export interface ContentReference {
  readonly publicId: string;
  readonly title: string;
}

export interface Performance {
  readonly count?: number;
  readonly hours?: number;
}

export interface Pagination {
  readonly offset: number;
  readonly limit: number;
}

export interface Sort<TSort extends string = string> {
  readonly sortBy: TSort;
  readonly sortOrder: SortOrder;
}

export type QueryInputParameter = 'offset' | 'limit' | 'sortBy' | 'sortOrder';

export interface QueryInputIssue {
  readonly parameter: QueryInputParameter;
  readonly reason: 'invalid_format' | 'out_of_range' | 'unsupported_value';
}

export type PaginationValidation =
  | { readonly ok: true; readonly value: Pagination }
  | { readonly ok: false; readonly issue: QueryInputIssue };

export type SortValidation<TSort extends string> =
  | { readonly ok: true; readonly value: Sort<TSort> }
  | { readonly ok: false; readonly issue: QueryInputIssue };

export type FacetSelections<TFacet extends string> = Readonly<
  Partial<Record<TFacet, readonly string[]>>
>;

export interface FacetPredicateGroup<TFacet extends string> {
  readonly facet: TFacet;
  readonly operator: 'OR';
  readonly values: readonly string[];
}

export interface FacetPredicatePlan<TFacet extends string> {
  readonly operator: 'AND';
  readonly clauses: readonly FacetPredicateGroup<TFacet>[];
}
