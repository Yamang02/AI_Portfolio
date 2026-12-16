'use client';

import { useEffect, useId, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ListFilter, PanelLeft, X } from 'lucide-react';
import { Badge } from './Primitives';
import { IconButton, RemovableChip } from './InteractivePrimitives';
import { Dialog } from './Overlays';
import styles from './panels.module.css';

type ControlBoxProps = Readonly<{
  query: string;
  onQueryChange: (value: string) => void;
  sortLabel: string;
  sortOptions: readonly string[];
  onSort: (value: string) => void;
  filters: ReactNode;
}>;

export function ControlBox({ query, onQueryChange, sortLabel, sortOptions, onSort, filters }: ControlBoxProps) {
  const id = useId();
  return (
    <div className={styles.controls}>
      <label className={styles.search}>
        <span className={styles.visuallyHidden}>검색</span>
        <input placeholder="검색" value={query} onChange={(event) => onQueryChange(event.target.value)} />
      </label>
      <button type="button" popoverTarget={id} className={styles.controlButton}>정렬: {sortLabel}</button>
      <div id={id} popover="auto" className={styles.popover}>
        {sortOptions.map((option) => (
          <button
            type="button"
            key={option}
            onClick={(event) => {
              onSort(option);
              event.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover();
            }}
            aria-current={option === sortLabel ? 'true' : undefined}
          >
            {option}
          </button>
        ))}
      </div>
      <details>
        <summary className={styles.controlButton}><ListFilter size={18} /> 필터</summary>
        <div>{filters}</div>
      </details>
    </div>
  );
}

type ListHeaderProps = Readonly<{
  count: number;
  loading?: boolean;
  conditions: readonly string[];
  onRemove: (value: string) => void;
  onReset: () => void;
}>;

export function ListHeader({ count, loading, conditions, onRemove, onReset }: ListHeaderProps) {
  return (
    <div className={styles.listHeader}>
      <strong>{loading ? '… 불러오는 중' : `${count}건`}</strong>
      <div>
        {conditions.map((value) => <RemovableChip key={value} label={value} onRemove={() => onRemove(value)} />)}
        {conditions.length > 0 && <button type="button" aria-label="조건 모두 해제" onClick={onReset}>초기화 ↺</button>}
      </div>
    </div>
  );
}

function useSessionCollapsed(storageKey: string) {
  const collapsed = useSyncExternalStore(
    (notify) => {
      window.addEventListener('category-panel-change', notify);
      return () => window.removeEventListener('category-panel-change', notify);
    },
    () => sessionStorage.getItem(storageKey) === 'collapsed',
    () => false,
  );
  function toggle() {
    sessionStorage.setItem(storageKey, !collapsed ? 'collapsed' : 'expanded');
    window.dispatchEvent(new Event('category-panel-change'));
  }
  return [collapsed, toggle] as const;
}

export function CategoryPanel({ children, count = 0, storageKey = 'category-panel' }: Readonly<{
  children: ReactNode;
  count?: number;
  storageKey?: string;
}>) {
  const [collapsed, toggle] = useSessionCollapsed(storageKey);
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside className={`${styles.category} ${collapsed ? styles.collapsed : ''}`} aria-label="분류 패널">
        <div className={styles.panelBar}>
          <IconButton label={collapsed ? '분류 펼치기' : '분류 접기'} onClick={toggle}><PanelLeft /></IconButton>
          {count > 0 && <Badge active>{count}</Badge>}
        </div>
        {!collapsed && children}
      </aside>
      <div className={styles.mobilePanelButton}>
        <IconButton label="분류 열기" onClick={() => setOpen(true)}><PanelLeft /></IconButton>
        {count > 0 && <Badge active>{count}</Badge>}
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} label="분류" kind="panel">
        <div className={styles.panelBar}>
          <strong>분류</strong>
          <IconButton label="분류 닫기" onClick={() => setOpen(false)}><X /></IconButton>
        </div>
        {children}
      </Dialog>
    </>
  );
}

type TocItem = Readonly<{ id: string; label: string }>;

export function TableOfContents({ items }: Readonly<{ items: readonly TocItem[] }>) {
  const [open, setOpen] = useState(false);
  const [collapsed, toggle] = useSessionCollapsed('toc-panel');
  const [current, setCurrent] = useState(items[0]?.id ?? '');
  useEffect(() => {
    const update = () => {
      const visible = items.filter(({ id }) =>
        (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 160,
      );
      if (visible.length) setCurrent(visible[visible.length - 1]?.id ?? '');
      else setCurrent(items[0]?.id ?? '');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [items]);
  const links = (
    <nav aria-label="목차 항목" className={styles.tocLinks}>
      {items.map(({ id, label }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={current === id ? 'location' : undefined}
          onClick={() => { setCurrent(id); setOpen(false); }}
        >
          {label}
        </a>
      ))}
    </nav>
  );
  return (
    <>
      <aside className={`${styles.toc} ${collapsed ? styles.tocCollapsed : ''}`}>
        <IconButton label={collapsed ? '목차 펼치기' : '목차 접기'} onClick={toggle}><PanelLeft /></IconButton>
        {!collapsed && links}
      </aside>
      <div className={styles.tocBar}>
        <button type="button" onClick={() => setOpen(true)}>목차 열기</button>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} label="목차" kind="sheet">
        <div className={styles.panelBar}>
          <strong>목차</strong>
          <IconButton label="목차 닫기" onClick={() => setOpen(false)}><X /></IconButton>
        </div>
        {links}
      </Dialog>
    </>
  );
}
