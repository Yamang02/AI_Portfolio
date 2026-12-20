import type { ReactNode } from 'react';
import { IconText } from './IconText';
import styles from './legend.module.css';

export type LegendItem = Readonly<{ key: string; icon: ReactNode; label: string }>;

/**
 * Explains the icons a page uses. It is a key, not a control: a quiet label, a dashed hairline and no
 * pointer affordance, so it does not read as a filter.
 */
export function Legend({ items, label = '범례', className }: Readonly<{
  items: readonly LegendItem[];
  label?: string;
  className?: string;
}>) {
  if (!items.length) return null;
  return <div className={[styles.legend, className].filter(Boolean).join(' ')}>
    <span className={styles.label} aria-hidden="true">{label}</span>
    <ul className={styles.items} aria-label={`아이콘 ${label}`}>
      {items.map((item) => <li key={item.key}><IconText size="caption" icon={item.icon}>{item.label}</IconText></li>)}
    </ul>
  </div>;
}
