import styles from './letterbox-image.module.css';

/**
 * Every picture on the site shows whole: the image is contained, and the same image, blurred and cropped, fills
 * the letterbox around it. The frame's size comes from the caller's class. Without a label the picture is decorative.
 */
export function LetterboxImage({ url, className, label }: Readonly<{ url: string; className?: string; label?: string }>) {
  const backgroundImage = `url(${url})`;
  return <div className={[styles.frame, className].filter(Boolean).join(' ')}
    {...(label ? { role: 'img', 'aria-label': label } : {})}>
    <div className={styles.backdrop} aria-hidden="true" style={{ backgroundImage }} />
    <div className={styles.picture} style={{ backgroundImage }} />
  </div>;
}
