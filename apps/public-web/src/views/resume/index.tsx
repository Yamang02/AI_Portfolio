import Link from 'next/link';
import type { Project } from '@/entities/project';
import type { ResumeGroup, ResumePage, ResumeRow, ResumeSection } from '@/entities/resume';
import { EventLink } from '@/features/event';
import { ResumeContact } from '@/features/contact';
import { MotionTitle } from '@/features/jamo-motion';
import { ActivityLink } from '@/views/activity-detail';
import { byStartAscending, formatPeriod, LIST_PERIOD, titleWithinEvent } from '@/shared/lib/format';
import { isConversationTeaching, splitRoles } from '@/shared/lib/teaching-role';
import { DefaultThumbnail, IconText, KIND_ICONS, Legend, ResumeLayout, Section, YearGroup } from '@/shared/ui';
import { AssetMedia, shareImageUrl } from '@/shared/media';
import type { CategoryCount } from '@/entities/common';
import { FeaturedProjects, TechLine } from '@/widgets/project-card';
import styles from './resume.module.css';
import yearTable from '@/shared/styles/year-table.module.css';

const pages = [
  { page: 'timeline', href: '/resume', label: '활동 이력' },
  { page: 'developer', href: '/resume/developer', label: '개발' },
  { page: 'educator', href: '/resume/educator', label: '교육' },
  { page: 'entrepreneur', href: '/resume/entrepreneur', label: '사업' },
] as const;

const fixtureSectionIds: Record<Exclude<ResumePage['page'], 'timeline'>, readonly string[]> = {
  developer: ['work', 'projects', 'learning', 'certifications'],
  educator: ['teaching', 'teaching-career', 'education', 'certifications'],
  entrepreneur: ['entrepreneur-projects'],
};
const roleTitles = { developer: '개발자', educator: '교육자', entrepreneur: '사업가' } as const;

const kinds = {
  work: { label: '경력', Icon: KIND_ICONS.work },
  teaching: { label: '강의', Icon: KIND_ICONS.teaching },
  conversation: { label: '멘토링', Icon: KIND_ICONS.conversation },
  activity: { label: '활동', Icon: KIND_ICONS.activity },
  event: { label: '행사', Icon: KIND_ICONS.event },
  project: { label: '프로젝트', Icon: KIND_ICONS.project },
  course: { label: '수강', Icon: KIND_ICONS.course },
  certification: { label: '자격', Icon: KIND_ICONS.certification },
  education: { label: '학력', Icon: KIND_ICONS.education },
} as const;

function iconKind(row: ResumeRow): keyof typeof kinds {
  return row.kind === 'teaching' && isConversationTeaching(splitRoles(row.role)) ? 'conversation' : row.kind;
}

function Kind({ kind }: Readonly<{ kind: keyof typeof kinds }>) {
  const { label, Icon } = kinds[kind];
  return <span className={styles.kind} title={label}><IconText size="body-sm"
    icon={<Icon aria-hidden="true" />}><span className={styles.srOnly}>{label}</span></IconText></span>;
}

function ColumnHeader({ labels = ['기간', '내용', '역할'] }: Readonly<{ labels?: readonly [string, string, string] }>) {
  return <div className={`${styles.columnHeader} ${yearTable.header}`} aria-hidden="true">{labels.map((label) =>
    <span key={label}>{label}</span>)}</div>;
}

function sortByStartDate(rows: readonly ResumeRow[]): ResumeRow[] {
  return [...rows].sort((left, right) => {
    const leftDate = left.period.start?.value ?? left.period.end?.value ?? '';
    const rightDate = right.period.start?.value ?? right.period.end?.value ?? '';
    return rightDate.localeCompare(leftDate);
  });
}

function RowTitle({ row }: Readonly<{ row: ResumeRow }>) {
  if (!row.href) return <span>{row.title}</span>;
  if (row.kind === 'activity' && row.href.startsWith('/activities/')) {
    return <ActivityLink
      publicId={decodeURIComponent(row.href.slice('/activities/'.length))}>{row.title}</ActivityLink>;
  }
  return <Link href={row.href}>{row.title}</Link>;
}

const CAREER_HIGHLIGHT_LIMIT = 3;

function CareerHeader() {
  return <div className={`${styles.columnHeader} ${yearTable.header}`} aria-hidden="true"><span>기간</span><span>회사</span><span>직무</span></div>;
}

