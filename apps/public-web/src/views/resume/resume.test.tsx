import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { ResumePage } from '@/entities/resume';
import { Resume } from './index';

describe('Resume rows', () => {
  it('links only rows with a detail and hides sections without rows', () => {
    const data: ResumePage = {
      page: 'developer', name: '이름', headline: '개발자', summary: '소개', links: [],
      sections: [
        { id: 'work', title: '경력', groups: [{ rows: [
          { title: '상세 없음', kind: 'work', period: { start: { value: '2024', precision: 'year' } } },
          { title: '상세 있음',
            kind: 'work',
            period: { start: { value: '2023',
            precision: 'year' } },
            href: '/projects/archive' },
        ] }] },
        { id: 'learning', title: '학습', groups: [] },
      ],
    };
    const html = renderToStaticMarkup(<Resume data={data} />);
    expect(html).toContain('<span>상세 없음</span>');
    expect(html).toContain('href="/projects/archive">상세 있음</a>');
    expect(html).not.toContain('학습');
  });

  it('hides the fixed education section when there are no regular education rows', () => {
    const data: ResumePage = {
      page: 'timeline', name: '이름', headline: '기록', summary: '소개', links: [],
      sections: [{ id: 'education', title: '학력', groups: [{ rows: [] }] }],
    };
    const html = renderToStaticMarkup(<Resume data={data} />);
    expect(html).not.toContain('<h2>학력</h2>');
  });
});
