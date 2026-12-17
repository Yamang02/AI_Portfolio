import Link from 'next/link';
import { CalendarCheck, GraduationCap } from 'lucide-react';
import type { Event } from '@/entities/event';
import { getEvent } from '@/entities/event/api';
import { EventLink, EventModal } from '@/features/event';
import { Markdown } from '@/features/markdown';
import { formatPeriod } from '@/shared/lib/format';
import { ModalSection, SmallLayout } from '@/shared/ui';
import { ActivityLink } from '@/views/activity-detail/ActivityNavigation';
import styles from './event.module.css';

export async function EventContent({ event, modal }: Readonly<{ event: Event; modal: boolean }>) {
  const related = await Promise.all(event.relatedEvents.map(async (item) => ({ item, event: await getEvent(item.id) })));
  const meta = [formatPeriod(event.period), ...event.organizations.map((item) => item.name)].filter(Boolean);
  const metaLine = <>{(modal ? ['행사', ...meta] : meta).join(' · ')}</>;
  const content = <SmallLayout>
    {event.activities.length > 0 && <ModalSection title="이 행사의 활동">
      {event.activities.map((item) => {
        const kindLabel = item.kind === 'teaching' ? '교육' : '활동';
        const period = formatPeriod(item.period);
        const showPeriod = period !== formatPeriod(event.period);
        return <div className={styles.row} key={`${item.kind}-${item.publicId}`}>
          <span className={styles.activityIcon} role="img" aria-label={kindLabel} title={kindLabel}>
            {item.kind === 'teaching' ? <GraduationCap /> : <CalendarCheck />}
          </span>
          {item.kind === 'activity' ? <ActivityLink publicId={item.publicId}>{item.title}</ActivityLink> :
            <Link href={`/teaching/${encodeURIComponent(item.publicId)}`}>{item.title}</Link>}
          {showPeriod && <span className={styles.period}>{period}</span>}
        </div>;
      })}
    </ModalSection>}
    {event.relatedEvents.length > 0 && <ModalSection title="관련 행사">
      {related.map(({ item, event: relatedEvent }) => <div className={`${styles.row} ${styles.relatedRow} ${!relatedEvent ? styles.noPeriod : ''}`} key={item.id}>{relatedEvent && <span className={styles.period}>{formatPeriod(relatedEvent.period)}</span>}<EventLink
        publicId={item.id}
        replace={modal}>{item.name}</EventLink></div>)}
    </ModalSection>}
  </SmallLayout>;
  if (modal) return <EventModal title={event.title} meta={metaLine} introduction={event.description && <Markdown>{event.description}</Markdown>}>{content}</EventModal>;
  return <main className={styles.page}><SmallLayout><header><p>행사</p><h1>{event.title}</h1><p>{metaLine}</p>{event.description && <Markdown>{event.description}</Markdown>}</header>{content}</SmallLayout></main>;
}
