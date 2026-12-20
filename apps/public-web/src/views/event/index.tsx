import Link from 'next/link';
import { CalendarCheck, MessagesSquare, Presentation } from 'lucide-react';
import type { Event } from '@/entities/event';
import { getDataMode } from '@/shared/config';
import { getEvent } from '@/entities/event/api';
import { EventLink, EventModal } from '@/features/event';
import { Markdown } from '@/features/markdown';
import { isConversationTeaching } from '@/shared/lib/teaching-role';
import { byStartAscending, formatPeriod, titleWithinEvent } from '@/shared/lib/format';
import { ModalSection, SmallLayout, TimelineList } from '@/shared/ui';
import { ActivityLink } from '@/views/activity-detail/ActivityNavigation';
import styles from './event.module.css';

export async function EventContent({ event, dismiss = 'back' }: Readonly<{
  event: Event; modal?: true; dismiss?: 'back' | 'replace-resume';
}>) {
  const related = getDataMode() === 'fixture'
    ? await Promise.all(event.relatedEvents.map(async (item) => ({ item, event: await getEvent(item.id) })))
    : event.relatedEvents.map((item) => ({ item, event: null }));
  const meta = [formatPeriod(event.period), ...event.organizations.map((item) => item.name)].filter(Boolean);
  const metaLine = <>행사 · {meta.join(' · ')}</>;
  const content = <SmallLayout>
    {event.activities.length > 0 && <ModalSection title="이 행사의 활동">
      <TimelineList items={byStartAscending(event.activities).map((item) => {
        const conversation = item.kind === 'teaching' && isConversationTeaching(item.roles);
        const kindLabel = item.kind !== 'teaching' ? '활동' : conversation ? '멘토링·코칭·심사' : '강의';
        const TeachingIcon = conversation ? MessagesSquare : Presentation;
        const period = formatPeriod(item.period);
        const showPeriod = period !== formatPeriod(event.period);
        const title = titleWithinEvent(item.title, event.title, item.roles);
        return {
          href: `/${item.kind === 'teaching' ? 'teaching' : 'activities'}/${encodeURIComponent(item.publicId)}`,
          title,
          kind: item.kind,
          meta: item.roles.length ? item.roles.join(' · ') : undefined,
          date: showPeriod ? period : undefined,
          icon: item.kind === 'teaching'
            ? <span title={kindLabel}><TeachingIcon size={16} role="img" aria-label={kindLabel} /></span>
            : <span title={kindLabel}><CalendarCheck size={16} role="img" aria-label={kindLabel} /></span>,
          content: item.kind === 'activity'
            ? <ActivityLink publicId={item.publicId}>{title}</ActivityLink>
            : <Link href={`/teaching/${encodeURIComponent(item.publicId)}`}>{title}</Link>,
        };
      })} />
    </ModalSection>}
    {event.relatedEvents.length > 0 && <ModalSection title="관련 행사">
      {related.map(({ item, event: relatedEvent }) => <div className={`${styles.row} ${styles.relatedRow} ${!relatedEvent ? styles.noPeriod : ''}`} key={item.id}><EventLink
        publicId={item.id}
        replace>{item.name}</EventLink>{relatedEvent && <span className={styles.period}>{formatPeriod(relatedEvent.period)}</span>}</div>)}
    </ModalSection>}
  </SmallLayout>;
  return <EventModal title={event.title} meta={metaLine} introduction={event.description && <Markdown>{event.description}</Markdown>} dismiss={dismiss}>{content}</EventModal>;
}
