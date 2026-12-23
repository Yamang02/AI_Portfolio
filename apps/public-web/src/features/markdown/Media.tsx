'use client';

import { useState } from 'react';
import { AssetMedia, mediaKindFromUrl } from '@/shared/media';
import { Dialog } from '@/shared/ui';
import styles from './markdown.module.css';

/**
 * A Markdown image embed (`![alt](url)`): the URL's kind decides the element.
 * Images (gif included) keep the zoom dialog; video/audio play inline with
 * native controls, the alt text as their accessible name.
 */
export function MarkdownMedia({ src, alt }: Readonly<{ src: string; alt: string }>) {
  const [open, setOpen] = useState(false);
  const kind = mediaKindFromUrl(src);
  if (kind === 'video' || kind === 'audio' || kind === 'file') {
    return <AssetMedia url={src} label={alt || (kind === 'video' ? '동영상' : kind === 'audio' ? '오디오' : undefined)} />;
  }
  return <>
    <button
      className={styles.imageButton} type="button" onClick={() => setOpen(true)}
      aria-label={`${alt || '이미지'} 확대`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} />
    </button>
    <Dialog open={open} onClose={() => setOpen(false)} label="이미지 확대">
      <button type="button" onClick={() => setOpen(false)}>닫기</button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.expanded} src={src} alt={alt} />
    </Dialog>
  </>;
}
