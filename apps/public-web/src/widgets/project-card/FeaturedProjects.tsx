import type { Project } from '@/entities/project';
import { ProjectCard } from './ProjectCard';
import styles from './project-card.module.css';

export function FeaturedProjects({ projects }: Readonly<{ projects: readonly Project[] }>) {
  if (!projects.length) return null;
  return <div className={styles.grid}>
    {projects.map((project) => <ProjectCard key={project.publicId} project={project} featured />)}
  </div>;
}
