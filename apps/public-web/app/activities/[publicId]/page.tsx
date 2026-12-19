import { notFound } from 'next/navigation';
import { getActivity } from '@/entities/activity/api';
import { ActivityDetail } from '@/views/activity-detail';
import { visibleRelations } from '../../(details)/related';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const activity = await getActivity((await params).publicId);
  if (!activity) return { title: '찾을 수 없음', description: '찾는 기록이 없습니다.' };
  return {
    title: activity.title,
    description: activity.description || '활동 기록입니다.',
    alternates: { canonical: `/activities/${encodeURIComponent(activity.publicId)}` },
  };
}

export default async function Page({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const activity = await getActivity((await params).publicId);
  if (!activity) notFound();
  return <ActivityDetail activity={{ ...activity, related: await visibleRelations(activity.related) }} />;
}
