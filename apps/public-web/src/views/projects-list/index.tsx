import { listFeaturedProjectsOrEmpty, listProjectMetadata, listProjects } from '@/entities/project/api';
import { projectOptionLabel } from '@/entities/project/labels';
import type { CategoryCount } from '@/entities/common';
import { MotionTitle } from '@/features/jamo-motion';
import { ListControls, parseListQuery, type RawSearchParams } from '@/features/list-query';
import { ListLayout, Section, SectionHeader } from '@/shared/ui';
import { ProjectGrid } from '@/widgets/project-card';
import styles from './projects.module.css';

function labelled(group: string, options: readonly CategoryCount[]): CategoryCount[] {
  return options.map((option) => ({ ...option, name: projectOptionLabel(group, option.id, option.name) }));
}

function byUsage(options: readonly CategoryCount[]): CategoryCount[] {
  return [...options].sort((left, right) => right.count - left.count || left.name.localeCompare(right.name));
}

export async function ProjectsList({ searchParams }: Readonly<{ searchParams: RawSearchParams }>) {
  const sorts = { manual: '관리자 지정', recent: '최근 수행', published: '최근 발행' };
  const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
  const requestedSort = first(searchParams.sort);
  const initialSort = requestedSort && Object.hasOwn(sorts, requestedSort) ? requestedSort as keyof typeof sorts : 'manual';
  const hasConditions = Boolean(first(searchParams.search)?.trim() ||
    ['participation', 'status', 'technology'].some((key) => {
      const value = searchParams[key];
      return Array.isArray(value) ? value.some(Boolean) : Boolean(value);
    }));
  const [initial, featured] = await Promise.all([
    hasConditions ? undefined : listProjects({ sort: initialSort }),
    listFeaturedProjectsOrEmpty(),
  ]);
  const all = initial ?? await listProjectMetadata();
  const config = { groups: all.categoryCounts, sorts, ignorePage: true, legacyNameGroups: ['technology'] };
  const query = parseListQuery(searchParams, config);
  const sort = query.sort === 'recent' || query.sort === 'published' ? query.sort : 'manual';
  const result = initial ?? await listProjects({ search: query.search, sort, page: query.page, ...query.selections });
  const filters = [
    { key: 'participation', label: '참여 형태', options: labelled('participation', result.categoryCounts.participation ?? []) },
    { key: 'status', label: '진행 상태', options: labelled('status', result.categoryCounts.status ?? []) },
    { key: 'technology', label: '기술', options: byUsage(result.categoryCounts.technology ?? []) },
  ];
  const featuredIds = new Set(featured.map((project) => project.publicId));
  // With no conditions the 주요 프로젝트 band already shows the featured cards, so the list below shows the rest
  // (2026-12-24 user decision). Any search or filter hides the band and lists every match again.
  const bandShown = !hasConditions && featured.length > 0;
  const rest = bandShown ? result.items.filter((item) => !featuredIds.has(item.publicId)) : result.items;
  const items = rest.length > 0 ? rest : result.items;
  const total = result.total - (result.items.length - items.length);
  return <ListLayout title={<MotionTitle title="프로젝트" />}
    band={bandShown && <div className={styles.featured}>
      {/* The project page is the archive: 주요 is one row of the same three-column cards, without stars, and a
          전체 프로젝트 header opens the rest (2026-12-25 user decision). 이력 stays the curated showcase. */}
      <Section title="주요 프로젝트"><ProjectGrid projects={featured} /></Section>
      <div className={styles.allHeader}><SectionHeader>전체 프로젝트</SectionHeader></div>
    </div>}>
    <ListControls query={query} config={config} categories={[]} filters={filters} total={total}
      overall={all.total} area="프로젝트가" ending={{ kind: 'all' }}>
      <ProjectGrid projects={items} featuredIds={bandShown ? undefined : featuredIds} restoreList />
    </ListControls>
  </ListLayout>;
}
