import { WritingList } from '@/views/writing-list';
import type { RawSearchParams } from '@/features/list-query/query';
import type { Metadata } from 'next';
import { listRobots, shareMetadata } from '@/shared/seo';

type Props = Readonly<{ searchParams: Promise<RawSearchParams> }>;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const series = typeof params.series === 'string' && params.series ? params.series : undefined;
  const path = series ? `/writing?series=${encodeURIComponent(series)}` : '/writing';
  return {
    title: '글',
    description: '개발과 교육, 사업에 대해 이정준이 쓴 글 기록입니다.',
    alternates: { canonical: path },
    robots: listRobots(params, ['series']),
    ...shareMetadata({ path, title: '글', description: '개발과 교육, 사업에 대해 이정준이 쓴 글 기록입니다.' }),
  };
}

export default async function Page({ searchParams }: Props) {
  return <WritingList searchParams={await searchParams} />;
}
