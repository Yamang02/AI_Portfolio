'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Session } from '@/entities/common';
import { Markdown } from '@/features/markdown';
import { formatDate } from '@/shared/lib/format';
import { Section } from '@/shared/ui';
import styles from './sessions.module.css';

function canExpand(session: Session): boolean {
  return Boolean(session.content || session.result || session.reflection || session.resources.length > 0);
}

export function Sessions({ sessions }: Readonly<{ sessions: readonly Session[] }>) {
  const [expanded, setExpanded] = useState<readonly number[]>([]);
  const [allVisible, setAllVisible] = useState(false);
  const sorted = [...sessions].sort((a, b) => a.date.value.localeCompare(b.date.value));
  const expandable = sorted.flatMap((session, index) => canExpand(session) ? [index] : []);
  const visible = allVisible ? sorted : sorted.slice(0, 10);
  const allExpanded = expandable.length > 0 && expandable.every((index) => expanded.includes(index));
  const toggleAll = () => setExpanded(allExpanded ? [] : expandable);

  return <Section id="sessions" title="회차" action={expandable.length >= 2 && <button type="button" onClick={toggleAll}>
    {allExpanded ? '모두 접기' : '모두 펼치기'}
  </button>}>
    <div className={styles.table} role="table" aria-label="회차">
      <div className={`${styles.row} ${styles.header}`} role="row">
        {['회차', '날짜', '주제', '시간'].map((label) => <span role="columnheader" key={label}>{label}</span>)}
      </div>
      {visible.map((session, index) => {
        const isExpandable = canExpand(session);
        const isExpanded = expanded.includes(index);
        const detailsId = `session-details-${index + 1}`;
        const rowContent = <>
          <span className={styles.number}><span className={styles.mobileLabel}>회차 </span>{index + 1}회</span>
          <span className={styles.date}><span className={styles.mobileLabel}>날짜 </span>{formatDate(session.date)}</span>
          <span className={styles.topic}><span className={styles.mobileLabel}>주제 </span>{session.topic}</span>
          <span className={styles.minutes}>{session.minutes != null && <><span className={styles.mobileLabel}>시간 </span>{session.minutes}분</>}</span>
          {session.summary && <span className={styles.summary}>{session.summary}</span>}
        </>;
        return isExpandable
          ? <details className={styles.entry} role="row" key={`${session.date.value}-${index}`} open={isExpanded}
            onToggle={(event) => {
              const open = event.currentTarget.open;
              setExpanded((current) => open
                ? [...new Set([...current, index])]
                : current.filter((item) => item !== index));
            }}>
            <summary className={styles.expand} role="button" aria-expanded={isExpanded} aria-controls={detailsId}
              aria-label={`${index + 1}회 상세 ${isExpanded ? '접기' : '펼치기'}`}>
              {rowContent}<ChevronDown className={styles.chevron} size={16} aria-hidden="true" />
            </summary>
            <div className={styles.details} id={detailsId}>
            {session.content && <div><h3>내용</h3><Markdown>{session.content}</Markdown></div>}
            {session.result && <div><h3>결과</h3><Markdown>{session.result}</Markdown></div>}
            {session.reflection && <div><h3>회고</h3><Markdown>{session.reflection}</Markdown></div>}
            {session.resources.length > 0 && <div><h3>자료</h3>{session.resources.map((item) => <p key={item.url}>
              <a href={item.url} target="_blank" rel="noopener noreferrer">{item.label} ↗</a>
            </p>)}</div>}
            </div>
          </details>
          : <div className={styles.entry} key={`${session.date.value}-${index}`} role="row">
            <div className={styles.row}>{rowContent}</div>
          </div>;
      })}
    </div>
    {!allVisible && sorted.length > 10 && <button type="button" onClick={() => setAllVisible(true)}>전체 {sorted.length}회 보기</button>}
  </Section>;
}
