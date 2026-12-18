import type { ReactNode } from 'react';
import styles from './icon-text.module.css';

export type IconTextSize = 'caption' | 'body-sm' | 'body-md';

export function IconText({ icon, size, children, className }: Readonly<{
  icon: ReactNode;
  size: IconTextSize;
  children: ReactNode;
  className?: string;
}>) {
  return <span className={[styles.pair, styles[size], className].filter(Boolean).join(' ')}>
    <span className={styles.icon}>{icon}</span>
    <span className={styles.label}>{children}</span>
  </span>;
}
