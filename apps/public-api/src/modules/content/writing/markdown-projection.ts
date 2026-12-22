import {
  normalizeManagedAssetUrl,
  sanitizeManagedMarkdown,
} from '../../../shared/application/markdown';

export interface OwnerMarkdownAssetUrl {
  readonly ownerId: number;
  readonly url: string;
}

export function sanitizeOwnerMarkdown(
  markdown: string,
  ownerId: number,
  assetUrls: readonly OwnerMarkdownAssetUrl[],
  managedCloudName: string | undefined,
): string {
  const allowedUrls = new Set(
    assetUrls
      .filter((assetUrl) => assetUrl.ownerId === ownerId)
      .map((assetUrl) => normalizeManagedAssetUrl(assetUrl.url)),
  );

  return sanitizeManagedMarkdown(markdown, {
    allowedUrls,
    managedCloudName,
  });
}
