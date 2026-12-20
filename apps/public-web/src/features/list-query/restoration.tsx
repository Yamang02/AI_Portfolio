'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { Chevron } from '@/shared/ui/Chevron';

type ReturnContext = Readonly<{ listHref: string; detailPath: string; scrollY: number }>;
let returnContext: ReturnContext | null = null;

/** Call when navigating from a list to its detail, before the route changes. */
export function rememberListReturn(detailPath: string) {
  returnContext = {
    listHref: window.location.pathname + window.location.search,
    detailPath: detailPath.split('?')[0] ?? detailPath,
    scrollY: window.scrollY,
  };
}

/** P05 can use this in a client back link; direct entry falls back to the default list. */
export function getListReturnHref(listPath: string, detailPath: string): string {
  const context = returnContext;
  return context?.detailPath === detailPath && context.listHref.split('?')[0] === listPath
    ? context.listHref : listPath;
}

export function restoreListScroll(listHref: string) {
  const context = returnContext;
  if (context?.listHref === listHref) {
    window.scrollTo(0, context.scrollY);
    returnContext = null;
  }
}

export function ListRestoration() {
  useEffect(() => {
    restoreListScroll(window.location.pathname + window.location.search);
  }, []);
  return null;
}

export function ListDetailLink({ href, children, className }: Readonly<{
  href: string;
  children: ReactNode;
  className?: string;
}>) {
  return <Link href={href} className={className} onNavigate={() => rememberListReturn(href)}>{children}</Link>;
}

/** P05 detail pages pass their own pathname and the owning list path. `showLabel` prints the destination after the chevron. */
export function ListBackLink({ listPath, detailPath, children = '← 목록', showLabel = false, className }: Readonly<{
  listPath: string;
  detailPath: string;
  children?: ReactNode;
  showLabel?: boolean;
  className?: string;
}>) {
  const router = useRouter();
  const destination = listPath === '/resume' ? '이력' : ({ '/projects': '프로젝트 목록', '/teaching': '교육 목록', '/writing': '글 목록' }[listPath] ?? '목록');
  return <Link href={listPath} className={className} aria-label={`${destination}으로 돌아가기`} title={`${destination}으로 돌아가기`} onNavigate={(event) => {
    event.preventDefault();
    router.push(getListReturnHref(listPath, detailPath), { scroll: false });
  }}><Chevron direction="left" />{showLabel ? <span>{destination}</span> : children === '← 목록' ? null : children}</Link>;
}
