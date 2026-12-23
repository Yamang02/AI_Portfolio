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
  it('tags teachings paths with teaching and the global public tag', () => {
    expect(cacheTagsForPath('/api/v1/teachings')).toEqual(['public', 'teaching']);
    expect(cacheTagsForPath('/api/v1/teachings/2')).toEqual(['public', 'teaching']);
    expect(cacheTagsForPath('/api/v1/teachings/statistics')).toEqual(['public', 'teaching']);
  });
  it('tags every fetch with public so global invalidation reaches all domains', () => {
    expect(cacheTagsForPath('/api/v1/writings')).toEqual(['public', 'writing']);
    expect(cacheTagsForPath('/api/v1/unknown')).toEqual(['public']);
  });
});
