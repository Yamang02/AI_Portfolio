export const metadata = {
  title: '이정준의 이력',
  description: '야망솔루션 대표 이정준의 개발·교육·사업 이력과 프로젝트, 강의, 글을 모은 기록입니다. 바이브코딩 강의와 개발 외주가 가능합니다.',
  alternates: { canonical: '/resume' },
  ...shareMetadata({ path: '/resume', title: '이정준의 이력', description: '야망솔루션 대표 이정준의 개발·교육·사업 이력과 프로젝트, 강의, 글을 모은 기록입니다. 바이브코딩 강의와 개발 외주가 가능합니다.', type: 'profile' }),
};

import { notFound } from 'next/navigation';
import { listFeaturedProjectsOrEmpty } from '@/entities/project/api';
import { getResumePage } from '@/entities/resume/api';
import { Resume } from '@/views/resume';
import { JsonLd, personData, shareMetadata } from '@/shared/seo';

export const dynamic = 'force-dynamic';

export default async function ResumePage() {
  const [data, featuredProjects] = await Promise.all([getResumePage('timeline'), listFeaturedProjectsOrEmpty()]);
  if (!data) notFound();
  return <>
    <JsonLd data={personData({ name: data.name, image: data.imageUrl, links: data.links.map((link) => link.url) })} />
    <Resume data={data} featuredProjects={featuredProjects} />
  </>;
}
