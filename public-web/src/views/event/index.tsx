import Link from 'next/link';
import type { Event } from '@/entities/event';
import { EventLink, EventModal } from '@/features/event';
import { Markdown } from '@/features/markdown';
import { formatPeriod } from '@/shared/lib/format';
import { ModalSection, SmallLayout } from '@/shared/ui';
import { ActivityLink } from '@/views/activity-detail/ActivityNavigation';

export function EventContent({ event, modal }: Readonly<{ event: Event; modal: boolean }>) {
  const meta = <span>{[formatPeriod(event.period), ...event.organizations.map((item) => item.name)].join(' · ')}</span>;
  const content = <SmallLayout>
    {event.description && <ModalSection title="소개"><Markdown>{event.description}</Markdown></ModalSection>}
    {event.activities.length > 0 && <ModalSection title="이 행사의 활동">
      {event.activities.map((item) => <p key={`${item.kind}-${item.publicId}`}>
        <span>{item.kind === 'teaching' ? '교육' : '활동'} · {formatPeriod(item.period)}</span><br />
        {item.kind === 'activity' ? <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink> :
          <Link href={`/teaching/${encodeURIComponent(item.publicId)}`}>{item.title}</Link>}
      </p>)}
    </ModalSection>}
    {event.relatedEvents.length > 0 && <ModalSection title="관련 행사">
      {event.relatedEvents.map((item) => <p key={item.id}><EventLink
        publicId={item.id}
        replace={modal}>{item.name}</EventLink></p>)}
    </ModalSection>}
  </SmallLayout>;
  if (modal) return <EventModal title={event.title} meta={meta}>{content}</EventModal>;
  return <main><SmallLayout><header><p>행사</p><h1>{event.title}</h1>{meta}</header>{content}</SmallLayout></main>;
}
