import { Star, User, Users } from 'lucide-react';
import { listFeaturedProjectsOrEmpty, listProjectMetadata, listProjects } from '@/entities/project/api';
import { projectOptionLabel } from '@/entities/project/labels';
import type { CategoryCount } from '@/entities/common';
import { MotionTitle } from '@/features/jamo-motion';
import { ListControls, parseListQuery, type RawSearchParams } from '@/features/list-query';
import { Legend, ListLayout, Section } from '@/shared/ui';
import { FeaturedProjects, ProjectCard } from '@/widgets/project-card';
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
    { key: 'technology', label: 'Technology', options: byUsage(result.categoryCounts.technology ?? []) },
  ];
  const featuredIds = new Set(featured.map((project) => project.publicId));
  return <ListLayout title={<MotionTitle title="프로젝트" />}
    band={!hasConditions && featured.length > 0 && <div className={styles.featured}>
      <Section title="주요 프로젝트"><FeaturedProjects projects={featured} /></Section>
    </div>}>
    <ListControls query={query} config={config} categories={[]} filters={filters} total={result.total}
      overall={all.total} area="프로젝트가" ending={{ kind: 'all' }}>
      <Legend className={styles.legend} items={[
        { key: 'individual', label: '개인', icon: <User aria-hidden="true" /> },
        { key: 'team', label: '팀', icon: <Users aria-hidden="true" /> },
        ...(featured.length ? [{ key: 'featured', label: '주요 프로젝트', icon: <Star aria-hidden="true" className={styles.legendStar} /> }] : []),
      ]} />
      <div className={styles.grid}>
        {result.items.map((item) => <ProjectCard key={item.publicId} project={item}
          featured={featuredIds.has(item.publicId)} restoreList />)}
      </div>
    </ListControls>
  </ListLayout>;
}
