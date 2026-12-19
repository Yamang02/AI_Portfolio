'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import styles from './project-card.module.css';

type CardTitleProps = Readonly<{ title: string }>;

export function CardTitle({ title }: CardTitleProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [marquee, setMarquee] = useState<Readonly<{
    distance: number;
    travelDuration: number;
    cycleDuration: number;
  }> | null>(null);

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;
    const measure = () => {
      const distance = Math.max(0, heading.scrollWidth - heading.clientWidth);
      if (distance <= 0) {
        setMarquee(null);
        return;
      }
      const travelSeconds = Math.max(2, distance / 40);
      const cycleSeconds = travelSeconds * 2 + 1;
      setMarquee({ distance, travelDuration: travelSeconds, cycleDuration: cycleSeconds });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(heading);
    return () => observer.disconnect();
  }, [title]);

  const style: CSSProperties | undefined = marquee ? {
    '--marquee-distance': `${marquee.distance}px`,
    '--marquee-duration': `${marquee.travelDuration}s`,
    '--marquee-cycle': `${marquee.cycleDuration}s`,
  } as CSSProperties : undefined;

  return <h2 ref={headingRef} className={styles.cardTitle} data-overflow={marquee ? 'true' : undefined}>
    <span className={styles.titleText} style={style}>{title}</span>
  </h2>;
}
