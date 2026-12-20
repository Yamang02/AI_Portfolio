import type { ReactNode } from 'react';
import Link from 'next/link';
import styles from './ui.module.css';

export function TitleLink({ href, children }: Readonly<{ href: string; children: ReactNode }>) {
  if (href.startsWith('/') && !href.startsWith('//')) {
    return <Link className={styles.titleLink} href={href}>{children}</Link>;
  }
  return <a className={styles.titleLink} href={href}>{children}</a>;
}

type ChipKind = 'technology' | 'topic';
type ChipProps = Readonly<{ children: ReactNode; kind: ChipKind; title?: string } & (
  | { variant: 'badge'; href?: never }
  | { variant: 'link'; href: string }
)>;

export function Chip({ children, kind, variant, href, title }: ChipProps) {
  const chip = <span className={styles.chip} data-chip-kind={kind} data-chip-variant={variant} title={title}>{children}</span>;
  if (variant === 'link') return <Link className={styles.chipLink} href={href} title={title}>{chip}</Link>;
  return chip;
}

export function Badge({ children, active = false }: Readonly<{ children: ReactNode; active?: boolean }>) {
  return <span className={styles.badge} data-active={active}>{children}</span>;
}

export function EmptyState({ message, action }: Readonly<{ message: string; action: ReactNode }>) {
  return <div className={styles.empty}><p>{message}</p>{action}</div>;
}

export function SkeletonRows({ count = 3 }: Readonly<{ count?: number }>) {
  return (
    <div role="status" aria-label="불러오는 중" className={styles.skeletons}>
      {Array.from({ length: count }, (_, i) => <div key={i} />)}
    </div>
  );
}

export function LoadingContent({ loading, children }: Readonly<{ loading: boolean; children: ReactNode }>) {
  return <div aria-busy={loading} className={loading ? styles.loading : undefined}>{children}</div>;
}

export function DefaultThumbnail({ icon }: Readonly<{ icon: ReactNode }>) {
  return <div className={styles.thumbnail} aria-hidden="true">{icon}</div>;
}
