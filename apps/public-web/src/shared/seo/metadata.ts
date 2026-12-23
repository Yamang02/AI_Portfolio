import type { Metadata } from 'next';
import { shareImageUrl } from '@/shared/media';
import { DEFAULT_OG_IMAGE, SITE_INDEXABLE, SITE_NAME } from './site';

type ShareInput = Readonly<{
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'article' | 'profile';
  publishedTime?: string;
  modifiedTime?: string;
}>;

/**
 * Open Graph and Twitter fields for one page. Next replaces the root openGraph object rather than merging it,
 * so every page repeats the site name and locale here. Writing/project covers are the share image; every other page uses the profile hero image.
 */
export function shareMetadata({ path, title, description, image, type = 'website', publishedTime, modifiedTime }: ShareInput): Pick<Metadata, 'openGraph' | 'twitter'> {
  // A video cover shares its poster frame; audio/file covers fall back to the default image.
  const shareImage = shareImageUrl(image);
  const images = [{ url: shareImage ?? DEFAULT_OG_IMAGE, ...(shareImage ? {} : { width: 1065, height: 528 }) }];
  return {
    openGraph: {
      siteName: SITE_NAME, locale: 'ko_KR', url: path, title, description, images,
      ...(type === 'article' ? { type, publishedTime, modifiedTime } : { type }),
    },
    twitter: { card: 'summary_large_image', title, description, images: [shareImage ?? DEFAULT_OG_IMAGE] },
  };
}

/** List pages: a URL with filters is a view of the list, so search engines follow it but do not index it. */
export function listRobots(searchParams: Readonly<Record<string, string | string[] | undefined>>, indexable: readonly string[] = []): Metadata['robots'] {
  if (!SITE_INDEXABLE) return { index: false, follow: false };
  const filtered = Object.entries(searchParams).some(([key, value]) => value !== undefined && value !== '' && !indexable.includes(key));
  return filtered ? { index: false, follow: true } : undefined;
}

/** Meta description: collapse whitespace and cap length so search/share snippets stay intact. */
export function metaDescription(text: string | undefined, fallback: string): string {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim() || fallback;
  return clean.length > 160 ? `${clean.slice(0, 157).trimEnd()}…` : clean;
}
