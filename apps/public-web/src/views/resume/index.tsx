import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '@/entities/project';
import type { ResumeGroup, ResumePage, ResumeRow, ResumeSection } from '@/entities/resume';
import { EventLink } from '@/features/event';
import { ResumeContact } from '@/features/contact';
import { MotionTitle } from '@/features/jamo-motion';
import { ActivityLink } from '@/views/activity-detail';
import { byStartAscending, formatPeriod, titleWithinEvent } from '@/shared/lib/format';
import { isConversationTeaching, splitRoles } from '@/shared/lib/teaching-role';
import { Chip, DefaultThumbnail, IconText, KIND_ICONS, Legend, LetterboxImage, ResumeLayout, Section, YearGroup } from '@/shared/ui';
import { CARD_TECHNOLOGY_LIMIT, FeaturedProjects } from '@/widgets/project-card';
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
  conversation: { label: '멘토링·코칭·심사', Icon: KIND_ICONS.conversation },
  activity: { label: '활동', Icon: KIND_ICONS.activity },
  event: { label: '행사', Icon: KIND_ICONS.event },
  project: { label: '프로젝트', Icon: KIND_ICONS.project },
  course: { label: '과정', Icon: KIND_ICONS.course },
  certification: { label: '자격', Icon: KIND_ICONS.certification },
  education: { label: '학력', Icon: KIND_ICONS.education },
} as const;

/** Mentoring, coaching and judging show a speech bubble instead of the class board; the data keeps its kind. */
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

/** Career highlights shown per row: achievements first, then responsibilities. */
const CAREER_HIGHLIGHT_LIMIT = 3;

function CareerHeader() {
  return <div className={`${styles.columnHeader} ${yearTable.header}`} aria-hidden="true"><span>기간</span><span>회사</span><span>직무</span></div>;
}

/** The 경력 section: company, up to three short highlights, and the position. No company description. */
function CareerRow({ row }: Readonly<{ row: ResumeRow }>) {
  const highlights = row.highlights?.slice(0, CAREER_HIGHLIGHT_LIMIT) ?? [];
  return (
    <div className={styles.row}>
      <span className={styles.period}>{row.showPeriod === false ? null : <><span className={styles.mobileLabel}>기간: </span>{formatPeriod(row.period)}</>}</span>
      <div className={styles.rowBody}>
        <span className={styles.rowTitle}><span className={styles.mobileLabel}>회사: </span>{row.organization ?? row.title}</span>
        {highlights.length > 0 && <ul className={styles.highlights}>{highlights.map((item) => <li key={item}>{item}</li>)}</ul>}
      </div>
      {row.role && <span className={styles.meta}><span className={styles.mobileLabel}>직무: </span>{row.role}</span>}
    </div>
  );
}

/** Like the 경력 table: period, the title with its organization on a faint line below, and the role alone on the
 * right. Career rows lead with the company, so they have no organization line. */
function Row({ row, organizationColumn = false, mutedPeriod = false }: Readonly<{
  row: ResumeRow;
  /** Puts the organization in the right column instead of under the title (자격: 발급기관). */
  organizationColumn?: boolean;
  /** Under an event, a record's own dates are secondary to the event's. */
  mutedPeriod?: boolean;
}>) {
  const career = row.kind === 'work' && Boolean(row.organization);
  const title = career ? { ...row, title: row.organization! } : row;
  const organization = career || organizationColumn ? undefined : row.organization;
  const right = organizationColumn ? row.organization : row.role;
  return (
    <div className={styles.row}>
      <span className={`${styles.period}${mutedPeriod ? ` ${styles.periodMuted}` : ''}`}>{row.showPeriod === false ? null : <><span className={styles.mobileLabel}>기간: </span>{formatPeriod(row.period)}</>}</span>
      <div className={styles.rowBody}>
        <div className={styles.rowTitle}>
          <span className={styles.mobileLabel}>기록: </span><Kind kind={iconKind(row)} />
          <RowTitle row={title} />
        </div>
        {organization && <span className={styles.rowOrganization}><span className={styles.mobileLabel}>기관: </span>{organization}</span>}
      </div>
      {right && <span className={styles.meta}><span className={styles.mobileLabel}>{organizationColumn ? '발급기관: ' : '역할: '}</span>{right}</span>}
      {row.projects?.length ? <ul className={styles.rowProjects} aria-label={`${title.title} 프로젝트`}>
        {row.projects.map((project) => <li key={project.href}>
          <span className={styles.rowProjectTitle}><Kind kind="project" /><Link href={project.href}>{project.title}</Link></span>
        </li>)}
      </ul> : null}
    </div>
  );
}

