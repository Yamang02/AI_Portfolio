import { notFound } from 'next/navigation';
import { getTeaching } from '@/entities/teaching/api';
import { TeachingDetail } from '@/views/teaching-detail';
import { breadcrumbList, JsonLd, metaDescription, shareMetadata } from '@/shared/seo';
import { visibleRelations } from '../../related';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const teaching = await getTeaching((await params).publicId);
  if (!teaching) return { title: '찾을 수 없음', description: '찾는 기록이 없습니다.' };
  const path = `/teaching/${encodeURIComponent(teaching.publicId)}`;
  const description = metaDescription(teaching.description, '교육 기록입니다.');
  return {
    title: teaching.title, description,
    alternates: { canonical: path },
    ...shareMetadata({ path, title: teaching.title, description }),
  };
}

export default async function Page({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const teaching = await getTeaching((await params).publicId);
  if (!teaching) notFound();
  const path = `/teaching/${encodeURIComponent(teaching.publicId)}`;
  return <>
    <JsonLd data={breadcrumbList([{ name: '교육', path: '/teaching' }, { name: teaching.title, path }])} />
    <TeachingDetail teaching={{ ...teaching, related: await visibleRelations(teaching.related) }} />
  </>;
}
