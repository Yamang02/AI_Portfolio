'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { Chevron } from '@/shared/ui/Chevron';
import { getEventOrigin } from '@/features/event';

type ActivitySource = Readonly<{ activityId: string; href: string; scrollY: number }>;
let source: ActivitySource | null = null;

export function ActivityLink({ publicId, className, children }: Readonly<{ publicId: string; className?: string; children: ReactNode }>) {
  return <Link href={`/activities/${encodeURIComponent(publicId)}`} className={className} onNavigate={() => {
    const eventOrigin = document.querySelector('dialog[open]') ? getEventOrigin() : null;
    source = {
      activityId: publicId,
      href: eventOrigin?.href ?? window.location.pathname + window.location.search + window.location.hash,
      scrollY: eventOrigin?.scrollY ?? window.scrollY,
    };
  }}>{children}</Link>;
}

export function ActivityBack({ publicId, showLabel = false }: Readonly<{ publicId: string; showLabel?: boolean }>) {
  const router = useRouter();
  return <Link href="/resume" onNavigate={(event) => {
    if (source?.activityId !== publicId) return;
    event.preventDefault();
    const previous = source;
    source = null;
    router.push(previous.href, { scroll: false });
    window.setTimeout(() => window.scrollTo(0, previous.scrollY), 100);
  }} aria-label="이력으로 돌아가기" title="이력으로 돌아가기"><Chevron direction="left" />{showLabel && <span>이력</span>}</Link>;
}
