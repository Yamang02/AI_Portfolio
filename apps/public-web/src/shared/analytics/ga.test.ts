import { describe, expect, it } from 'vitest';
import { isOutboundHref } from './ga';

describe('isOutboundHref', () => {
  const origin = 'https://portfolio.yamang02.com';
  it('detects external http(s) links', () => {
    expect(isOutboundHref('https://github.com/Yamang02', origin)).toBe(true);
    expect(isOutboundHref('http://example.com/a', origin)).toBe(true);
  });
  it('ignores internal, relative and non-http links', () => {
    expect(isOutboundHref('/writing/1', origin)).toBe(false);
    expect(isOutboundHref('https://portfolio.yamang02.com/writing/1', origin)).toBe(false);
    expect(isOutboundHref('mailto:a@example.com', origin)).toBe(false);
    expect(isOutboundHref('#top', origin)).toBe(false);
  });
});
