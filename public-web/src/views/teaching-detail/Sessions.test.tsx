// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Session } from '@/entities/common';
import { Sessions as TeachingSessions } from './Sessions';
import { Sessions as ActivitySessions } from '../activity-detail/Sessions';

afterEach(cleanup);

const sessions: readonly Session[] = Array.from({ length: 12 }, (_, index) => ({
  date: { value: `2024-01-${String(12 - index).padStart(2, '0')}`, precision: 'day' },
  topic: `주제 ${12 - index}`,
  resources: [],
}));

describe.each([['teaching',
  TeachingSessions],
  ['activity',
  ActivitySessions]] as const)('%s sessions',
  (_,
  Component) => {
  it('sorts sessions, reveals the remaining entries and expands or collapses all', async () => {
    const { container } = render(<Component sessions={sessions} />);
    expect(screen.getByText(/1회 · 2024.01.01 · 주제 1/)).toBeTruthy();
    expect(container.querySelectorAll('details')).toHaveLength(10);
    fireEvent.click(screen.getByRole('button', { name: '더 보기' }));
    expect(container.querySelectorAll('details')).toHaveLength(12);
    fireEvent.click(screen.getByRole('button', { name: '모두 펼치기' }));
    await waitFor(() => expect(container.querySelectorAll('details[open]')).toHaveLength(12));
    fireEvent.click(screen.getByRole('button', { name: '모두 접기' }));
    await waitFor(() => expect(container.querySelectorAll('details[open]')).toHaveLength(0));
  });
});
