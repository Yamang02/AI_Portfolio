import { notFound } from 'next/navigation';
import { getProject } from '@/entities/project/api';
import { ProjectDetail } from '@/views/project-detail';
import { visibleRelations } from '../../related';

export default async function Page({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const project = await getProject((await params).publicId);
  if (!project) notFound();
  return <ProjectDetail project={{ ...project, related: await visibleRelations(project.related) }} />;
}
