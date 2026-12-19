import { loadTeachingList } from '@/entities/teaching/api';
import { getTeachingRepresentativeOrganizations } from '@/entities/resume/api';
import { selectRepresentativeTeachingOrganizations } from '@/entities/common';
import { getDataMode } from '@/shared/config';
import { MotionTitle } from '@/features/jamo-motion';
import { ListControls, type RawSearchParams } from '@/features/list-query';
import { ListLayout, TeachingPerformanceBand } from '@/shared/ui';
import { TeachingDisplay, TeachingViewControl } from './TeachingDisplay';

export async function TeachingList({ searchParams }: Readonly<{ searchParams: RawSearchParams }>) {
  const { query, list: result, overallTotal } = await loadTeachingList(searchParams);
  const config = { groups: result.categoryCounts, sorts: { recent: '최근 수행', oldest: '오래된 수행' } };
  const categories = [{ key: 'type', label: '교육 유형', options: result.categoryCounts.type ?? [] }];
  const filters = [
    { key: 'year', label: '수행 연도', options: result.categoryCounts.year ?? [] },
    { key: 'organization', label: '기관', options: result.categoryCounts.organization ?? [] },
    { key: 'role', label: '역할', options: result.categoryCounts.role ?? [] },
  ];
  const summary = result.summary;
  const resumeSectionOrganizations = getDataMode() === 'fixture'
    ? summary.organizations
    : await getTeachingRepresentativeOrganizations();
  const representativeOrganizations = selectRepresentativeTeachingOrganizations(summary.organizations, resumeSectionOrganizations);
  const shownOrganizations = representativeOrganizations.slice(0, 3);
  const otherOrganizations = Math.max(0, (summary.organizationCount ?? 0) - shownOrganizations.length);
  return <ListLayout title={<MotionTitle title="교육" />} band={overallTotal > 0 && <TeachingPerformanceBand
    organizations={summary.organizationCount} courses={overallTotal} count={summary.count} hours={summary.hours}
    note={<>
      {shownOrganizations.length > 0 && <span>{shownOrganizations.map((item) => item.name).join(' · ')}
        {otherOrganizations > 0 && ` 외 ${otherOrganizations}곳`}</span>}
      <span>{summary.types.map((item) => item.name).join(' · ')}</span>
    </>} asOf={summary.calculatedAt.slice(0, 10).replaceAll('-', '.')} />}>
    <ListControls query={query} config={config} categories={categories} filters={filters}
      total={result.total} overall={overallTotal} area="교육이" ending={{ kind: 'more', size: 24 }}
      viewControl={<TeachingViewControl query={query} />}>
      <TeachingDisplay items={result.items} query={query} />
    </ListControls>
  </ListLayout>;
}
