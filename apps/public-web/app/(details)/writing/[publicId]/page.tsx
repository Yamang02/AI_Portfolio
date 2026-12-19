import { notFound } from 'next/navigation';
import { getWriting } from '@/entities/writing/api';
import { getSeries } from '@/entities/series/api';
import { WritingDetail } from '@/views/writing-detail';
import { visibleRelations } from '../../related';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const writing = await getWriting((await params).publicId);
  if (!writing) return { title: '찾을 수 없음', description: '찾는 기록이 없습니다.' };
  return {
    title: writing.title || '제목 없는 메모',
    description: writing.summary || '글 기록입니다.',
    alternates: { canonical: `/writing/${encodeURIComponent(writing.publicId)}` },
  };
}

export default async function Page({ params, searchParams }: Readonly<{
  params: Promise<{ publicId: string }>; searchParams: Promise<{ series?: string }>;
}>) {
  const writing = await getWriting((await params).publicId);
  if (!writing) notFound();
  const seriesId = (await searchParams).series;
  const series = seriesId && writing.series.some((item) => item.publicId === seriesId)
    ? await getSeries(seriesId) : null;
  return <WritingDetail writing={{ ...writing, related: await visibleRelations(writing.related) }} series={series} />;
}
