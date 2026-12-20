import { LetterboxImage } from './LetterboxImage';
import styles from './cover-image.module.css';

export function CoverImage({ url, title }: Readonly<{ url: string; title: string }>) {
  return <LetterboxImage url={url} className={styles.cover} label={`${title} 대표 이미지`} />;
}
