import { describe, expect, it, vi } from 'vitest';
import type { RelatedContent } from '@/entities/common';

vi.mock('@/entities/activity/api', () => ({ getActivity: async () => null }));
vi.mock('@/entities/project/api', () => ({ getProject: async () => ({ publicId: 'public-project' }) }));
vi.mock('@/entities/teaching/api', () => ({ getTeaching: async () => null }));
vi.mock('@/entities/writing/api', () => ({ getWriting: async () => ({ publicId: 'public-writing' }) }));

import { visibleRelations } from '../../../app/(details)/related';

describe('related content visibility', () => {
  it('omits missing or non-public targets even when a relation exists', async () => {
    const relations: readonly RelatedContent[] = [
      { kind: 'project', publicId: 'public-project', title: 'Public project' },
      { kind: 'activity', publicId: 'private-activity', title: 'Private activity' },
      { kind: 'teaching', publicId: 'missing-teaching', title: 'Missing teaching' },
      { kind: 'writing', publicId: 'public-writing', title: 'Public writing' },
    ];
    expect(await visibleRelations(relations)).toEqual([relations[0], relations[3]]);
  });
});
