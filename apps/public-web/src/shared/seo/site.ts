/** Site identity used by metadata, robots, sitemap and structured data. */
export const SITE_ORIGIN = 'https://portfolio.yamang02.com';
export const SITE_NAME = '야망록';
/** The English name, for addresses and English contexts only. */
export const SITE_NAME_EN = 'YamangLog';
export const SITE_DESCRIPTION = '개발·교육·사업 이력과 프로젝트, 강의, 글을 모은 기록입니다.';

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_ORIGIN).toString();
}
