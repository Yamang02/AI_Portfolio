import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { ResumePage } from '@/entities/resume';
import { Resume } from './index';

describe('Resume rows', () => {
  it('shows career rows as company, at most three highlights and position, and one-line timeline rows', () => {
    const work = {
      title: '회사 소개 문장', kind: 'work' as const, organization: '회사', role: '개발자',
      period: { start: { value: '2024', precision: 'year' as const } },
      summary: '긴 설명', highlights: ['성과 1', '성과 2', '맡은 일 1', '맡은 일 2'],
    };
    const data: ResumePage = {
      page: 'timeline', name: '이름', headline: '기록', summary: '소개', links: [],
      sections: [{ id: '2024', title: '2024', groups: [{ rows: [work] }] }],
    };
    const html = renderToStaticMarkup(<Resume data={data} featuredProjects={[]} />);
    expect(html).toContain('<span>회사</span><span>직무</span>');
    expect(html).toContain('<li>성과 1</li><li>성과 2</li><li>맡은 일 1</li>');
    expect(html).not.toContain('맡은 일 2');
    expect(html).not.toContain('긴 설명');
    expect(html).not.toContain('회사 소개 문장');
    expect(html).not.toContain('<span>기록</span><span>기관·역할</span>');
  });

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

  it('shows the complete public timeline on an API role page while role selection is unconfigured', () => {
    const data: ResumePage = {
      page: 'developer', source: 'api', name: '이름', headline: '', summary: '역할 소개', links: [],
      sections: [], showTimelineFallback: true,
      timelineSections: [{ id: 'timeline-2024', title: '2024', groups: [{ rows: [
        { title: '공개 프로젝트', kind: 'project', period: {}, href: '/projects/public-project' },
      ] }] }],
    };

    const html = renderToStaticMarkup(<Resume data={data} />);

    expect(html).toContain('역할 소개');
    expect(html).toContain('<h2>전체 이력</h2>');
    expect(html).toContain('공개 프로젝트');
    expect(html).not.toContain('주요 프로젝트');
    expect(html).not.toContain('lucide-mail');
    expect(html).not.toContain('hello@example.com');
  });

  it('keeps courses in the full timeline but outside the fixed academic section', () => {
    const data: ResumePage = {
      page: 'timeline', source: 'api', name: '이름', headline: '기록', summary: '', links: [],
      sections: [{ id: 'timeline-2020', title: '2020', type: 'timeline', groups: [{ rows: [
        { title: '정규 학력', kind: 'education', period: { start: { value: '2020', precision: 'year' } } },
        { title: '교육 과정', kind: 'course', period: { end: { value: '2020', precision: 'year' } } },
      ] }] }],
    };

    const html = renderToStaticMarkup(<Resume data={data} />);

    expect(html.match(/정규 학력/g)).toHaveLength(2);
    expect(html.match(/교육 과정/g)).toHaveLength(1);
  });

  it('renders end-only and unrecorded periods without assuming a start date', () => {
    const data: ResumePage = {
      page: 'timeline', source: 'api', name: '이름', headline: '기록', summary: '', links: [],
      sections: [{ id: 'timeline-2020', title: '2020', type: 'timeline', groups: [{ rows: [
        { title: '종료일 기록', kind: 'work', period: { end: { value: '2020-06', precision: 'month' } } },
        { title: '날짜 미기록', kind: 'activity', period: {} },
        { title: '기간 숨김', kind: 'project', period: { start: { value: '2020', precision: 'year' } }, showPeriod: false },
      ] }] }],
    };

    const html = renderToStaticMarkup(<Resume data={data} />);

    expect(html).toContain('2020.06');
    expect(html).toContain('날짜 미기록');
    expect(html).not.toContain('기간 숨김</a>');
  });

  it('links a grouped Event directly to its public route', () => {
    const data: ResumePage = {
      page: 'timeline', source: 'api', name: '이름', headline: '기록', summary: '', links: [],
      sections: [{ id: 'timeline-2024', title: '2024', type: 'timeline', groups: [{
        event: { publicId: 'public-event', title: '공개 행사', period: {} },
        rows: [{ title: '행사 교육', kind: 'teaching', period: {}, href: '/teaching/public-teaching' }],
      }] }],
    };

    const html = renderToStaticMarkup(<Resume data={data} />);

    expect(html).toContain('href="/events/public-event"');
    expect(html).toContain('공개 행사');
  });
  it('heads an event group with its shared organization and lists its records oldest first', () => {
    const day = (value: string) => ({ start: { value, precision: 'day' as const } });
    const record = (title: string, role: string, date: string) => ({
      title, kind: 'teaching' as const, role, organization: '대학', period: day(date), href: `/teaching/${role}`,
    });
    const data: ResumePage = {
      page: 'timeline', name: '이름', headline: '기록', summary: '소개', links: [],
      sections: [{ id: '2026', title: '2026', groups: [{
        event: { publicId: 'hackathon', title: '해커톤', period: day('2026-11-14') },
        rows: [record('해커톤 본선 멘토링', '멘토', '2026-11-14'), record('해커톤 예선 심사', '심사위원', '2026-11-10'),
          record('해커톤 보조강사', '보조강사', '2026-11-14')],
      }] }],
    };
    const html = renderToStaticMarkup(<Resume data={data} featuredProjects={[]} />);
    expect(html.match(/>대학</g)).toHaveLength(1);
    expect(html.indexOf('예선 심사')).toBeLessThan(html.indexOf('본선 멘토링'));
    expect(html).toContain('>해커톤 보조강사<');
    // The event row reads at month precision like every timeline row; records inside keep their day.
    expect(html).toContain('>2026.11<');
    expect(html).not.toContain('2026.11.14');
    expect(html).toContain('2026.11.10');
  });
  it('shows the nickname above the name on the timeline and keeps typed line breaks in the intro', () => {
    const data: ResumePage = {
      page: 'timeline', name: '이름', nickname: '닉네임', headline: '', summary: '첫 줄\n- 둘째 줄', links: [], sections: [],
    };
    const html = renderToStaticMarkup(<Resume data={data} featuredProjects={[]} />);
    expect(html).toMatch(/<p class="[^"]*roleTitle[^"]*">\s*닉네임<\/p><h2>이름<\/h2>/);
    expect(html).toContain('첫 줄\n- 둘째 줄');
  });
  it('keeps the line above the name in place on the timeline when no nickname is set', () => {
    const data: ResumePage = { page: 'timeline', name: '이름', headline: '', summary: '', links: [], sections: [] };
    const html = renderToStaticMarkup(<Resume data={data} featuredProjects={[]} />);
    expect(html).toMatch(/<p class="[^"]*roleTitle[^"]*" aria-hidden="true">\u00a0<\/p><h2>이름<\/h2>/);
  });
});
