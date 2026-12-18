import { notFound } from 'next/navigation';
import { getEvent } from '@/entities/event/api';
import { EventContent } from '@/views/event';

export default async function InterceptedEvent({ params }: Readonly<{ params: Promise<{ eventId: string }> }>) {
  const event = await getEvent((await params).eventId);
  if (!event) notFound();
  return <EventContent event={event} modal />;
}
