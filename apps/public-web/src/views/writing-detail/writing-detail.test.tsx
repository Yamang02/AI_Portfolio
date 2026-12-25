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
    expect(html).toContain('<h2>수정일</h2>');
    expect(html).toContain('2024.05.02');
    expect(html).not.toContain('생성');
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

  it('shows related content as bottom cards ordered project, writing, event group', async () => {
    const html = renderToStaticMarkup(await WritingDetail({
      writing: { ...legacyWriting, body: '본문', related: [
        { kind: 'activity', publicId: 'a-1', title: '활동' },
        { kind: 'event', publicId: 'e-1', title: '행사' },
        { kind: 'writing', publicId: 'w-1', title: '다른 글' },
        { kind: 'teaching', publicId: 't-1', title: '교육' },
        { kind: 'project', publicId: 'p-1', title: '프로젝트' },
      ] },
      series: null,
    }));
    expect(html).toContain('id="related"');
    expect(html).toContain('관련 콘텐츠');
    const hrefs = [...html.matchAll(/href="\/(projects|writing|events|teaching|activities)\/[^"]+"/g)]
      .map((match) => match[0]);
    expect(hrefs).toEqual([
      'href="/projects/p-1"',
      'href="/writing/w-1"',
      'href="/events/e-1"',
      'href="/teaching/t-1"',
      'href="/activities/a-1"',
    ]);
    expect(html.indexOf('본문')).toBeLessThan(html.indexOf('id="related"'));
    expect(html).toContain('>프로젝트<');
    expect(html).toContain('>행사<');
    expect(html).toContain('<svg');
    expect(html.match(/href="\/projects\/p-1"/g)).toHaveLength(1);
  });

  it('omits the related section when there is no related content', async () => {
    const html = renderToStaticMarkup(await WritingDetail({ writing: legacyWriting, series: null }));
    expect(html).not.toContain('id="related"');
    expect(html).not.toContain('관련 콘텐츠');
  });
});
