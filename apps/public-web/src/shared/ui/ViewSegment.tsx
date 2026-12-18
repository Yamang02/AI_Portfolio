'use client';

import { useEffect, useState } from 'react';
import styles from './view-segment.module.css';

export function ViewSegment({ value, onChange }: Readonly<{ value: 'list' | 'table'; onChange: (value: 'list' | 'table') => void }>) {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 639px)');
    const update = () => setNarrow(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const choices = ['list', 'table'] as const;
  return <div hidden={narrow} className={styles.segment} role="radiogroup" aria-label="보기" onKeyDown={(event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next = value === 'list' ? 'table' : 'list';
    const group = event.currentTarget;
    onChange(next);
    requestAnimationFrame(() => group.querySelector<HTMLInputElement>(`input[value="${next}"]`)?.focus());
  }}>
    {choices.map((choice) => <label key={choice} data-selected={value === choice}>
      <input type="radio" name="teaching-view" value={choice} checked={value === choice}
        onChange={() => onChange(choice)} />{choice === 'list' ? '목록' : '표'}
    </label>)}
  </div>;
}
