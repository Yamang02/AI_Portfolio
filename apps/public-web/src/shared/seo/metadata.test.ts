import { describe, expect, it } from 'vitest';
import { metaDescription, shareMetadata } from './metadata';

describe('shareMetadata', () => {
  it('falls back to the profile hero image without a cover', () => {
    const meta = shareMetadata({ path: '/projects', title: '프로젝트', description: '설명' });
    expect(meta.openGraph).toMatchObject({ images: [{ url: 'https://portfolio.yamang02.com/og/hero-final-og.jpg', width: 1200, height: 630 }] });
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image', images: ['https://portfolio.yamang02.com/og/hero-final-og.jpg'] });
  });

  it('uses the cover image and article times when present', () => {
    const meta = shareMetadata({
      path: '/writing/a', title: '글', description: '설명', image: 'https://example.com/c.png',
      type: 'article', publishedTime: '2026-01-01', modifiedTime: '2026-01-02',
    });
    expect(meta.openGraph).toMatchObject({
      type: 'article', publishedTime: '2026-01-01', modifiedTime: '2026-01-02',
      images: [{ url: 'https://example.com/c.png' }],
    });
  });
});

describe('metaDescription', () => {
  it('collapses whitespace, falls back, and caps length', () => {
    expect(metaDescription('  a\n b  ', '기본')).toBe('a b');
    expect(metaDescription(undefined, '기본')).toBe('기본');
    expect(metaDescription('가'.repeat(200), '기본')).toHaveLength(158);
  });
});
