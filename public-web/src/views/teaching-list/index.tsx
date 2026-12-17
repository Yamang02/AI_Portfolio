import { listTeaching } from '@/entities/teaching/api';
import { MotionTitle } from '@/features/jamo-motion';
import { ListControls, ListDetailLink, parseListQuery, type RawSearchParams } from '@/features/list-query';
import { formatPeriod } from '@/shared/lib/format';
import { ListLayout } from '@/shared/ui';
import styles from './teaching.module.css';
import yearTable from '@/shared/styles/year-table.module.css';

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
  const otherOrganizations = Math.max(0, (summary.organizationCount ?? 0) - summary.organizations.length);
  const years = [...new Set(result.items.map((item) => item.period.start.value.slice(0, 4)))];
  return <ListLayout title={<MotionTitle title="교육" />} band={all.total > 0 && <div className={styles.band}>
    {summary.count !== undefined && <span><strong>{summary.count}</strong> 회차</span>}
    {summary.hours !== undefined && <span><strong>{summary.hours}</strong> 시간</span>}
    {summary.organizationCount !== undefined && <span><strong>{summary.organizationCount}</strong> 기관</span>}
    <span>{summary.organizations.map((item) => item.name).join(' · ')}
      {otherOrganizations > 0 && ` 외 ${otherOrganizations}곳`} · {summary.types.map((item) => item.name).join(' · ')}</span>
    <small>{summary.calculatedAt.replaceAll('-', '.')} 기준</small>
  </div>}>
    <ListControls query={query} config={config} categories={categories} filters={filters}
      total={result.total} overall={all.total} area="교육이" ending={{ kind: 'more', size: 24 }}>
      <div role="table" aria-label="교육 목록">
      <div role="row" className={`${styles.tableHeader} ${yearTable.header}`}>{['기간', '기관', '과정', '역할', '회차', '시간'].map((label) =>
        <span role="columnheader" key={label}>{label}</span>)}</div>
      {years.map((year) => <section key={year} className={`${styles.year} ${yearTable.year}`} role="rowgroup">
        <h2>{year}</h2>
        {result.items.filter((item) => item.period.start.value.startsWith(year)).map((item) => <div
          key={item.publicId} className={styles.row} role="row">
          <span role="cell" className={styles.period}><span className={styles.sr}>기간: </span>{formatPeriod(item.period)}</span>
          <span role="cell" className={styles.organization}><span className={styles.sr}>기관: </span>
            {item.organizations[0]?.name}{item.organizations.length > 1 && ` 외 ${item.organizations.length - 1}곳`}</span>
          <span role="cell" className={styles.title}><span className={styles.sr}>과정명: </span>
            <ListDetailLink href={`/teaching/${encodeURIComponent(item.publicId)}`}>{item.title}</ListDetailLink>
            {' · '}{item.type.name}</span>
          <span role="cell" className={styles.role}><span className={styles.sr}>역할: </span>{item.roles.join(' · ')}</span>
          <span role="cell" className={styles.count}><span className={styles.sr}>회차: </span>
            {item.performance.count !== undefined && `${item.performance.count}회`}</span>
          <span role="cell" className={styles.hours}><span className={styles.sr}>시간: </span>
            {item.performance.hours !== undefined && `${item.performance.hours}시간`}</span>
        </div>)}
      </section>)}
      </div>
    </ListControls>
  </ListLayout>;
}
