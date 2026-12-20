import { describe, expect, it } from 'vitest';
import { performanceLine } from './TeachingRows';

describe('teaching performance line', () => {
  it('adds the per-session length when there is more than one session', () => {
    expect(performanceLine({ count: 10, hours: 15 })).toBe('10회 · 15시간 (회당 1시간 30분)');
    expect(performanceLine({ count: 3, hours: 6 })).toBe('3회 · 6시간 (회당 2시간)');
    expect(performanceLine({ count: 4, hours: 2 })).toBe('4회 · 2시간 (회당 30분)');
  });

  it('keeps a single session or a missing figure as it is', () => {
    expect(performanceLine({ count: 1, hours: 2 })).toBe('1회 · 2시간');
    expect(performanceLine({ hours: 2 })).toBe('2시간');
  });
});
