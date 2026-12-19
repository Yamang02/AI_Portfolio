import { notFound } from 'next/navigation';
import { getEvent } from '@/entities/event/api';
import { getResumePage } from '@/entities/resume/api';
import { Resume } from '@/views/resume';
import { EventContent } from '@/views/event';

export async function generateMetadata({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const event = await getEvent((await params).publicId);
  if (!event) return { title: '찾을 수 없음', description: '찾는 기록이 없습니다.' };
  return {
    title: event.title,
    description: event.description || '행사 기록입니다.',
    alternates: { canonical: `/events/${encodeURIComponent(event.publicId)}` },
  };
}

export default async function EventPage({ params }: Readonly<{ params: Promise<{ publicId: string }> }>) {
  const event = await getEvent((await params).publicId);
  if (!event) notFound();
  const resume = await getResumePage('timeline');
  if (!resume) notFound();
  return <><Resume data={resume} animateTitle={false} /><EventContent event={event} modal dismiss="replace-resume" /></>;
}
