import { Children, isValidElement, type ReactNode } from 'react';
import styles from './info-groups.module.css';

export type InfoGroupItem = Readonly<{ label: string; content: ReactNode }>;

export function hasInfoContent(content: ReactNode): boolean {
  return Children.toArray(content).some((item) => {
    if (typeof item === 'string') return item.trim().length > 0;
    if (typeof item === 'number') return true;
    if (isValidElement<{ children?: ReactNode }>(item)) {
      if (!Object.prototype.hasOwnProperty.call(item.props, 'children')) return true;
      return hasInfoContent(item.props.children);
    }
    return false;
  });
}

/** Attribute rows: every value carries a text label (2026-12-25 user decision —
 * no icon-only or bare values mixed in the 속성 group). */
export function InfoRows({ rows }: Readonly<{ rows: readonly Readonly<{ label: string; value: string }>[] }>) {
  const present = rows.filter(({ value }) => value.trim().length > 0);
  if (!present.length) return null;
  return <dl className={styles.rows}>{present.map(({ label, value }) =>
    <div key={label} className={styles.row}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

export function InfoGroups({ groups }: Readonly<{ groups: readonly InfoGroupItem[] }>) {
  const present = groups.filter(({ content }) => hasInfoContent(content));
  if (!present.length) return null;
  return <div className={styles.groups}>{present.map(({ label, content }) => <section key={label} className={styles.group}>
    <h2>{label}</h2><div className={styles.content}>{content}</div>
  </section>)}</div>;
}
