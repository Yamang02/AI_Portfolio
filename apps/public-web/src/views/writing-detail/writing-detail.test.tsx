import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { Writing } from '@/entities/writing';

vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
  usePathname: () => '/writing/legacy-writing',
  useSearchParams: () => new URLSearchParams(),
}));

import { WritingDetail } from './index';

const legacyWriting: Writing = {
  publicId: 'legacy-writing', type: 'article', title: 'Legacy writing',
  technologies: [], technologyIds: [], tags: [], tagIds: [], series: [], related: [],
};

describe('Writing publication metadata', () => {
  it('renders legacy content without a date or a dangling metadata separator', async () => {
    const html = renderToStaticMarkup(await WritingDetail({ writing: legacyWriting, series: null }));
    expect(html).toContain('Legacy writing');
    expect(html).not.toContain(' · ');
    expect(html).not.toContain('Invalid Date');
  });

  it('continues to display a known publication date', async () => {
    const html = renderToStaticMarkup(await WritingDetail({
      writing: { ...legacyWriting, publishedAt: '2024-05-01' }, series: null,
    }));
    expect(html).toContain('2024.05.01');
  });
});
