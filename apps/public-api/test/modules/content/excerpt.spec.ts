import { toExcerpt } from '../../../src/modules/content/content.types';

describe('toExcerpt', () => {
  it('keeps the sentences under headings and drops the heading labels', () => {
    const markdown = '## 문제\n\n스키마 충돌로 CI 실패\n\n## 분석\n\nbaseline 단계 부재\n\n## 해결\n\nbaseline 단계 추가';
    expect(toExcerpt(markdown)).toBe('스키마 충돌로 CI 실패 baseline 단계 부재 baseline 단계 추가');
  });

  it('still strips inline markup and code blocks', () => {
    expect(toExcerpt('**굵게** [링크](https://example.com)\n\n```ts\ncode\n```\n끝')).toBe('굵게 링크 끝');
  });
});