function CareerRow({ row }: Readonly<{ row: ResumeRow }>) {
  const highlights = row.highlights?.slice(0, CAREER_HIGHLIGHT_LIMIT) ?? [];
  return (
    <div className={styles.row}>
      <span className={styles.period}>{row.showPeriod === false ? null : <><span className={styles.mobileLabel}>기간: </span>{formatPeriod(row.period, LIST_PERIOD)}</>}</span>
      <div className={styles.rowBody}>
        <span className={styles.rowTitle}><span className={styles.mobileLabel}>회사: </span>{row.organization ?? row.title}
          {row.role && <span className={styles.inlineRole}><span className={styles.mobileLabel}>직무: </span>{row.role}</span>}</span>
        {highlights.length > 0 && <ul className={styles.highlights}>{highlights.map((item) => <li key={item}>{item}</li>)}</ul>}
      </div>
      {row.role && <span className={`${styles.meta} ${styles.careerRole}`}><span className={styles.mobileLabel}>직무: </span>{row.role}</span>}
    </div>
  );
}

function Row({ row, organizationColumn = false, mutedPeriod = false }: Readonly<{
  row: ResumeRow;
  organizationColumn?: boolean;
  /** Records inside an event group: muted and kept at day precision, since days tell them apart. */
  mutedPeriod?: boolean;
}>) {
  const career = row.kind === 'work' && Boolean(row.organization);
  const title = career ? { ...row, title: row.organization! } : row;
  // Second line is "기관 · 역할" (or the issuer for 자격); the period sits at the title line's right end (2026-12-25 user decision).
  const organization = career || organizationColumn ? undefined : row.organization;
  const right = organizationColumn ? row.organization : row.role;
  const subline = [organization, right].filter(Boolean).join(' · ');
  return (
    <div className={styles.row}>
      <span className={`${styles.period}${mutedPeriod ? ` ${styles.periodMuted}` : ''}`}>{row.showPeriod === false ? null : <><span className={styles.mobileLabel}>기간: </span>{formatPeriod(row.period, mutedPeriod ? undefined : LIST_PERIOD)}</>}</span>
      <div className={styles.rowBody}>
        <div className={styles.rowTitle}>
          <span className={styles.mobileLabel}>기록: </span><Kind kind={iconKind(row)} />
          <RowTitle row={title} />
        </div>
        {subline && <span className={styles.rowOrganization}><span className={styles.mobileLabel}>{organizationColumn ? '발급기관: ' : '기관·역할: '}</span>{subline}</span>}
      </div>
      {row.projects?.length ? <ul className={styles.rowProjects} aria-label={`${title.title} 프로젝트`}>
        {row.projects.map((project) => <li key={project.href}>
          <span className={styles.rowProjectTitle}><Kind kind="project" /><Link href={project.href}>{project.title}</Link></span>
        </li>)}
      </ul> : null}
    </div>
  );
}

const FULL_HISTORY_EXCLUDED_KINDS: ReadonlySet<ResumeRow['kind']> = new Set(['certification', 'project']);

function fullHistory(sections: readonly ResumeSection[]): ResumeSection[] {
  return sections.map((section) => ({ ...section, groups: section.groups
    .map((group) => ({ ...group, rows: group.rows.filter((row) => !FULL_HISTORY_EXCLUDED_KINDS.has(row.kind)) }))
    .filter((group) => group.rows.length > 0) }))
    .filter((section) => section.groups.length > 0);
}

function sharedOrganization(rows: readonly ResumeRow[]): string | undefined {
  const [first] = rows;
  return first?.organization && rows.every((row) => row.organization === first.organization) ? first.organization : undefined;
}

function EventGroup({ event, rows }: Readonly<{ event: NonNullable<ResumeGroup['event']>; rows: readonly ResumeRow[] }>) {
  const eventPeriod = formatPeriod(event.period, LIST_PERIOD);
  const organization = sharedOrganization(rows);
  return (
    <div className={styles.event}>
      <div className={styles.row}>
        <span className={styles.period}><span className={styles.mobileLabel}>기간: </span>{eventPeriod}</span>
        <div className={styles.rowBody}>
          <div className={styles.rowTitle}>
            <span className={styles.mobileLabel}>기록: </span><Kind kind="event" />
            <EventLink publicId={event.publicId}>{event.title}</EventLink>
          </div>
          {organization && <span className={styles.rowOrganization}><span className={styles.mobileLabel}>기관: </span>{organization}</span>}
        </div>
      </div>
      <div className={styles.eventRows}>{byStartAscending(rows).map((row, i) => {
        const samePeriod = formatPeriod(row.period) === formatPeriod(event.period);
        return <Row key={`${row.title}-${i}`} mutedPeriod row={{
          ...row,
          title: titleWithinEvent(row.title, event.title, splitRoles(row.role)),
          ...(samePeriod ? { showPeriod: false } : {}),
          ...(organization && row.organization === organization ? { organization: undefined } : {}),
        }} />;
      })}</div>
    </div>
  );
}

