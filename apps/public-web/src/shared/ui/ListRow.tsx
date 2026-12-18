import type { ReactNode } from 'react';
import styles from './list-row.module.css';

type Props = Readonly<{
  thumbnail?: ReactNode;
  caption?: ReactNode;
  title: string;
  summary?: ReactNode;
  footer?: ReactNode;
  trailing?: ReactNode;
  untitledBody?: string;
  untitledMeta?: ReactNode;
  children?: ReactNode;
}>;

export function ListRow({ thumbnail, caption, title, summary, footer, trailing, untitledBody, untitledMeta, children }: Props) {
  const rowClassName = [styles.row, !thumbnail && styles.withoutThumbnail, trailing && styles.withTrailing].filter(Boolean).join(' ');
  const contentClassName = [styles.content, caption == null && styles.withoutCaption].filter(Boolean).join(' ');
  return <div className={rowClassName}>
    {thumbnail && <div className={styles.thumbnail}>{thumbnail}</div>}
    <div className={contentClassName}>
      {caption != null && <div className={styles.caption}>{caption}</div>}
        {untitledBody ? <div className={styles.untitledRow}><p className={styles.untitled}>{untitledBody}</p>{untitledMeta}</div> : <>
          <h2 className={[styles.title, caption != null ? styles.titleWithCaption : styles.titleWithoutCaption].join(' ')} title={title} aria-label={title}>{title}</h2>
          {summary && <p className={styles.summary}>{summary}</p>}
          {children}
        </>}
        {footer}
    </div>
    {trailing && <div className={styles.trailing}>{trailing}</div>}
  </div>;
}
