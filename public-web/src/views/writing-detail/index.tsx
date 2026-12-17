import Link from 'next/link';
import type { Writing } from '@/entities/writing';
import type { Series } from '@/entities/series';
import { getWriting } from '@/entities/writing/api';
import { ListBackLink } from '@/features/list-query';
import { extractHeadings, Markdown } from '@/features/markdown';
import { Chip, DetailLayout, Section, TableOfContents } from '@/shared/ui';
import { ActivityLink } from '@/views/activity-detail/ActivityNavigation';
import styles from './detail.module.css';

const labels = { article: '글', dev_log: '개발 일지', essay: '수필', note: '메모' };

export async function WritingDetail({ writing, series }: Readonly<{ writing: Writing; series: Series | null }>) {
  const headings = [...extractHeadings(writing.body),
    ...((writing.tags.length || writing.technologies.length) ? [{ id: 'classification', label: '분류' }] : []),
    ...(series || writing.series.length ? [{ id: 'series', label: '연재' }] : []),
    ...(writing.related.length ? [{ id: 'related', label: '관련 콘텐츠' }] : [])];
  const index = series?.writingIds.indexOf(writing.publicId) ?? -1;
  const ids = index >= 0 && series ? [series.writingIds[index - 1], series.writingIds[index + 1]] : [];
  const neighbors = await Promise.all(ids.map((id) => id ? getWriting(id) : null));
  return <DetailLayout back={<div className={styles.back}>
    <ListBackLink listPath="/writing" detailPath={`/writing/${writing.publicId}`} />
  </div>}
    header={<header className={styles.header}><p>{labels[writing.type]} · {writing.publishedAt.replaceAll('-', '.')}</p>
      <h1 className={writing.title ? undefined : styles.visuallyHidden}>{writing.title || '제목 없는 메모'}</h1>
    </header>}>
    <div className={styles.content}><div className={styles.body}>
      {writing.coverUrl && <div className={styles.cover} style={{ backgroundImage: `url(${writing.coverUrl})` }} />}
      <Markdown>{writing.body}</Markdown>
      {(writing.tags.length > 0 || writing.technologies.length > 0) && <Section id="classification" title="분류">
        {writing.technologies.map((item) => <Link key={`technology-${item}`}
          href={`/writing?technology=${encodeURIComponent(item)}`}><Chip>{item}</Chip></Link>)}
        {writing.tags.map((item) => <Link key={`tag-${item}`}
          href={`/writing?tag=${encodeURIComponent(item)}`}><Chip>{item}</Chip></Link>)}
      </Section>}
      {series && index >= 0 ? <Section id="series" title="연재">
        <Link
          href={`/writing?series=${encodeURIComponent(series.publicId)}`}>{series.title}</Link> {index + 1}/{series.writingIds.length}
        {neighbors.map((item,
          i) => item
            && <p key={item.publicId}><Link
            href={`/writing/${encodeURIComponent(item.publicId)}?series=${encodeURIComponent(series.publicId)}`}>
          {i === 0 ? '이전' : '다음'} · {item.title || '제목 없는 메모'}</Link></p>)}
      </Section> : writing.series.length > 0 && <Section id="series" title="연재">{writing.series.map((item) =>
        <p key={item.publicId}><Link
          href={`/writing?series=${encodeURIComponent(item.publicId)}`}>{item.title}</Link></p>)}</Section>}
      {writing.related.length > 0 && <Section id="related" title="관련 콘텐츠">{writing.related.map((item) =>
        <p key={`${item.kind}-${item.publicId}`}>{item.kind === 'activity' ?
          <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink> :
          <Link href={`/${item.kind === 'project' ? 'projects' : item.kind}/${encodeURIComponent(item.publicId)}`}>
            {item.title}
          </Link>}</p>)}</Section>}
    </div>{headings.length > 0 && <div className={styles.desktopToc}><TableOfContents items={headings} /></div>}</div>
  </DetailLayout>;
}
