import Link from 'next/link';
import { Building2, CalendarRange, IdCard } from 'lucide-react';
import type { Teaching } from '@/entities/teaching';
import { EventLink } from '@/features/event';
import { ListBackLink } from '@/features/list-query';
import { Markdown } from '@/features/markdown';
import { formatPeriod } from '@/shared/lib/format';
import { Chip, DetailLayout, Section, TableOfContents } from '@/shared/ui';
import { ActivityLink } from '@/views/activity-detail/ActivityNavigation';
import { Sessions } from './Sessions';
import { teachingSections } from './toc';
import styles from './detail.module.css';

export function TeachingDetail({ teaching }: Readonly<{ teaching: Teaching }>) {
  const sections = teachingSections(teaching);
  const organization = teaching.organizations[0]?.name;
  const organizationLabel = teaching.organizations.length > 1
    ? `${organization} 외 ${teaching.organizations.length - 1}곳`
    : organization;
  return <DetailLayout back={<div className={styles.back}>
    <ListBackLink listPath="/teaching" detailPath={`/teaching/${teaching.publicId}`} />
  </div>}
    header={<header className={styles.header}><p>{teaching.type.name}</p><h1>{teaching.title}</h1>
      <p className={styles.metadata}>{organizationLabel && <span role="group" aria-label={`기관: ${organizationLabel}`}><Building2 aria-hidden="true" />{organizationLabel}</span>}
        {teaching.roles.length > 0 && <span role="group" aria-label={`역할: ${teaching.roles.join(', ')}`}><IdCard aria-hidden="true" />{teaching.roles.join(', ')}</span>}
        <span role="group" aria-label={`기간: ${formatPeriod(teaching.period)}`}><CalendarRange aria-hidden="true" />{formatPeriod(teaching.period)}</span></p>
      {teaching.events.map((item) => <p key={item.id}><EventLink publicId={item.id}>{item.name}</EventLink></p>)}
    </header>}>
    <div className={styles.content}><div className={styles.body}>
      {(teaching.performance.count != null || teaching.performance.hours != null)
        && <div
        className={styles.performance}>
        {teaching.performance.count != null && <span>{teaching.performance.count}회</span>}
        {teaching.performance.hours != null && <span>{teaching.performance.hours}시간</span>}
      </div>}
      {teaching.description && <Section id="overview" title="소개"><Markdown headingPrefix="overview-">{teaching.description}</Markdown></Section>}
      {teaching.sessions.length > 0 && <Sessions sessions={teaching.sessions} />}
      {teaching.resources.length > 0 && <Section id="resources" title="관련 자료">{teaching.resources.map((item) =>
        <p key={item.url}><a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer">{item.label} ↗</a></p>)}</Section>}
      {(teaching.skills.length > 0 || teaching.technologies.length > 0) && <Section id="skills" title="역량과 기술">
        {[...teaching.skills, ...teaching.technologies].map((item) => <Chip key={item}>{item}</Chip>)}
      </Section>}
      {teaching.related.length > 0 && <Section id="related" title="관련 콘텐츠">{teaching.related.map((item) =>
        <p key={`${item.kind}-${item.publicId}`}>{item.kind === 'activity' ?
          <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink> :
          <Link href={`/${item.kind === 'project' ? 'projects' : item.kind}/${encodeURIComponent(item.publicId)}`}>
            {item.title}
          </Link>}</p>)}</Section>}
    </div>{sections.length > 0 && <div className={styles.desktopToc}><TableOfContents items={sections} /></div>}</div>
  </DetailLayout>;
}
