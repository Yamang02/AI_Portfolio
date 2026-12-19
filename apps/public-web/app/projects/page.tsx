export const metadata = {
  title: '프로젝트',
  description: '프로젝트 기록을 살펴봅니다.',
  alternates: { canonical: '/projects' },
};

import { ProjectsList } from '@/views/projects-list';
import type { RawSearchParams } from '@/features/list-query/query';

export default async function Page({ searchParams }: Readonly<{ searchParams: Promise<RawSearchParams> }>) {
  return <ProjectsList searchParams={await searchParams} />;
}
