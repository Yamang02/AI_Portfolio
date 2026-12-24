import type { Teaching } from '@/entities/teaching';
import { relatedContentHref } from '@/entities/common';
import { EventLink } from '@/features/event';
import { ListBackLink } from '@/features/list-query';
import { Markdown } from '@/features/markdown';
import { formatPeriod } from '@/shared/lib/format';
import { Chip, CoverImage, DetailInfoPanel, DetailLayout, DetailTitle, Section, TeachingPerformanceBand, TimelineList } from '@/shared/ui';
import { ActivityLink } from '@/views/activity-detail/ActivityNavigation';
import { ResourceLinks } from '@/shared/media';
import { Sessions } from './Sessions';
import { teachingSections } from './toc';
import styles from './detail.module.css';
import detailStyles from '@/shared/ui/detail-grammar.module.css';

export function TeachingDetail({ teaching }: Readonly<{ teaching: Teaching }>) {
  const sections = teachingSections(teaching);
  const back = <div className={styles.back}><ListBackLink listPath="/teaching" detailPath={`/teaching/${teaching.publicId}`} /></div>;
  const infoGroups = [
    { label: '속성', content: <div className={detailStyles.infoLines}>
      {/* Values only, in a fixed order: organizations, then roles after a gap (2026-12-25 user decision). */}
      {teaching.organizations.map((item) => <span key={item.id}>{item.name}</span>)}
      {teaching.roles.map((item, index) => <span key={item} className={index === 0 && teaching.organizations.length > 0 ? detailStyles.infoGroupStart : undefined}>{item}</span>)}
    </div> },
    { label: '행사', content: teaching.events.map((item) => <EventLink key={item.id} publicId={item.id}>{item.name}</EventLink>) },
    { label: '자료', content: <div className={detailStyles.linkButtons}><ResourceLinks resources={teaching.resources} /></div> },
    { label: '주제', content: <div className={detailStyles.infoChips}>{teaching.topics.map((item) => <span key={item} title={item}><Chip variant="badge" kind="topic">{item}</Chip></span>)}</div> },
    { label: '기술', content: <div className={detailStyles.infoChips}>{teaching.technologies.map((item) => <span key={item} title={item}><Chip variant="badge" kind="technology">{item}</Chip></span>)}</div> },
  ];
  return <DetailLayout back={back} info={<DetailInfoPanel groups={infoGroups} tocItems={sections} />}
    header={<><header className={detailStyles.header}><DetailTitle back={back} narrowBack={<ListBackLink listPath="/teaching" detailPath={`/teaching/${teaching.publicId}`} showLabel />}><h1>{teaching.title}</h1></DetailTitle>
      <p className={detailStyles.metadata}>{teaching.type.name} · {formatPeriod(teaching.period)}</p>
    </header>{teaching.coverUrl && <div className={styles.coverHeader}><CoverImage url={teaching.coverUrl} title={teaching.title} /></div>}</>}>
      {teaching.description && <Section id="overview" title="개요"><div className={detailStyles.overview}>
        <Markdown headingPrefix="overview-">{teaching.description}</Markdown></div></Section>}
      {(teaching.performance.count != null || teaching.performance.hours != null)
        && <TeachingPerformanceBand count={teaching.performance.count} hours={teaching.performance.hours} size="small"
          className={styles.performanceBand} />}
      {teaching.sessions.length > 0 && <Sessions sessions={teaching.sessions} />}
      {teaching.related.length > 0 && <Section id="related" title="관련 콘텐츠"><TimelineList items={teaching.related.map((item) => ({
        href: relatedContentHref(item),
        title: item.title, kind: item.kind, date: item.date?.value.replaceAll('-', '.'),
        content: item.kind === 'activity' ? <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink> : undefined,
      }))} /></Section>}
  </DetailLayout>;
}
