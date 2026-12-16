'use client';

import { useEffect, useId, useState } from 'react';
import styles from './markdown.module.css';

export function CodeBlock({ code, language }: Readonly<{ code: string; language?: string }>) {
  const [svg, setSvg] = useState('');
  const id = useId().replaceAll(':', '');
  useEffect(() => {
    if (language !== 'mermaid') return;
    let active = true;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const render = async () => {
      try {
        const { default: mermaid } = await import('mermaid');
        mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: media.matches ? 'dark' : 'default' });
        const result = await mermaid.render(`mermaid-${id}`, code);
        if (active) setSvg(result.svg);
      } catch {
        if (active) setSvg('');
      }
    };
    void render();
    media.addEventListener('change', render);
    return () => { active = false; media.removeEventListener('change', render); };
  }, [code, id, language]);
  if (language === 'mermaid' && svg) return <div className={styles.code}>
    <div><span>mermaid</span><button type="button" onClick={() => void navigator.clipboard.writeText(code)}>복사</button></div>
    <div className={styles.diagram} dangerouslySetInnerHTML={{ __html: svg }} />
  </div>;
  return <div className={styles.code}>
    <div><span>{language || 'text'}</span>
      <button type="button" onClick={() => void navigator.clipboard.writeText(code)}>복사</button></div>
    <pre><code>{code}</code></pre>
  </div>;
}
