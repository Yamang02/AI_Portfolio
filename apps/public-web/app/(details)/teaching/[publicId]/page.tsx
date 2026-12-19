import { notFound } from 'next/navigation';
import { getTeaching } from '@/entities/teaching/api';
import { TeachingDetail } from '@/views/teaching-detail';
import { visibleRelations } from '../../related';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const teaching = await getTeaching((await params).publicId);
  if (!teaching) return { title: '찾을 수 없음', description: '찾는 기록이 없습니다.' };
  return {
    title: teaching.title,
    description: teaching.description || '교육 기록입니다.',
    alternates: { canonical: `/teaching/${encodeURIComponent(teaching.publicId)}` },
  };
}

export default async function Page({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const teaching = await getTeaching((await params).publicId);
  if (!teaching) notFound();
  return <TeachingDetail teaching={{ ...teaching, related: await visibleRelations(teaching.related) }} />;
}
