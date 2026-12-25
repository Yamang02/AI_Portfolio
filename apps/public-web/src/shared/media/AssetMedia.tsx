import { Music, Play } from 'lucide-react';
import { cloudinaryPosterUrl, cloudinarySizedUrl, mediaKindFromUrl, mediaMimeType } from './media-type';
import styles from './media.module.css';

type AssetMediaPresentation = 'cover' | 'thumbnail' | 'inline';

type Props = Readonly<{
  url: string;
  label?: string;
  className?: string;
  presentation?: AssetMediaPresentation;
}>;

export function AssetMedia({ url, label, className, presentation = 'inline' }: Props) {
  const kind = mediaKindFromUrl(url);
  if (kind === 'video') {
    const poster = cloudinaryPosterUrl(url);
    if (presentation === 'thumbnail') {
      return poster
        ? <LetterboxFrame url={poster} label={label} className={className} presentation="thumbnail" />
        : <PlaceholderFrame label={label} className={className}><Play aria-hidden="true" /></PlaceholderFrame>;
    }
    return <video
      className={[presentation === 'cover' ? styles.coverVideo : styles.inlineVideo, className].filter(Boolean).join(' ')}
      controls preload="metadata" playsInline poster={poster} aria-label={label}>
      <source src={url} type={mediaMimeType(url)} />
      <a href={url}>{label ?? '동영상'}</a>
    </video>;
  }
  if (kind === 'audio') {
    if (presentation === 'thumbnail') {
      return <PlaceholderFrame label={label} className={className}><Music aria-hidden="true" /></PlaceholderFrame>;
    }
    const audio = <audio className={styles.audio} controls preload="metadata" src={url} aria-label={label} />;
    return presentation === 'cover'
      ? <div className={[styles.coverAudio, className].filter(Boolean).join(' ')}>{audio}</div>
      : audio;
  }
  if (presentation === 'inline') {
    if (kind === 'file') return <a href={url} target="_blank" rel="noopener noreferrer">{label ?? url}</a>;
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={[styles.inlineImage, className].filter(Boolean).join(' ')} src={url} alt={label ?? ''}
      loading="lazy" decoding="async" />;
  }
  return <LetterboxFrame url={url} label={label} className={className} presentation={presentation} />;
}

// Contain on a flat bg-subtle frame: nothing is cropped and empty space is the same gray on every card
// (2026-12-24 user decision, replacing the blurred backdrop). Thumbnails load lazily at card size.
function LetterboxFrame({ url, label, className, presentation }: Readonly<{
  url: string; label?: string; className?: string; presentation: 'cover' | 'thumbnail';
}>) {
  const thumbnail = presentation === 'thumbnail';
  // eslint-disable-next-line @next/next/no-img-element
  return <div className={[styles.frame, className].filter(Boolean).join(' ')}><img className={styles.picture}
    src={cloudinarySizedUrl(url, thumbnail ? 800 : 1600)} alt={label ?? ''}
    loading={thumbnail ? 'lazy' : 'eager'} decoding="async" /></div>;
}

function PlaceholderFrame({ label, className, children }: Readonly<{
  label?: string; className?: string; children: React.ReactNode;
}>) {
  return <div className={[styles.frame, styles.placeholder, className].filter(Boolean).join(' ')}
    {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
    {children}
  </div>;
}
