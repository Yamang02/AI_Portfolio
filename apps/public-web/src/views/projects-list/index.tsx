import { FolderKanban, User, Users } from 'lucide-react';
import { listProjectMetadata, listProjects } from '@/entities/project/api';
import { MotionTitle } from '@/features/jamo-motion';
import { ListControls, ListDetailLink, parseListQuery, type RawSearchParams } from '@/features/list-query';
import { formatPeriod } from '@/shared/lib/format';
import { DefaultThumbnail, ListLayout } from '@/shared/ui';
import { CardTitle } from './CardTitle';
import styles from './projects.module.css';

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
  const initial = hasConditions ? undefined : await listProjects({ sort: initialSort });
  const all = initial ?? await listProjectMetadata();
  const config = { groups: all.categoryCounts, sorts, ignorePage: true, legacyNameGroups: ['technology'] };
  const query = parseListQuery(searchParams, config);
  const sort = query.sort === 'recent' || query.sort === 'published' ? query.sort : 'manual';
  const result = initial ?? await listProjects({ search: query.search, sort, page: query.page, ...query.selections });
  const filters = [
    { key: 'participation', label: '참여 형태', options: result.categoryCounts.participation ?? [] },
    { key: 'status', label: '진행 상태', options: result.categoryCounts.status ?? [] },
    { key: 'technology', label: 'Technology', options: result.categoryCounts.technology ?? [] },
  ];
  return <ListLayout title={<MotionTitle title="프로젝트" />}>
    <ListControls query={query} config={config} categories={[]} filters={filters} total={result.total}
      overall={all.total} area="프로젝트가" ending={{ kind: 'all' }}>
      <div className={styles.grid}>
        {result.items.map((item) => <article key={item.publicId} className={styles.card}>
          <ListDetailLink href={`/projects/${encodeURIComponent(item.publicId)}`} className={styles.link}>
            <div className={styles.thumbnail}>
              {item.coverUrl ? <div className={styles.image} style={{ backgroundImage: `url(${item.coverUrl})` }} /> :
                <DefaultThumbnail icon={<FolderKanban />} />}
              {item.participation && <span className={styles.participationBadge}
                data-placeholder={item.coverUrl ? undefined : ''} role="img"
                aria-label={item.participation === 'team' ? '팀' : '개인'}>
                {item.participation === 'team' ? <Users size={16} aria-hidden="true" /> : <User size={16} aria-hidden="true" />}
              </span>}
            </div>
            <div className={styles.text}><div className={styles.titleRow}>
              <CardTitle title={item.title} />
              <span className={styles.period}>{formatPeriod(item.period)}</span>
            </div>
            {item.summary && <p className={styles.summary}>{item.summary}</p>}</div>
          </ListDetailLink>
        </article>)}
      </div>
    </ListControls>
  </ListLayout>;
}
