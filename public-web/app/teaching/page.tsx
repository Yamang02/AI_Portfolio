export const metadata = { title: '교육 | Portfolio', description: '교육 기록을 살펴봅니다.' };

import { TeachingList } from '@/views/teaching-list';
import type { RawSearchParams } from '@/features/list-query/query';

export default async function Page({ searchParams }: Readonly<{ searchParams: Promise<RawSearchParams> }>) {
  return <TeachingList searchParams={await searchParams} />;
}
