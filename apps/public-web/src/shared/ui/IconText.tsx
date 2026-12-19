import type { ReactNode } from 'react';
import styles from './icon-text.module.css';

export type IconTextSize = 'caption' | 'body-sm' | 'body-md';
export type IconTextIconSize = 'small' | 'default';

export function IconText({ icon, size, iconSize = size === 'caption' ? 'small' : 'default', children, className }: Readonly<{
  icon: ReactNode;
  size: IconTextSize;
  iconSize?: IconTextIconSize;
  children: ReactNode;
  className?: string;
}>) {
  return <span className={[styles.pair, styles[size], styles[`icon-${iconSize}`], className].filter(Boolean).join(' ')}>
    <span className={styles.icon}>{icon}</span>
    <span className={styles.label}>{children}</span>
  </span>;
}
