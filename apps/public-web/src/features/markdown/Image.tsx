'use client';

import { useState } from 'react';
import { Dialog } from '@/shared/ui';
import styles from './markdown.module.css';

export function MarkdownImage({ src, alt }: Readonly<{ src: string; alt: string }>) {
  const [open, setOpen] = useState(false);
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
