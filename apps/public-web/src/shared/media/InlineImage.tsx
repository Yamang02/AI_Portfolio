'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './media.module.css';

type Props = Readonly<{
  src: string;
  alt: string;
  className?: string;
}>;

/**
 * Inline body image with a reserved box. The API and markdown supply no intrinsic
 * dimensions, so until the image loads it holds a full-width 16:9 frame (the cover
 * grammar) and then settles to its natural size; text below moves once by the
 * difference instead of by the whole image height.
 */
export function InlineImage({ src, alt, className }: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
  }, [src]);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={src} alt={alt} loading="lazy" decoding="async"
      className={[styles.inlineImage, loaded ? undefined : styles.inlineImageReserved, className].filter(Boolean).join(' ')}
      onLoad={() => setLoaded(true)} />
  );
}
