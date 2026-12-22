import { expect, test } from '@playwright/test';
import type { APIRequestContext, Page } from '@playwright/test';
import type { components } from '../../src/shared/api/generated/public-api';
import {
  RESUME_ROLE_SECTION_CONFIG,
  TEACHING_REPRESENTATIVE_ORGANIZATION_SECTION_KEY,
} from '../../src/shared/config/resume-section-keys';

const apiBaseUrl = (process.env.PUBLIC_API_BASE_URL ?? 'http://127.0.0.1:3201').replace(/\/$/, '');
const hasApiEnvironment = Boolean(
  process.env.PUBLIC_API_E2E_ENABLED === '1' &&
  process.env.PUBLIC_API_TEST_DATABASE_URL &&
  apiBaseUrl,
);

test.skip(
  !hasApiEnvironment,
  'API-mode E2E requires PUBLIC_API_TEST_DATABASE_URL and PUBLIC_API_BASE_URL; start the contract API and Web servers first.',
);

type ProjectList = components['schemas']['ProjectListResponseDto'];
type ProjectDetail = components['schemas']['ProjectDetailDto'];
type WritingList = components['schemas']['WritingListResponseDto'];
type WritingDetail = components['schemas']['WritingDetailDto'];
type SeriesDetail = components['schemas']['SeriesDetailDto'];
type TeachingList = components['schemas']['TeachingListResponseDto'];
type TeachingDetail = components['schemas']['TeachingDetailResponseDto'];
type TeachingStatistics = components['schemas']['TeachingStatisticsResponseDto'];
type ActivityDetail = components['schemas']['ActivityDetailResponseDto'];
type EventDetail = components['schemas']['EventDetailResponseDto'];
type ResumeReadModel = components['schemas']['ResumeReadModelDto'];

async function apiData<T>(request: APIRequestContext, path: string): Promise<T> {
  const response = await request.get(`${apiBaseUrl}${path}`);
  expect(response.status(), path).toBe(200);
  expect(response.headers()['cache-control'], path).toContain('no-store');
  const envelope: unknown = await response.json();
  if (!isRecord(envelope) || envelope['code'] !== 'SUCCESS' || !('data' in envelope)) {
    throw new Error(`Expected a successful API envelope for ${path}.`);
  }
  return envelope['data'] as T;
}

async function expectNotFound(request: APIRequestContext, path: string): Promise<void> {
  const response = await request.get(`${apiBaseUrl}${path}`);
  expect(response.status(), path).toBe(404);
  const envelope: unknown = await response.json();
  expect(isRecord(envelope) && envelope['code']).toBe('NOT_FOUND');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function apiQuery(path: string, query: Readonly<Record<string, string | number>>): string {
  const url = new URL(path, 'http://contract.invalid');
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, String(value));
  return `${url.pathname}${url.search}`;
}

async function expectCanonical(page: Page, path: string): Promise<void> {
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href', `https://portfolio.yamang02.com${path}`,
  );
}

