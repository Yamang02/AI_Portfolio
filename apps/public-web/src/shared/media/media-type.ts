/**
 * Media-kind detection for asset URLs.
 *
 * The public API exposes assets only as URLs (`coverUrl`, resource links, Markdown
 * image sources); it does not send the Admin asset type (image/video/audio/
 * document/file). The kind is therefore derived from the URL itself: the file
 * extension first, then the Cloudinary resource-type path segment
 * (`/image/upload/…`, `/video/upload/…`) for extensionless delivery URLs.
 * Cloudinary stores audio under the `video` resource type, so an audio
 * extension always wins over the path segment. GIF is an image.
 */

export type MediaKind = 'image' | 'video' | 'audio' | 'file';

const EXTENSION_KINDS: Readonly<Record<string, MediaKind>> = {
  // image (gif stays an image: browsers animate it in <img>)
  avif: 'image', bmp: 'image', gif: 'image', ico: 'image', jpeg: 'image',
  jpg: 'image', png: 'image', svg: 'image', webp: 'image',
  // video (Admin upload policy: mp4/webm/mov)
  m4v: 'video', mov: 'video', mp4: 'video', webm: 'video',
  // audio
  aac: 'audio', flac: 'audio', m4a: 'audio', mp3: 'audio', oga: 'audio',
  ogg: 'audio', opus: 'audio', wav: 'audio',
  // document / file
  csv: 'file', doc: 'file', docx: 'file', hwp: 'file', pdf: 'file',
  ppt: 'file', pptx: 'file', txt: 'file', xls: 'file', xlsx: 'file', zip: 'file',
};

const MIME_TYPES: Readonly<Record<string, string>> = {
  m4v: 'video/mp4', mov: 'video/quicktime', mp4: 'video/mp4', webm: 'video/webm',
  aac: 'audio/aac', flac: 'audio/flac', m4a: 'audio/mp4', mp3: 'audio/mpeg',
  oga: 'audio/ogg', ogg: 'audio/ogg', opus: 'audio/opus', wav: 'audio/wav',
};

/** Lowercase file extension of a URL path, ignoring query and fragment. */
function mediaExtension(url: string): string | undefined {
  const path = url.split(/[?#]/, 1)[0] ?? '';
  const match = /\.([a-z0-9]+)$/i.exec(path);
  return match?.[1]?.toLowerCase();
}

/**
 * Kind of the asset a URL points at. Unknown extensions are `file`; a URL with
 * no extension and no Cloudinary resource type is treated as an image, which is
 * what every cover/thumbnail surface rendered before video support existed.
 */
export function mediaKindFromUrl(url: string): MediaKind {
  const extension = mediaExtension(url);
  if (extension) return EXTENSION_KINDS[extension] ?? 'file';
  if (isCloudinaryUrl(url)) {
    if (/\/video\/(?:upload|fetch)\//.test(url)) return 'video';
    if (/\/raw\/(?:upload|fetch)\//.test(url)) return 'file';
  }
  return 'image';
}

/** MIME type for a `<source type>` hint, when the extension names one. */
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

/**
 * Poster frame for a Cloudinary video: Cloudinary derives a still image from
 * the same public ID when the delivery extension is an image format. Returns
 * undefined for non-Cloudinary or non-video URLs, where no poster is known.
 */
export function cloudinaryPosterUrl(url: string): string | undefined {
  if (!isCloudinaryUrl(url) || mediaKindFromUrl(url) !== 'video') return undefined;
  const [path, ...rest] = url.split(/([?#].*)$/);
  const poster = path?.replace(/\.[a-z0-9]+$/i, '.jpg');
  return poster && poster !== path ? `${poster}${rest.join('')}` : undefined;
}

/**
 * URL usable as a share/OG image for an asset: images as-is, videos via their
 * Cloudinary poster frame, anything else (audio, file, posterless video)
 * undefined so the caller falls back to the default share image.
 */
export function shareImageUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const kind = mediaKindFromUrl(url);
  if (kind === 'image') return url;
  if (kind === 'video') return cloudinaryPosterUrl(url);
  return undefined;
}
