import { describe, expect, it } from 'vitest';
import { parseListQuery, serializeListQuery } from './query';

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
  it('ignores page for all-results lists and omits it from query serialization', () => {
    const query = parseListQuery({ page: '2' }, { ...config, ignorePage: true });
    expect(query.page).toBeUndefined();
    expect(serializeListQuery({ ...query, page: 2 }, false)).toBe('');
  });
});
