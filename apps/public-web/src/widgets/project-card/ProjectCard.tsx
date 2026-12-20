import Link from 'next/link';
import type { ReactNode } from 'react';
import { FolderKanban, Star, User, Users } from 'lucide-react';
import type { Project } from '@/entities/project';
import { participationLabels } from '@/entities/project/labels';
import { ListDetailLink } from '@/features/list-query';
import { formatPeriod } from '@/shared/lib/format';
import { Chip, DefaultThumbnail, IconText } from '@/shared/ui';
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
        {project.coverUrl ? (featured
          // Featured covers show the whole picture; the same image, blurred, fills the letterbox.
          ? <>
            <div className={styles.imageBackdrop} aria-hidden="true" style={{ backgroundImage: `url(${project.coverUrl})` }} />
            <div className={styles.imageContain} style={{ backgroundImage: `url(${project.coverUrl})` }} />
          </>
          : <div className={styles.image} style={{ backgroundImage: `url(${project.coverUrl})` }} />) :
          <DefaultThumbnail icon={<FolderKanban />} />}
        {featured && <span className={styles.featuredMark} role="img" aria-label="주요 프로젝트" title="주요 프로젝트">
          <Star size={20} aria-hidden="true" />
        </span>}
      </div>
      <div className={styles.text}>
        {(project.participation || period) && <div className={styles.meta}>
          {project.participation && <IconText size="body-sm" className={styles.participation}
            icon={project.participation === 'team' ? <Users aria-hidden="true" /> : <User aria-hidden="true" />}>
            {participationLabels[project.participation]}
          </IconText>}
          {period && <span className={styles.period}>{period}</span>}
        </div>}
        <CardTitle title={project.title} />
        <p className={styles.summary}>{project.summary}</p>
        {shown.length > 0 && <div className={styles.chips}>
          {shown.map((technology) => <Chip key={technology} variant="badge" kind="technology">{technology}</Chip>)}
          {hidden.length > 0 && <Chip variant="badge" kind="technology" title={hidden.join(', ')}>{`+${hidden.length}`}</Chip>}
        </div>}
      </div>
    </CardLink>
  </article>;
}
