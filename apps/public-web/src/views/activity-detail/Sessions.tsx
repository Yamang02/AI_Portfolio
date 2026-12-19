'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Session } from '@/entities/common';
import { Markdown } from '@/features/markdown';
import { formatDate } from '@/shared/lib/format';
import { Section } from '@/shared/ui';
import styles from './sessions.module.css';

export function Sessions({ sessions }: Readonly<{ sessions: readonly Session[] }>) {
  const [expanded, setExpanded] = useState<readonly number[]>([]);
  const [allVisible, setAllVisible] = useState(false);
  const sorted = [...sessions].sort((a, b) => a.date.value.localeCompare(b.date.value));
  const visible = allVisible ? sorted : sorted.slice(0, 10);
  return <Section id="sessions" title="회차" action={<button type="button" onClick={() =>
    setExpanded(expanded.length === sorted.length ? [] : sorted.map((_, index) => index))}>
    {expanded.length === sorted.length ? '모두 접기' : '모두 펼치기'}
  </button>}>
    {visible.map((session, index) => <details className={styles.entry} key={`${session.date.value}-${index}`} open={expanded.includes(index)}
      onToggle={(event) => {
        const open = event.currentTarget.open;
        setExpanded((current) => open ? [...new Set([...current, index])] : current.filter((item) => item !== index));
      }}>
      <summary className={styles.expand}>{index + 1}회 · {formatDate(session.date)} · {session.topic}
        {session.summary && ` · ${session.summary}`}{session.minutes != null && ` · ${session.minutes}분`}
        <ChevronDown className={styles.chevron} size={16} aria-hidden="true" />
      </summary>
      <div className={styles.details}>
        {session.content && <div><h3>내용</h3><Markdown>{session.content}</Markdown></div>}
        {session.result && <div><h3>결과</h3><Markdown>{session.result}</Markdown></div>}
        {session.reflection && <div><h3>회고</h3><Markdown>{session.reflection}</Markdown></div>}
        {session.resources.length > 0 && <div><h3>자료</h3>{session.resources.map((item) => <p key={item.url}><a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer">{item.label} ↗</a></p>)}</div>}
      </div>
    </details>)}
    {!allVisible && sorted.length > 10 && <button type="button" onClick={() => setAllVisible(true)}>더 보기</button>}
  </Section>;
}
