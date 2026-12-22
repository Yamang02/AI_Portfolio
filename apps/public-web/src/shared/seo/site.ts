/** The production site's origin. Only this origin is indexed by search engines. */
export const PRODUCTION_SITE_ORIGIN = 'https://portfolio.yamang02.com';

/** The origin this deployment serves, from PUBLIC_WEB_SITE_ORIGIN (Staging, a preview); production by default. */
export function resolveSiteOrigin(value: string | undefined): string {
  const origin = value?.trim().replace(/\/+$/, '');
  return origin ? new URL(origin).origin : PRODUCTION_SITE_ORIGIN;
}

/** Site identity used by metadata, robots, sitemap and structured data. */
export const SITE_ORIGIN = resolveSiteOrigin(process.env.PUBLIC_WEB_SITE_ORIGIN);
/** Any origin but production (Staging, a preview) asks search engines to stay out. */
export const SITE_INDEXABLE = SITE_ORIGIN === PRODUCTION_SITE_ORIGIN;
export const SITE_NAME = '야망록';
/** The English name, for addresses and English contexts only. */
export const SITE_NAME_EN = 'YamangLog';
export const SITE_DESCRIPTION = '개발·교육·사업 이력과 프로젝트, 강의, 글을 모은 기록입니다.';

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_ORIGIN).toString();
}

/** Default share image on every site: the profile hero image. Writing/project pages override it with their cover. */
export const DEFAULT_OG_IMAGE = 'https://www.yamang02.com/img/OG_Yamang02.png';
