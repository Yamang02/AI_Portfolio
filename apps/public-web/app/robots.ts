import type { MetadataRoute } from 'next';

const SITE_ORIGIN = 'https://portfolio.yamang02.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/dev/' },
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
  };
}
