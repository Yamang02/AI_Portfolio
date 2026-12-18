import { describe, expect, it } from 'vitest';
import { paginateCumulative, paginatePage } from './index';

describe('list pagination helpers', () => {
  const values = Array.from({ length: 25 }, (_, index) => index + 1);
  it('returns cumulative ranges', () => {
    expect(paginateCumulative(values, 1, 24)).toHaveLength(24);
    expect(paginateCumulative(values, 2, 24)).toEqual(values);
  });
  it('returns and clamps one-page ranges', () => {
    expect(paginatePage(values, 2, 12)).toEqual({ items: values.slice(12, 24), page: 2, pageCount: 3 });
    expect(paginatePage(values, 99, 12)).toEqual({ items: [25], page: 3, pageCount: 3 });
    expect(paginatePage([], 99, 12)).toEqual({ items: [], page: 1, pageCount: 0 });
  });
});