function Group({ group }: Readonly<{ group: ResumeGroup }>) {
  if (!group.rows.length) return null;
  return (
    <div className={styles.group}>
      {group.title && <h3>{group.title}</h3>}
      {group.event ? <EventGroup event={group.event} rows={group.rows} />
        : group.rows.map((row, i) => <Row key={`${row.title}-${i}`} row={row} />)}
    </div>
  );
}

function Projects({ rows, cards, developer = false }: Readonly<{ rows: readonly ResumeRow[]; cards: boolean; developer?: boolean }>) {
  return (
    <div className={`${cards ? styles.cards : styles.projects} ${developer ? styles.developerCards : ''}`}>
      {rows.slice(0, developer ? undefined : cards ? 3 : undefined).map((row, i) => {
        const content = <>
          {row.coverUrl ? <AssetMedia url={row.coverUrl} presentation="thumbnail" /> :
            <DefaultThumbnail icon={<KIND_ICONS.project />} />}
          <div className={styles.projectText}>
            {row.showPeriod !== false && <span className={`${styles.period} ${cards || developer ? styles.cardPeriod : styles.projectPeriod}`}>{formatPeriod(row.period, LIST_PERIOD)}</span>}
            <h3 className={styles.projectTitle}>{cards || developer ? <RowTitle row={row} /> : row.title}</h3>
            {row.summary && <p className={styles.projectSummary}>{row.summary}</p>}
            {row.technologies && row.technologies.length > 0 && <TechLine names={row.technologies} />}
          </div>
        </>;
        return <article className={cards ? styles.card : styles.project} key={`${row.title}-${i}`}>
          {!cards && !developer && row.href ? <Link className={styles.projectLink} href={row.href}>{content}</Link> : content}
        </article>;
      })}
    </div>
  );
}

