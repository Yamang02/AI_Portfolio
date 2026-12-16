import { notFound } from 'next/navigation';
import { getEvent } from '@/entities/event/api';
import { EventContent } from '@/views/event';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const event = await getEvent((await params).publicId);
  if (!event) return { title: '찾을 수 없음 | Portfolio', description: '찾는 기록이 없습니다.' };
  return { title: `${event.title} | Portfolio`, description: event.description || '행사 기록입니다.' };
}

export default async function EventPage({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const event = await getEvent((await params).publicId);
  if (!event) notFound();
  return <EventContent event={event} modal={false} />;
}
