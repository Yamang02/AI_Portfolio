import styles from './cover-image.module.css';

export function CoverImage({ url, title }: Readonly<{ url: string; title: string }>) {
  return <div className={styles.cover} style={{ backgroundImage: `url(${url})` }} role="img"
    aria-label={`${title} 대표 이미지`} />;
}
