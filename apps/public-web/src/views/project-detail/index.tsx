import { CircleCheck, IdCard, User, Users } from 'lucide-react';
import type { Project } from '@/entities/project';
import { participationLabels, statusLabels } from '@/entities/project/labels';
import { ListBackLink } from '@/features/list-query';
import { extractHeadings, Markdown } from '@/features/markdown';
import { formatPeriod } from '@/shared/lib/format';
import Link from 'next/link';
import { writingTypeLabels } from '@/entities/writing/labels';
import { Chip, CoverImage, DetailInfoPanel, DetailLayout, DetailTitle, IconText, InternalLinkButton, KIND_ICONS, Section, SiteIconLink } from '@/shared/ui';
import styles from './detail.module.css';
import detailStyles from '@/shared/ui/detail-grammar.module.css';

const writingHref = (publicId: string) => `/writing/${encodeURIComponent(publicId)}`;
const projectWritingsHref = (publicId: string) => `/writing?project=${encodeURIComponent(publicId)}`;

export function ProjectDetail({ project, writingCount = 0 }: Readonly<{ project: Project; writingCount?: number }>) {
  const back = <div className={styles.back}><ListBackLink listPath="/projects" detailPath={`/projects/${project.publicId}`} /></div>;
  const headings = [
    ...(project.summary || project.overview ? [{ id: 'overview', label: '개요' }] : []),
    ...(project.overview ? extractHeadings(project.overview, 'overview-') : []),
    ...(project.contributions ? [{ id: 'contributions', label: '핵심 성과' }] : []),
    ...(project.contributions ? extractHeadings(project.contributions, 'contributions-') : []),
    ...(project.featuredWritings.length ? [{ id: 'featured-writings', label: '대표 글' }] : []),
  ];
  const attributes = [
    project.participation && <IconText key="participation" icon={project.participation === 'team' ? <Users aria-hidden="true" /> : <User aria-hidden="true" />} size="body-sm">{participationLabels[project.participation]}</IconText>,
    project.status && <IconText key="status" icon={<CircleCheck aria-hidden="true" />} size="body-sm">{statusLabels[project.status]}</IconText>,
    ...project.roles.map((role) => <IconText key={role} icon={<IdCard aria-hidden="true" />} size="body-sm">{role}</IconText>),
  ].filter(Boolean);
  const infoGroups = [
    { label: '속성', content: <div className={detailStyles.infoLines}>{attributes}</div> },
    { label: '링크', content: <div className={detailStyles.linkButtons}>{project.links.map((link) => <SiteIconLink key={link.url} label={link.label} url={link.url} variant="button" />)}</div> },
    // Featured posts sit under the external links, drawn like them but opening inside the site.
    { label: '대표 글', content: project.featuredWritings.length > 0 && <div className={detailStyles.linkButtons}>{project.featuredWritings.map((item) =>
      <InternalLinkButton key={item.publicId} href={writingHref(item.publicId)} label={item.title ?? writingTypeLabels[item.type]}
        icon={<KIND_ICONS.writing aria-hidden="true" />} />)}</div> },
    { label: '기술', content: <div className={detailStyles.infoChips}>{project.technologies.map((item, index) => <Chip key={`${project.technologyIds[index] ?? item}-${item}`} title={item} variant="link" kind="technology" href={`/projects?technology=${encodeURIComponent(project.technologyIds[index] ?? item)}`}>{item}</Chip>)}</div> },
    // Tags (AI coding tools, concepts) open the writing list filtered by the tag.
    { label: '태그', content: project.tags.length > 0 && <div className={detailStyles.infoChips}>{project.tags.map((item, index) => <Chip key={`tag-${project.tagIds[index] ?? item}`} title={item} variant="link" kind="topic" href={`/writing?tag=${encodeURIComponent(project.tagIds[index] ?? item)}`}>{item}</Chip>)}</div> },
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
        {/* Featured posts as cards under 핵심 성과; other linked posts are not listed here. */}
        {project.featuredWritings.length > 0 && <Section id="featured-writings" title="대표 글">
          <div className={styles.writingCards}>{project.featuredWritings.map((item) =>
            <article key={item.publicId} className={styles.writingCard}>
              <Link href={writingHref(item.publicId)} className={styles.writingCardLink}>
                <span className={styles.writingCardType}>{writingTypeLabels[item.type]}</span>
                <h3 className={styles.writingCardTitle}>{item.title ?? writingTypeLabels[item.type]}</h3>
                {item.summary && <p className={styles.writingCardSummary}>{item.summary}</p>}
                {item.excerpt && <p className={styles.writingCardExcerpt}>{item.excerpt}</p>}
              </Link>
            </article>)}</div>
        </Section>}
        {/* Every post linked to this project, featured or not, sits one tap away in the filtered writing list. */}
        {writingCount > 0 && <p className={styles.allWritings}>
          <Link href={projectWritingsHref(project.publicId)}>이 프로젝트 글 {writingCount}개 보기</Link></p>}
  </DetailLayout>;
}