test('API lists, filters, facets, and pagination stay on the Public contract', async ({ page }) => {
  const firstProjects = await apiData<ProjectList>(page.request, apiQuery('/api/v1/projects', { offset: 0, limit: 1 }));
  const nextProjects = await apiData<ProjectList>(page.request, apiQuery('/api/v1/projects', { offset: 1, limit: 1 }));
  expect(firstProjects.total).toBeGreaterThan(1);
  expect(firstProjects.items).toHaveLength(1);
  expect(nextProjects.items).toHaveLength(1);
  expect(nextProjects.items[0]?.publicId).not.toBe(firstProjects.items[0]?.publicId);
  expect(firstProjects.categoryCounts.technology.length).toBeGreaterThan(0);
  expect(firstProjects.categoryCounts.participation.length).toBeGreaterThan(0);
  expect(firstProjects.categoryCounts.status.length).toBeGreaterThan(0);

  const firstWritings = await apiData<WritingList>(page.request, apiQuery('/api/v1/writings', { offset: 0, limit: 1 }));
  const nextWritings = await apiData<WritingList>(page.request, apiQuery('/api/v1/writings', { offset: 1, limit: 1 }));
  expect(firstWritings.total).toBeGreaterThan(1);
  expect(nextWritings.items[0]?.publicId).not.toBe(firstWritings.items[0]?.publicId);
  expect(firstWritings.categoryCounts.type.length).toBeGreaterThan(0);

  const series = await apiData<components['schemas']['SeriesListResponseDto']>(
    page.request, apiQuery('/api/v1/series', { offset: 0, limit: 100 }),
  );
  expect(series.items.length).toBeGreaterThan(0);
  const seriesId = series.items[0]!.publicId;
  const seriesWritings = await apiData<WritingList>(page.request, apiQuery('/api/v1/writings', {
    offset: 0, limit: 20, seriesId,
  }));
  expect(seriesWritings.items.length).toBeGreaterThan(0);
  expect(seriesWritings.items.every((item) => item.series.some((membership) => membership.publicId === seriesId))).toBe(true);

  const teachings = await apiData<TeachingList>(page.request, apiQuery('/api/v1/teachings', { offset: 0, limit: 100 }));
  expect(teachings.items.length).toBeGreaterThan(0);
  expect(teachings.categoryCounts.type?.length ?? 0).toBeGreaterThan(0);
  const teachingWithOrganization = teachings.items.find(({ organizations }) => organizations.length > 0);
  const organizationId = teachingWithOrganization?.organizations[0]?.id;
  expect(organizationId).toBeTruthy();
  const filteredTeachings = await apiData<TeachingList>(page.request, apiQuery('/api/v1/teachings', {
    offset: 0, limit: 20, organizationIds: organizationId!,
  }));
  expect(filteredTeachings.items.length).toBeGreaterThan(0);
  expect(filteredTeachings.items.every((item) => item.organizations.some(({ id }) => id === organizationId))).toBe(true);

  const projectPage = await page.goto('/projects');
  expect(projectPage?.status()).toBe(200);
  const writingPage = await page.goto(`/writing?series=${encodeURIComponent(seriesId)}`);
  expect(writingPage?.status()).toBe(200);
  const teachingPage = await page.goto(`/teaching?organization=${encodeURIComponent(organizationId!)}`);
  expect(teachingPage?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: '교육', level: 1 })).toBeVisible();
});

test('single-value project facet filters stay available in API mode', async ({ page }) => {
  const projects = await apiData<ProjectList>(page.request, apiQuery('/api/v1/projects', { offset: 0, limit: 1 }));
  const technologyId = projects.items[0]?.technologies[0]?.id;
  expect(technologyId).toBeTruthy();
  const filteredProjects = await apiData<ProjectList>(page.request, apiQuery('/api/v1/projects', {
    offset: 0, limit: 20, technologyIds: technologyId!,
  }));
  expect(filteredProjects.items.length).toBeGreaterThan(0);
  expect(filteredProjects.items.every((item) => item.technologies.some(({ id }) => id === technologyId))).toBe(true);
});

