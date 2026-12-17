// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Session } from '@/entities/common';
import { Sessions } from './Sessions';

afterEach(cleanup);

const sessions: readonly Session[] = Array.from({ length: 12 }, (_, index) => ({
  date: { value: `2024-01-${String(12 - index).padStart(2, '0')}`, precision: 'day' },
  topic: `주제 ${12 - index}`,
  ...(index % 2 === 0 ? { content: `내용 ${index}` } : {}),
  resources: [],
}));

describe('teaching sessions', () => {
  it('sorts rows, reveals the remaining entries, and expands only eligible rows', () => {
    const { container } = render(<Sessions sessions={sessions} />);
    expect(screen.getByText('주제 1')).toBeTruthy();
    expect(container.querySelectorAll('[role="row"]')).toHaveLength(11);
    expect(screen.getAllByRole('button', { name: /상세 펼치기/ })).toHaveLength(5);
    expect(screen.getByRole('button', { name: '모두 펼치기' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '전체 12회 보기' }));
    expect(container.querySelectorAll('[role="row"]')).toHaveLength(13);
    const firstExpandable = screen.getByRole('button', { name: '2회 상세 펼치기' });
    const firstDetails = firstExpandable.closest('details')!;
    firstDetails.open = true;
    fireEvent(firstDetails, new Event('toggle'));
    expect(firstExpandable.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('내용 10').closest('[hidden]')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '모두 펼치기' }));
    expect(screen.getAllByRole('button', { name: /상세 접기/ })).toHaveLength(6);
    fireEvent.click(screen.getByRole('button', { name: '모두 접기' }));
    expect(screen.getAllByRole('button', { name: /상세 펼치기/ })).toHaveLength(6);
  });

  it('does not expose expand controls when no row has details', () => {
    render(<Sessions sessions={[{ date: { value: '2024-01-01', precision: 'day' }, topic: '주제', resources: [] }]} />);
    expect(screen.queryByRole('button', { name: /상세/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /모두 펼치기/ })).toBeNull();
  });
});
