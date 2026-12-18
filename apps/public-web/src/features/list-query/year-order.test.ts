import { expect, it } from 'vitest';
import { listTeachingFixture } from '@/entities/teaching/api/fixture';
import { listWritingFixture } from '@/entities/writing/api/fixture';

it('presents year choices newest first', () => {
  for (const result of [listTeachingFixture({}), listWritingFixture({})]) {
    const years = result.categoryCounts.year?.map((item) => item.id) ?? [];
    expect(years.length).toBeGreaterThan(1);
    expect(years).toEqual([...years].sort((a, b) => Number(b) - Number(a)));
  }
});
