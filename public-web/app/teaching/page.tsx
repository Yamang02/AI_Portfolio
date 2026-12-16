import { TeachingList } from '@/views/teaching-list';
import type { RawSearchParams } from '@/features/list-query/query';

export default async function Page({ searchParams }: Readonly<{ searchParams: Promise<RawSearchParams> }>) {
  return <TeachingList searchParams={await searchParams} />;
}
