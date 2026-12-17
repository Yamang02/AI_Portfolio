'use client';

import { useEffect, useRef, useState } from 'react';
import { makeFrames } from './model';
import styles from './motion.module.css';

const titles: Record<string, string> = { '/resume': '이력', '/projects': '프로젝트', '/teaching': '교육', '/writing': '글' };
const seenKey = 'jamo-list-seen';
const pendingKey = 'jamo-navigation';

export function MotionTitle({ title, notFound = false }: Readonly<{ title: string; notFound?: boolean }>) {
  const [display, setDisplay] = useState(title);
  const [moving, setMoving] = useState(false);
  const initial = useRef<{ pending: string | null; first: boolean } | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!initial.current) {
      const pending = sessionStorage.getItem(pendingKey);
      sessionStorage.removeItem(pendingKey);
      const navigation = performance.getEntriesByType('navigation')[0];
      const entryPath = navigation ? new URL(navigation.name).pathname : location.pathname;
      const first = !sessionStorage.getItem(seenKey) && entryPath === location.pathname;
      if (!notFound) sessionStorage.setItem(seenKey, '1');
      initial.current = { pending, first };
    }
    const { pending, first } = initial.current;
    const from = notFound || first ? '' : pending?.split('|')[1];
    const shouldPlay = notFound || (pending?.split('|')[0] === location.pathname) || first;
    const frames = shouldPlay && !media.matches && from !== undefined ? makeFrames(from, title) : [];
    let timer: ReturnType<typeof setInterval> | undefined;
    if (frames.length) {
      let index = 0;
      timer = setInterval(() => {
        if (media.matches) index = frames.length - 1;
        setDisplay(frames[index] ?? title);
        index++;
        if (index >= frames.length) {
          clearInterval(timer);
          setMoving(false);
        }
      }, 600 / frames.length);
      const start = setTimeout(() => setMoving(true), 0);
      const stop = () => { clearInterval(timer); setDisplay(title); setMoving(false); };
      media.addEventListener('change', stop);
      return () => { clearTimeout(start); clearInterval(timer); media.removeEventListener('change', stop); };
    }
  }, [title, notFound]);

  useEffect(() => {
    if (notFound) return;
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest('nav[aria-label="주 메뉴"] a');
      if (!(link instanceof HTMLAnchorElement) || link.target || link.origin !== location.origin) return;
      const target = link.pathname;
      if (titles[target] && target !== location.pathname && !(target === '/resume' && location.pathname.startsWith('/resume/'))) {
        sessionStorage.setItem(pendingKey, `${target}|${title}`);
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [title, notFound]);

  return <h1 className={styles.title} aria-label={title} data-jamo-motion={moving ? 'playing' : undefined}>
    <span aria-hidden="true">{display}</span>
  </h1>;
}