/** The 활동 이력 page's full history keeps careers, education, teaching and activities. Certifications have their own
 * section above, and projects show only under the career or education row they belong to. */
const FULL_HISTORY_EXCLUDED_KINDS: ReadonlySet<ResumeRow['kind']> = new Set(['certification', 'project']);

function fullHistory(sections: readonly ResumeSection[]): ResumeSection[] {
  return sections.map((section) => ({ ...section, groups: section.groups
    .map((group) => ({ ...group, rows: group.rows.filter((row) => !FULL_HISTORY_EXCLUDED_KINDS.has(row.kind)) }))
    .filter((group) => group.rows.length > 0) }))
    .filter((section) => section.groups.length > 0);
}

/** The organization every record of an event shares, shown once under the event. */
function sharedOrganization(rows: readonly ResumeRow[]): string | undefined {
  const [first] = rows;
  return first?.organization && rows.every((row) => row.organization === first.organization) ? first.organization : undefined;
}

/** An event heads its records like any other row: bold title, the shared organization once. Each record keeps one
 * line with its role on the right; its dates and organization show only where they differ from the event's. */
function EventGroup({ event, rows }: Readonly<{ event: NonNullable<ResumeGroup['event']>; rows: readonly ResumeRow[] }>) {
  const eventPeriod = formatPeriod(event.period);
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
        const samePeriod = formatPeriod(row.period) === eventPeriod;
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
          {row.coverUrl ? <LetterboxImage url={row.coverUrl} /> :
            <DefaultThumbnail icon={<KIND_ICONS.project />} />}
          <div className={styles.projectText}>
            {row.showPeriod !== false && <span className={`${styles.period} ${cards || developer ? styles.cardPeriod : styles.projectPeriod}`}>{formatPeriod(row.period)}</span>}
            <h3 className={styles.projectTitle}>{cards || developer ? <RowTitle row={row} /> : row.title}</h3>
            {row.summary && <p className={styles.projectSummary}>{row.summary}</p>}
            {cards && row.technologies
              && <div
              className={`${styles.chips} ${row.summary ? styles.cardChips : styles.cardChipsAfterTitle}`}>{row.technologies.slice(0, CARD_TECHNOLOGY_LIMIT).map((tech) => <Chip key={tech} variant="badge" kind="technology">{tech}</Chip>)}
              {row.technologies.length > CARD_TECHNOLOGY_LIMIT && <Chip variant="badge" kind="technology"
                title={row.technologies.slice(CARD_TECHNOLOGY_LIMIT).join(', ')}>{`+${row.technologies.length - CARD_TECHNOLOGY_LIMIT}`}</Chip>}</div>}
          </div>
        </>;
        return <article className={cards ? styles.card : styles.project} key={`${row.title}-${i}`}>
          {!cards && !developer && row.href ? <Link className={styles.projectLink} href={row.href}>{content}</Link> : content}
        </article>;
      })}
    </div>
  );
}

