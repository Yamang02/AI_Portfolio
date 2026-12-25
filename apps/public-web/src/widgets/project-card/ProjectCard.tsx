import Link from 'next/link';
import type { ReactNode } from 'react';
import { Star } from 'lucide-react';
import type { Project } from '@/entities/project';
import { ListDetailLink } from '@/features/list-query';
import { formatPeriod, LIST_PERIOD } from '@/shared/lib/format';
import { DefaultThumbnail, KIND_ICONS } from '@/shared/ui';
import { AssetMedia } from '@/shared/media';
import { CardTitle } from './CardTitle';
import { TechLine } from './TechLine';
import styles from './project-card.module.css';

type ProjectCardProps = Readonly<{
  project: Project;
  featured?: boolean;
  restoreList?: boolean;
  /** How many technologies the one-line tech list names before "외 N". */
  techLimit?: number;
}>;

function CardLink({ href, restoreList, children }: Readonly<{ href: string; restoreList: boolean; children: ReactNode }>) {
  return restoreList
    ? <ListDetailLink href={href} className={styles.link}>{children}</ListDetailLink>
    : <Link href={href} className={styles.link}>{children}</Link>;
}

export function ProjectCard({ project, featured = false, restoreList = false, techLimit = 3 }: ProjectCardProps) {
  const period = formatPeriod(project.period, LIST_PERIOD);
  return <article className={styles.card}>
    <CardLink href={`/projects/${encodeURIComponent(project.publicId)}`} restoreList={restoreList}>
      <div className={styles.thumbnail}>
        {project.coverUrl ? <AssetMedia url={project.coverUrl} presentation="thumbnail" /> :
          <DefaultThumbnail icon={<KIND_ICONS.project />} />}
        {featured && <span className={styles.featuredMark} role="img" aria-label="주요 프로젝트" title="주요 프로젝트">
          <Star size={20} aria-hidden="true" />
        </span>}
      </div>
      <div className={styles.text}>
        {/* Title left, period at the line's right end; no participation line (2026-12-25 user decision, board 10). */}
        <div className={styles.titleLine}>
          <CardTitle title={project.title} />
          {period && <span className={styles.period}>{period}</span>}
        </div>
        <p className={styles.summary}>{project.summary}</p>
        <TechLine names={project.technologies} limit={techLimit} />
      </div>
    </CardLink>
  </article>;
}
