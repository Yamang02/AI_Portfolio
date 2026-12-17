import { describe, expect, it } from 'vitest';
import { frameTimes, makeFrames } from './model';

describe('jamo frames', () => {
  it('schedules monotonic ease-out frame times through the total duration', () => {
    const times = frameTimes(20, 700);
    expect(times.every((time, index) => index === 0 || time > (times[index - 1] ?? 0))).toBe(true);
    expect(times.at(-1)).toBe(700);
    const gaps = times.map((time, index) => time - (times[index - 1] ?? 0));
    expect(gaps.every((gap, index) => index === 0 || gap > (gaps[index - 1] ?? Infinity))).toBe(true);
  });
  it('builds syllables in order', () => {
    expect(makeFrames('', '각나')).toEqual(['ㄱ', '가', '각', '각ㄴ', '각나']);
  });
  it('changes finals, vowels and initials, then removes or adds characters', () => {
    expect(makeFrames('각나', '돈')).toEqual(['간나', '곤나', '돈나', '돈ㄴ', '돈']);
    expect(makeFrames('가', '가나')).toEqual(['가ㄴ', '가나']);
  });
});
