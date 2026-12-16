export const metadata = { title: '글 | Portfolio', description: '글 기록을 살펴봅니다.' };

import { WritingList } from '@/views/writing-list';
import type { RawSearchParams } from '@/features/list-query/query';

export default async function Page({ searchParams }: Readonly<{ searchParams: Promise<RawSearchParams> }>) {
  return <WritingList searchParams={await searchParams} />;
}
