'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Dialog, IconButton } from '@/shared/ui';
import styles from './event-modal.module.css';

let opener: { element: HTMLElement; path: string; href: string; scrollY: number } | null = null;
let directOrigin: Readonly<{ href: string; scrollY: number }> | null = null;

export function getEventOrigin(): Readonly<{ href: string; scrollY: number }> | null {
  return directOrigin ?? opener;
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

export function EventModal({ title, meta, introduction, children, dismiss = 'back' }: Readonly<{
  title: string; meta?: ReactNode; introduction?: ReactNode; children: ReactNode;
  dismiss?: 'back' | 'replace-resume';
}>) {
  const router = useRouter();
  const close = () => dismiss === 'replace-resume' ? router.replace('/resume', { scroll: false }) : router.back();
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (dismiss !== 'replace-resume') return;
    const origin = { href: '/resume', scrollY: 0 };
    directOrigin = origin;
    return () => {
      if (directOrigin === origin) directOrigin = null;
    };
  }, [dismiss]);
  useEffect(() => {
    const header = headerRef.current;
    const dialog = header?.closest('dialog');
    if (!header || !dialog) return;
    const update = () => { header.dataset.scrolled = dialog.scrollTop > 0 ? 'true' : 'false'; };
    dialog.addEventListener('scroll', update, { passive: true });
    update();
    return () => dialog.removeEventListener('scroll', update);
  }, []);
  useEffect(() => () => {
    window.setTimeout(() => {
      if (opener?.path === window.location.pathname && opener.element.isConnected) {
        opener.element.focus({ preventScroll: true });
        window.scrollTo(0, opener.scrollY);
      }
    }, 50);
  }, []);
  return <Dialog open onClose={close} label={title}>
    <header ref={headerRef} className={styles.modalHeader}>
      <div className={styles.titleRow}><h2>{title}</h2><IconButton label="닫기" onClick={close}><X /></IconButton></div>
      {meta && <p className={styles.meta}>{meta}</p>}
      {introduction && <div className={styles.introduction}>{introduction}</div>}
    </header>
    <div className={styles.modalBody}>{children}</div>
  </Dialog>;
}
