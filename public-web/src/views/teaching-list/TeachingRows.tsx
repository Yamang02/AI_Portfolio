'use client';

import { useState } from 'react';
import { BookOpen, Building2, ChevronDown, ChevronRight, GraduationCap, IdCard, Presentation, Users, Wrench, type LucideIcon } from 'lucide-react';
import type { Teaching } from '@/entities/teaching';
import { EventLink } from '@/features/event';
import { ListDetailLink } from '@/features/list-query';
import { formatPeriod } from '@/shared/lib/format';
import { Chip, DefaultThumbnail, ListRow, SiteIconLink } from '@/shared/ui';
import yearTable from '@/shared/styles/year-table.module.css';
import styles from './teaching-rows.module.css';

const TYPE_ICONS: Record<string, LucideIcon> = {
  course: BookOpen, lecture: Presentation, workshop: Wrench, mentoring: Users, tutoring: GraduationCap,
};

function TypeIcon({ teaching, size = 14 }: Readonly<{ teaching: Teaching; size?: number }>) {
  const Icon = TYPE_ICONS[teaching.type.id];
  return Icon ? <Icon size={size} aria-hidden="true" /> : null;
}

function IconPair({ icon: Icon, children, caption = false }: Readonly<{
  icon: LucideIcon; children: React.ReactNode; caption?: boolean;
}>) {
  return <span className={caption ? styles.captionPair : styles.bodyPair}>
    <Icon size={caption ? 14 : 16} aria-hidden="true" />{children}
  </span>;
}

function Skills({ teaching, limit }: Readonly<{ teaching: Teaching; limit: number }>) {
  if (!teaching.skills.length) return null;
  return <div className={styles.skills}>{teaching.skills.slice(0, limit).map((skill) => <Chip key={skill}>{skill}</Chip>)}
    {teaching.skills.length > limit && <Chip>+{teaching.skills.length - limit}</Chip>}</div>;
}

function DisclosurePanel({ teaching, view, extraSkills, technologies }: Readonly<{
  teaching: Teaching; view: 'list' | 'table'; extraSkills: readonly string[]; technologies: readonly string[];
}>) {
  const tags = [...new Set([...extraSkills, ...technologies])];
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
    { label: '기술', content: tags.length ? <div className={styles.panelChips}>{tags.map((tag) => <Chip key={tag}>{tag}</Chip>)}</div> : null },
    { label: '자료', content: teaching.resources.length ? <div className={styles.actions}>{teaching.resources.map((resource) =>
      <SiteIconLink key={resource.url} label={resource.label} url={resource.url} variant="button" />)}</div> : null },
  ].filter((row) => row.content);
  return <div className={view === 'list' ? styles.panel : styles.tablePanel}>
    {view === 'table' && teaching.coverUrl && <div className={styles.panelCover}
      style={{ backgroundImage: `url(${teaching.coverUrl})` }} role="img" aria-label={`${teaching.title} 대표 이미지`} />}
    {teaching.description && <p className={styles.description}>{teaching.description}</p>}
    <dl className={styles.metadata}>
      {rows.map(({ label, content }) => <div className={styles.metadataRow} key={label}>
        <dt>{label}</dt><dd>{content}</dd>
      </div>)}
    </dl>
    <ListDetailLink className={styles.detail} href={`/teaching/${encodeURIComponent(teaching.publicId)}`}>
      상세 보기 <ChevronRight size={16} aria-hidden="true" />
    </ListDetailLink>
  </div>;
}

function TeachingItem({ teaching, view }: Readonly<{ teaching: Teaching; view: 'list' | 'table' }>) {
  const [expanded, setExpanded] = useState(false);
  const detailId = `teaching-details-${teaching.publicId}`;
  const visibleSkillCount = view === 'list' ? 3 : 1;
  const extraSkills = teaching.skills.slice(visibleSkillCount);
  const technologies = [...new Set(teaching.technologies)].filter((technology) => !teaching.skills.includes(technology));
  const organization = teaching.organizations[0]?.name;
  const organizationLabel = `${organization ?? ''}${teaching.organizations.length > 1 ? ` 외 ${teaching.organizations.length - 1}곳` : ''}`;
  const roles = teaching.roles.join(' · ');
  const caption = <>
    <span className={styles.captionPair}><TypeIcon teaching={teaching} />{teaching.type.name}</span>
    {roles && <><span className={styles.captionDivider}> · </span><IconPair icon={IdCard} caption>{roles}</IconPair></>}
    {!!organizationLabel && <span className={`${styles.organizationMeta} ${styles.wideOnly}`}>
      <IconPair icon={Building2} caption>{organizationLabel}</IconPair></span>}
  </>;
  const footer = <div className={styles.footer}>
    <Skills teaching={teaching} limit={3} />
    <ChevronDown className={styles.chevron} size={16} aria-hidden="true" />
  </div>;
  const row = <ListRow thumbnail={teaching.coverUrl ? <div className={styles.coverThumb} style={{ backgroundImage: `url(${teaching.coverUrl})` }}
    role="img" aria-label={`${teaching.title} 대표 이미지`} /> : <DefaultThumbnail icon={<TypeIcon teaching={teaching} size={24} />} />}
    caption={caption} title={teaching.title} footer={footer}>
    {!!organizationLabel && <div className={`${styles.organizationMeta} ${styles.narrowOnly}`}>
      <IconPair icon={Building2} caption>{organizationLabel}</IconPair></div>}
  </ListRow>;
  return <article className={styles.item}>
    {view === 'list' ? <button type="button" className={styles.listTrigger} aria-label={`${teaching.title} 펼치기`}
      aria-expanded={expanded} aria-controls={detailId} onClick={() => setExpanded((value) => !value)}>{row}</button>
      : <div role="row" className={styles.tableRow}>
        <span role="cell" className={styles.tableTitle}><TypeIcon teaching={teaching} />{teaching.title} · {teaching.type.name}</span>
        <span role="cell"><Skills teaching={teaching} limit={1} /></span>
        <span role="cell" className={styles.tableOrganization}>{organizationLabel}</span>
        <span role="cell">{teaching.roles.join(' · ')}</span>
        <button type="button" className={styles.tableHit} aria-label={`${teaching.title} 펼치기`}
          aria-expanded={expanded} aria-controls={detailId} onClick={() => setExpanded((value) => !value)}>
          <ChevronDown className={styles.chevron} size={16} aria-hidden="true" />
        </button>
      </div>}
    <div id={detailId} hidden={!expanded}>
      {expanded && <DisclosurePanel teaching={teaching} view={view} extraSkills={extraSkills} technologies={technologies} />}
    </div>
  </article>;
}

export function TeachingRows({ items, view }: Readonly<{ items: readonly Teaching[]; view: 'list' | 'table' }>) {
  const years = [...new Set(items.map((item) => item.period.start.value.slice(0, 4)))];
  return <div role={view === 'table' ? 'table' : undefined} aria-label={view === 'table' ? '교육 목록' : undefined}
    className={view === 'table' ? styles.table : styles.list}>
    {view === 'table' && <div role="row" className={`${styles.tableHeader} ${yearTable.header}`}>
      {['과정', '분야', '기관', '역할', ''].map((label, index) =>
        <span role="columnheader" key={label || index}>{label}</span>)}
    </div>}
    {years.map((year) => <section key={year} className={`${styles.year} ${yearTable.year}`} role="rowgroup">
      <h2>{year}</h2>
      {items.filter((item) => item.period.start.value.startsWith(year)).map((item) =>
        <TeachingItem key={item.publicId} teaching={item} view={view} />)}
    </section>)}
  </div>;
}
