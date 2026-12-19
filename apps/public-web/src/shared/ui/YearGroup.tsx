import type { ReactNode } from 'react';
import styles from './year-group.module.css';

type Props = Readonly<{
  year: string;
  children: ReactNode;
  className?: string;
  role?: 'rowgroup';
}>;

export function YearGroup({ year, children, className, role }: Props) {
  return <section className={[styles.yearGroup, className].filter(Boolean).join(' ')} role={role}>
    <h2>{year}</h2>
    {children}
  </section>;
}
