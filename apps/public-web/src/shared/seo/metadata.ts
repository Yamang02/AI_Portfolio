import type { Metadata } from 'next';
import { SITE_INDEXABLE, SITE_NAME } from './site';

type ShareInput = Readonly<{
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'article' | 'profile';
  publishedTime?: string;
}>;

/**
 * Open Graph and Twitter fields for one page. Next replaces the root openGraph object rather than merging it,
 * so every page repeats the site name and locale here. The cover image is the share image when there is one.
 */
export function shareMetadata({ path, title, description, image, type = 'website', publishedTime }: ShareInput): Pick<Metadata, 'openGraph' | 'twitter'> {
  const images = image ? [{ url: image }] : undefined;
  return {
    openGraph: {
      siteName: SITE_NAME, locale: 'ko_KR', url: path, title, description, images,
      ...(type === 'article' ? { type, publishedTime } : { type }),
    },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description, images: image ? [image] : undefined },
  };
}

/** List pages: a URL with filters is a view of the list, so search engines follow it but do not index it. */
export function listRobots(searchParams: Readonly<Record<string, string | string[] | undefined>>, indexable: readonly string[] = []): Metadata['robots'] {
  if (!SITE_INDEXABLE) return { index: false, follow: false };
  const filtered = Object.entries(searchParams).some(([key, value]) => value !== undefined && value !== '' && !indexable.includes(key));
  return filtered ? { index: false, follow: true } : undefined;
}
