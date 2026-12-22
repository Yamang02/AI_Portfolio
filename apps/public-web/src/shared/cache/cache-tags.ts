export const PUBLIC_CACHE_REVALIDATE_SECONDS = 300;
const DOMAIN_TAGS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\/projects?(\/|$)/, 'projects'],
  [/\/writings?(\/|$)/, 'writing'],
  [/\/series(\/|$)/, 'series'],
  [/\/activities(\/|$)/, 'activities'],
  [/\/teaching(\/|$)/, 'teaching'],
  [/\/events?(\/|$)/, 'events'],
  [/\/resume(\/|$)/, 'resume'],
  [/\/home(\/|$)/, 'home'],
];
export function cacheTagsForPath(pathname: string): string[] {
  const tags = DOMAIN_TAGS.filter(([re]) => re.test(pathname)).map(([, tag]) => tag);
  return tags.length > 0 ? [...new Set(tags)] : ['public'];
}
export const KNOWN_CACHE_TAGS = ['public','projects','writing','series','activities','teaching','events','resume','home'] as const;
