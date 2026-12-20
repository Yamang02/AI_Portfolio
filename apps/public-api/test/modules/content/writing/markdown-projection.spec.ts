import {
  normalizeManagedAssetUrl,
} from '../../../../src/shared/application/markdown';
import {
  sanitizeOwnerMarkdown,
  type OwnerMarkdownAssetUrl,
} from '../../../../src/modules/content/writing/markdown-projection';

const ownerUrl = 'https://res.cloudinary.com/tenant-a/image/upload/v1/owner/cover.png';
const otherOwnerUrl = 'https://res.cloudinary.com/tenant-a/image/upload/v1/other/private.png';
const assetReferences: readonly OwnerMarkdownAssetUrl[] = [
  { ownerId: 1, url: ownerUrl },
  { ownerId: 2, url: otherOwnerUrl },
];

describe('owner managed Markdown projection', () => {
  it.each([
    ['direct link', `[cover](${ownerUrl})`],
    ['reference definition', `[cover]: ${ownerUrl}`],
    ['media directive', `::youtube{src="${ownerUrl}"}`],
    ['plain URL', `See ${ownerUrl}`],
    ['autolink', `<${ownerUrl}>`],
  ])('keeps an allowlisted %s URL for its owner', (_kind, markdown) => {
    expect(project(markdown, 1)).toContain(ownerUrl);
  });

  it('removes a URL registered to another content owner', () => {
    expect(project(`[private](${otherOwnerUrl})`, 1)).not.toContain(otherOwnerUrl);
  });

  it('removes unregistered and transformed URLs from the configured tenant', () => {
    const transformed = ownerUrl.replace(
      '/tenant-a/image/upload/',
      '/tenant-a/image/upload/c_fill,w_600/',
    );
    expect(project(transformed, 1)).not.toContain(transformed);
    expect(project(otherOwnerUrl, 1)).not.toContain(otherOwnerUrl);
  });

  it('preserves external URLs and Cloudinary URLs for a different tenant', () => {
    const external = 'https://example.org/resource?x=1';
    const otherTenant = 'https://res.cloudinary.com/another-tenant/image/upload/v1/public.png';
    expect(project(external, 1)).toContain(external);
    expect(project(otherTenant, 1)).toContain(otherTenant);
  });

  it('normalizes the same URL identity as the shared helper before owner matching', () => {
    const normalized = normalizeManagedAssetUrl(
      'HTTPS://RES.CLOUDINARY.COM:443/tenant-a/image/upload/v1/owner/cover.png',
    );
    const urls = [{ ownerId: 1, url: normalized }];
    expect(sanitizeOwnerMarkdown(ownerUrl, 1, urls, 'tenant-a')).toContain(ownerUrl);
  });

  it('fails closed for Cloudinary URLs when managed tenant configuration is absent', () => {
    const unregisteredUrl =
      'https://res.cloudinary.com/tenant-a/image/upload/v1/unknown/private.png';
    expect(
      sanitizeOwnerMarkdown(unregisteredUrl, 1, assetReferences, undefined),
    ).not.toContain(unregisteredUrl);
  });
});

function project(markdown: string, ownerId: number): string {
  return sanitizeOwnerMarkdown(markdown, ownerId, assetReferences, 'tenant-a');
}
