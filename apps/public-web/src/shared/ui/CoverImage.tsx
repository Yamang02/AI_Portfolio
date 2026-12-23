import { AssetMedia } from '@/shared/media';
import styles from './cover-image.module.css';

/** Detail-page representative asset: image letterbox, or video/audio with controls. */
export function CoverImage({ url, title }: Readonly<{ url: string; title: string }>) {
  return <AssetMedia url={url} presentation="cover" className={styles.cover} label={`${title} 대표 이미지`} />;
}
