import { Building2, IdCard } from 'lucide-react';
import type { Teaching } from '@/entities/teaching';
import { EventLink } from '@/features/event';
import { ListBackLink } from '@/features/list-query';
import { Markdown } from '@/features/markdown';
import { formatPeriod } from '@/shared/lib/format';
import { Chip, CoverImage, DetailInfoPanel, DetailLayout, DetailTitle, IconText, Section, SiteIconLink, TeachingPerformanceBand, TimelineList } from '@/shared/ui';
import { ActivityLink } from '@/views/activity-detail/ActivityNavigation';
import { Sessions } from './Sessions';
import { teachingSections } from './toc';
import styles from './detail.module.css';
import detailStyles from '@/shared/ui/detail-grammar.module.css';

export function TeachingDetail({ teaching }: Readonly<{ teaching: Teaching }>) {
  const sections = teachingSections(teaching);
  const organization = teaching.organizations[0]?.name;
  const organizationLabel = teaching.organizations.length > 1
    ? `${organization} 외 ${teaching.organizations.length - 1}곳`
    : organization;
  const back = <div className={styles.back}><ListBackLink listPath="/teaching" detailPath={`/teaching/${teaching.publicId}`} /></div>;
  const infoGroups = [
    { label: '속성', content: <div className={detailStyles.infoInline}>
      {organizationLabel && <IconText icon={<Building2 aria-hidden="true" />} size="body-sm">{organizationLabel}</IconText>}
      {teaching.roles.map((item) => <IconText key={item} icon={<IdCard aria-hidden="true" />} size="body-sm">{item}</IconText>)}
    </div> },
    { label: '행사', content: teaching.events.map((item) => <EventLink key={item.id} publicId={item.id}>{item.name}</EventLink>) },
    { label: '자료', content: <div className={detailStyles.linkButtons}>{teaching.resources.map((item) => <SiteIconLink key={item.url} label={item.label} url={item.url} variant="button" />)}</div> },
    { label: '주제', content: <div className={detailStyles.infoChips}>{teaching.skills.map((item) => <span key={item} title={item}><Chip variant="badge" kind="topic">{item}</Chip></span>)}</div> },
    { label: '기술', content: <div className={detailStyles.infoChips}>{teaching.technologies.map((item) => <span key={item} title={item}><Chip variant="badge" kind="technology">{item}</Chip></span>)}</div> },
  ];
  return <DetailLayout back={back} info={<DetailInfoPanel groups={infoGroups} tocItems={sections} />}
    header={<><header className={detailStyles.header}><DetailTitle back={back}><h1>{teaching.title}</h1></DetailTitle>
      <p className={detailStyles.metadata}>{teaching.type.name} · {formatPeriod(teaching.period)}</p>
    </header>{teaching.coverUrl && <div className={styles.coverHeader}><CoverImage url={teaching.coverUrl} title={teaching.title} /></div>}</>}>
      {teaching.description && <div className={detailStyles.summary}><Markdown headingPrefix="overview-">{teaching.description}</Markdown></div>}
      {(teaching.performance.count != null || teaching.performance.hours != null || teaching.organizations.length >= 2)
        && <TeachingPerformanceBand count={teaching.performance.count} hours={teaching.performance.hours}
          organizations={teaching.organizations.length >= 2 ? teaching.organizations.length : undefined}
          className={styles.performanceBand} />}
      {teaching.sessions.length > 0 && <Sessions sessions={teaching.sessions} />}
      {teaching.related.length > 0 && <Section id="related" title="관련 콘텐츠"><TimelineList items={teaching.related.map((item) => ({
        href: `/${item.kind === 'project' ? 'projects' : item.kind}/${encodeURIComponent(item.publicId)}`,
        title: item.title, kind: item.kind, date: item.date?.value.replaceAll('-', '.'),
        content: item.kind === 'activity' ? <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink> : undefined,
      }))} /></Section>}
  </DetailLayout>;
}
