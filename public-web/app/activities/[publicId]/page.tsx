import { notFound } from 'next/navigation';
import { getActivity } from '@/entities/activity/api';
import { ActivityDetail } from '@/views/activity-detail';
import { visibleRelations } from '../../(details)/related';

export default async function Page({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const activity = await getActivity((await params).publicId);
  if (!activity) notFound();
  return <ActivityDetail activity={{ ...activity, related: await visibleRelations(activity.related) }} />;
}
