import { describe, expect, it } from 'vitest';
import { mapListQueryToApiParams, mapListSelectionsToApiParams, parseListQuery, serializeListQuery } from './query';

const config = {
  groups: {
    type: [{ id: 'note', name: '메모', count: 1 }, { id: 'essay', name: '수필', count: 0 }],
    series: [{ id: 'one', name: '첫 연재', count: 1 }, { id: 'two', name: '두 연재', count: 1 }],
  },
  sorts: { recent: '최근', oldest: '오래된' },
};

describe('list query', () => {
  it('round trips valid conditions and the cumulative page', () => {
    const query = parseListQuery({ search: ' 기록 ', type: ['note', 'essay'], series: 'one',
      sort: 'oldest', page: '2' }, config);
    expect(serializeListQuery(query)).toBe('?search=%EA%B8%B0%EB%A1%9D&type=note&type=essay&series=one&sort=oldest&page=2');
    expect(query).toMatchObject({ search: '기록', page: 2, series: 'one' });
  });
  it('ignores invalid values and limits series to one', () => {
    const query = parseListQuery({ type: ['missing', 'note', 'note'], series: ['two', 'one'],
      sort: 'bad', page: '2.5' }, config);
    expect(query).toMatchObject({ page: 1, sort: undefined, series: 'two', selections: {
      type: ['note'], series: ['two'],
    } });
    expect(serializeListQuery(query)).toBe('?type=note&series=two');
    expect(parseListQuery({ page: '999999999999999999999' }, config).page).toBe(1);
  });
  it('maps only unique legacy names to IDs and preserves unknown or ambiguous names as ignored filters', () => {
    const legacyConfig = {
      groups: {
        organization: [
          { id: '17', name: 'Unique Center', count: 2 },
          { id: '18', name: 'Same Name', count: 1 },
          { id: '19', name: 'Same Name', count: 1 },
        ],
      },
      sorts: {},
      legacyNameGroups: ['organization'],
    } as const;
    const query = parseListQuery({ organization: ['Unique Center', 'Same Name', 'Missing'] }, legacyConfig);
    expect(query.selections.organization).toEqual(['17']);
    expect(serializeListQuery(query)).toBe('?organization=17');
  });
  it('maps validated selections to repeated API parameters', () => {
    const query = parseListQuery({ type: ['note', 'essay'], tag: ['4', '5'] }, {
      groups: { type: config.groups.type, tag: [{ id: '4', name: 'One', count: 1 }, { id: '5', name: 'Two', count: 1 }] },
      sorts: {},
    });
    const params = mapListSelectionsToApiParams(query.selections, { type: 'types', tag: 'tagIds' });
    expect(params.getAll('types')).toEqual(['note', 'essay']);
    expect(params.getAll('tagIds')).toEqual(['4', '5']);
    expect(params.toString()).toBe('types=note&types=essay&tagIds=4&tagIds=5');
  });
  it('maps search and allowlisted sort values without sending the Web page number', () => {
    const query = parseListQuery({ search: 'term', type: 'note', sort: 'recent', page: '3' }, {
      groups: { type: config.groups.type },
      sorts: { recent: '최근' },
    });
    const params = mapListQueryToApiParams(query, {
      selectionParameters: { type: 'types' },
      searchParameter: 'search',
      sortByParameter: 'sortBy',
      sortOrderParameter: 'sortOrder',
      sortValues: { recent: { by: 'publishedAt', order: 'desc' } },
    });
    expect(params.toString()).toBe('types=note&search=term&sortBy=publishedAt&sortOrder=desc');
    expect(params.has('page')).toBe(false);
  });
  it('ignores page for all-results lists and omits it from query serialization', () => {
    const query = parseListQuery({ page: '2' }, { ...config, ignorePage: true });
    expect(query.page).toBeUndefined();
    expect(serializeListQuery({ ...query, page: 2 }, false)).toBe('');
  });
});
