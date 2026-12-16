import { WritingList } from '@/views/writing-list';
import type { RawSearchParams } from '@/features/list-query/query';

export default async function Page({ searchParams }: Readonly<{ searchParams: Promise<RawSearchParams> }>) {
  return <WritingList searchParams={await searchParams} />;
}
