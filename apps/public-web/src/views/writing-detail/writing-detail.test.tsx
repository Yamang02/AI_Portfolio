import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { Writing } from '@/entities/writing';

vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
  usePathname: () => '/writing/legacy-writing',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/entities/writing/api', () => ({
  listWriting: vi.fn(async () => ({
    items: [
      { publicId: 'first', type: 'article', title: '첫 글', technologies: [], technologyIds: [], tags: [], tagIds: [], series: [], related: [] },
      { publicId: 'legacy-writing', type: 'article', title: 'Legacy writing', technologies: [], technologyIds: [], tags: [], tagIds: [], series: [], related: [] },
    ],
    total: 2, page: 1, pageCount: 1, categoryCounts: {},
  })),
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

  it('shows the KDC code with its name and the name alone for the narrow panel', async () => {
    const html = renderToStaticMarkup(await WritingDetail({
      writing: { ...legacyWriting, kdcCode: '004.73', createdAt: '2024-04-20', updatedAt: '2024-05-02' }, series: null,
    }));
    expect(html).toContain('004.73 · 컴퓨터과학');
    expect(html).toContain('>컴퓨터과학<');
    expect(html).toContain('생성 2024.04.20 · 수정 2024.05.02');
  });

  it('lists the series in the panel with the current writing marked', async () => {
    const html = renderToStaticMarkup(await WritingDetail({
      writing: legacyWriting,
      series: { publicId: 's-1', title: '연재', writingCount: 2, writingIds: ['first', 'legacy-writing'] },
    }));
    expect(html).toContain('href="/writing/first?series=s-1"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('연재');
  });

  it('lists related content in the panel with kind icons', async () => {
    const html = renderToStaticMarkup(await WritingDetail({
      writing: { ...legacyWriting, related: [
        { kind: 'project', publicId: 'p-1', title: '프로젝트' },
        { kind: 'writing', publicId: 'w-1', title: '다른 글' },
      ] },
      series: null,
    }));
    expect(html).toContain('관련 콘텐츠');
    expect(html).toContain('href="/projects/p-1"');
    expect(html).toContain('href="/writing/w-1"');
    expect(html).toContain('<svg');
  });
});
