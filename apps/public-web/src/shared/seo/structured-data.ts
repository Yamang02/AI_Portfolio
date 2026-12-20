import { absoluteUrl, SITE_NAME } from './site';

type Crumb = Readonly<{ name: string; path: string }>;

export function breadcrumbList(crumbs: readonly Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, name: crumb.name, item: absoluteUrl(crumb.path) })),
  };
}

export function articleData({ path, title, description, image, publishedAt, authorName }: Readonly<{
  path: string; title: string; description?: string; image?: string; publishedAt?: string; authorName?: string;
}>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    ...(description ? { description } : {}),
    ...(image ? { image: [absoluteUrl(image)] } : {}),
    ...(publishedAt ? { datePublished: publishedAt } : {}),
    ...(authorName ? { author: { '@type': 'Person', name: authorName, url: absoluteUrl('/resume') } } : {}),
    publisher: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
    mainEntityOfPage: absoluteUrl(path),
  };
}

export function personData({ name, description, image, links }: Readonly<{
  name: string; description?: string; image?: string; links: readonly string[];
}>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    url: absoluteUrl('/resume'),
    ...(description ? { description } : {}),
    ...(image ? { image: absoluteUrl(image) } : {}),
    ...(links.length ? { sameAs: links } : {}),
  };
}
