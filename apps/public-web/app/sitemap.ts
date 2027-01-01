import type { MetadataRoute } from 'next';
import type { components } from '@/shared/api/generated/public-api';
import { createPublicApiClient, requestPublicApi } from '@/shared/api';
import { getDataMode } from '@/shared/config';
import { fetchCompleteList } from '@/shared/lib/list-query';
import { activities } from '@/entities/activity/api/fixture';
import { events } from '@/entities/event/api/fixture';
import { projects } from '@/entities/project/api/fixture';
import { teachings } from '@/entities/teaching/api/fixture';
import { writings } from '@/entities/writing/api/fixture';

import { SITE_ORIGIN } from '@/shared/seo';

type ResumeReadModel = components['schemas']['ResumeReadModelDto'];
type TeachingList = components['schemas']['TeachingListResponseDto'];
type ProjectList = components['schemas']['ProjectListResponseDto'];
type WritingList = components['schemas']['WritingListResponseDto'];

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: readonly SitemapPath[] = getDataMode() === 'fixture'
    ? fixturePaths().map((path) => ({ path }))
    : await apiPaths();
  const seen = new Set<string>();
  return entries.flatMap(({ path, lastModified }) => {
    if (seen.has(path)) return [];
    seen.add(path);
    return [{ url: `${SITE_ORIGIN}${path}`, ...(lastModified ? { lastModified } : {}), changeFrequency: path.split('/').length > 2 ? 'monthly' as const : 'weekly' as const, priority: path === '/resume' ? 1 : path.split('/').length > 2 ? 0.7 : 0.9 }];
  });
}

type SitemapPath = Readonly<{ path: string; lastModified?: string }>;

async function apiPaths(): Promise<SitemapPath[]> {
  const [projectIds, writingIds, teachingIds, resume] = await Promise.all([
    fetchCompleteList({ fetchPage: (request, freshness) => requestPublicApi<ProjectList>(
      () => createPublicApiClient({ freshness }).GET('/api/v1/projects', { params: { query: request } }),
    ) }),
    fetchCompleteList({ fetchPage: (request, freshness) => requestPublicApi<WritingList>(
      () => createPublicApiClient({ freshness }).GET('/api/v1/writings', { params: { query: request } }),
    ) }),
    fetchCompleteList({ fetchPage: (request, freshness) => requestPublicApi<TeachingList>(
      () => createPublicApiClient({ freshness }).GET('/api/v1/teachings', { params: { query: request } }),
    ) }),
    requestPublicApi<ResumeReadModel>(() => createPublicApiClient().GET('/api/v1/resume', {})),
  ]);

  const activityIds = new Set<string>();
  const eventIds = new Set<string>();
  for (const group of resume.timeline) {
    if (group.event?.publicId) eventIds.add(group.event.publicId);
    for (const row of group.rows) {
      if (row.kind === 'activity' && row.publicId) activityIds.add(row.publicId);
    }
  }
  for (const item of teachingIds.items) {
    for (const event of item.events) eventIds.add(event.publicId);
  }

  return [
    ...['/resume', '/resume/developer', '/resume/educator', '/resume/entrepreneur', '/projects', '/teaching', '/writing'].map((path) => ({ path })),
    ...projectIds.items.map(({ publicId, publishedAt }) => ({ path: `/projects/${encodeURIComponent(publicId)}`, lastModified: publishedAt })),
    ...writingIds.items.map(({ publicId, publishedAt }) => ({ path: `/writing/${encodeURIComponent(publicId)}`, lastModified: publishedAt })),
    ...teachingIds.items.map(({ publicId }) => ({ path: `/teaching/${encodeURIComponent(publicId)}` })),
    ...[...activityIds].map((publicId) => ({ path: `/activities/${encodeURIComponent(publicId)}` })),
    ...[...eventIds].map((publicId) => ({ path: `/events/${encodeURIComponent(publicId)}` })),
  ];
}

function fixturePaths(): string[] {
  return [
    '/resume', '/resume/developer', '/resume/educator', '/resume/entrepreneur',
    '/projects', '/teaching', '/writing',
    ...projects.map(({ publicId }) => `/projects/${encodeURIComponent(publicId)}`),
    ...writings.map(({ publicId }) => `/writing/${encodeURIComponent(publicId)}`),
    ...teachings.map(({ publicId }) => `/teaching/${encodeURIComponent(publicId)}`),
    ...activities.map(({ publicId }) => `/activities/${encodeURIComponent(publicId)}`),
    ...events.map(({ publicId }) => `/events/${encodeURIComponent(publicId)}`),
  ];
}
