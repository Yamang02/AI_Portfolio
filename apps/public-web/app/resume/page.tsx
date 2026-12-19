export const metadata = {
  description: '이력 기록을 살펴봅니다.',
  alternates: { canonical: '/resume' },
};

import { notFound } from 'next/navigation';
import { listFeaturedProjectsOrEmpty } from '@/entities/project/api';
import { getResumePage } from '@/entities/resume/api';
import { Resume } from '@/views/resume';

export const dynamic = 'force-dynamic';

export default async function ResumePage() {
  const [data, featuredProjects] = await Promise.all([getResumePage('timeline'), listFeaturedProjectsOrEmpty()]);
  if (!data) notFound();
  return <Resume data={data} featuredProjects={featuredProjects} />;
}
