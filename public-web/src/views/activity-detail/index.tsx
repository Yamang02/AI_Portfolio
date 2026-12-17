import Link from 'next/link';
import { Building2, CalendarRange, IdCard } from 'lucide-react';
import type { Activity } from '@/entities/activity';
import { EventLink } from '@/features/event';
import { Markdown } from '@/features/markdown';
import { formatPeriod } from '@/shared/lib/format';
import { DetailLayout, Section, TableOfContents } from '@/shared/ui';
import { Sessions } from './Sessions';
import { activitySections } from './toc';
import { ActivityBack, ActivityLink } from './ActivityNavigation';
import styles from './detail.module.css';

export { ActivityLink } from './ActivityNavigation';

export function ActivityDetail({ activity }: Readonly<{ activity: Activity }>) {
  const sections = activitySections(activity);
  return <DetailLayout back={<div className={styles.back}><ActivityBack publicId={activity.publicId} />
  </div>}
    header={<header className={styles.header}><p>{activity.type.name}</p><h1>{activity.title}</h1>
      <p className={styles.metadata}>{activity.organizations.length > 0 && <span role="group" aria-label={`기관: ${activity.organizations.map((item) => item.name).join(', ')}`}><Building2 aria-hidden="true" />{activity.organizations.map((item) => item.name).join(', ')}</span>}
        {activity.roles.length > 0 && <span role="group" aria-label={`역할: ${activity.roles.join(', ')}`}><IdCard aria-hidden="true" />{activity.roles.join(', ')}</span>}
        <span role="group" aria-label={`기간: ${formatPeriod(activity.period)}`}><CalendarRange aria-hidden="true" />{formatPeriod(activity.period)}</span></p>
      {activity.events.map((item) => <p key={item.id}><EventLink publicId={item.id}>{item.name}</EventLink></p>)}
    </header>}>
    <div className={styles.content}><div className={styles.body}>
      {(activity.performance.count != null || activity.performance.hours != null)
        && <div
        className={styles.performance}>
        {activity.performance.count != null && <span>{activity.performance.count}회</span>}
        {activity.performance.hours != null && <span>{activity.performance.hours}시간</span>}
      </div>}
      {activity.description && <Section id="overview" title="소개"><Markdown headingPrefix="overview-">{activity.description}</Markdown></Section>}
      {activity.sessions.length > 0 && <Sessions sessions={activity.sessions} />}
      {activity.resources.length > 0 && <Section id="resources" title="관련 자료">{activity.resources.map((item) =>
        <p key={item.url}><a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer">{item.label} ↗</a></p>)}</Section>}
      {activity.related.length > 0 && <Section id="related" title="관련 콘텐츠">{activity.related.map((item) =>
        <p key={`${item.kind}-${item.publicId}`}>{item.kind === 'activity' ?
          <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink> :
          <Link href={`/${item.kind === 'project' ? 'projects' : item.kind}/${encodeURIComponent(item.publicId)}`}>
            {item.title}
          </Link>}</p>)}</Section>}
    </div>{sections.length > 0 && <div className={styles.desktopToc}><TableOfContents items={sections} /></div>}</div>
  </DetailLayout>;
}
