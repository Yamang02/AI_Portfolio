'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { Modal } from '@/shared/ui';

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

export function EventModal({ title, meta, children }: Readonly<{
  title: string; meta?: ReactNode; children: ReactNode;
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
  return <Modal open onClose={() => router.back()} label="행사" title={title} meta={meta}>{children}</Modal>;
}
