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
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('/projects?technology=TypeScript');
  });
});