export function Resume({ data, animateTitle = true, featuredProjects }: Readonly<{
  data: ResumePage;
  animateTitle?: boolean;
  /** Home featured projects; when given, the timeline shows them instead of the fixture's pinned rows. */
  featuredProjects?: readonly Project[];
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
  return (
    <ResumeLayout
      header={
        <><MotionTitle title="이력" animate={animateTitle} />
        {/* The header and the tab line share one grid on wide screens, so the links column starts where the legend does. */}
        <div className={styles.top}><div className={styles.header}>
          <div className={styles.profile}>
            {data.imageUrl && <div className={styles.avatar} style={{ backgroundImage: `url(${data.imageUrl})` }} />}
            <div className={styles.bio}>
              <div className={styles.identity}>
                {/* The small line above the name is always there, the nickname on the timeline and the role on a role tab,
                    and keeps its height when empty, so switching tabs never moves the name. */}
                <p className={styles.roleTitle} aria-hidden={topLine ? undefined : true}>{topLine || '\u00a0'}</p>
                <h2>{data.name}</h2>{data.page === 'timeline' && <p className={styles.headline}>{data.headline}</p>}
              </div>
              <p className={styles.summary}>{data.summary}</p>
            </div>
          </div>
          <ResumeContact links={data.links} title="외부 링크" className={styles.headerLinks} />
        </div>
        <div className={styles.navigationLine}><nav aria-label="이력 페이지" className={styles.navigation}>
          <Link href={pages[0].href} aria-current={data.page === 'timeline' ? 'page' : undefined}>활동 이력</Link>
          <div className={styles.roles}>{pages.slice(1).map((page) => (
            <Link key={page.page} href={page.href} aria-current={data.page === page.page ? 'page' : undefined}>
              {page.label}
            </Link>
          ))}</div>
        </nav><Legend className={styles.legend} items={(Object.keys(kinds) as (keyof typeof kinds)[])
          .filter((kind) => presentKinds.has(kind)).map((kind) => {
            const { label, Icon } = kinds[kind];
            return { key: kind, label, icon: <Icon aria-hidden="true" /> };
          })} /></div></div></>
      }
      navigation={null}
    >
      <div className={styles.resumeSections}>
      {data.page === 'timeline' && <>
        <Section title="경력"><CareerHeader />{workRows.map((row, i) => <CareerRow key={`${row.title}-${i}`} row={row} />)}</Section>
        {educationRows.length > 0 && <Section title="학력"><ColumnHeader />{educationRows.map((row, i) => <Row key={`${row.title}-${i}`} row={row} />)}</Section>}
        {certificationRows.length > 0 && <Section title="자격" id="certifications"><ColumnHeader labels={['기간', '자격', '발급기관']} />{certificationRows.map((row, i) => <Row key={`${row.title}-${i}`} row={row} organizationColumn />)}</Section>}
        {featuredProjects
          ? featuredProjects.length > 0 && <Section title="주요 프로젝트"><FeaturedProjects projects={featuredProjects} /></Section>
          : recentProjects.length > 0 && <Section title="주요 프로젝트"><Projects rows={recentProjects} cards /></Section>}
        <Section title="전체 이력"><ColumnHeader />{fullHistorySections.map((section) => <YearGroup year={section.title ?? '—'}
          className={styles.year} key={section.id}>
          {section.groups.map((group, i) => <Group key={i} group={group} />)}
        </YearGroup>)}</Section>
      </>}
      {data.page !== 'timeline' && data.showTimelineFallback && <Section title="전체 이력">{visibleTimelineSections.map((section) => <YearGroup year={section.title ?? '—'}
        className={styles.year} key={section.id}>
        {section.groups.map((group, i) => <Group key={i} group={group} />)}
      </YearGroup>)}</Section>}
      {visibleSections.map((section) => {
        if (data.page === 'timeline' || data.showTimelineFallback) return null;
        const isProjectSection = data.source === 'api' ? section.type === 'project' : section.id === 'projects' || section.id === 'entrepreneur-projects';
        const isProjects = data.page === 'developer' && isProjectSection;
        const isVentures = data.page === 'entrepreneur' && isProjectSection;
        const actionHref = data.page === 'educator' && (data.source === 'api' ? section.type === 'teaching' : section.id === 'teaching') ? '/teaching' : null;
        return (
          <Section key={section.id} title={section.title} action={actionHref && (
            <Link className={styles.allLink} href={actionHref} aria-label={`${section.title} 전체 보기`} title="전체 보기">
              <ArrowUpRight aria-hidden="true" />
            </Link>
          )}>
            {isProjects || isVentures ? (
              <Projects rows={section.groups.flatMap((group) => group.rows)} cards={isProjects} developer={isProjects} />
            ) : <><ColumnHeader />{section.groups.map((group, i) => <Group key={i} group={group} />)}</>}
          </Section>
        );
      })}
      {data.page === 'entrepreneur' && <Section title="연락하기"><ResumeContact links={data.links} /></Section>}
      </div>
    </ResumeLayout>
  );
}