export function Resume({ data, animateTitle = true, featuredProjects, technologies }: Readonly<{
  data: ResumePage;
  animateTitle?: boolean;
  featuredProjects?: readonly Project[];
  /** 개발 page: the technologies most projects use, each linking to the filtered project list. */
  technologies?: readonly CategoryCount[];
}>) {
  const timelineSections = data.timelineSections
    ?? (data.page === 'timeline' ? data.sections.filter((section) => section.id !== 'projects') : []);
  const pinnedProjects = data.page === 'timeline' && data.source !== 'api'
    ? data.sections.find((section) => section.id === 'projects')?.groups.flatMap((group) => group.rows) ?? []
    : [];
  const timelineRows = timelineSections.flatMap((section) => section.groups.flatMap((group) => group.rows));
  const workRows = sortByStartDate(timelineRows.filter((row) => row.kind === 'work'));
  const educationRows = sortByStartDate(timelineRows.filter((row) => row.kind === 'education'));
  const certificationRows = sortByStartDate(timelineRows.filter((row) => row.kind === 'certification'));
  const recentProjects = pinnedProjects.filter((row) => row.publishedAt)
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')).slice(0, 3);
  const sections = data.page === 'timeline'
    ? timelineSections
    : data.source === 'api'
      ? data.sections
      : fixtureSectionIds[data.page].flatMap((id) => data.sections.filter((section) => section.id === id));
  const visibleSections = sections.filter((section) => section.title && section.groups.some((group) => group.rows.length > 0));
  const showTimeline = data.page === 'timeline' || data.showTimelineFallback === true;
  const visibleTimelineSections = timelineSections.filter((section) => section.groups.some((group) => group.rows.length > 0));
  const fullHistorySections = fullHistory(timelineSections);
  const displayedSections = data.page === 'timeline' ? fullHistorySections : showTimeline ? visibleTimelineSections : visibleSections;
  const topLine = data.page === 'timeline' ? data.nickname : roleTitles[data.page];
  const presentKinds = new Set(displayedSections.flatMap((section) => section.groups.flatMap((group) => [
    ...(group.event && group.rows.length ? ['event' as const] : []), ...group.rows.flatMap((row) =>
      row.projects?.length ? [iconKind(row), 'project' as const] : [iconKind(row)]),
  ])));
  // The kind legend explains the 전체 이력 icons, so it sits on that section's header line (2026-12-25 user decision).
  const legend = <Legend className={styles.legend} items={(Object.keys(kinds) as (keyof typeof kinds)[])
    .filter((kind) => presentKinds.has(kind)).map((kind) => {
      const { label, Icon } = kinds[kind];
      return { key: kind, label, icon: <Icon aria-hidden="true" /> };
    })} />;
  return (
    <ResumeLayout
      header={
        <><MotionTitle title="이력" animate={animateTitle} />
        <div className={styles.top}><div className={styles.header}>
          <div className={styles.profile}>
            {data.imageUrl && <div className={styles.avatar} style={{ backgroundImage: `url(${shareImageUrl(data.imageUrl) ?? data.imageUrl})` }} />}
            <div className={styles.bio}>
              <div className={styles.identity}>
                <p className={styles.roleTitle} aria-hidden={topLine ? undefined : true}>{topLine || '\u00a0'}</p>
                <h2>{data.name}</h2>{data.page === 'timeline' && <p className={styles.headline}>{data.headline}</p>}
                {/* External links belong to the person: one row under the tagline, on the name's left edge, no visible label (2026-12-25 user decision). */}
                <ResumeContact links={data.links} title="외부 링크" className={styles.identityLinks} />
              </div>
              <p className={styles.summary}>{data.summary}</p>
            </div>
          </div>
        </div>
        <div className={styles.navigationLine}><nav aria-label="이력 페이지" className={styles.navigation}>
          <Link href={pages[0].href} aria-current={data.page === 'timeline' ? 'page' : undefined}>활동 이력</Link>
          <div className={styles.roles}>{pages.slice(1).map((page) => (
            <Link key={page.page} href={page.href} aria-current={data.page === page.page ? 'page' : undefined}>
              {page.label}
            </Link>
          ))}</div>
        </nav></div></div></>
      }
      navigation={null}
    >
      <div className={styles.resumeSections}>
      {data.page === 'timeline' && <>
        <Section title="경력"><CareerHeader />{workRows.map((row, i) => <CareerRow key={`${row.title}-${i}`} row={row} />)}</Section>
        {/* 학력·자격 as one section between 경력 and 주요 프로젝트 (2026-12-25 user decision): 학력 rows first, then 자격. */}
        {(educationRows.length > 0 || certificationRows.length > 0) && <Section title="학력·자격" id="certifications"><ColumnHeader />
          {educationRows.map((row, i) => <Row key={`education-${row.title}-${i}`} row={row} />)}
          {certificationRows.map((row, i) => <Row key={`certification-${row.title}-${i}`} row={row} organizationColumn />)}</Section>}
        {featuredProjects
          ? featuredProjects.length > 0 && <Section title="주요 프로젝트"><FeaturedProjects projects={featuredProjects} /></Section>
          : recentProjects.length > 0 && <Section title="주요 프로젝트"><Projects rows={recentProjects} cards /></Section>}
        <Section title="전체 이력" action={legend}><ColumnHeader />{fullHistorySections.map((section) => <YearGroup year={section.title ?? '—'}
          className={styles.year} key={section.id}>
          {section.groups.map((group, i) => <Group key={i} group={group} />)}
        </YearGroup>)}</Section>
      </>}
      {data.page !== 'timeline' && data.showTimelineFallback && <Section title="전체 이력" action={legend}>{visibleTimelineSections.map((section) => <YearGroup year={section.title ?? '—'}
        className={styles.year} key={section.id}>
        {section.groups.map((group, i) => <Group key={i} group={group} />)}
      </YearGroup>)}</Section>}
      {data.page === 'developer' && technologies && technologies.length > 0 && <Section title="주로 쓰는 기술">
        <ul className={styles.stack} aria-label="주로 쓰는 기술">{technologies.map((technology) => <li key={technology.id}>
          <Link href={`/projects?technology=${encodeURIComponent(technology.id)}`}>{technology.name}<span className={styles.stackCount}
            aria-label={`프로젝트 ${technology.count}개`}>{technology.count}</span></Link></li>)}</ul>
      </Section>}
      {visibleSections.map((section) => {
        if (data.page === 'timeline' || data.showTimelineFallback) return null;
        const isProjectSection = data.source === 'api' ? section.type === 'project' : section.id === 'projects' || section.id === 'entrepreneur-projects';
        const isProjects = data.page === 'developer' && isProjectSection;
        const isVentures = data.page === 'entrepreneur' && isProjectSection;
        return (
          <Section key={section.id} title={section.title}>
            {isProjects || isVentures ? (
              <Projects rows={section.groups.flatMap((group) => group.rows)} cards={isProjects} developer={isProjects} />
            ) : <><ColumnHeader />{section.groups.map((group, i) => <Group key={i} group={group} />)}</>}
          </Section>
        );
      })}
      </div>
    </ResumeLayout>
  );
}
