/**
 * GA4 measurement id, from the deployment environment. Unset (local, preview)
 * disables analytics entirely: no script is loaded and events are dropped.
 * The same id is shared with the profile site (yamang02.com).
 */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || undefined;

type GtagArgs = [command: string, ...rest: unknown[]];

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: GtagArgs) => void;
  }
}

/** Send one GA4 event. No-op on the server or when analytics is disabled. */
export function trackEvent(name: string, params: Record<string, string | number | undefined> = {}): void {
  if (!GA_MEASUREMENT_ID || typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  const clean = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined));
  window.gtag('event', name, clean);
}

/** True when an anchor leaves this site (absolute http(s) URL on another origin). */
export function isOutboundHref(href: string, currentOrigin: string): boolean {
  try {
    const url = new URL(href, currentOrigin);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== currentOrigin;
  } catch {
    return false;
  }
}
