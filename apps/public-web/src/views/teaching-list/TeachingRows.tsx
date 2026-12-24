'use client';

import { useState } from 'react';
import type { TeachingListItem } from '@/entities/teaching';
import { EventLink } from '@/features/event';
import { ListDetailLink } from '@/features/list-query';
import { formatPeriod, LIST_PERIOD } from '@/shared/lib/format';
import { isConversationTeaching } from '@/shared/lib/teaching-role';
import { Chevron, Chip, KIND_ICONS, YearGroup } from '@/shared/ui';
import { AssetMedia, ResourceLinks } from '@/shared/media';
import yearTable from '@/shared/styles/year-table.module.css';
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

function chips(labels: readonly string[], kind: 'technology' | 'topic') {
  return labels.length ? <div className={styles.technologyChips}>{[...new Set(labels)].map((label) =>
    <Chip key={label} variant="badge" kind={kind}>{label}</Chip>)}</div> : null;
}

function DisclosurePanel({ teaching }: Readonly<{
  teaching: TeachingListItem;
}>) {
  const organizations = teaching.organizations.map(({ name }) => name).join(' · ');
  const rows = [
    { label: '실적', content: performanceLine(teaching.performance) },
    { label: '기관', content: teaching.organizations.length > 1 ? organizations : '' },
    { label: '행사', content: teaching.events.length ? <div className={styles.actions}>{teaching.events.map((event) =>
      <EventLink key={event.id} publicId={event.id}>{event.name}</EventLink>)}</div> : null },
    { label: '주제', content: chips(teaching.topics, 'topic') },
    { label: '기술', content: chips(teaching.technologies, 'technology') },
    { label: '자료', content: teaching.resources.length ? <div className={styles.actions}>
      <ResourceLinks resources={teaching.resources} /></div> : null },
  ].filter((row) => row.content);
  return <div className={`${styles.panel}${teaching.coverUrl ? ` ${styles.withCover}` : ''}`}>
    {teaching.coverUrl && <AssetMedia url={teaching.coverUrl} presentation="cover" className={styles.panelCover}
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

function TeachingItem({ teaching, view }: Readonly<{ teaching: TeachingListItem; view: 'list' | 'table' }>) {
  const [expanded, setExpanded] = useState(false);
  const detailId = `teaching-details-${teaching.publicId}`;
  const organization = teaching.organizations[0]?.name;
  const organizationLabel = `${organization ?? ''}${teaching.organizations.length > 1 ? ` 외 ${teaching.organizations.length - 1}곳` : ''}`;
  const roles = teaching.roles.join(' · ');
  const period = formatPeriod(teaching.period, LIST_PERIOD);
  const toggle = () => setExpanded((value) => !value);
  return <article className={styles.item}>
    {view === 'list' ? <button type="button" className={styles.listTrigger} aria-label={`${teaching.title} 펼치기`}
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
