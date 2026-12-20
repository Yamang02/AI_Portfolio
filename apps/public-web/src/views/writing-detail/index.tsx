import { writingTypeLabels } from '@/entities/writing/labels';
import Link from 'next/link';
import type { Writing } from '@/entities/writing';
import type { Series } from '@/entities/series';
import { getWriting } from '@/entities/writing/api';
import { ListBackLink } from '@/features/list-query';
import { extractHeadings, Markdown } from '@/features/markdown';
import { Chip, DetailInfoPanel, DetailLayout, DetailTitle, LetterboxImage, Section, TimelineList } from '@/shared/ui';
import { ActivityLink } from '@/views/activity-detail/ActivityNavigation';
import detailStyles from '@/shared/ui/detail-grammar.module.css';
import styles from './detail.module.css';

const labels = writingTypeLabels;

export async function WritingDetail({ writing, series }: Readonly<{ writing: Writing; series: Series | null }>) {
  const index = series?.writingIds.indexOf(writing.publicId) ?? -1;
  const headings = [...(writing.summary ? [{ id: 'summary', label: '요약' }] : []), ...extractHeadings(writing.body ?? ''),
    ...(series && index >= 0 ? [{ id: 'series', label: '연재' }] : []),
    ...(writing.related.length ? [{ id: 'related', label: '관련 콘텐츠' }] : [])];
  const ids = index >= 0 && series ? [series.writingIds[index - 1], series.writingIds[index + 1]] : [];
  const neighbors = await Promise.all(ids.map((id) => id ? getWriting(id) : null));
  const backLink = <ListBackLink listPath="/writing" detailPath={`/writing/${writing.publicId}`} />;
  const back = <div className={styles.back}>{backLink}</div>;
  const labeledBack = <ListBackLink listPath="/writing" detailPath={`/writing/${writing.publicId}`} showLabel />;
  const seriesItems = series ? [series] : writing.series;
  const seriesLine = seriesItems.length > 0 ? <div className={styles.seriesHeader}>{seriesItems.map((item) =>
    <Link key={item.publicId} href={`/writing?series=${encodeURIComponent(item.publicId)}`} title={item.title}>{item.title}</Link>)}
    {series && index >= 0 && <span className={styles.seriesPosition}>{index + 1}/{series.writingCount}</span>}</div> : null;
  const infoGroups = [{ label: '기술·태그', content: <div className={detailStyles.infoChips}>
    {writing.technologies.map((item, index) => <Chip key={`technology-${writing.technologyIds[index] ?? item}`} title={item} variant="link" kind="technology" href={`/writing?technology=${encodeURIComponent(writing.technologyIds[index] ?? item)}`}>{item}</Chip>)}
    {writing.tags.map((item, index) => <Chip key={`tag-${writing.tagIds[index] ?? item}`} title={item} variant="link" kind="topic" href={`/writing?tag=${encodeURIComponent(writing.tagIds[index] ?? item)}`}>{item}</Chip>)}
  </div> }];
  const tocItems = headings.map(({ id, label }) => ({ id, label }));
  return <DetailLayout back={back} info={<DetailInfoPanel groups={infoGroups} tocItems={tocItems} />}
    header={<header className={detailStyles.header}>
      <DetailTitle back={back} narrowBack={seriesLine ? backLink : labeledBack} eyebrow={seriesLine}><h1>{writing.title || '메모'}</h1></DetailTitle>
      <p className={detailStyles.metadata}>{labels[writing.type]}{writing.publishedAt && ` · ${writing.publishedAt.replaceAll('-', '.')}`}</p>
    </header>}>
      {writing.coverUrl && <LetterboxImage url={writing.coverUrl} className={styles.cover} label="글 대표 이미지" />}
      {writing.summary && <Section id="summary" title="요약"><p className={detailStyles.lead}>{writing.summary}</p></Section>}
      {writing.body && <div className={styles.body}><Markdown>{writing.body}</Markdown></div>}
      {series && index >= 0 ? <Section id="series" title="연재">
        <TimelineList items={neighbors.flatMap((item, neighborIndex) => item ? [{
          href: `/writing/${encodeURIComponent(item.publicId)}?series=${encodeURIComponent(series.publicId)}`,
          title: item.title || '메모',
          kind: 'writing', date: item.publishedAt?.replaceAll('-', '.'), direction: neighborIndex === 0 ? '이전' as const : '다음' as const,
        }] : [])} />
      </Section> : null}
      {writing.related.length > 0 && <Section id="related" title="관련 콘텐츠"><TimelineList items={writing.related.map((item) => ({
        href: `/${item.kind === 'project' ? 'projects' : item.kind}/${encodeURIComponent(item.publicId)}`,
        title: item.title, kind: item.kind, date: item.date?.value.replaceAll('-', '.'),
        content: item.kind === 'activity' ? <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink> : undefined,
      }))} /></Section>}
  </DetailLayout>;
}
