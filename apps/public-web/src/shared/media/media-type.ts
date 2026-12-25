export type MediaKind = 'image' | 'video' | 'audio' | 'file';

const EXTENSION_KINDS: Readonly<Record<string, MediaKind>> = {
  avif: 'image', bmp: 'image', gif: 'image', ico: 'image', jpeg: 'image',
  jpg: 'image', png: 'image', svg: 'image', webp: 'image',
  m4v: 'video', mov: 'video', mp4: 'video', webm: 'video',
  aac: 'audio', flac: 'audio', m4a: 'audio', mp3: 'audio', oga: 'audio',
  ogg: 'audio', opus: 'audio', wav: 'audio',
  csv: 'file', doc: 'file', docx: 'file', hwp: 'file', pdf: 'file',
  ppt: 'file', pptx: 'file', txt: 'file', xls: 'file', xlsx: 'file', zip: 'file',
};

const MIME_TYPES: Readonly<Record<string, string>> = {
  m4v: 'video/mp4', mov: 'video/quicktime', mp4: 'video/mp4', webm: 'video/webm',
  aac: 'audio/aac', flac: 'audio/flac', m4a: 'audio/mp4', mp3: 'audio/mpeg',
  oga: 'audio/ogg', ogg: 'audio/ogg', opus: 'audio/opus', wav: 'audio/wav',
};

function mediaExtension(url: string): string | undefined {
  const path = url.split(/[?#]/, 1)[0] ?? '';
  const match = /\.([a-z0-9]+)$/i.exec(path);
  return match?.[1]?.toLowerCase();
}

export function mediaKindFromUrl(url: string): MediaKind {
  const extension = mediaExtension(url);
  if (extension) return EXTENSION_KINDS[extension] ?? 'file';
  if (isCloudinaryUrl(url)) {
    if (/\/video\/(?:upload|fetch)\//.test(url)) return 'video';
    if (/\/raw\/(?:upload|fetch)\//.test(url)) return 'file';
  }
  return 'image';
}

export function mediaMimeType(url: string): string | undefined {
  const extension = mediaExtension(url);
  return extension ? MIME_TYPES[extension] : undefined;
}

function isCloudinaryUrl(url: string): boolean {
  try {
    return new URL(url.startsWith('//') ? `https:${url}` : url).hostname.toLowerCase() === 'res.cloudinary.com';
  } catch {
    return false;
  }
}

export function cloudinaryPosterUrl(url: string): string | undefined {
  if (!isCloudinaryUrl(url) || mediaKindFromUrl(url) !== 'video') return undefined;
  const [path, ...rest] = url.split(/([?#].*)$/);
  const poster = path?.replace(/\.[a-z0-9]+$/i, '.jpg');
  return poster && poster !== path ? `${poster}${rest.join('')}` : undefined;
}

export function shareImageUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const kind = mediaKindFromUrl(url);
  if (kind === 'image') return url;
  if (kind === 'video') return cloudinaryPosterUrl(url);
  return undefined;
}

/**
 * Asks Cloudinary for an image no wider than `width` in the browser's best format.
 * Only plain delivery URLs (`/image|video/upload/v123/...`) are changed; URLs that already carry
 * transformations, other hosts, GIF and SVG stay as they are.
 */
export function cloudinarySizedUrl(url: string, width: number): string {
  if (!isCloudinaryUrl(url)) return url;
  const extension = mediaExtension(url);
  if (extension === 'gif' || extension === 'svg') return url;
  return url.replace(/\/(image|video)\/upload\/(?=v\d+\/)/, `/$1/upload/c_limit,w_${width},f_auto,q_auto/`);
}
