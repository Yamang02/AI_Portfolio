import Link from 'next/link';
import { User, Users } from 'lucide-react';
import type { Project } from '@/entities/project';
import { ListBackLink } from '@/features/list-query';
import { extractHeadings, Markdown } from '@/features/markdown';
import { formatPeriod } from '@/shared/lib/format';
import { Chip, DetailInfoPanel, DetailLayout, DetailTitle, Section, SiteIconLink, TimelineList } from '@/shared/ui';
import { ActivityLink } from '@/views/activity-detail/ActivityNavigation';
import styles from './detail.module.css';

export function ProjectDetail({ project }: Readonly<{ project: Project }>) {
  const back = <div className={styles.back}><ListBackLink listPath="/projects" detailPath={`/projects/${project.publicId}`} /></div>;
  const headings = [
    ...(project.overview ? extractHeadings(project.overview, 'overview-') : []),
    ...(project.contributions ? [{ id: 'contributions', label: '기여' }] : []),
    ...(project.contributions ? extractHeadings(project.contributions, 'contributions-') : []),
    ...(project.related.length ? [{ id: 'related', label: '관련 콘텐츠' }] : []),
  ];
  const attributes = [
    project.participation && <span key="participation">{project.participation === 'team' ? <Users size={16} aria-hidden="true" /> : <User size={16} aria-hidden="true" />} {project.participation === 'team' ? '팀' : '개인'}</span>,
    project.status && <span key="status">{{ in_progress: '진행 중', completed: '완료', on_hold: '보류' }[project.status]}</span>,
    ...project.roles.map((role) => <span key={role}>{role}</span>),
  ].filter(Boolean);
  const infoGroups = [
    { label: '속성', content: <div className={styles.infoInline}>{attributes}</div> },
    { label: '링크', content: <div className={styles.linkButtons}>{project.links.map((link) => <SiteIconLink key={link.url} label={link.label} url={link.url} variant="button" />)}</div> },
    { label: '기술', content: <div className={styles.infoChips}>{project.technologies.map((item) => <Link key={item} href={`/projects?technology=${encodeURIComponent(item)}`} title={item}><Chip>{item}</Chip></Link>)}</div> },
  ];
  return <DetailLayout back={back} info={<DetailInfoPanel groups={infoGroups} tocItems={headings} />}
    header={<header className={styles.header}>
      <DetailTitle back={back}><h1>{project.title}</h1></DetailTitle>
      <p className={styles.metadata}>{formatPeriod(project.period)}</p>
    </header>}>
      {project.coverUrl && <div className={styles.cover} style={{ backgroundImage: `url(${project.coverUrl})` }} role="img" aria-label={`${project.title} 대표 이미지`} />}
      {project.summary && <p className={styles.summary}>{project.summary}</p>}
      {project.overview && <div className={styles.body}><Markdown headingPrefix="overview-">{project.overview}</Markdown></div>}
        {project.contributions
          && <Section
          id="contributions" title="기여"><Markdown headingPrefix="contributions-">{project.contributions}</Markdown></Section>}
        {project.related.length > 0 && <Section id="related" title="관련 콘텐츠"><TimelineList items={project.related.map((item) => ({
          href: `/${item.kind === 'project' ? 'projects' : item.kind}/${encodeURIComponent(item.publicId)}`,
          title: item.title, kind: item.kind, date: item.date?.value.replaceAll('-', '.'),
          content: item.kind === 'activity' ? <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink> : undefined,
        }))} /></Section>}
  </DetailLayout>;
}
