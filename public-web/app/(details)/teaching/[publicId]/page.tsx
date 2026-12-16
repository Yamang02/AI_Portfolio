import { notFound } from 'next/navigation';
import { getTeaching } from '@/entities/teaching/api';
import { TeachingDetail } from '@/views/teaching-detail';
import { visibleRelations } from '../../related';

export default async function Page({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const teaching = await getTeaching((await params).publicId);
  if (!teaching) notFound();
  return <TeachingDetail teaching={{ ...teaching, related: await visibleRelations(teaching.related) }} />;
}
