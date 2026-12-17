import Link from 'next/link';
import { User, Users } from 'lucide-react';
import type { Project } from '@/entities/project';
import { ListBackLink } from '@/features/list-query';
import { extractHeadings, Markdown } from '@/features/markdown';
import { formatPeriod } from '@/shared/lib/format';
import { Chip, DetailLayout, Section, TableOfContents } from '@/shared/ui';
import { ActivityLink } from '@/views/activity-detail/ActivityNavigation';
import styles from './detail.module.css';

export function ProjectDetail({ project }: Readonly<{ project: Project }>) {
  const headings = [
    ...(project.overview ? extractHeadings(project.overview, 'overview-') : []),
    ...(project.contributions ? [{ id: 'contributions', label: '기여' }] : []),
    ...(project.contributions ? extractHeadings(project.contributions, 'contributions-') : []),
    ...(project.technologies.length ? [{ id: 'technologies', label: '사용 기술' }] : []),
    ...(project.related.length ? [{ id: 'related', label: '관련 콘텐츠' }] : []),
  ];
  return <DetailLayout back={<div className={styles.back}>
    <ListBackLink listPath="/projects" detailPath={`/projects/${project.publicId}`} />
  </div>}
    header={<header className={styles.header}>
      {project.participation && <p>{project.participation === 'team' ? <Users size={16} /> : <User size={16} />}
        {' '}{project.participation === 'team' ? '팀' : '개인'}</p>}
      <h1>{project.title}</h1>
      <p>{[formatPeriod(project.period),
        project.status && ({ in_progress: '진행 중',
        completed: '완료',
        on_hold: '보류' })[project.status],
        ...project.roles].filter(Boolean).join(' · ')}</p>
      {project.links.map((link) => <a key={link.url}
        href={link.url}
        target="_blank"
        rel="noopener noreferrer">{link.label} ↗ </a>)}
    </header>}>
    <div className={styles.content}>
      <div className={styles.body}>
        {project.coverUrl && <div className={styles.cover} style={{ backgroundImage: `url(${project.coverUrl})` }} />}
        {project.summary && <p>{project.summary}</p>}
        {project.overview && <Markdown headingPrefix="overview-">{project.overview}</Markdown>}
        {project.contributions
          && <Section
          id="contributions" title="기여"><Markdown headingPrefix="contributions-">{project.contributions}</Markdown></Section>}
        {project.technologies.length > 0 && <Section id="technologies" title="사용 기술">{project.technologies.map((item) =>
          <Link key={item}
            href={`/projects?technology=${encodeURIComponent(item)}`}><Chip>{item}</Chip></Link>)}</Section>}
        {project.related.length > 0 && <Section id="related" title="관련 콘텐츠">{project.related.map((item) =>
          <p key={`${item.kind}-${item.publicId}`}>{item.kind === 'activity' ?
            <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink> :
            <Link href={`/${item.kind === 'project' ? 'projects' : item.kind}/${encodeURIComponent(item.publicId)}`}>
              {item.title}
            </Link>}</p>)}</Section>}
      </div>
      {headings.length > 0 && <div className={styles.desktopToc}><TableOfContents items={headings} /></div>}
    </div>
  </DetailLayout>;
}
