import styles from './project-card.module.css';

const TECH_LINE_LIMIT = 3;

/** Technologies as one quiet text line, no chip boxes: the first three, then "외 N" (2026-12-25 user decision). */
export function TechLine({ names }: Readonly<{ names: readonly string[] }>) {
  const unique = [...new Set(names)];
  if (!unique.length) return null;
  const shown = unique.slice(0, TECH_LINE_LIMIT);
  const more = unique.length - shown.length;
  return <p className={styles.techLine} title={more > 0 ? unique.join(', ') : undefined}>
    {shown.join(' · ')}{more > 0 && <span className={styles.techMore}> 외 {more}</span>}
  </p>;
}
