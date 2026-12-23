import { Music, Play } from 'lucide-react';
import { cloudinaryPosterUrl, mediaKindFromUrl, mediaMimeType } from './media-type';
import styles from './media.module.css';

/**
 * How an asset sits on its surface:
 * - `cover`: the detail-page representative frame (the caller's class sizes it,
 *   16/9 today). Video/audio get native controls.
 * - `thumbnail`: a list/card frame, often inside a link, so no interactive
 *   controls — a video shows its poster frame, audio a placeholder.
 * - `inline`: natural size in body/Markdown/resource flow, with controls.
 */
type AssetMediaPresentation = 'cover' | 'thumbnail' | 'inline';

type Props = Readonly<{
  url: string;
  /** Accessible name. Without one the asset is decorative (thumbnails beside a title). */
  label?: string;
  className?: string;
  presentation?: AssetMediaPresentation;
}>;

/**
 * The one asset renderer for every public surface — covers, thumbnails,
 * Markdown/body embeds and structured resources. Images (gif included) keep
 * the letterbox grammar: shown whole, blurred copy filling the frame.
 * Video renders `<video controls>` with a Cloudinary poster frame when one is
 * derivable; audio renders `<audio controls>`.
 */
export function AssetMedia({ url, label, className, presentation = 'inline' }: Props) {
  const kind = mediaKindFromUrl(url);
  if (kind === 'video') {
    const poster = cloudinaryPosterUrl(url);
    if (presentation === 'thumbnail') {
      return poster
        ? <LetterboxFrame url={poster} label={label} className={className} />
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
    // eslint-disable-next-line @next/next/no-img-element -- asset dimensions are unknown; letterbox surfaces use CSS backgrounds
    return <img className={[styles.inlineImage, className].filter(Boolean).join(' ')} src={url} alt={label ?? ''} />;
  }
  return <LetterboxFrame url={url} label={label} className={className} />;
}

/**
 * Every picture shows whole: contained, with the same image blurred and
 * cropped filling the letterbox around it. The frame's size comes from the
 * caller's class.
 */
function LetterboxFrame({ url, label, className }: Readonly<{ url: string; label?: string; className?: string }>) {
  const backgroundImage = `url(${url})`;
  return <div className={[styles.frame, className].filter(Boolean).join(' ')}
    {...(label ? { role: 'img', 'aria-label': label } : {})}>
    <div className={styles.backdrop} aria-hidden="true" style={{ backgroundImage }} />
    <div className={styles.picture} style={{ backgroundImage }} />
  </div>;
}

/** Thumbnail stand-in when no still frame exists (posterless video, audio). */
function PlaceholderFrame({ label, className, children }: Readonly<{
  label?: string; className?: string; children: React.ReactNode;
}>) {
  return <div className={[styles.frame, styles.placeholder, className].filter(Boolean).join(' ')}
    {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
    {children}
  </div>;
}
