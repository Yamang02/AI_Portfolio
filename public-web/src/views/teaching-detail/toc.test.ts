import { describe, expect, it } from 'vitest';
import { teachings } from '@/entities/teaching/api/fixture';
import { activities } from '@/entities/activity/api/fixture';
import { teachingSections } from './toc';
import { activitySections } from '../activity-detail/toc';

describe('detail contents sources', () => {
  it('includes populated teaching areas and excludes empty ones', () => {
    expect(teachingSections(teachings[0]!).map((item) => item.id)).toEqual(['overview',
      'sessions',
      'skills',
      'related']);
    expect(teachingSections(teachings[1]!)).toEqual([]);
  });
  it('includes only populated activity areas', () => {
    expect(activitySections(activities[0]!).map((item) => item.id)).toEqual(['related']);
    expect(activitySections(activities[1]!)).toEqual([]);
  });
});
