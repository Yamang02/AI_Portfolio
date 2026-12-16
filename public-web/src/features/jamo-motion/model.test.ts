import { describe, expect, it } from 'vitest';
import { makeFrames } from './model';

describe('jamo frames', () => {
  it('builds syllables in order', () => {
    expect(makeFrames('', '각나')).toEqual(['ㄱ', '가', '각', '각ㄴ', '각나']);
  });
  it('changes finals, vowels and initials, then removes or adds characters', () => {
    expect(makeFrames('각나', '돈')).toEqual(['간나', '곤나', '돈나', '돈ㄴ', '돈']);
    expect(makeFrames('가', '가나')).toEqual(['가ㄴ', '가나']);
  });
});
