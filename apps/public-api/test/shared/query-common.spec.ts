import { PgDialect } from 'drizzle-orm/pg-core';
import {
  createFacetPredicatePlan,
  mapContentReference,
  mapNamedReference,
  mapPartialDate,
  mapPerformance,
  mapPeriod,
  mapPublication,
  notDeleted,
  publicAssetPredicate,
  publicSessionPredicate,
  publishedPredicate,
  validatePagination,
  validateSort,
} from '../../src/shared/application/query';
import {
  activity,
  asset,
  organization,
  assetReference,
  performedSession,
  project,
  teaching,
} from '../../src/database/schema';

describe('shared query predicates', () => {
  const dialect = new PgDialect();

  it('requires published status, keeps legacy unknown publication dates and excludes future ones', () => {
    const query = dialect.sqlToQuery(publishedPredicate(project));

    expect(query.sql).toContain('publication_status');
    expect(query.sql).toContain('"published_at" IS NULL OR');
    expect(query.sql).toContain('"published_at" <= now()');
    expect(query.sql).toContain('"deleted_at" IS NULL');
    expect(query.params).toEqual(['published']);
  });

  it('excludes soft-deleted classification and organization rows', () => {
    expect(dialect.sqlToQuery(notDeleted(organization)).sql).toContain('"deleted_at" IS NULL');
  });

  it('requires a public reference and an active deliverable asset', () => {
    const query = dialect.sqlToQuery(publicAssetPredicate(assetReference, asset));

    expect(query.sql).toContain('is_public');
    expect(query.sql).toContain('state');
    expect(query.sql).toContain('is_publicly_deliverable');
    expect(query.sql).toContain('"deleted_at" IS NULL');
    expect(query.params).toEqual([true, 'active', true]);
  });

  it('requires both a public session and a published parent', () => {
    const query = dialect.sqlToQuery(publicSessionPredicate(performedSession, teaching));

    expect(query.sql).toContain('is_public');
    expect(query.sql).toContain('publication_status');
    expect(query.sql).toContain('"published_at" <= now()');
    expect(query.sql).toContain('"deleted_at" IS NULL');
    expect(query.params).toEqual([true, 'published']);
  });

  it('uses the same published predicate for activities', () => {
    expect(dialect.sqlToQuery(publishedPredicate(activity)).sql).toContain('publication_status');
  });
});

describe('shared query validation and mapping', () => {
  it('omits unknown publication dates and preserves actual publication instants', () => {
    expect(mapPublication(null)).toEqual({});
    expect(mapPublication(new Date('2024-05-01T21:30:00+09:00')))
      .toEqual({ publishedAt: '2024-05-01T12:30:00.000Z' });
  });

  it('validates pagination defaults, bounds, and integer forms', () => {
    expect(validatePagination()).toEqual({ ok: true, value: { offset: 0, limit: 20 } });
    expect(validatePagination({ offset: '30', limit: 100 }))
      .toEqual({ ok: true, value: { offset: 30, limit: 100 } });
    expect(validatePagination({ offset: '-1' })).toMatchObject({
      ok: false,
      issue: { parameter: 'offset', reason: 'invalid_format' },
    });
    expect(validatePagination({ limit: 101 })).toMatchObject({
      ok: false,
      issue: { parameter: 'limit', reason: 'out_of_range' },
    });
  });

  it('accepts only explicitly allowed sort values', () => {
    const allowed = ['order', 'publishedAt'] as const;
    expect(validateSort({ allowed, defaultBy: 'order', defaultOrder: 'asc' }))
      .toEqual({ ok: true, value: { sortBy: 'order', sortOrder: 'asc' } });
    expect(validateSort({
      allowed,
      defaultBy: 'order',
      defaultOrder: 'asc',
      sortBy: 'publishedAt',
      sortOrder: 'desc',
    })).toEqual({ ok: true, value: { sortBy: 'publishedAt', sortOrder: 'desc' } });
    expect(validateSort({
      allowed,
      defaultBy: 'order',
      defaultOrder: 'asc',
      sortBy: 'title',
    })).toMatchObject({ ok: false, issue: { parameter: 'sortBy' } });
  });

  it('models OR within a facet, AND between facets, and removes the counted facet', () => {
    const selections = {
      type: ['article', 'essay'],
      year: ['2026'],
      technology: [],
    } as const;

    expect(createFacetPredicatePlan(selections)).toEqual({
      operator: 'AND',
      clauses: [
        { facet: 'type', operator: 'OR', values: ['article', 'essay'] },
        { facet: 'year', operator: 'OR', values: ['2026'] },
      ],
    });
    expect(createFacetPredicatePlan(selections, 'year')).toEqual({
      operator: 'AND',
      clauses: [{ facet: 'type', operator: 'OR', values: ['article', 'essay'] }],
    });
  });

  it('maps partial dates without promoting precision or inventing values', () => {
    expect(mapPartialDate('2024-01-01', 'year'))
      .toEqual({ value: '2024', precision: 'year' });
    expect(mapPartialDate('2024-06-01', 'month'))
      .toEqual({ value: '2024-06', precision: 'month' });
    expect(mapPartialDate('2024-06-17', 'day'))
      .toEqual({ value: '2024-06-17', precision: 'day' });
    expect(mapPartialDate(null, null)).toBeUndefined();
    expect(mapPeriod({
      startDate: null,
      startDatePrecision: null,
      endDate: '2024-01-01',
      endDatePrecision: 'year',
      isEndDateUndetermined: false,
    })).toEqual({ end: { value: '2024', precision: 'year' } });
    expect(mapPeriod({
      startDate: null,
      startDatePrecision: null,
      endDate: null,
      endDatePrecision: null,
      isEndDateUndetermined: false,
    })).toBeUndefined();
  });

  it('maps stable references and keeps database NULL distinct from numeric zero', () => {
    expect(mapNamedReference(27, 'Example')).toEqual({ id: '27', name: 'Example' });
    expect(mapContentReference('evt_123', 'Conference')).toEqual({
      publicId: 'evt_123',
      title: 'Conference',
    });
    expect(mapNamedReference(null, 'Example')).toBeUndefined();
    expect(mapContentReference(null, 'Conference')).toBeUndefined();
    expect(mapPerformance(null, null)).toBeUndefined();
    expect(mapPerformance(0, 0)).toEqual({ count: 0, hours: 0 });
    expect(mapPerformance(null, 90)).toEqual({ hours: 1.5 });
  });
});
