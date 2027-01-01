export const PUBLIC_CACHE_REVALIDATE_SECONDS = 300;

/** The vocabulary shared with Portfolio_Admin, which names the domains a mutation changed. */
export const KNOWN_CACHE_TAGS = ['public','projects','writing','series','activities','teaching','events','resume','home'] as const;
export type CacheTag = (typeof KNOWN_CACHE_TAGS)[number];

/**
 * Every domain whose data a Public API response embeds, not only the domain that owns the path: a teaching detail
 * shows related writing titles, so a writing change has to reach it. The first match wins.
 */
const PATH_TAGS: ReadonlyArray<readonly [RegExp, readonly CacheTag[]]> = [
  [/\/projects\/featured$/, ['projects', 'home']],
  [/\/projects(\/|$)/, ['projects', 'writing']],
  [/\/writings(\/|$)/, ['writing', 'series', 'projects', 'teaching', 'activities', 'events']],
  [/\/series(\/|$)/, ['series', 'writing']],
  [/\/activities(\/|$)/, ['activities', 'projects', 'writing', 'events']],
  [/\/teachings(\/|$)/, ['teaching', 'projects', 'writing', 'events']],
  [/\/events(\/|$)/, ['events', 'teaching', 'activities']],
  [/\/resume(\/|$)/, ['resume', 'projects', 'teaching', 'activities', 'events']],
];

export function cacheTagsForPath(pathname: string): CacheTag[] {
  return ['public', ...(PATH_TAGS.find(([pattern]) => pattern.test(pathname))?.[1] ?? [])];
}
