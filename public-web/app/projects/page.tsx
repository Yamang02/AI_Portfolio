import { ProjectsList } from '@/views/projects-list';
import type { RawSearchParams } from '@/features/list-query/query';

export default async function Page({ searchParams }: Readonly<{ searchParams: Promise<RawSearchParams> }>) {
  return <ProjectsList searchParams={await searchParams} />;
}
