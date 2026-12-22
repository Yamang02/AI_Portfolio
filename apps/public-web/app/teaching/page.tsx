import { TeachingList } from '@/views/teaching-list';
import type { RawSearchParams } from '@/features/list-query/query';
import type { Metadata } from 'next';
import { listRobots, shareMetadata } from '@/shared/seo';

type Props = Readonly<{ searchParams: Promise<RawSearchParams> }>;

/** A filtered or paged list is noindex, follow; the canonical is the plain list. */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const path = '/teaching';
  return {
    title: '교육',
    description: '교육 기록을 살펴봅니다.',
    alternates: { canonical: path },
    robots: listRobots(params),
    ...shareMetadata({ path, title: '교육', description: '교육 기록을 살펴봅니다.' }),
  };
}

export default async function Page({ searchParams }: Props) {
  return <TeachingList searchParams={await searchParams} />;
}
