export type SiteName = 'github' | 'linkedin' | 'youtube' | 'instagram' | 'x' | 'medium' | 'velog' | 'tistory' | 'threads' | 'web';

const SITE_HOSTS: Readonly<Record<string, Exclude<SiteName, 'web'>>> = {
  'github.com': 'github',
  'linkedin.com': 'linkedin',
  'youtube.com': 'youtube',
  'youtu.be': 'youtube',
  'instagram.com': 'instagram',
  'x.com': 'x',
  'twitter.com': 'x',
  'medium.com': 'medium',
  'velog.io': 'velog',
  'tistory.com': 'tistory',
  'threads.net': 'threads',
  'threads.com': 'threads',
};

export function getSiteFromUrl(url: string): SiteName | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;

    const hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const match = Object.entries(SITE_HOSTS).find(([domain]) => hostname === domain || hostname.endsWith(`.${domain}`));
    return match?.[1] ?? 'web';
  } catch {
    return 'web';
  }
}
