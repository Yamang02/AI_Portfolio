'use client';

import { useState } from 'react';
import type { TeachingListItem } from '@/entities/teaching';
import { EventLink } from '@/features/event';
import { ListDetailLink } from '@/features/list-query';
import { formatPeriod, LIST_PERIOD } from '@/shared/lib/format';
import { isConversationTeaching } from '@/shared/lib/teaching-role';
import { Chevron, KIND_ICONS, YearGroup } from '@/shared/ui';
import styles from './teaching-rows.module.css';

function TypeIcon({ teaching, size }: Readonly<{ teaching: TeachingListItem; size?: number }>) {
  const Icon = KIND_ICONS[isConversationTeaching(teaching.roles) ? 'conversation' : 'teaching'];
  return <Icon size={size} aria-hidden="true" />;
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 ? `${hours}시간` : '', rest > 0 ? `${rest}분` : ''].filter(Boolean).join(' ');
}

export function performanceLine(performance: TeachingListItem['performance']): string {
  const { count, hours } = performance;
  const totals = [count == null ? '' : `${count}회`, hours == null ? '' : `${hours}시간`].filter(Boolean).join(' · ');
  const perSession = count != null && hours != null && count > 1 ? Math.round((hours * 60) / count) : 0;
  return perSession > 0 ? `${totals} (회당 ${formatDuration(perSession)})` : totals;
}

function DisclosurePanel({ teaching }: Readonly<{
  teaching: TeachingListItem;
}>) {
  // Opened row shows 소개, 실적, 행사 only; organizations, topics, technologies and resources live on the detail page.
  const rows = [
    { label: '실적', content: performanceLine(teaching.performance) },
    { label: '행사', content: teaching.events.length ? <div className={styles.actions}>{teaching.events.map((event) =>
      <EventLink key={event.id} publicId={event.id}>{event.name}</EventLink>)}</div> : null },
  ].filter((row) => row.content);
  return <div className={styles.panel}>
    <div className={styles.panelContent}>
      {teaching.description && <p className={styles.description}>{teaching.description}</p>}
      <dl className={styles.metadata}>
        {rows.map(({ label, content }) => <div className={styles.metadataRow} key={label}>
          <dt>{label}</dt><dd>{content}</dd>
        </div>)}
      </dl>
      <ListDetailLink className={styles.detail} href={`/teaching/${encodeURIComponent(teaching.publicId)}`}>
        상세 보기 <Chevron direction="right" />
      </ListDetailLink>
    </div>
  </div>;
}

function TeachingItem({ teaching }: Readonly<{ teaching: TeachingListItem }>) {
  const [expanded, setExpanded] = useState(false);
  const detailId = `teaching-details-${teaching.publicId}`;
  const organization = teaching.organizations[0]?.name;
  const organizationLabel = `${organization ?? ''}${teaching.organizations.length > 1 ? ` 외 ${teaching.organizations.length - 1}곳` : ''}`;
  const roles = teaching.roles.join(' · ');
  const period = formatPeriod(teaching.period, LIST_PERIOD);
  const toggle = () => setExpanded((value) => !value);
  return <article className={styles.item}>
    <button type="button" className={styles.listTrigger} aria-label={`${teaching.title} 펼치기`}
      aria-expanded={expanded} aria-controls={detailId} onClick={toggle}>
      <span className={styles.row}>
        <span className={styles.period}>{period}</span>
        <span className={styles.rowBody}>
          <span className={styles.rowTitle}><TypeIcon teaching={teaching} size={16} /><span className={styles.titleText}>{teaching.title}</span></span>
          {(!!organizationLabel || !!roles) && <span className={styles.rowOrganization} data-role-only={organizationLabel ? undefined : true}>{organizationLabel}
            {/* Phones: role joins the organization line so both start at the title's text (2026-12-25 user decision). */}
            {!!roles && <span className={styles.inlineRole}>{organizationLabel ? ' · ' : ''}{roles}</span>}</span>}
        </span>
        <span className={styles.role}>{roles}</span>
        <Chevron direction="down" className={styles.chevron} />
      </span>
    </button>
    <div id={detailId} hidden={!expanded}>
      {expanded && <DisclosurePanel teaching={teaching} />}
    </div>
  </article>;
}

// One list for every width (2026-12-25 user decision): the six-column table view did not fit the 720 column.
export function TeachingRows({ items }: Readonly<{ items: readonly TeachingListItem[] }>) {
  const years = [...new Set(items.map((item) => item.period.start?.value.slice(0, 4) ?? ''))]
    .sort((left, right) => left === '' ? 1 : right === '' ? -1 : right.localeCompare(left));
  return <div className={styles.list}>
    {years.map((year) => {
      const yearItems = items.filter((item) => (item.period.start?.value.slice(0, 4) ?? '') === year);
      return <YearGroup key={year || 'unrecorded'} year={year || '미기록'}>
        {yearItems.map((item) => <TeachingItem key={item.publicId} teaching={item} />)}
      </YearGroup>;
    })}
  </div>;
}
