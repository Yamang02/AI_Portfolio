import type { ReactNode } from 'react';
import styles from './teaching-performance-band.module.css';

/**
 * The list page shows its totals as figure cells, a large number over a small label, spaced like the resume tables.
 * The small size stays one sentence ("10회 · 총 15시간") for a single teaching's detail. Absent figures drop out.
 */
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
  const bandClass = [styles.band, className].filter(Boolean).join(' ');
  if (size === 'default') {
    const cells = [
      { label: '기관', value: organizations },
      { label: '과정', value: courses },
      { label: '회차', value: count },
      // Whole hours read cleaner in a headline figure (458.7 → 459).
      { label: '시간', value: hours == null ? undefined : Math.round(hours) },
    ].filter((cell): cell is { label: string; value: number } => cell.value != null);
    return <div className={bandClass} data-size={size}>
      <dl className={styles.cells}>{cells.map((cell) => <div key={cell.label} className={styles.cell}>
        <dt>{cell.label}</dt><dd>{cell.value.toLocaleString('ko-KR')}</dd>
      </div>)}</dl>
      {asOf && <small>{asOf} 기준</small>}
      {note && <p className={styles.note}>{note}</p>}
    </div>;
  }
  const scope = [
    organizations != null && <><strong>{organizations}</strong>개 기관에서</>,
    courses != null && <><strong>{courses}</strong>개 과정</>,
  ].filter(Boolean);
  const totals = [
    count != null && <><strong>{count}</strong>회</>,
    hours != null && <><strong>{hours}</strong>시간</>,
  ].filter(Boolean);
  const parts = scope.length > 0 && totals.length > 0 ? [...scope, <>· 총</>, ...totals] : [...scope, ...totals];
  return <div className={bandClass} data-size={size}>
    <p className={styles.figures}>{parts.map((part, i) => <span key={i}>{i > 0 && ' '}{part}</span>)}</p>
    {asOf && <small>{asOf} 기준</small>}
    {note && <p className={styles.note}>{note}</p>}
  </div>;
}
