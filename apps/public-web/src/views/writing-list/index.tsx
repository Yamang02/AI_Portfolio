import { writingTypeLabels } from '@/entities/writing/labels';
import { MotionTitle } from '@/features/jamo-motion';
import { listWriting } from '@/entities/writing/api';
import type { WritingType } from '@/entities/writing';
import { getSeries } from '@/entities/series/api';
import { ListControls, ListDetailLink, parseListQuery, type RawSearchParams } from '@/features/list-query';
import { DefaultThumbnail, KIND_ICONS, ListLayout, ListRow } from '@/shared/ui';
import { AssetMedia } from '@/shared/media';
import styles from './writing.module.css';

const labels = writingTypeLabels;
function isWritingType(value: string): value is WritingType { return Object.hasOwn(labels, value); }

export async function WritingList({ searchParams }: Readonly<{ searchParams: RawSearchParams }>) {
  const all = await listWriting();
  const config = { groups: all.categoryCounts, sorts: { recent: '최근 발행', oldest: '오래된 발행' }, legacyNameGroups: ['technology', 'tag'] };
  const query = parseListQuery(searchParams, config);
  const hasListConditions = Boolean(query.search || query.series || query.page !== 1 || query.sort === 'oldest' ||
    Object.values(query.selections).some((values) => values.length > 0));
  const result = hasListConditions ? await listWriting({ ...query.selections, type: query.selections.type?.filter(isWritingType),
    series: query.series,
      search: query.search,
      page: query.page,
      sort: query.sort === 'oldest' ? 'oldest' : 'recent' }) : all;
  const series = query.series ? await getSeries(query.series) : null;
  const categories = [
    { key: 'series', label: '연재', options: (result.categoryCounts.series ?? []).filter((item) =>
      (all.categoryCounts.series ?? []).some((original) => original.id === item.id && original.count > 0)),
        single: true },
    { key: 'type', label: '글 유형', options: (result.categoryCounts.type ?? []).map((option) => ({
      ...option,
      name: isWritingType(option.id) ? labels[option.id] : option.name,
    })) },
  ];
  const filters = [
    { key: 'year', label: '발행 연도', options: result.categoryCounts.year ?? [] },
    { key: 'technology', label: '기술', options: result.categoryCounts.technology ?? [] },
    { key: 'tag', label: '태그', options: result.categoryCounts.tag ?? [] },
    { key: 'project', label: '프로젝트', options: result.categoryCounts.project ?? [] },
  ];
  return <ListLayout title={<MotionTitle title="글" />} band={series && <div className={styles.band}>
    {series.coverUrl ? <AssetMedia url={series.coverUrl} presentation="thumbnail" className={styles.seriesImage} /> :
      <DefaultThumbnail icon={<KIND_ICONS.writing />} />}
    <div><h2>{series.title}</h2>{series.summary
      && <p>{series.summary}</p>}<span>{series.writingCount}편</span></div>
  </div>}>
    <ListControls query={{ ...query, page: result.page }} config={config} categories={categories} filters={filters}
      total={result.total} overall={all.total} area="글이" ending={{ kind: 'pages', size: 12, pageCount: result.pageCount }}>
      <div>{result.items.map((item) => <article key={item.publicId}
        className={[styles.row, !item.coverUrl && styles.textOnly].filter(Boolean).join(' ')}>
        <ListDetailLink href={`/writing/${encodeURIComponent(item.publicId)}${query.series ?
          `?series=${encodeURIComponent(query.series)}` : ''}`} className={styles.link}>
          <ListRow thumbnail={item.coverUrl ? <AssetMedia url={item.coverUrl} presentation="thumbnail" className={styles.image}
            label={`${item.title ?? '메모'} 대표 이미지`} /> : undefined}
            caption={<>{labels[item.type]}{item.series.map((membership) =>
              ` · ${membership.title} ${String(membership.order).padStart(2, '0')}`)}</>}
            title={item.title ?? ''}
            footer={item.title && <div className={styles.writingFooter}>
              <p className={styles.writingSummary}>{item.summary || item.excerpt || item.body || ''}</p>
              {item.publishedAt && <time className={styles.publishedAt} dateTime={item.publishedAt}>{item.publishedAt.replaceAll('-', '.')}</time>}
            </div>}
            untitledBody={!item.title ? item.excerpt || item.body || '' : undefined}
            untitledMeta={!item.title && item.publishedAt && <time className={styles.publishedAt} dateTime={item.publishedAt}>
              {item.publishedAt.replaceAll('-', '.')}
            </time>} />
        </ListDetailLink>
      </article>)}</div>
    </ListControls>
  </ListLayout>;
}
