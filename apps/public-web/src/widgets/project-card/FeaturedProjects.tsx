import type { Project } from '@/entities/project';
import { ProjectCard } from './ProjectCard';
import styles from './project-card.module.css';

/**
 * Projects stack as rows (thumbnail beside the text) in the 720 column, on 이력 and the project list alike
 * (2026-12-25 user decision: two cards side by side read awkwardly in one column).
 */
export function ProjectRows({ projects, featuredIds, restoreList = false }: Readonly<{
  projects: readonly Project[];
  /** Stars mark featured projects only where they mix with the rest (a filtered list). */
  featuredIds?: ReadonlySet<string>;
  restoreList?: boolean;
}>) {
  if (!projects.length) return null;
  return <div className={styles.rows}>
    {projects.map((project) => <ProjectCard key={project.publicId} project={project}
      featured={featuredIds?.has(project.publicId) ?? false} restoreList={restoreList} />)}
  </div>;
}

/** The project list page: every project, featured or not, as a small three-column card (2026-12-25 user decision). */
export function ProjectGrid({ projects, featuredIds, restoreList = false }: Readonly<{
  projects: readonly Project[];
  featuredIds?: ReadonlySet<string>;
  restoreList?: boolean;
}>) {
  if (!projects.length) return null;
  return <div className={styles.grid}>
    {projects.map((project) => <ProjectCard key={project.publicId} project={project}
      featured={featuredIds?.has(project.publicId) ?? false} restoreList={restoreList} techLimit={2} />)}
  </div>;
}

/** 이력's 주요 프로젝트: the curated showcase, as rows. */
export function FeaturedProjects({ projects }: Readonly<{ projects: readonly Project[] }>) {
  return <ProjectRows projects={projects} />;
}
