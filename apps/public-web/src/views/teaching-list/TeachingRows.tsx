'use client';

import { useState } from 'react';
import { BookOpen, Building2, ChevronDown, ChevronRight, GraduationCap, IdCard, Presentation, Users, Wrench, type LucideIcon } from 'lucide-react';
import type { TeachingListItem } from '@/entities/teaching';
import { EventLink } from '@/features/event';
import { ListDetailLink } from '@/features/list-query';
import { formatPeriod } from '@/shared/lib/format';
import { Chip, IconText, ListRow, SiteIconLink, YearGroup } from '@/shared/ui';
import yearTable from '@/shared/styles/year-table.module.css';
import styles from './teaching-rows.module.css';

const TYPE_ICONS: Record<string, LucideIcon> = {
  course: BookOpen, lecture: Presentation, workshop: Wrench, mentoring: Users, tutoring: GraduationCap,
};

function TypeIcon({ teaching, size }: Readonly<{ teaching: TeachingListItem; size?: number }>) {
  const Icon = TYPE_ICONS[teaching.type.id];
  return Icon ? <Icon size={size} aria-hidden="true" /> : null;
}

function Skills({ teaching, limit, expanded = false }: Readonly<{ teaching: TeachingListItem; limit: number; expanded?: boolean }>) {
  const chips = [...teaching.technologies.map((label) => ({ label, kind: 'technology' as const })),
    ...teaching.skills.map((label) => ({ label, kind: 'topic' as const }))];
  if (!chips.length) return null;
  const visible = expanded ? chips : chips.slice(0, limit);
  return <div className={styles.skills}>{visible.map(({ label, kind }) =>
    <Chip key={`${kind}-${label}`} variant="badge" kind={kind}>{label}</Chip>)}
    {!expanded && chips.length > limit && <span className={styles.moreSkills} aria-label={`기술·주제 ${chips.length - limit}개 더`}>
      +{chips.length - limit}
    </span>}</div>;
}

function DisclosurePanel({ teaching }: Readonly<{
  teaching: TeachingListItem;
}>) {
  const technologies = [...new Set(teaching.technologies)];
  const performance = [teaching.performance.count == null ? '' : `${teaching.performance.count}회`,
    teaching.performance.hours == null ? '' : `${teaching.performance.hours}시간`].filter(Boolean).join(' · ');
  const period = formatPeriod(teaching.period);
  const organizations = teaching.organizations.map(({ name }) => name).join(' · ');
  const rows = [
    { label: '실적', content: performance },
    { label: '기간', content: period },
    { label: '기관', content: teaching.organizations.length > 1 ? organizations : '' },
    { label: '행사', content: teaching.events.length ? <div className={styles.actions}>{teaching.events.map((event) =>
      <EventLink key={event.id} publicId={event.id}>{event.name}</EventLink>)}</div> : null },
    { label: '기술', content: technologies.length ? <div className={styles.technologyChips}>{technologies.map((technology) =>
      <Chip key={technology} variant="badge" kind="technology">{technology}</Chip>)}</div> : null },
    { label: '자료', content: teaching.resources.length ? <div className={styles.actions}>{teaching.resources.map((resource) =>
      <SiteIconLink key={resource.url} label={resource.label} url={resource.url} variant="button" />)}</div> : null },
  ].filter((row) => row.content);
  return <div className={`${styles.panel}${teaching.coverUrl ? ` ${styles.withCover}` : ''}`}>
    {teaching.coverUrl && <div className={styles.panelCover}
      style={{ backgroundImage: `url(${teaching.coverUrl})` }} role="img" aria-label={`${teaching.title} 대표 이미지`} />}
    <div className={styles.panelContent}>
      {teaching.description && <p className={styles.description}>{teaching.description}</p>}
      <dl className={styles.metadata}>
        {rows.map(({ label, content }) => <div className={styles.metadataRow} key={label}>
          <dt>{label}</dt><dd>{content}</dd>
        </div>)}
      </dl>
      <ListDetailLink className={styles.detail} href={`/teaching/${encodeURIComponent(teaching.publicId)}`}>
        상세 보기 <ChevronRight aria-hidden="true" />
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
  const row = <ListRow title={teaching.title}>
    <div className={styles.rowMetadata}>
      <span className={styles.metadataItem}><IconText size="body-sm" className={styles.metadataPair}
        icon={<TypeIcon teaching={teaching} />}>{teaching.type.name}</IconText></span>
      {roles && <><span className={styles.metadataDivider} aria-hidden="true">·</span>
        <span className={styles.metadataItem}><IconText size="body-sm" className={styles.metadataPair}
          icon={<IdCard aria-hidden="true" />}>{roles}</IconText></span></>}
      {!!organizationLabel && <><span className={styles.metadataDivider} aria-hidden="true">·</span>
        <span className={`${styles.metadataItem} ${styles.organization}`}><IconText size="body-sm"
          className={`${styles.organizationPair} ${styles.metadataPair}`}
          icon={<Building2 aria-hidden="true" />}><span className={styles.pairText}>{organizationLabel}</span></IconText></span></>}
    </div>
    <div className={styles.subjects}><Skills teaching={teaching} limit={3} expanded={expanded} /></div>
    <ChevronDown className={styles.chevron} size={16} aria-hidden="true" />
  </ListRow>;
  return <article className={styles.item}>
    {view === 'list' ? <button type="button" className={styles.listTrigger} aria-label={`${teaching.title} 펼치기`}
      aria-expanded={expanded} aria-controls={detailId} onClick={() => setExpanded((value) => !value)}>{row}</button>
      : <div role="row" className={styles.tableRow}>
        <span role="cell" className={styles.tableTitle}><TypeIcon teaching={teaching} size={16} /><span className={styles.tableName}>{teaching.title}</span><span className={styles.tableType}>· {teaching.type.name}</span></span>
        <span role="cell"><Skills teaching={teaching} limit={1} expanded={expanded} /></span>
        <span role="cell" className={`${styles.tableOrganization} ${styles.tableSecondary}`}>{organizationLabel}</span>
        <span role="cell" className={styles.tableSecondary}>{teaching.roles.join(' · ')}</span>
        <button type="button" className={styles.tableHit} aria-label={`${teaching.title} 펼치기`}
          aria-expanded={expanded} aria-controls={detailId} onClick={() => setExpanded((value) => !value)}>
          <span className={styles.tableChevron}><ChevronDown className={styles.chevron} size={16} aria-hidden="true" /></span>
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
      {['과정', '기술·주제', '기관', '역할', ''].map((label, index) =>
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
