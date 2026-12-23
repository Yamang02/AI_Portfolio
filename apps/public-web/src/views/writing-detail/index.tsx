import { writingTypeLabels } from '@/entities/writing/labels';
import { kdcLabel, kdcName } from '@/entities/writing/kdc';
import Link from 'next/link';
import type { Writing } from '@/entities/writing';
import type { Series } from '@/entities/series';
import { listWriting } from '@/entities/writing/api';
import { ListBackLink } from '@/features/list-query';
import { extractHeadings, Markdown } from '@/features/markdown';
import { Chip, DetailInfoPanel, DetailLayout, DetailTitle, IconText, KIND_ICONS, Section, TimelineList } from '@/shared/ui';
import { AssetMedia } from '@/shared/media';
import { ActivityLink } from '@/views/activity-detail/ActivityNavigation';
import detailStyles from '@/shared/ui/detail-grammar.module.css';
import styles from './detail.module.css';

const labels = writingTypeLabels;

/** Every writing in the series, in series order, for the panel list and the prev/next section. */
async function seriesMembers(series: Series): Promise<readonly Writing[]> {
  const first = await listWriting({ series: series.publicId });
  const rest = first.pageCount > 1
    ? await Promise.all(Array.from({ length: first.pageCount - 1 }, (_, index) =>
      listWriting({ series: series.publicId, page: index + 2 })))
    : [];
  const byId = new Map([...first.items, ...rest.flatMap((page) => page.items)]
    .map((item) => [item.publicId, item]));
  return series.writingIds.flatMap((id) => byId.get(id) ?? []);
}

export async function WritingDetail({ writing, series }: Readonly<{ writing: Writing; series: Series | null }>) {
  const index = series?.writingIds.indexOf(writing.publicId) ?? -1;
  const members = series && index >= 0 ? await seriesMembers(series) : [];
  const headings = [...(writing.summary ? [{ id: 'summary', label: '요약' }] : []), ...extractHeadings(writing.body ?? ''),
    ...(series && index >= 0 ? [{ id: 'series', label: '연재' }] : [])];
  const neighbors = index >= 0 ? [members[index - 1], members[index + 1]] : [];
  const backLink = <ListBackLink listPath="/writing" detailPath={`/writing/${writing.publicId}`} />;
  const back = <div className={styles.back}>{backLink}</div>;
  const labeledBack = <ListBackLink listPath="/writing" detailPath={`/writing/${writing.publicId}`} showLabel />;
  const seriesItems = series ? [series] : writing.series;
  const seriesLine = seriesItems.length > 0 ? <div className={styles.seriesHeader}>{seriesItems.map((item) =>
    <Link key={item.publicId} href={`/writing?series=${encodeURIComponent(item.publicId)}`} title={item.title}>{item.title}</Link>)}
    {series && index >= 0 && <span className={styles.seriesPosition}>{index + 1}/{series.writingCount}</span>}</div> : null;
  const infoGroups = [
    // Wide screens show the code with its name; the stacked narrow panel shows the name alone.
    ...(writing.kdcCode ? [{ label: '분류', content: <span title={kdcLabel(writing.kdcCode)}>
      <span className={styles.kdcWide}>{kdcLabel(writing.kdcCode)}</span>
      <span className={styles.kdcNarrow}>{kdcName(writing.kdcCode)}</span>
    </span> }] : []),
    { label: '기술·태그', content: <div className={detailStyles.infoChips}>
    {writing.technologies.map((item, index) => <Chip key={`technology-${writing.technologyIds[index] ?? item}`} title={item} variant="link" kind="technology" href={`/writing?technology=${encodeURIComponent(writing.technologyIds[index] ?? item)}`}>{item}</Chip>)}
    {writing.tags.map((item, index) => <Chip key={`tag-${writing.tagIds[index] ?? item}`} title={item} variant="link" kind="topic" href={`/writing?tag=${encodeURIComponent(writing.tagIds[index] ?? item)}`}>{item}</Chip>)}
  </div> },
    ...(series && members.length > 0 ? [{ label: '시리즈', content: <ol className={styles.seriesList}>
      {members.map((item, memberIndex) => {
        const current = item.publicId === writing.publicId;
        return <li key={item.publicId} className={current ? styles.seriesCurrent : undefined}>
          <span className={styles.seriesNumber}>{memberIndex + 1}</span>
          <Link href={`/writing/${encodeURIComponent(item.publicId)}?series=${encodeURIComponent(series.publicId)}`}
            title={item.title || '메모'} aria-current={current ? 'page' : undefined}>{item.title || '메모'}</Link>
        </li>;
      })}
    </ol> }] : []),
    ...(writing.related.length > 0 ? [{ label: '관련 콘텐츠', content: <div className={`${detailStyles.infoLines} ${styles.relatedList}`}>
      {writing.related.map((item) => {
        const Icon = KIND_ICONS[item.kind];
        return <IconText key={`${item.kind}-${item.publicId}`} icon={<Icon aria-hidden="true" />} size="body-sm">
          {item.kind === 'activity'
            ? <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink>
            : <Link href={`/${item.kind === 'project' ? 'projects' : item.kind}/${encodeURIComponent(item.publicId)}`}>{item.title}</Link>}
        </IconText>;
      })}
    </div> }] : []),
    ...(writing.createdAt || writing.updatedAt ? [{ label: '관리 정보', content: <span>{[writing.createdAt && `생성 ${writing.createdAt.replaceAll('-', '.')}`, writing.updatedAt && `수정 ${writing.updatedAt.replaceAll('-', '.')}`].filter(Boolean).join(' · ')}</span> }] : []),
  ];
  const tocItems = headings.map(({ id, label }) => ({ id, label }));
  return <DetailLayout back={back} info={<DetailInfoPanel groups={infoGroups} tocItems={tocItems} />}
    header={<header className={detailStyles.header}>
      <DetailTitle back={back} narrowBack={seriesLine ? backLink : labeledBack} eyebrow={seriesLine}><h1>{writing.title || '메모'}</h1></DetailTitle>
      <p className={detailStyles.metadata}>{labels[writing.type]}{writing.publishedAt && ` · ${writing.publishedAt.replaceAll('-', '.')}`}</p>
    </header>}>
      {writing.coverUrl && <AssetMedia url={writing.coverUrl} presentation="cover" className={styles.cover} label="글 대표 이미지" />}
      {writing.summary && <Section id="summary" title="요약"><p className={detailStyles.lead}>{writing.summary}</p></Section>}
      {writing.body && <div className={styles.body}><Markdown>{writing.body}</Markdown></div>}
      {series && index >= 0 ? <Section id="series" title="연재">
        <TimelineList items={neighbors.flatMap((item, neighborIndex) => item ? [{
          href: `/writing/${encodeURIComponent(item.publicId)}?series=${encodeURIComponent(series.publicId)}`,
          title: item.title || '메모',
          kind: 'writing', date: item.publishedAt?.replaceAll('-', '.'), direction: neighborIndex === 0 ? '이전' as const : '다음' as const,
        }] : [])} />
      </Section> : null}
  </DetailLayout>;
}
