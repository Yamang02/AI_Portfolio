export const metadata = {
  title: '이력',
  description: '이력 기록을 살펴봅니다.',
  alternates: { canonical: '/resume' },
  ...shareMetadata({ path: '/resume', title: '이력', description: '이력 기록을 살펴봅니다.', type: 'profile' }),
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
