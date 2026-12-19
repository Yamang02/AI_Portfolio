import { notFound } from 'next/navigation';
import { getProject } from '@/entities/project/api';
import { ProjectDetail } from '@/views/project-detail';
import { visibleRelations } from '../../related';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const project = await getProject((await params).publicId);
  if (!project) return { title: '찾을 수 없음', description: '찾는 기록이 없습니다.' };
  return {
    title: project.title,
    description: project.summary || '프로젝트 기록입니다.',
    alternates: { canonical: `/projects/${encodeURIComponent(project.publicId)}` },
  };
}

export default async function Page({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const project = await getProject((await params).publicId);
  if (!project) notFound();
  return <ProjectDetail project={{ ...project, related: await visibleRelations(project.related) }} />;
}
