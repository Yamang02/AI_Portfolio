import Link from 'next/link';
import type { ReactNode } from 'react';
import { Globe } from 'lucide-react';
import {
  siGithub,
  siInstagram,
  siMedium,
  siThreads,
  siTistory,
  siVelog,
  siX,
  siYoutube,
} from 'simple-icons';
import type { SimpleIcon } from 'simple-icons';
import { IconText } from './IconText';
import { getSiteFromUrl, type SiteName } from './site';
import styles from './site-icon.module.css';

const BRAND_ICONS: Partial<Record<SiteName, SimpleIcon>> = {
  github: siGithub,
  youtube: siYoutube,
  instagram: siInstagram,
  x: siX,
  medium: siMedium,
  velog: siVelog,
  tistory: siTistory,
  threads: siThreads,
};

type SiteIconLinkProps = Readonly<{ label: string; url: string; variant?: 'icon' | 'text' | 'button' }>;

function Mark({ site }: Readonly<{ site: SiteName }>) {
  if (site === 'linkedin') {
    return <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path fill="currentColor" fillRule="evenodd" d="M2.1 0h11.8C15.06 0 16 .94 16 2.1v11.8c0 1.16-.94 2.1-2.1 2.1H2.1C.94 16 0 15.06 0 13.9V2.1C0 .94.94 0 2.1 0ZM4.25 3.1a1.22 1.22 0 1 0 0 2.44 1.22 1.22 0 0 0 0-2.44ZM3.2 6.2h2.1v6.6H3.2Zm3.45 0h2v.9h.03c.28-.53.96-1.08 1.98-1.08 2.12 0 2.51 1.39 2.51 3.2v3.58h-2.1V9.62c0-.76-.02-1.74-1.06-1.74-1.06 0-1.22.83-1.22 1.69v3.23h-2.1Z" />
    </svg>;
  }
  const icon = BRAND_ICONS[site];
  if (!icon) return <Globe aria-hidden="true" focusable="false" />;
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d={icon.path} /></svg>;
}

export function SiteIconLink({ label, url, variant = 'icon' }: SiteIconLinkProps) {
  const site = getSiteFromUrl(url);
  if (!site) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  } catch {
    return null;
  }
  const printAddress = `${parsed.host.replace(/^www\./, '')}${parsed.pathname}${parsed.search}${parsed.hash}`.replace(/\/$/, '');

  return <a
    className={`${styles.link} ${variant === 'text' ? styles.textLink : ''} ${variant === 'button' ? styles.button : ''}`}
    href={url}
    target="_blank"
    rel="noreferrer"
    aria-label={label}
    title={label}
    data-site={site}
  >{variant === 'icon' ? <Mark site={site} /> : <IconText className={styles.pair} icon={<Mark site={site} />} size="body-sm">
    <span className={styles.label}>{label}</span>{variant === 'text' && <span className={styles.printAddress} aria-hidden="true"> ({printAddress})</span>}
  </IconText>}</a>;
}

/**
 * A link inside the site drawn like the external link button (same box, icon and label), for the detail sidebar's
 * featured posts. It opens in the same tab.
 */
export function InternalLinkButton({ href, label, icon }: Readonly<{ href: string; label: string; icon: ReactNode }>) {
  return <Link className={`${styles.link} ${styles.button}`} href={href} title={label}>
    <IconText className={styles.pair} icon={icon} size="body-sm"><span className={styles.label}>{label}</span></IconText>
  </Link>;
}
