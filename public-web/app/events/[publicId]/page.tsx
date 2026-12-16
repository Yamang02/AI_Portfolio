import { notFound } from 'next/navigation';
import { getEvent } from '@/entities/event/api';
import { EventContent } from '@/views/event';

export default async function EventPage({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const event = await getEvent((await params).publicId);
  if (!event) notFound();
  return <EventContent event={event} modal={false} />;
}
