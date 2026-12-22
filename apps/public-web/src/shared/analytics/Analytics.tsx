'use client';

import Script from 'next/script';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef } from 'react';
import { GA_MEASUREMENT_ID, isOutboundHref, trackEvent } from './ga';

/** Pageviews on client-side navigation (the initial load is sent by gtag config). */
function Pageviews() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const query = searchParams.toString();
    trackEvent('page_view', { page_path: query ? `${pathname}?${query}` : pathname });
  }, [pathname, searchParams]);
  return null;
}

/**
 * GA4 loader plus site-wide events: page_view (initial + SPA navigation) and
 * outbound_click for links leaving the site. Renders nothing without an id.
 */
export function Analytics() {
  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.('a[href]');
      const href = anchor?.getAttribute('href');
      if (!href || !isOutboundHref(href, window.location.origin)) return;
      trackEvent('outbound_click', {
        link_url: new URL(href, window.location.origin).toString(),
        link_text: anchor?.textContent?.trim().slice(0, 100) || undefined,
        page_path: window.location.pathname,
      });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  if (!GA_MEASUREMENT_ID) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`}
      </Script>
      <Suspense fallback={null}><Pageviews /></Suspense>
    </>
  );
}

/** view_writing / view_project, fired once when a detail page mounts. */
export function ContentViewEvent({ kind, publicId, title }: Readonly<{
  kind: 'writing' | 'project'; publicId: string; title: string;
}>) {
  useEffect(() => {
    trackEvent(kind === 'writing' ? 'view_writing' : 'view_project', {
      content_id: publicId,
      content_title: title,
      page_path: window.location.pathname,
    });
  }, [kind, publicId, title]);
  return null;
}
