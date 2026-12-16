import { FolderKanban, User, Users } from 'lucide-react';
import { listProjects } from '@/entities/project/api';
import { MotionTitle } from '@/features/jamo-motion';
import { ListControls, ListDetailLink, parseListQuery, type RawSearchParams } from '@/features/list-query';
import { formatPeriod } from '@/shared/lib/format';
import { DefaultThumbnail, ListLayout } from '@/shared/ui';
import styles from './projects.module.css';

export async function ProjectsList({ searchParams }: Readonly<{ searchParams: RawSearchParams }>) {
  const all = await listProjects();
  const config = { groups: all.categoryCounts, sorts: { manual: '관리자 지정', recent: '최근 수행', published: '최근 발행' } };
  const query = parseListQuery(searchParams, config);
  const sort = query.sort === 'recent' || query.sort === 'published' ? query.sort : 'manual';
  const result = await listProjects({ search: query.search, sort, page: query.page, ...query.selections });
  const filters = [
    { key: 'participation', label: '참여 형태', options: result.categoryCounts.participation ?? [] },
    { key: 'status', label: '진행 상태', options: result.categoryCounts.status ?? [] },
    { key: 'technology', label: 'Technology', options: result.categoryCounts.technology ?? [] },
  ];
  return <ListLayout title={<MotionTitle title="프로젝트" />}>
    <ListControls query={query} config={config} categories={[]} filters={filters} total={result.total}
      overall={all.total} area="프로젝트가">
      <div className={styles.grid}>
        {result.items.map((item) => <article key={item.publicId} className={styles.card}>
          <ListDetailLink href={`/projects/${encodeURIComponent(item.publicId)}`} className={styles.link}>
            {item.coverUrl ? <div className={styles.image} style={{ backgroundImage: `url(${item.coverUrl})` }} /> :
              <DefaultThumbnail icon={<FolderKanban />} />}
            <div className={styles.text}><div className={styles.meta}>{formatPeriod(item.period)}
              {item.participation && <> · <span title={item.participation === 'team' ? '팀' : '개인'}>
                {item.participation === 'team' ? <Users size={16} aria-hidden="true" /> : <User size={16} aria-hidden="true" />}
                <span className={styles.sr}>{item.participation === 'team' ? '팀' : '개인'}</span></span></>}</div>
            <h2>{item.title}</h2>
            {item.summary && <p>{item.summary}</p>}</div>
          </ListDetailLink>
        </article>)}
      </div>
    </ListControls>
  </ListLayout>;
}
