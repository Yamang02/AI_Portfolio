import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cacheTagsForPath, KNOWN_CACHE_TAGS } from './cache-tags';

describe('cacheTagsForPath', () => {
  it('pins the canonical vocabulary shared with admin', () => {
    expect([...KNOWN_CACHE_TAGS]).toEqual([
      'public',
      'projects',
      'writing',
      'series',
      'activities',
      'teaching',
      'events',
      'resume',
      'home',
    ]);
  });
  it('tags a response with every domain it embeds, so a change in any of them reaches it', () => {
    expect(cacheTagsForPath('/api/v1/teachings')).toEqual(['public', 'teaching', 'projects', 'writing', 'events']);
    expect(cacheTagsForPath('/api/v1/teachings/statistics')).toContain('teaching');
    expect(cacheTagsForPath('/api/v1/activities/act-1')).toContain('writing');
    expect(cacheTagsForPath('/api/v1/writings/article-001')).toEqual(expect.arrayContaining(['writing', 'series', 'projects']));
    expect(cacheTagsForPath('/api/v1/series')).toEqual(['public', 'series', 'writing']);
    expect(cacheTagsForPath('/api/v1/projects/featured')).toEqual(['public', 'projects', 'home']);
    expect(cacheTagsForPath('/api/v1/resume')).toEqual(expect.arrayContaining(['resume', 'projects', 'teaching']));
  });
  it('gives every content path of the Public API a domain tag besides the global one', () => {
    const generated = readFileSync('src/shared/api/generated/public-api.d.ts', 'utf8');
    const paths = [...generated.matchAll(/^ {4}"(\/api\/v1\/[^"]+)": \{/gm)].map((match) => match[1]!)
      .filter((path) => !path.includes('/health/'));
    expect(paths.length).toBeGreaterThan(5);
    for (const path of paths) expect(cacheTagsForPath(path).length, path).toBeGreaterThan(1);
  });
  it('falls back to the global tag for an unknown path', () => {
    expect(cacheTagsForPath('/api/v1/unknown')).toEqual(['public']);
  });
});