test('public detail, series navigation, modal routes, and Resume role keys render in API mode', async ({ page }) => {
  const project = await apiData<ProjectDetail>(page.request, '/api/v1/projects/contract-project-public');
  const article = await apiData<WritingDetail>(page.request, '/api/v1/writings/contract-writing-article');
  const note = await apiData<WritingDetail>(page.request, '/api/v1/writings/contract-writing-note');
  const series = await apiData<SeriesDetail>(page.request, '/api/v1/series/contract-series-public');
  const teaching = await apiData<TeachingDetail>(page.request, '/api/v1/teachings/contract-teaching-public');
  const activity = await apiData<ActivityDetail>(page.request, '/api/v1/activities/contract-activity-public');
  const event = await apiData<EventDetail>(page.request, '/api/v1/events/contract-event-public');
  const resume = await apiData<ResumeReadModel>(page.request, '/api/v1/resume');
  const statistics = await apiData<TeachingStatistics>(page.request, '/api/v1/teachings/statistics');

  let response = await page.goto('/projects');
  expect(response?.status()).toBe(200);
  await expectCanonical(page, '/projects');
  response = await page.goto(`/projects/${project.publicId}`);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: project.title, level: 1 })).toBeVisible();
  await expectCanonical(page, `/projects/${encodeURIComponent(project.publicId)}`);
  expect(await page.locator('main [data-chip-kind="technology"]').count()).toBeGreaterThan(0);
  if (project.overview) {
    await expect(page.locator('main [class*="markdown"]')).toBeVisible();
  } else {
    test.info().annotations.push({
      type: 'contract-gap',
      description: 'The Public contract project fixture has no overview Markdown; project overview rendering is not exercised.',
    });
  }

  response = await page.goto('/writing');
  expect(response?.status()).toBe(200);
  await expectCanonical(page, '/writing');
  response = await page.goto(`/writing/${article.publicId}`);
  expect(response?.status()).toBe(200);
  await expect(page.locator('main [class*="markdown"]')).toBeVisible();
  await expectCanonical(page, `/writing/${encodeURIComponent(article.publicId)}`);
  expect(await page.locator('main [data-chip-kind="topic"]').count()).toBeGreaterThan(0);
  response = await page.goto(`/writing/${note.publicId}`);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: '메모', level: 1 })).toBeVisible();
  await expect(page.locator('main [class*="markdown"]')).toBeVisible();

  response = await page.goto('/teaching');
  expect(response?.status()).toBe(200);
  await expectCanonical(page, '/teaching');
  await expect(page.locator('main [class*="band"]')).toContainText(String(statistics.count ?? 0));
  response = await page.goto(`/teaching/${teaching.publicId}`);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: teaching.title, level: 1 })).toBeVisible();
  await expectCanonical(page, `/teaching/${encodeURIComponent(teaching.publicId)}`);

  response = await page.goto(`/activities/${activity.publicId}`);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: activity.title, level: 1 })).toBeVisible();
  await expectCanonical(page, `/activities/${encodeURIComponent(activity.publicId)}`);

  response = await page.goto(`/events/${event.publicId}`);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('dialog', { name: event.title })).toBeVisible();
  await expectCanonical(page, `/events/${encodeURIComponent(event.publicId)}`);
  const resumeEvent = resume.timeline.flatMap(({ event: resumeTimelineEvent }) => resumeTimelineEvent ? [resumeTimelineEvent] : [])[0];
  if (resumeEvent) {
    await page.goto('/resume');
    await page.getByRole('link', { name: resumeEvent.title, exact: true }).first().click();
    await expect(page.getByRole('dialog', { name: resumeEvent.title })).toBeVisible();
    await page.keyboard.press('Escape');
  }
  await page.goto(`/teaching/${teaching.publicId}`);
  if (teaching.events.some(({ publicId }) => publicId === event.publicId)) {
    await page.getByRole('link', { name: event.title, exact: true }).click();
    await expect(page.getByRole('dialog', { name: event.title })).toBeVisible();
    await page.keyboard.press('Escape');
  }

  if (series.writingIds.length > 1) {
    const firstWritingId = series.writingIds[0]!;
    const secondWritingId = series.writingIds[1]!;
    response = await page.goto(`/writing/${encodeURIComponent(firstWritingId)}?series=${encodeURIComponent(series.publicId)}`);
    expect(response?.status()).toBe(200);
    const nextLink = page.locator(`#series a[href^="/writing/${encodeURIComponent(secondWritingId)}"]`);
    await expect(nextLink).toBeVisible();
    await nextLink.click();
    await expect(page).toHaveURL(new RegExp(`/writing/${encodeURIComponent(secondWritingId)}\\?series=`));
  }

  const sectionByKey = new Map(resume.sections.filter(({ key }) => key !== null).map((section) => [section.key!, section]));
  for (const [role, configuredKeys] of Object.entries(RESUME_ROLE_SECTION_CONFIG)) {
    const configuredKeySet = new Set<string>(configuredKeys as readonly string[]);
    const expectedTitles = configuredKeys.flatMap((key) => {
      const section = sectionByKey.get(key);
      return section?.title ? [section.title] : [];
    });
    const missingConfiguredKeys = configuredKeys.filter((key) => !sectionByKey.has(key));
    expect(missingConfiguredKeys.length).toBeGreaterThan(0);
    response = await page.goto(`/resume/${role}`);
    expect(response?.status()).toBe(200);
    const html = await page.content();
    for (const title of expectedTitles) expect(html).toContain(title);
    for (const section of resume.sections) {
      if (section.key === null || !configuredKeySet.has(section.key)) {
        if (section.title) expect(html).not.toContain(section.title);
      }
    }
    await expectCanonical(page, `/resume/${role}`);
  }

  const organizationSection = resume.sections.find(
    ({ key }) => key === TEACHING_REPRESENTATIVE_ORGANIZATION_SECTION_KEY,
  );
  const resumeOrganizationNames = new Set(
    organizationSection?.groups.flatMap(({ rows }) => rows.map(({ title }) => title)) ?? [],
  );
  const representativeNames = statistics.organizations
    .map(({ name }) => name)
    .filter((name) => resumeOrganizationNames.has(name))
    .slice(0, 3);
  response = await page.goto('/teaching');
  expect(response?.status()).toBe(200);
  const teachingHtml = await page.content();
  for (const name of representativeNames) expect(teachingHtml).toContain(name);
});

