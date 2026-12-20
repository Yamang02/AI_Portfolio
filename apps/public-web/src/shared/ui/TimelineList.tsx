import Link from 'next/link';
import { BookOpen, CalendarCheck, Code2, GraduationCap, FileText, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconText } from './IconText';
import styles from './timeline-list.module.css';

const ICONS: Readonly<Record<string, LucideIcon>> = {
  project: Code2, teaching: GraduationCap, activity: CalendarCheck, writing: FileText,
};

export type TimelineItem = Readonly<{ href: string; title: string; kind?: string; date?: string; meta?: string; direction?: '이전' | '다음'; icon?: ReactNode; content?: ReactNode }>;

export function TimelineList({ items }: Readonly<{ items: readonly TimelineItem[] }>) {
  return <div className={styles.list}>{items.map((item, index) => {
    const Icon = item.kind ? ICONS[item.kind] : BookOpen;
    return <div className={styles.row} key={`${item.href}-${index}`}>
      <IconText className={styles.title} icon={item.icon ?? (Icon && <Icon aria-hidden="true" />)} size="body-md">
        {item.content ?? <Link href={item.href}>{item.title}</Link>}
      </IconText>
      {(item.meta || item.date || item.direction) && <span className={styles.date}>
        {item.meta && <span className={styles.meta}>{item.meta}</span>}
        {item.date && <time>{item.date}</time>}
        {item.direction && <span className={styles.direction}>{item.direction}</span>}
      </span>}
    </div>;
  })}</div>;
}
