import { notFound } from 'next/navigation';
import { getProject } from '@/entities/project/api';
import { listWriting } from '@/entities/writing/api';
import { ProjectDetail } from '@/views/project-detail';
import { breadcrumbList, JsonLd, metaDescription, shareMetadata } from '@/shared/seo';
import { ContentViewEvent } from '@/shared/analytics';
import { visibleRelations } from '../../related';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const project = await getProject((await params).publicId);
  if (!project) return { title: '찾을 수 없음', description: '찾는 기록이 없습니다.' };
  const path = `/projects/${encodeURIComponent(project.publicId)}`;
  const description = metaDescription(project.summary, '프로젝트 기록입니다.');
  return {
    title: project.title, description,
    alternates: { canonical: path },
    ...shareMetadata({ path, title: project.title, description, image: project.coverUrl }),
  };
}

export default async function Page({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const project = await getProject((await params).publicId);
  if (!project) notFound();
  const path = `/projects/${encodeURIComponent(project.publicId)}`;
  // Only the count is needed: the link opens the writing list filtered to this project.
  const writings = await listWriting({ project: [project.publicId] });
  return <>
    <JsonLd data={breadcrumbList([{ name: '프로젝트', path: '/projects' }, { name: project.title, path }])} />
    <ContentViewEvent kind="project" publicId={project.publicId} title={project.title} />
    <ProjectDetail project={{ ...project, related: await visibleRelations(project.related) }} writingCount={writings.total} />
  </>;
}
