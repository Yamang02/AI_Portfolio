import { notFound } from 'next/navigation';
import { getWriting } from '@/entities/writing/api';
import { getSeries } from '@/entities/series/api';
import { WritingDetail } from '@/views/writing-detail';
import { getResumePage } from '@/entities/resume/api';
import { articleData, breadcrumbList, JsonLd, metaDescription, shareMetadata } from '@/shared/seo';
import { ContentViewEvent } from '@/shared/analytics';
import { visibleRelations } from '../../related';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const writing = await getWriting((await params).publicId);
  if (!writing) return { title: '찾을 수 없음', description: '찾는 기록이 없습니다.' };
  const path = `/writing/${encodeURIComponent(writing.publicId)}`;
  const title = writing.title || '제목 없는 메모';
  const description = metaDescription(writing.summary, '글 기록입니다.');
  return {
    title, description,
    alternates: { canonical: path },
    ...shareMetadata({ path, title, description, image: writing.coverUrl, type: 'article', publishedTime: writing.publishedAt, modifiedTime: writing.updatedAt }),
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
  const [related, resume] = await Promise.all([visibleRelations(writing.related), getResumePage('timeline').catch(() => null)]);
  const path = `/writing/${encodeURIComponent(writing.publicId)}`;
  const title = writing.title || '제목 없는 메모';
  return <>
    <JsonLd data={[
      articleData({ path, title, description: writing.summary, image: writing.coverUrl, publishedAt: writing.publishedAt, authorName: resume?.name }),
      breadcrumbList([{ name: '글', path: '/writing' }, { name: title, path }]),
    ]} />
    <ContentViewEvent kind="writing" publicId={writing.publicId} title={title} />
    <WritingDetail writing={{ ...writing, related }} series={series} />
  </>;
}
