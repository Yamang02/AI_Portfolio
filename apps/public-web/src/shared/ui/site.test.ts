import { describe, expect, it } from 'vitest';
import { getSiteFromUrl } from './site';

describe('getSiteFromUrl', () => {
  it.each([
    ['https://github.com/example', 'github'],
    ['https://linkedin.com/in/example', 'linkedin'],
    ['https://youtube.com/watch?v=example', 'youtube'],
    ['https://youtu.be/example', 'youtube'],
    ['https://instagram.com/example', 'instagram'],
    ['https://x.com/example', 'x'],
    ['https://twitter.com/example', 'x'],
    ['https://medium.com/@example', 'medium'],
    ['https://velog.io/@example', 'velog'],
    ['https://tistory.com/example', 'tistory'],
  ] as const)('maps %s to %s', (url, expected) => {
    expect(getSiteFromUrl(url)).toBe(expected);
  });

  it.each([
    ['https://www.github.com/example', 'github'],
    ['https://docs.github.com/example', 'github'],
    ['https://www.linkedin.com/in/example', 'linkedin'],
    ['https://www.youtube.com/watch?v=example', 'youtube'],
    ['https://www.youtu.be/example', 'youtube'],
    ['https://www.instagram.com/example', 'instagram'],
    ['https://www.x.com/example', 'x'],
    ['https://www.twitter.com/example', 'x'],
    ['https://www.medium.com/@example', 'medium'],
    ['https://www.velog.io/@example', 'velog'],
    ['https://www.tistory.com/example', 'tistory'],
  ] as const)('maps www and subdomains for %s to %s', (url, expected) => {
    expect(getSiteFromUrl(url)).toBe(expected);
  });

  it('ignores host casing and returns web for other valid HTTP sites', () => {
    expect(getSiteFromUrl('HTTPS://WWW.GITHUB.COM/example')).toBe('github');
    expect(getSiteFromUrl('https://blog.example.com')).toBe('web');
  });

  it('uses the generic site for malformed and relative URLs', () => {
    expect(getSiteFromUrl('not a url')).toBe('web');
    expect(getSiteFromUrl('/relative/path')).toBe('web');
  });

  it.each(['mailto:hello@example.com', 'ftp://github.com/example'])('rejects non-HTTP scheme %s', (url) => {
    expect(getSiteFromUrl(url)).toBeNull();
  });
  it.each(['https://www.threads.net/@example', 'https://www.threads.com/@example'])('recognizes Threads at %s', (url) => {
    expect(getSiteFromUrl(url)).toBe('threads');
  });
});
