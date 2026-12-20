import { CircleCheck, IdCard, User, Users } from 'lucide-react';
import type { Project } from '@/entities/project';
import { participationLabels, statusLabels } from '@/entities/project/labels';
import { ListBackLink } from '@/features/list-query';
import { extractHeadings, Markdown } from '@/features/markdown';
import { formatPeriod } from '@/shared/lib/format';
import { Chip, CoverImage, DetailInfoPanel, DetailLayout, DetailTitle, IconText, Section, SiteIconLink, TimelineList } from '@/shared/ui';
import { ActivityLink } from '@/views/activity-detail/ActivityNavigation';
import styles from './detail.module.css';
import detailStyles from '@/shared/ui/detail-grammar.module.css';

export function ProjectDetail({ project }: Readonly<{ project: Project }>) {
  const back = <div className={styles.back}><ListBackLink listPath="/projects" detailPath={`/projects/${project.publicId}`} /></div>;
  const headings = [
    ...(project.summary || project.overview ? [{ id: 'overview', label: '개요' }] : []),
    ...(project.overview ? extractHeadings(project.overview, 'overview-') : []),
    ...(project.contributions ? [{ id: 'contributions', label: '핵심 성과' }] : []),
    ...(project.contributions ? extractHeadings(project.contributions, 'contributions-') : []),
    ...(project.related.length ? [{ id: 'related', label: '관련 콘텐츠' }] : []),
  ];
  const attributes = [
    project.participation && <IconText key="participation" icon={project.participation === 'team' ? <Users aria-hidden="true" /> : <User aria-hidden="true" />} size="body-sm">{participationLabels[project.participation]}</IconText>,
    project.status && <IconText key="status" icon={<CircleCheck aria-hidden="true" />} size="body-sm">{statusLabels[project.status]}</IconText>,
    ...project.roles.map((role) => <IconText key={role} icon={<IdCard aria-hidden="true" />} size="body-sm">{role}</IconText>),
  ].filter(Boolean);
  const infoGroups = [
    { label: '속성', content: <div className={detailStyles.infoLines}>{attributes}</div> },
    { label: '링크', content: <div className={detailStyles.linkButtons}>{project.links.map((link) => <SiteIconLink key={link.url} label={link.label} url={link.url} variant="button" />)}</div> },
    { label: '기술', content: <div className={detailStyles.infoChips}>{project.technologies.map((item, index) => <Chip key={`${project.technologyIds[index] ?? item}-${item}`} title={item} variant="link" kind="technology" href={`/projects?technology=${encodeURIComponent(project.technologyIds[index] ?? item)}`}>{item}</Chip>)}</div> },
  ];
  return <DetailLayout back={back} info={<DetailInfoPanel groups={infoGroups} tocItems={headings} />}
    header={<header className={detailStyles.header}>
      <DetailTitle back={back} narrowBack={<ListBackLink listPath="/projects" detailPath={`/projects/${project.publicId}`} showLabel />}><h1>{project.title}</h1></DetailTitle>
      <p className={detailStyles.metadata}>{formatPeriod(project.period)}</p>
    </header>}>
      {project.coverUrl && <CoverImage url={project.coverUrl} title={project.title} />}
      {(project.summary || project.overview) && <Section id="overview" title="개요">
        {project.summary && <p className={detailStyles.lead}>{project.summary}</p>}
        {project.overview && <div className={detailStyles.overview}><Markdown headingPrefix="overview-">{project.overview}</Markdown></div>}
      </Section>}
        {project.contributions
          && <Section
          id="contributions" title="핵심 성과"><Markdown headingPrefix="contributions-">{project.contributions}</Markdown></Section>}
        {project.related.length > 0 && <Section id="related" title="관련 콘텐츠"><TimelineList items={project.related.map((item) => ({
          href: `/${item.kind === 'project' ? 'projects' : item.kind}/${encodeURIComponent(item.publicId)}`,
          title: item.title, kind: item.kind, date: item.date?.value.replaceAll('-', '.'),
          content: item.kind === 'activity' ? <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink> : undefined,
        }))} /></Section>}
  </DetailLayout>;
}
