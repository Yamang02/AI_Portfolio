import styles from './project-card.module.css';

/**
 * Technologies as one quiet line in the body font (2026-12-25 user decision): never wraps; names are cut with an
 * ellipsis while "외 N" always stays visible.
 */
export function TechLine({ names, limit = 3 }: Readonly<{ names: readonly string[]; limit?: number }>) {
  const unique = [...new Set(names)];
  if (!unique.length) return null;
  const shown = unique.slice(0, limit);
  const more = unique.length - shown.length;
  return <p className={styles.techLine} title={unique.join(', ')}>
    <span className={styles.techNames}>{shown.join(' · ')}</span>
    {more > 0 && <span className={styles.techMore}>외 {more}</span>}
  </p>;
}
