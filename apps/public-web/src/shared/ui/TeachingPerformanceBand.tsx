import type { ReactNode } from 'react';
import styles from './teaching-performance-band.module.css';

/** Absent figures drop with their unit; "· 총" is shown only between the scope and the totals. */
export function TeachingPerformanceBand({ organizations, courses, count, hours, size = 'default', note, asOf, className }: Readonly<{
  organizations?: number;
  courses?: number;
  count?: number;
  hours?: number;
  size?: 'default' | 'small';
  note?: ReactNode;
  asOf?: string;
  className?: string;
}>) {
  const scope = [
    organizations != null && <><strong>{organizations}</strong>개 기관에서</>,
    courses != null && <><strong>{courses}</strong>개 과정</>,
  ].filter(Boolean);
  const totals = [
    count != null && <><strong>{count}</strong>회</>,
    hours != null && <><strong>{hours}</strong>시간</>,
  ].filter(Boolean);
  const parts = scope.length > 0 && totals.length > 0 ? [...scope, <>· 총</>, ...totals] : [...scope, ...totals];
  return <div className={[styles.band, className].filter(Boolean).join(' ')} data-size={size}>
    <p className={styles.figures}>{parts.map((part, i) => <span key={i}>{i > 0 && ' '}{part}</span>)}</p>
    {asOf && <small>{asOf} 기준</small>}
    {note && <p className={styles.note}>{note}</p>}
  </div>;
}
