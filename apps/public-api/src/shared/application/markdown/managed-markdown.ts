export interface SanitizeManagedMarkdownOptions {
  readonly allowedUrls: ReadonlySet<string>;
  readonly managedCloudName: string | undefined;
}

const URL_PATTERN = /https?:\/\/[^\s<>"'`]+|\/\/[^\s<>"'`]+/gi;
const TRAILING_PUNCTUATION = /[.,!?;:]+$/;

/** Mirrors Admin's URL identity: URL.href normalizes host casing, default ports, and encoding. */
export function normalizeManagedAssetUrl(value: string): string {
  try {
    return new URL(value.startsWith('//') ? `https:${value}` : value).href;
  } catch {
    return value;
  }
}

/** Removes unregistered managed Cloudinary URLs wherever Markdown or embedded HTML uses them. */
export function sanitizeManagedMarkdown(
  markdown: string,
  { allowedUrls, managedCloudName }: SanitizeManagedMarkdownOptions,
): string {
  const normalizedAllowlist = new Set(
    [...allowedUrls].map(normalizeManagedAssetUrl),
  );

  return markdown.replace(URL_PATTERN, (candidate) => {
    const url = trimTrailingMarkdownPunctuation(candidate);
    if (!isManagedAssetUrl(url, managedCloudName)) return candidate;
    if (normalizedAllowlist.has(normalizeManagedAssetUrl(url))) return candidate;
    return candidate.slice(url.length);
  });
}

function isManagedAssetUrl(
  value: string,
  managedCloudName: string | undefined,
): boolean {
  try {
    const parsed = new URL(value.startsWith('//') ? `https:${value}` : value);
    if (
      !['http:', 'https:'].includes(parsed.protocol) ||
      parsed.hostname.toLowerCase() !== 'res.cloudinary.com' ||
      parsed.port !== ''
    ) {
      return false;
    }

    if (managedCloudName === undefined) return true;
    const firstPathSegment = /^\/([^/]+)(?:\/|$)/.exec(parsed.pathname)?.[1];
    return firstPathSegment === managedCloudName;
  } catch {
    return false;
  }
}

function trimTrailingMarkdownPunctuation(value: string): string {
  let result = value.replace(TRAILING_PUNCTUATION, '');
  while (/[)\]}]$/.test(result)) {
    const closing = result.at(-1);
    const opening = closing === ')' ? '(' : closing === ']' ? '[' : '{';
    const openingCount = [...result].filter((character) => character === opening).length;
    const closingCount = [...result].filter((character) => character === closing).length;
    if (closingCount <= openingCount) break;
    result = result.slice(0, -1);
  }
  return result;
}
