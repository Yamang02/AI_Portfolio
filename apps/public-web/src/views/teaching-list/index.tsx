import { listTeaching } from '@/entities/teaching/api';
import { MotionTitle } from '@/features/jamo-motion';
import { ListControls, parseListQuery, type RawSearchParams } from '@/features/list-query';
import { ListLayout, TeachingPerformanceBand } from '@/shared/ui';
import { TeachingDisplay, TeachingViewControl } from './TeachingDisplay';

export async function TeachingList({ searchParams }: Readonly<{ searchParams: RawSearchParams }>) {
  const all = await listTeaching();
  const config = { groups: all.categoryCounts, sorts: { recent: '최근 수행', oldest: '오래된 수행' } };
  const query = parseListQuery(searchParams, config);
  const result = await listTeaching({ ...query.selections, search: query.search, page: query.page,
    sort: query.sort === 'oldest' ? 'oldest' : 'recent' });
  const categories = [{ key: 'type', label: '교육 유형', options: result.categoryCounts.type ?? [] }];
  const filters = [
    { key: 'year', label: '수행 연도', options: result.categoryCounts.year ?? [] },
    { key: 'organization', label: '기관', options: result.categoryCounts.organization ?? [] },
    { key: 'role', label: '역할', options: result.categoryCounts.role ?? [] },
  ];
  const summary = result.summary;
  const shownOrganizations = summary.organizations.slice(0, 3);
  const otherOrganizations = Math.max(0, (summary.organizationCount ?? 0) - shownOrganizations.length);
  return <ListLayout title={<MotionTitle title="교육" />} band={all.total > 0 && <TeachingPerformanceBand
    organizations={summary.organizationCount} courses={all.total} count={summary.count} hours={summary.hours}
    note={<>
      {shownOrganizations.length > 0 && <span>{shownOrganizations.map((item) => item.name).join(' · ')}
        {otherOrganizations > 0 && ` 외 ${otherOrganizations}곳`}</span>}
      <span>{summary.types.map((item) => item.name).join(' · ')}</span>
    </>} asOf={summary.calculatedAt.replaceAll('-', '.')} />}>
    <ListControls query={query} config={config} categories={categories} filters={filters}
      total={result.total} overall={all.total} area="교육이" ending={{ kind: 'more', size: 24 }}
      viewControl={<TeachingViewControl query={query} />}>
      <TeachingDisplay items={result.items} query={query} />
    </ListControls>
  </ListLayout>;
}
