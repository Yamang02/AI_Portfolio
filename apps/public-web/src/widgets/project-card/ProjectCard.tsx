import Link from 'next/link';
import type { ReactNode } from 'react';
import { FolderKanban, Star, User, Users } from 'lucide-react';
import type { Project } from '@/entities/project';
import { participationLabels } from '@/entities/project/labels';
import { ListDetailLink } from '@/features/list-query';
import { formatPeriod } from '@/shared/lib/format';
import { Chip, DefaultThumbnail } from '@/shared/ui';
import { CardTitle } from './CardTitle';
import styles from './project-card.module.css';

/** Cards show this many technologies; the rest collapse into one "+N" chip. */
export const CARD_TECHNOLOGY_LIMIT = 3;

type ProjectCardProps = Readonly<{
  project: Project;
  featured?: boolean;
  /** Restores the list's scroll and query when returning from the detail page. */
  restoreList?: boolean;
}>;

function CardLink({ href, restoreList, children }: Readonly<{ href: string; restoreList: boolean; children: ReactNode }>) {
  return restoreList
    ? <ListDetailLink href={href} className={styles.link}>{children}</ListDetailLink>
    : <Link href={href} className={styles.link}>{children}</Link>;
}

export function ProjectCard({ project, featured = false, restoreList = false }: ProjectCardProps) {
  const shown = project.technologies.slice(0, CARD_TECHNOLOGY_LIMIT);
  const hidden = project.technologies.slice(CARD_TECHNOLOGY_LIMIT);
  const period = formatPeriod(project.period);
  return <article className={styles.card}>
    <CardLink href={`/projects/${encodeURIComponent(project.publicId)}`} restoreList={restoreList}>
      <div className={styles.thumbnail}>
        {project.coverUrl ? <div className={styles.image} style={{ backgroundImage: `url(${project.coverUrl})` }} /> :
          <DefaultThumbnail icon={<FolderKanban />} />}
        {project.participation && <span className={styles.participationBadge}
          data-placeholder={project.coverUrl ? undefined : ''} role="img"
          aria-label={participationLabels[project.participation]}>
          {project.participation === 'team' ? <Users size={16} aria-hidden="true" /> : <User size={16} aria-hidden="true" />}
        </span>}
        {featured && <span className={styles.featuredBadge} data-placeholder={project.coverUrl ? undefined : ''}
          role="img" aria-label="주요 프로젝트" title="주요 프로젝트">
          <Star size={16} aria-hidden="true" fill="currentColor" />
        </span>}
      </div>
      <div className={styles.text}>
        <CardTitle title={project.title} />
        {period && <span className={styles.period}>{period}</span>}
        <p className={styles.summary}>{project.summary}</p>
        {shown.length > 0 && <div className={styles.chips}>
          {shown.map((technology) => <Chip key={technology} variant="badge" kind="technology">{technology}</Chip>)}
          {hidden.length > 0 && <span title={hidden.join(', ')}>
            <Chip variant="badge" kind="technology">{`+${hidden.length}`}</Chip>
          </span>}
        </div>}
      </div>
    </CardLink>
  </article>;
}
