import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { projects } from '@/entities/project/api/fixture';
import { ProjectDetail } from './index';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

describe('project detail', () => {
  it('shows participation, safe new-tab links and technology filters', () => {
    const project = {
      ...projects[0]!,
      links: [{ label: '저장소', url: 'https://example.com/repository' }],
    };
    const html = renderToStaticMarkup(<ProjectDetail project={project} />);
    expect(html).toContain('팀');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noreferrer"');
    expect(html).toContain('/projects?technology=TypeScript');
  });
  it('links to every post of the project in the writing list, and hides the link when there are none', () => {
    const project = projects[0]!;
    const html = renderToStaticMarkup(<ProjectDetail project={project} writingCount={3} />);
    expect(html).toContain(`href="/writing?project=${encodeURIComponent(project.publicId)}"`);
    expect(html).toContain('이 프로젝트 글 3개 보기');
    expect(renderToStaticMarkup(<ProjectDetail project={project} />)).not.toContain('이 프로젝트 글');
  });
  it('lists project tags under the technologies, each opening the writing list filtered by it', () => {
    const html = renderToStaticMarkup(<ProjectDetail project={{ ...projects[0]!, tags: ['Claude Code'], tagIds: ['12'] }} />);
    expect(html).toContain('태그');
    expect(html).toContain('href="/writing?tag=12"');
    expect(html.indexOf('/projects?technology=')).toBeLessThan(html.indexOf('/writing?tag=12'));
  });
});
