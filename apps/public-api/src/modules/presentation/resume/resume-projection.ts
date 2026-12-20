import type { ResumeLink } from './resume.read-model';

export function mapRoleIntros(input: {
  readonly developer: string | null;
  readonly educator: string | null;
  readonly entrepreneur: string | null;
}): { developer?: string; educator?: string; entrepreneur?: string } | undefined {
  const roleIntros = {
    ...(input.developer ? { developer: input.developer } : {}),
    ...(input.educator ? { educator: input.educator } : {}),
    ...(input.entrepreneur ? { entrepreneur: input.entrepreneur } : {}),
  };
  return Object.keys(roleIntros).length > 0 ? roleIntros : undefined;
}

export function mapPublicLinks(value: unknown): readonly ResumeLink[] {
  if (!Array.isArray(value)) return [];
  const links: ResumeLink[] = [];
  for (const item of value) {
    if (typeof item !== 'object' || item === null || !('url' in item)
      || typeof item.url !== 'string') continue;
    try {
      const url = new URL(item.url);
      if ((url.protocol !== 'http:' && url.protocol !== 'https:')
        || url.username.length > 0 || url.password.length > 0) continue;
      const label = 'label' in item && typeof item.label === 'string' && item.label.length > 0
        ? item.label
        : undefined;
      links.push({ ...(label ? { label } : {}), url: item.url });
    } catch {
      continue;
    }
  }
  return links;
}