test('hidden targets stay 404, and sitemap and HTML expose only public projections', async ({ page }) => {
  const projectList = await apiData<ProjectList>(page.request, apiQuery('/api/v1/projects', { offset: 0, limit: 100 }));
  const writingList = await apiData<WritingList>(page.request, apiQuery('/api/v1/writings', { offset: 0, limit: 100 }));
  const teachingList = await apiData<TeachingList>(page.request, apiQuery('/api/v1/teachings', { offset: 0, limit: 100 }));
  const resume = await apiData<ResumeReadModel>(page.request, '/api/v1/resume');
  expect(projectList.items.map(({ publicId }) => publicId)).not.toContain('contract-project-draft');
  expect(writingList.items.map(({ publicId }) => publicId)).not.toContain('contract-writing-draft');
  expect(teachingList.items.map(({ publicId }) => publicId)).not.toContain('contract-teaching-draft');

  for (const path of [
    '/projects/contract-project-draft',
    '/writing/contract-writing-draft',
    '/writing/contract-writing-hidden-target',
    '/teaching/contract-teaching-draft',
    '/activities/contract-activity-draft',
    '/events/contract-resume-event-private',
  ]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
  }
  await expectNotFound(page.request, '/api/v1/projects/contract-project-draft');
  await expectNotFound(page.request, '/api/v1/writings/contract-writing-draft');
  await expectNotFound(page.request, '/api/v1/teachings/contract-teaching-draft');
  await expectNotFound(page.request, '/api/v1/activities/contract-activity-draft');
  await expectNotFound(page.request, '/api/v1/events/contract-resume-event-private');

  const pageResponse = await page.goto('/resume');
  expect(pageResponse?.headers()['cache-control']).toContain('no-store');
  const html = await page.content();
  for (const privateField of [
    'credential_number', 'credentialNumber', 'private_note', 'privateNote', 'start_time', 'startTime',
  ]) expect(html).not.toContain(privateField);
  expect(html).not.toMatch(/https?:\/\/[^/\s:@]+:[^/\s@]+@/i);

  const activityIds = resume.timeline.flatMap(({ rows }) => rows
    .filter(({ kind, publicId }) => kind === 'activity' && publicId)
    .map(({ publicId }) => publicId!));
  const eventIds = new Set(resume.timeline.flatMap(({ event }) => event?.publicId ? [event.publicId] : []));
  for (const teaching of teachingList.items) {
    for (const event of teaching.events) eventIds.add(event.publicId);
  }

  const sitemapResponse = await page.request.get('/sitemap.xml');
  expect(sitemapResponse.status()).toBe(200);
  const sitemapXml = await sitemapResponse.text();
  const sitemapPaths = new Set([...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => new URL(match[1]!).pathname));
  for (const path of [
    '/resume', '/resume/developer', '/resume/educator', '/resume/entrepreneur',
    '/projects', '/teaching', '/writing',
    ...projectList.items.map(({ publicId }) => `/projects/${publicId}`),
    ...writingList.items.map(({ publicId }) => `/writing/${publicId}`),
    ...teachingList.items.map(({ publicId }) => `/teaching/${publicId}`),
    ...activityIds.map((publicId) => `/activities/${publicId}`),
    ...[...eventIds].map((publicId) => `/events/${publicId}`),
  ]) expect(sitemapPaths).toContain(path);
  for (const hiddenPath of [
    '/projects/contract-project-draft', '/writing/contract-writing-draft',
    '/teaching/contract-teaching-draft', '/activities/contract-activity-draft',
    '/events/contract-resume-event-private',
  ]) expect(sitemapPaths).not.toContain(hiddenPath);

  const robotsResponse = await page.request.get('/robots.txt');
  expect(robotsResponse.status()).toBe(200);
  const robots = await robotsResponse.text();
  expect(robots).toContain('Sitemap: https://portfolio.yamang02.com/sitemap.xml');
  expect(robots).toContain('Disallow: /dev/');

  const unknownLegacy = await page.goto('/articles/contract-unknown-legacy-id');
  expect(unknownLegacy?.status()).toBe(404);
});
