import { TeachingList } from '@/views/teaching-list';
import type { RawSearchParams } from '@/features/list-query/query';
import type { Metadata } from 'next';
import { listRobots, shareMetadata } from '@/shared/seo';

type Props = Readonly<{ searchParams: Promise<RawSearchParams> }>;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const path = '/teaching';
  return {
    title: '교육',
    description: '강의와 멘토링 등 이정준의 교육 활동 기록입니다. 바이브코딩 강의가 가능합니다.',
    alternates: { canonical: path },
    robots: listRobots(params),
    ...shareMetadata({ path, title: '교육', description: '강의와 멘토링 등 이정준의 교육 활동 기록입니다. 바이브코딩 강의가 가능합니다.' }),
  };
}

export default async function Page({ searchParams }: Props) {
  return <TeachingList searchParams={await searchParams} />;
}
