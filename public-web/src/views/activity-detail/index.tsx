import { Building2, IdCard } from 'lucide-react';
import type { Activity } from '@/entities/activity';
import { EventLink } from '@/features/event';
import { Markdown } from '@/features/markdown';
import { formatPeriod } from '@/shared/lib/format';
import { CoverImage, DetailInfoPanel, DetailLayout, DetailTitle, Section, SiteIconLink, TimelineList } from '@/shared/ui';
import { Sessions } from './Sessions';
import { activitySections } from './toc';
import { ActivityBack, ActivityLink } from './ActivityNavigation';
import styles from './detail.module.css';

export { ActivityLink } from './ActivityNavigation';

export function ActivityDetail({ activity }: Readonly<{ activity: Activity }>) {
  const sections = activitySections(activity);
  const back = <div className={styles.back}><ActivityBack publicId={activity.publicId} /></div>;
  const infoGroups = [
    { label: '속성', content: <div className={styles.infoInline}>
      {activity.organizations.map((item) => <span key={item.id}><Building2 size={16} aria-hidden="true" /> {item.name}</span>)}
      {activity.roles.map((item) => <span key={item}><IdCard size={16} aria-hidden="true" /> {item}</span>)}
    </div> },
    { label: '실적', content: (activity.performance.count != null || activity.performance.hours != null) && <div className={styles.performance}>
      {activity.performance.count != null && <span>{activity.performance.count}회</span>}
      {activity.performance.hours != null && <span>{activity.performance.hours}시간</span>}
    </div> },
    { label: '행사', content: activity.events.map((item) => <EventLink key={item.id} publicId={item.id}>{item.name}</EventLink>) },
    { label: '자료', content: <div className={styles.linkButtons}>{activity.resources.map((item) => <SiteIconLink key={item.url} label={item.label} url={item.url} variant="button" />)}</div> },
  ];
  return <DetailLayout back={back} info={<DetailInfoPanel groups={infoGroups} tocItems={sections} />}
    header={<><header className={styles.header}><DetailTitle back={back}><h1>{activity.title}</h1></DetailTitle>
      <p className={styles.metadata}>{activity.type.name} · {formatPeriod(activity.period)}</p>
    </header>{activity.coverUrl && <div className={styles.coverHeader}><CoverImage url={activity.coverUrl} title={activity.title} /></div>}</>}>
      {activity.coverUrl && <div className={styles.mediaBody}><CoverImage url={activity.coverUrl} title={activity.title} /></div>}
      {activity.description && <div className={styles.summary}><Markdown headingPrefix="overview-">{activity.description}</Markdown></div>}
      {activity.sessions.length > 0 && <Sessions sessions={activity.sessions} />}
      {activity.related.length > 0 && <Section id="related" title="관련 콘텐츠"><TimelineList items={activity.related.map((item) => ({
        href: `/${item.kind === 'project' ? 'projects' : item.kind}/${encodeURIComponent(item.publicId)}`,
        title: item.title, kind: item.kind, date: item.date?.value.replaceAll('-', '.'),
        content: item.kind === 'activity' ? <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink> : undefined,
      }))} /></Section>}
  </DetailLayout>;
}
