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
        const tokens = getComputedStyle(document.documentElement);
        const color = (name: string) => tokens.getPropertyValue(`--ds-color-${name}`).trim();
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          themeCSS: `.node rect, .node polygon, .node circle, .node ellipse, .node path {
            fill: ${color('bg-subtle')} !important;
            stroke: ${color('border-strong')} !important;
            filter: none !important;
          }
          .flowchart-link { stroke: ${color('border-strong')} !important; }`,
          themeVariables: {
            darkMode: media.matches,
            background: color('bg-base'),
            primaryColor: color('bg-subtle'),
            primaryTextColor: color('text-primary'),
            primaryBorderColor: color('border-strong'),
            lineColor: color('border-strong'),
            secondaryColor: color('bg-subtle'),
            tertiaryColor: color('bg-base'),
            textColor: color('text-primary'),
          },
        });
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
  if (language === 'mermaid') return <div className={styles.code}>
    <div><span>mermaid</span><button type="button" onClick={() => void navigator.clipboard.writeText(code)}>복사</button></div>
    {svg ? <div className={styles.diagram} dangerouslySetInnerHTML={{ __html: svg }} /> :
      <pre className={styles.diagramFallback}><code>{code}</code></pre>}
  </div>;
  return <div className={styles.code}>
    <div><span>{language || 'text'}</span>
      <button type="button" onClick={() => void navigator.clipboard.writeText(code)}>복사</button></div>
    <pre><code>{code}</code></pre>
  </div>;
}
