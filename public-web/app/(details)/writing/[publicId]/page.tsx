import { notFound } from 'next/navigation';
import { getWriting } from '@/entities/writing/api';
import { getSeries } from '@/entities/series/api';
import { WritingDetail } from '@/views/writing-detail';
import { visibleRelations } from '../../related';

export default async function Page({ params, searchParams }: Readonly<{
  params: Promise<{ publicId: string }>; searchParams: Promise<{ series?: string }>;
}>) {
  const writing = await getWriting((await params).publicId);
  if (!writing) notFound();
  const seriesId = (await searchParams).series;
  const series = seriesId && writing.series.some((item) => item.publicId === seriesId) ? await getSeries(seriesId) : null;
  return <WritingDetail writing={{ ...writing, related: await visibleRelations(writing.related) }} series={series} />;
}
