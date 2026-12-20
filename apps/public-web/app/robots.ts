import type { MetadataRoute } from 'next';

import { SITE_INDEXABLE, SITE_ORIGIN } from '@/shared/seo';

export default function robots(): MetadataRoute.Robots {
  if (!SITE_INDEXABLE) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/dev/' },
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
  };
}
