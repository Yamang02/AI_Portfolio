import { describe, expect, it } from 'vitest';
import { isConversationTeaching, splitRoles } from './index';

describe('teaching role icon rule', () => {
  it('treats mentoring, coaching and judging as conversation unless the person also lectured', () => {
    expect(isConversationTeaching(['멘토'])).toBe(true);
    expect(isConversationTeaching(['코치'])).toBe(true);
    expect(isConversationTeaching(['심사위원'])).toBe(true);
    expect(isConversationTeaching(['보조강사'])).toBe(false);
    expect(isConversationTeaching(['주강사', '멘토'])).toBe(false);
    expect(isConversationTeaching([])).toBe(false);
  });

  it('splits a joined role line', () => {
    expect(splitRoles('멘토 · 심사위원')).toEqual(['멘토', '심사위원']);
    expect(splitRoles(undefined)).toEqual([]);
  });
});
