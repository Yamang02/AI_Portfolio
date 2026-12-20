'use client';

import { useState } from 'react';
import { MessagesSquare, Presentation } from 'lucide-react';
import type { TeachingListItem } from '@/entities/teaching';
import { EventLink } from '@/features/event';
import { ListDetailLink } from '@/features/list-query';
import { formatPeriod } from '@/shared/lib/format';
import { isConversationTeaching } from '@/shared/lib/teaching-role';
import { Chevron, Chip, LetterboxImage, SiteIconLink, YearGroup } from '@/shared/ui';
import yearTable from '@/shared/styles/year-table.module.css';
import styles from './teaching-rows.module.css';

/** Same rule as the resume: mentoring, coaching and judging show a speech bubble, everything taught a class board. */
function TypeIcon({ teaching, size }: Readonly<{ teaching: TeachingListItem; size?: number }>) {
  const Icon = isConversationTeaching(teaching.roles) ? MessagesSquare : Presentation;
  return <Icon size={size} aria-hidden="true" />;
}

/** "1시간 30분" for minutes; whole hours drop the minutes and short sessions drop the hours. */
function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 ? `${hours}시간` : '', rest > 0 ? `${rest}분` : ''].filter(Boolean).join(' ');
}

/** "10회 · 15시간 (회당 1시간 30분)": the per-session length follows from the totals when there is more than one session. */
export function performanceLine(performance: TeachingListItem['performance']): string {
  const { count, hours } = performance;
  const totals = [count == null ? '' : `${count}회`, hours == null ? '' : `${hours}시간`].filter(Boolean).join(' · ');
  const perSession = count != null && hours != null && count > 1 ? Math.round((hours * 60) / count) : 0;
  return perSession > 0 ? `${totals} (회당 ${formatDuration(perSession)})` : totals;
}

function chips(labels: readonly string[], kind: 'technology' | 'topic') {
  return labels.length ? <div className={styles.technologyChips}>{[...new Set(labels)].map((label) =>
    <Chip key={label} variant="badge" kind={kind}>{label}</Chip>)}</div> : null;
}

function DisclosurePanel({ teaching }: Readonly<{
  teaching: TeachingListItem;
}>) {
  const organizations = teaching.organizations.map(({ name }) => name).join(' · ');
  // The period is on the row itself, so the panel does not repeat it.
  const rows = [
    { label: '실적', content: performanceLine(teaching.performance) },
    { label: '기관', content: teaching.organizations.length > 1 ? organizations : '' },
    { label: '행사', content: teaching.events.length ? <div className={styles.actions}>{teaching.events.map((event) =>
      <EventLink key={event.id} publicId={event.id}>{event.name}</EventLink>)}</div> : null },
    { label: '주제', content: chips(teaching.topics, 'topic') },
    { label: '기술', content: chips(teaching.technologies, 'technology') },
    { label: '자료', content: teaching.resources.length ? <div className={styles.actions}>{teaching.resources.map((resource) =>
      <SiteIconLink key={resource.url} label={resource.label} url={resource.url} variant="button" />)}</div> : null },
  ].filter((row) => row.content);
  return <div className={`${styles.panel}${teaching.coverUrl ? ` ${styles.withCover}` : ''}`}>
    {teaching.coverUrl && <LetterboxImage url={teaching.coverUrl} className={styles.panelCover}
      label={`${teaching.title} 대표 이미지`} />}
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

/**
 * Rows read like the resume: period | icon and title with the organization under it | role. The kind is the icon
 * (class board or speech bubble), so no kind word sits beside the role. Topics wait in the opened panel.
 */
function TeachingItem({ teaching, view }: Readonly<{ teaching: TeachingListItem; view: 'list' | 'table' }>) {
  const [expanded, setExpanded] = useState(false);
  const detailId = `teaching-details-${teaching.publicId}`;
  const organization = teaching.organizations[0]?.name;
  const organizationLabel = `${organization ?? ''}${teaching.organizations.length > 1 ? ` 외 ${teaching.organizations.length - 1}곳` : ''}`;
  const roles = teaching.roles.join(' · ');
  const period = formatPeriod(teaching.period);
  const toggle = () => setExpanded((value) => !value);
  return <article className={styles.item}>
    {view === 'list' ? <button type="button" className={styles.listTrigger} aria-label={`${teaching.title} 펼치기`}
      aria-expanded={expanded} aria-controls={detailId} onClick={toggle}>
      <span className={styles.row}>
        <span className={styles.period}>{period}</span>
        <span className={styles.rowBody}>
          <span className={styles.rowTitle}><TypeIcon teaching={teaching} size={16} /><span className={styles.titleText}>{teaching.title}</span></span>
          {!!organizationLabel && <span className={styles.rowOrganization}>{organizationLabel}</span>}
        </span>
        <span className={styles.role}>{roles}</span>
        <Chevron direction="down" className={styles.chevron} />
      </span>
    </button>
      : <div role="row" className={styles.tableRow}>
        <span role="cell" className={`${styles.tableSecondary} ${styles.tablePeriod}`}>{period}</span>
        <span role="cell" className={styles.tableTitle}><TypeIcon teaching={teaching} size={16} /><span className={styles.tableName}>{teaching.title}</span></span>
        <span role="cell" className={`${styles.tableOrganization} ${styles.tableSecondary}`}>{organizationLabel}</span>
        <span role="cell" className={styles.tableSecondary}>{roles}</span>
        <button type="button" className={styles.tableHit} aria-label={`${teaching.title} 펼치기`}
          aria-expanded={expanded} aria-controls={detailId} onClick={toggle}>
          <span className={styles.tableChevron}><Chevron direction="down" className={styles.chevron} /></span>
        </button>
      </div>}
    <div id={detailId} hidden={!expanded}>
      {expanded && <DisclosurePanel teaching={teaching} />}
    </div>
  </article>;
}

export function TeachingRows({ items, view }: Readonly<{ items: readonly TeachingListItem[]; view: 'list' | 'table' }>) {
  const years = [...new Set(items.map((item) => item.period.start?.value.slice(0, 4) ?? ''))]
    .sort((left, right) => left === '' ? 1 : right === '' ? -1 : right.localeCompare(left));
  return <div role={view === 'table' ? 'table' : undefined} aria-label={view === 'table' ? '교육 목록' : undefined}
    className={view === 'table' ? styles.table : styles.list}>
    {view === 'table' && <div role="row" className={`${styles.tableHeader} ${yearTable.header}`}>
      {['기간', '과정', '기관', '역할', ''].map((label, index) =>
        <span role="columnheader" key={label || index}>{label}</span>)}
    </div>}
    {years.map((year) => {
      const yearItems = items.filter((item) => (item.period.start?.value.slice(0, 4) ?? '') === year);
      return <YearGroup key={year || 'unrecorded'} year={year || '미기록'} role="rowgroup">
        {yearItems.map((item) => <TeachingItem key={item.publicId} teaching={item} view={view} />)}
      </YearGroup>;
    })}
  </div>;
}
