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
    expect(makeFrames('각나', '돈')).toEqual(['각ㄴ', '각', '간', '곤', '돈']);
    expect(makeFrames('가', '가나')).toEqual(['가ㄴ', '가나']);
  });
  it('orders shortening from the end, then transforms remaining characters from the end', () => {
    expect(makeFrames('프로젝트', '글')).toEqual([
      '프로젝ㅌ', '프로젝', '프로제', '프로ㅈ', '프로', '프ㄹ', '프', '플', '글',
    ]);
  });
  it('transforms existing characters from the front before adding missing characters', () => {
    expect(makeFrames('이력', '프로젝트')).toEqual([
      '으력', '프력', '프려', '프로', '프로ㅈ', '프로제', '프로젝', '프로젝ㅌ', '프로젝트',
    ]);
  });
  it('transforms equal length strings from the front and builds empty strings in order', () => {
    expect(makeFrames('교육', '이력')).toEqual(['기육', '이육', '이역', '이력']);
    expect(makeFrames('', '이력')).toEqual(['ㅇ', '이', '이ㄹ', '이려', '이력']);
  });
});
