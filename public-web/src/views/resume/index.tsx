import Link from 'next/link';
import { ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  CalendarCheck,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Award,
  School } from 'lucide-react';
import type { ResumeGroup, ResumePage, ResumeRow } from '@/entities/resume';
import { EventLink } from '@/features/event';
import { ActivityLink } from '@/views/activity-detail';
import { formatPeriod } from '@/shared/lib/format';
import { Chip, DefaultThumbnail, ResumeLayout, Section } from '@/shared/ui';
import styles from './resume.module.css';

const pages = [
  { page: 'timeline', href: '/resume', label: '활동 이력' },
  { page: 'developer', href: '/resume/developer', label: '개발' },
  { page: 'educator', href: '/resume/educator', label: '교육' },
  { page: 'entrepreneur', href: '/resume/entrepreneur', label: '창업' },
] as const;

const sectionIds: Record<Exclude<ResumePage['page'], 'timeline'>, readonly string[]> = {
  developer: ['work', 'projects', 'learning', 'certifications'],
  educator: ['teaching', 'teaching-career', 'certifications'],
  entrepreneur: ['ventures'],
};
const roleTitles = { developer: '개발자', educator: '교육자', entrepreneur: '창업가' } as const;

const kinds = {
  work: { label: '경력', Icon: BriefcaseBusiness },
  teaching: { label: '교육', Icon: GraduationCap },
  activity: { label: '활동', Icon: CalendarCheck },
  project: { label: '프로젝트', Icon: FolderKanban },
  course: { label: '과정', Icon: BookOpen },
  certification: { label: '자격', Icon: Award },
  education: { label: '학력', Icon: School },
} as const;

function RowTitle({ row }: Readonly<{ row: ResumeRow }>) {
  if (!row.href) return <span>{row.title}</span>;
  if (row.kind === 'activity' && row.href.startsWith('/activities/')) {
    return <ActivityLink
      publicId={decodeURIComponent(row.href.slice('/activities/'.length))}>{row.title}</ActivityLink>;
  }
  return <Link href={row.href}>{row.title}</Link>;
}

function Row({ row }: Readonly<{ row: ResumeRow }>) {
  const { label, Icon } = kinds[row.kind];
  return (
    <div className={styles.row}>
      <span className={styles.period}>{formatPeriod(row.period)}</span>
      <div className={styles.rowTitle}>
        <span className={styles.kind}><Icon aria-hidden="true" />{label}</span>
        <RowTitle row={row} />
      </div>
      {(row.organization || row.role) && <span className={styles.meta}>{[row.organization,
        row.role].filter(Boolean).join(' · ')}</span>}
    </div>
  );
}

function Group({ group }: Readonly<{ group: ResumeGroup }>) {
  if (!group.rows.length) return null;
  return (
    <div className={styles.group}>
      {group.title && <h3>{group.title}</h3>}
      {group.event ? (
        <div className={styles.event}>
          <div className={styles.row}>
            <span className={styles.period}>{formatPeriod(group.event.period)}</span>
            <div className={styles.rowTitle}>
              <span className={styles.kind}><CalendarCheck aria-hidden="true" />행사</span>
              <EventLink publicId={group.event.publicId}>{group.event.title}</EventLink>
            </div>
          </div>
          <div className={styles.eventRows}>{group.rows.map((row,
            i) => <Row key={`${row.title}-${i}`} row={row} />)}</div>
        </div>
      ) : group.rows.map((row, i) => <Row key={`${row.title}-${i}`} row={row} />)}
    </div>
  );
}

function Projects({ rows, cards }: Readonly<{ rows: readonly ResumeRow[]; cards: boolean }>) {
  return (
    <div className={cards ? styles.cards : styles.projects}>
      {rows.slice(0, cards ? 3 : undefined).map((row, i) => (
        <article className={cards ? styles.card : styles.project} key={`${row.title}-${i}`}>
          {row.coverUrl ? <div className={styles.cover} style={{ backgroundImage: `url(${row.coverUrl})` }} /> :
            <DefaultThumbnail icon={<FolderKanban />} />}
          <div className={styles.projectText}>
            <span className={styles.period}>{formatPeriod(row.period)}</span>
            <h3><RowTitle row={row} /></h3>
            {row.summary && <p>{row.summary}</p>}
            {cards && row.technologies
              && <div
              className={styles.chips}>{row.technologies.map((tech) => <Chip key={tech}>{tech}</Chip>)}</div>}
          </div>
        </article>
      ))}
    </div>
  );
}

export function Resume({ data }: Readonly<{ data: ResumePage }>) {
  const sections = data.page === 'timeline'
    ? data.sections
    : sectionIds[data.page].flatMap((id) => data.sections.filter((section) => section.id === id));
  return (
    <ResumeLayout
      header={
        <div className={styles.header}>
          {data.imageUrl && <div className={styles.avatar} style={{ backgroundImage: `url(${data.imageUrl})` }} />}
          <div className={styles.identity}>
            <h1>{data.name}</h1><p>{data.page === 'timeline' ? data.headline : roleTitles[data.page]}</p>
          </div>
          <p className={styles.summary}>{data.summary}</p>
          {data.links.length > 0 && <div className={styles.links}>{data.links.map((link) => (
            <a key={link.url}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              aria-label={link.label}
              title={link.label}>
              <ExternalLink aria-hidden="true" />
            </a>
          ))}</div>}
        </div>
      }
      navigation={
        <nav aria-label="이력 페이지" className={styles.navigation}>
          <Link href={pages[0].href} aria-current={data.page === 'timeline' ? 'page' : undefined}>활동 이력</Link>
          <div className={styles.roles}>{pages.slice(1).map((page) => (
            <Link key={page.page} href={page.href} aria-current={data.page === page.page ? 'page' : undefined}>
              {page.label}
            </Link>
          ))}</div>
        </nav>
      }
    >
      {sections.filter((section) => section.groups.some((group) => group.rows.length > 0)).map((section) => {
        const isProjects = data.page === 'developer' && section.id === 'projects';
        const isVentures = data.page === 'entrepreneur' && section.id === 'ventures';
        const actionHref = isProjects ? '/projects' : data.page === 'educator' && section.id === 'teaching' ? '/teaching' : null;
        return (
          <Section key={section.id} title={section.title} action={actionHref && (
            <Link className={styles.allLink} href={actionHref} aria-label={`${section.title} 전체 보기`} title="전체 보기">
              <ArrowUpRight aria-hidden="true" />
            </Link>
          )}>
            {isProjects || isVentures ? (
              <Projects rows={section.groups.flatMap((group) => group.rows)} cards={isProjects} />
            ) : section.groups.map((group, i) => <Group key={i} group={group} />)}
          </Section>
        );
      })}
      {data.page === 'entrepreneur' && data.company && (
        <p
          className={styles.company}><a
          href={data.company.url}
          target="_blank"
          rel="noreferrer">{data.company.name} ↗</a> · {data.company.description}</p>
      )}
    </ResumeLayout>
  );
}
