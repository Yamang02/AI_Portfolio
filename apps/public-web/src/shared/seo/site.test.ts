import { describe, expect, it } from 'vitest';
import { PRODUCTION_SITE_ORIGIN, resolveSiteOrigin } from './site';

describe('site origin', () => {
  it('serves the production origin unless the deployment names another', () => {
    expect(resolveSiteOrigin(undefined)).toBe(PRODUCTION_SITE_ORIGIN);
    expect(resolveSiteOrigin('  ')).toBe(PRODUCTION_SITE_ORIGIN);
  });

  it('keeps only the origin of a configured address', () => {
    expect(resolveSiteOrigin('https://portfolio-staging.up.railway.app/')).toBe('https://portfolio-staging.up.railway.app');
    expect(resolveSiteOrigin('https://portfolio.yamang02.com/path')).toBe(PRODUCTION_SITE_ORIGIN);
  });
});
