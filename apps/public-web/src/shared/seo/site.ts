export const PRODUCTION_SITE_ORIGIN = 'https://portfolio.yamang02.com';

export function resolveSiteOrigin(value: string | undefined): string {
  const origin = value?.trim().replace(/\/+$/, '');
  return origin ? new URL(origin).origin : PRODUCTION_SITE_ORIGIN;
}

export const SITE_ORIGIN = resolveSiteOrigin(process.env.PUBLIC_WEB_SITE_ORIGIN);
export const SITE_INDEXABLE = SITE_ORIGIN === PRODUCTION_SITE_ORIGIN;
export const SITE_NAME = '야망록';
export const SITE_DESCRIPTION = '개발·교육·사업 이력과 프로젝트, 강의, 글을 모은 기록입니다.';

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_ORIGIN).toString();
}

export const DEFAULT_OG_IMAGE = 'https://portfolio.yamang02.com/og/hero-final-og.jpg';
