import type { Project } from '@/entities/project';
import { ProjectCard } from './ProjectCard';
import styles from './project-card.module.css';

export function FeaturedProjects({ projects }: Readonly<{ projects: readonly Project[] }>) {
  if (!projects.length) return null;
  // Featured projects stack as rows (thumbnail beside the text) in the 720 column, on 이력 and the project list alike.
  return <div className={styles.rows}>
    {projects.map((project) => <ProjectCard key={project.publicId} project={project} featured />)}
  </div>;
}
