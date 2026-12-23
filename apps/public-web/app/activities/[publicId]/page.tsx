import { notFound } from 'next/navigation';
import { getActivity } from '@/entities/activity/api';
import { ActivityDetail } from '@/views/activity-detail';
import { breadcrumbList, JsonLd, metaDescription, shareMetadata } from '@/shared/seo';
import { visibleRelations } from '../../(details)/related';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const activity = await getActivity((await params).publicId);
  if (!activity) return { title: '찾을 수 없음', description: '찾는 기록이 없습니다.' };
  const path = `/activities/${encodeURIComponent(activity.publicId)}`;
  const description = metaDescription(activity.description, '활동 기록입니다.');
  return {
    title: activity.title, description,
    alternates: { canonical: path },
    ...shareMetadata({ path, title: activity.title, description }),
  };
}

export default async function Page({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const activity = await getActivity((await params).publicId);
  if (!activity) notFound();
  const path = `/activities/${encodeURIComponent(activity.publicId)}`;
  return <>
    <JsonLd data={breadcrumbList([{ name: '이력', path: '/resume' }, { name: activity.title, path }])} />
    <ActivityDetail activity={{ ...activity, related: await visibleRelations(activity.related) }} />
  </>;
}
