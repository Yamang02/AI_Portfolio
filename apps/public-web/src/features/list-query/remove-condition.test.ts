import { describe, expect, it } from 'vitest';
import { removeConditionById } from './remove-condition';

describe('removeConditionById', () => {
  it('removes only the selected group when two groups share a value label', () => {
    const query = {
      selections: { technology: ['TypeScript'], tag: ['TypeScript'] },
    } as const;

    expect(removeConditionById(query, 'tag:TypeScript')?.selections).toEqual({
      technology: ['TypeScript'],
      tag: [],
    });
  });

  it('ignores ids without a group key', () => {
    expect(removeConditionById({ selections: {} }, 'search')).toBeUndefined();
  });
});
