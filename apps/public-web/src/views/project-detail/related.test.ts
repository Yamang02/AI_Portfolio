import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RelatedContent } from '@/entities/common';

vi.mock('@/entities/activity/api', () => ({ getActivity: vi.fn(async () => null) }));
vi.mock('@/entities/project/api', () => ({ getProject: vi.fn(async () => ({ publicId: 'public-project' })) }));
vi.mock('@/entities/teaching/api', () => ({ getTeaching: vi.fn(async () => null) }));
vi.mock('@/entities/writing/api', () => ({ getWriting: vi.fn(async () => ({ publicId: 'public-writing' })) }));

import { visibleRelations } from '../../../app/(details)/related';
import { getProject } from '@/entities/project/api';

describe('related content visibility', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it('omits missing or non-public targets even when a relation exists', async () => {
    const relations: readonly RelatedContent[] = [
      { kind: 'project', publicId: 'public-project', title: 'Public project' },
      { kind: 'activity', publicId: 'private-activity', title: 'Private activity' },
      { kind: 'teaching', publicId: 'missing-teaching', title: 'Missing teaching' },
      { kind: 'writing', publicId: 'public-writing', title: 'Public writing' },
    ];
    expect(await visibleRelations(relations)).toEqual([relations[0], relations[3]]);
  });

  it('uses API safe projections without per-related-detail lookups', async () => {
    vi.stubEnv('PUBLIC_WEB_DATA_ADAPTER', 'api');
    const relations: readonly RelatedContent[] = [
      { kind: 'project', publicId: 'public-project', title: 'Public project' },
      { kind: 'writing', publicId: 'public-writing', title: 'Public writing' },
      { kind: 'teaching', publicId: 'unsupported', title: 'Unsupported projection' },
    ];
    expect(await visibleRelations(relations)).toEqual(relations.slice(0, 2));
    expect(getProject).not.toHaveBeenCalled();
  });
});
