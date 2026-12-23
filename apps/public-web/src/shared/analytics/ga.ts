export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || undefined;

type GtagArgs = [command: string, ...rest: unknown[]];

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: GtagArgs) => void;
  }
}

export function trackEvent(name: string, params: Record<string, string | number | undefined> = {}): void {
  if (!GA_MEASUREMENT_ID || typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  const clean = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined));
  window.gtag('event', name, clean);
}

export function isOutboundHref(href: string, currentOrigin: string): boolean {
  try {
    const url = new URL(href, currentOrigin);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== currentOrigin;
  } catch {
    return false;
  }
}
