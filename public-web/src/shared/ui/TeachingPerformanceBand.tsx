import type { ReactNode } from 'react';
import styles from './teaching-performance-band.module.css';

export function TeachingPerformanceBand({ count, hours, organizations, className, children }: Readonly<{
  count?: number;
  hours?: number;
  organizations?: number;
  className?: string;
  children?: ReactNode;
}>) {
  return <div className={[styles.band, className].filter(Boolean).join(' ')}>
    {count != null && <span><strong>{count}</strong> 회차</span>}
    {hours != null && <span><strong>{hours}</strong> 시간</span>}
    {organizations != null && <span><strong>{organizations}</strong> 기관</span>}
    {children}
  </div>;
}
