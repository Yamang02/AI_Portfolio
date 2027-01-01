import { describe, expect, it, vi } from 'vitest';
import {
  createListRequestCounter,
  fetchClampedListPage,
  fetchCompleteList,
  fetchCumulativeList,
  fetchListMetadata,
  paginateCumulative,
  paginatePage,
} from './index';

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

  const fetchRows = (total: number, counters?: { readonly totals?: readonly number[] }) => {
    let call = 0;
    return async ({ offset, limit }: { readonly offset: number; readonly limit: number }) => {
      const currentTotal = counters?.totals?.[call] ?? total;
      call += 1;
      return {
        items: Array.from({ length: Math.min(limit, Math.max(currentTotal - offset, 0)) }, (_, index) => offset + index),
        total: currentTotal,
        offset,
        limit,
        categoryCounts: { type: [] },
      };
    };
  };

  it('clamps a large page from the first total and asserts data request and row counts', async () => {
    const requestCounter = createListRequestCounter();
    const result = await fetchClampedListPage({ fetchPage: fetchRows(38), page: 100000, pageSize: 12, requestCounter });
    expect(result).toMatchObject({ page: 4, pageCount: 4, total: 38, items: [36, 37] });
    expect(requestCounter).toMatchObject({ dataRequests: 2, dataRows: 14, metadataRequests: 0 });
  });

  it('builds a bounded cumulative range in at most ten calls', async () => {
    const result = await fetchCumulativeList({ fetchPage: fetchRows(250), page: 10, pageSize: 24 });
    expect(result).toMatchObject({ page: 10, pageCount: 11, total: 250 });
    expect(result.items).toHaveLength(240);
    expect(result.requestCounter).toMatchObject({ dataRequests: 3, dataRows: 240 });
  });

  it('reads a complete 1000-row list within ten requests and errors instead of truncating above the cap', async () => {
    const complete = await fetchCompleteList({ fetchPage: fetchRows(1000) });
    expect(complete.items).toHaveLength(1000);
    expect(complete.requestCounter).toMatchObject({ dataRequests: 10, dataRows: 1000 });

    const counter = createListRequestCounter();
    await expect(fetchCompleteList({ fetchPage: fetchRows(1001), requestCounter: counter }))
      .rejects.toMatchObject({ code: 'ROW_CAP_EXCEEDED' });
    expect(counter.dataRequests).toBe(1);
  });

  it('reuses an unfiltered first response and limits metadata to one limit=1 request', async () => {
    const first = await fetchRows(3)({ offset: 0, limit: 3 });
    const requestCounter = createListRequestCounter();
    const reused = await fetchListMetadata({
      fetchPage: async () => { throw new Error('unfiltered metadata should reuse the first response'); },
      firstResponse: first,
      unfiltered: true,
      requestCounter,
    });
    expect(reused).toBe(first);
    expect(requestCounter.metadataRequests).toBe(0);

    const requests: Array<{ readonly offset: number; readonly limit: number }> = [];
    const fetchPage = async (request: { readonly offset: number; readonly limit: number }) => {
      requests.push(request);
      return fetchRows(3)(request);
    };
    await fetchListMetadata({ fetchPage, unfiltered: false, requestCounter });
    expect(requests).toEqual([{ offset: 0, limit: 1 }]);
    expect(requestCounter.metadataRequests).toBe(1);
    await expect(fetchListMetadata({ fetchPage, unfiltered: false, requestCounter }))
      .rejects.toMatchObject({ code: 'METADATA_CAP_EXCEEDED' });
  });

  it('repairs pages cached at different moments with one uncached pass', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const stale = fetchRows(69);
    const current = fetchRows(86);
    const fetchPage = vi.fn(async (request: { readonly offset: number; readonly limit: number }, freshness: string) =>
      (freshness === 'cached' && request.offset === 0 ? stale : current)(request));
    const result = await fetchClampedListPage({ fetchPage, page: 6, pageSize: 12 });
    expect(result).toMatchObject({ page: 6, pageCount: 8, total: 86 });
    expect(result.items).toHaveLength(12);
    expect(fetchPage.mock.calls.map(([, freshness]) => freshness)).toEqual(['cached', 'cached', 'latest', 'latest']);
    expect(warn).toHaveBeenCalledTimes(1);

    const complete = vi.fn(async (request: { readonly offset: number; readonly limit: number }, freshness: string) =>
      fetchRows(freshness === 'cached' && request.offset === 0 ? 150 : 151)(request));
    expect((await fetchCompleteList({ fetchPage: complete })).items).toHaveLength(151);
    expect((await fetchCumulativeList({ fetchPage: complete, page: 6, pageSize: 24 })).total).toBe(151);
    warn.mockRestore();
  });

  it('returns controlled errors for zero/overflow pages, partial responses, changing totals and request caps', async () => {
    const untouched = vi.fn(fetchRows(20));
    await expect(fetchClampedListPage({ fetchPage: untouched, page: 0, pageSize: 12 }))
      .rejects.toMatchObject({ code: 'INVALID_PAGE' });
    await expect(fetchClampedListPage({ fetchPage: untouched, page: Number.MAX_SAFE_INTEGER + 1, pageSize: 12 }))
      .rejects.toMatchObject({ code: 'INVALID_PAGE' });
    await expect(fetchClampedListPage({ fetchPage: untouched, page: 1, pageSize: 101 }))
      .rejects.toMatchObject({ code: 'INVALID_PAGE_SIZE' });
    expect(untouched).not.toHaveBeenCalled();

    await expect(fetchClampedListPage({
      fetchPage: async (request) => ({ ...await fetchRows(20)(request), items: [1] }),
      page: 1,
      pageSize: 12,
    })).rejects.toMatchObject({ code: 'PARTIAL_RESPONSE' });

    await expect(fetchClampedListPage({ fetchPage: fetchRows(50, { totals: [50, 51, 51, 52] }), page: 2, pageSize: 12 }))
      .rejects.toMatchObject({ code: 'TOTAL_CHANGED' });

    await expect(fetchCompleteList({ fetchPage: fetchRows(250), budget: { maxDataRequests: 1 } }))
      .rejects.toMatchObject({ code: 'REQUEST_CAP_EXCEEDED' });
    await expect(fetchCumulativeList({ fetchPage: fetchRows(1001), page: 100000, pageSize: 24 }))
      .rejects.toMatchObject({ code: 'ROW_CAP_EXCEEDED' });
  });
});
