import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  DetailSkeleton,
  ProjectListSkeleton,
  ResumeSkeleton,
  TeachingListSkeleton,
  WritingListSkeleton,
} from './Skeletons';

describe('loading skeletons', () => {
  it('announces loading status on every skeleton', () => {
    for (const html of [
      renderToStaticMarkup(<ProjectListSkeleton />),
      renderToStaticMarkup(<WritingListSkeleton />),
      renderToStaticMarkup(<TeachingListSkeleton />),
      renderToStaticMarkup(<DetailSkeleton />),
      renderToStaticMarkup(<ResumeSkeleton />),
    ]) {
      expect(html).toContain('role="status"');
      expect(html).toContain('aria-label="불러오는 중"');
      expect(html).toContain('aria-busy="true"');
    }
  });

  it('keeps the project section headings as real text', () => {
    const html = renderToStaticMarkup(<ProjectListSkeleton />);
    expect(html).toContain('<h2>주요 프로젝트</h2>');
    expect(html).toContain('<h2>전체 프로젝트</h2>');
  });
});
