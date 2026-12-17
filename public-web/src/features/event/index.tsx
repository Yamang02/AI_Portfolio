'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Dialog, IconButton } from '@/shared/ui';
import styles from './event-modal.module.css';

let opener: { element: HTMLElement; path: string; href: string; scrollY: number } | null = null;

export function getEventOrigin(): Readonly<{ href: string; scrollY: number }> | null {
  return opener;
}

export function EventLink({ publicId, children, replace = false }: Readonly<{
  publicId: string; children: ReactNode; replace?: boolean;
}>) {
  return <Link href={`/events/${encodeURIComponent(publicId)}`} scroll={false} replace={replace} onClick={(event) => {
    if (!event.currentTarget.closest('dialog')) {
      opener = {
        element: event.currentTarget,
        path: window.location.pathname,
        href: window.location.pathname + window.location.search + window.location.hash,
        scrollY: window.scrollY,
      };
    }
  }}>{children}</Link>;
}

export function EventModal({ title, meta, introduction, children }: Readonly<{
  title: string; meta?: ReactNode; introduction?: ReactNode; children: ReactNode;
}>) {
  const router = useRouter();
  useEffect(() => () => {
    window.setTimeout(() => {
      if (opener?.path === window.location.pathname && opener.element.isConnected) {
        opener.element.focus({ preventScroll: true });
        window.scrollTo(0, opener.scrollY);
      }
    }, 50);
  }, []);
  return <Dialog open onClose={() => router.back()} label={title}>
    <header className={styles.modalHeader}>
      <div className={styles.titleRow}><h2>{title}</h2><IconButton label="닫기" onClick={() => router.back()}><X /></IconButton></div>
      {meta && <p className={styles.meta}>{meta}</p>}
      {introduction && <div className={styles.introduction}>{introduction}</div>}
    </header>
    <div className={styles.modalBody}>{children}</div>
  </Dialog>;
}
