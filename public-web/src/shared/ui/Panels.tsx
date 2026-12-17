'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ArrowUpDown, ListFilter, PanelLeft, RotateCcw, Search, X } from 'lucide-react';
import { IconButton, RemovableChip } from './InteractivePrimitives';
import { Dialog } from './Overlays';
import styles from './panels.module.css';

type ControlBoxProps = Readonly<{
  query: string;
  onQueryChange: (value: string) => void;
  onClearQuery?: () => void;
  sortLabel: string;
  sortOptions: readonly string[];
  onSort: (value: string) => void;
  filters: ReactNode;
  filterCount?: number;
  sortDisabled?: boolean;
}>;

export function ControlBox({ query, onQueryChange, onClearQuery = () => onQueryChange(''), sortLabel, sortOptions, onSort, filters, filterCount = 0, sortDisabled = false }: ControlBoxProps) {
  const id = useId();
  const filterId = useId();
  const sortButtonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  useEffect(() => {
    const popover = popoverRef.current;
    const button = sortButtonRef.current;
    if (!popover || !button) return;
    const position = () => {
      if (!popover.matches(':popover-open')) return;
      const anchor = button.getBoundingClientRect();
      const menu = popover.getBoundingClientRect();
      const gap = 8;
      const left = Math.max(0, Math.min(anchor.right - menu.width, window.innerWidth - menu.width));
      const below = anchor.bottom + gap;
      const top = below + menu.height <= window.innerHeight ? below : Math.max(0, anchor.top - gap - menu.height);
      popover.style.left = `${left}px`;
      popover.style.top = `${top}px`;
    };
    popover.addEventListener('toggle', position);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      popover.removeEventListener('toggle', position);
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, []);
  return (
    <div>
    <div className={styles.controls}>
      <label className={styles.search}>
        <span className={styles.visuallyHidden}>검색</span>
        <span className={styles.searchField}>
          <Search size={18} aria-hidden="true" />
          <input type="search" placeholder="검색" value={query} onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Escape' && query) { event.preventDefault(); onClearQuery(); } }} />
          {query && <button type="button" className={styles.clearSearch} aria-label="검색어 지우기" title="검색어 지우기"
            onMouseDown={(event) => event.preventDefault()} onClick={onClearQuery}><X size={18} aria-hidden="true" /></button>}
        </span>
      </label>
      <button ref={sortButtonRef} type="button" popoverTarget={id} className={styles.controlButton}
        disabled={sortDisabled} aria-label={`정렬: ${sortLabel}`} title={`정렬: ${sortLabel}`}>
        <ArrowUpDown size={18} /><span>{sortLabel}</span></button>
      <div ref={popoverRef} id={id} popover="auto" className={styles.popover}>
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
      <button type="button" className={styles.controlButton}
        aria-label={filterCount > 0 ? `필터, ${filterCount}개 적용` : '필터'} title={filterCount > 0 ? `필터, ${filterCount}개 적용` : '필터'} data-active={filterCount > 0 || filterOpen || sheetOpen}
        aria-expanded={filterOpen || sheetOpen} aria-controls={sheetOpen ? `${filterId}-sheet` : filterId}
        onClick={() => {
          if (window.matchMedia('(max-width: 639px)').matches) setSheetOpen(true);
          else setFilterOpen(!filterOpen);
        }}>
        <span className={styles.conditionIcon}><ListFilter size={18} aria-hidden="true" />{filterCount > 0 && <span className={styles.conditionDot} aria-hidden="true" />}</span><span>필터</span>
      </button>
    </div>
    {!sheetOpen && <div id={filterId} className={styles.filterArea} hidden={!filterOpen}>{filters}</div>}
    <Dialog open={sheetOpen} onClose={() => setSheetOpen(false)} label="필터" kind="sheet">
      {sheetOpen &&
      <div id={`${filterId}-sheet`} className={styles.filterSheet}>
        <div className={styles.panelBar}><strong>필터</strong>
          <IconButton label="필터 닫기" onClick={() => setSheetOpen(false)}><X /></IconButton>
        </div>
        <div className={styles.sheetFilters}>{filters}</div>
      </div>
      }
    </Dialog>
    </div>
  );
}

type ListHeaderProps = Readonly<{
  count: number;
  loading?: boolean;
  conditions: readonly (string | Readonly<{ id: string; label: string; ariaLabel: string }>)[];
  onRemove: (id: string) => void;
  onReset: () => void;
  legend?: ReactNode;
}>;

export function ListHeader({ count, loading, conditions, onRemove, onReset, legend }: ListHeaderProps) {
  const chips = conditions.map((condition) => typeof condition === 'string'
    ? { id: condition, label: condition, ariaLabel: `${condition} 조건 해제`, removeId: condition }
    : { ...condition, removeId: condition.id });
  return (
    <div className={styles.listHeader}>
      <div className={styles.listHeaderMain}>
        <strong>{loading ? '… 불러오는 중' : `${count}건`}</strong>
        {conditions.length > 0 && <IconButton label="조건 모두 해제" onClick={onReset}><RotateCcw size={18} aria-hidden="true" /></IconButton>}
        {conditions.length > 0 && <div className={styles.conditionChips}>
          {chips.map(({ id, label, ariaLabel, removeId }) => <RemovableChip key={id} label={label} ariaLabel={ariaLabel} onRemove={() => onRemove(removeId)} />)}
        </div>}
      </div>
      {legend}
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
          {!collapsed && <strong>분류</strong>}
          <IconButton label={count > 0 ? `분류, ${count}개 적용` : '분류'} onClick={toggle}>
            <span className={styles.conditionIcon}><PanelLeft aria-hidden="true" />{count > 0 && <span className={styles.conditionDot} aria-hidden="true" />}</span></IconButton>
        </div>
        {!collapsed && children}
      </aside>
      <div className={styles.mobilePanelButton}>
        <IconButton label={count > 0 ? `분류, ${count}개 적용` : '분류'} onClick={() => setOpen(true)}>
          <span className={styles.conditionIcon}><PanelLeft aria-hidden="true" />{count > 0 && <span className={styles.conditionDot} aria-hidden="true" />}</span></IconButton>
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
  const tocRef = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState(0);
  const [current, setCurrent] = useState(items[0]?.id ?? '');
  useEffect(() => {
    const toc = tocRef.current;
    const container = toc?.parentElement?.parentElement;
    const body = container?.firstElementChild;
    if (!toc || !container || !body) return;
    const update = () => {
      const heading = body.querySelector('h2');
      if (heading) setOffset(Math.max(0, heading.getBoundingClientRect().top - container.getBoundingClientRect().top));
    };
    const observer = new ResizeObserver(update);
    observer.observe(body);
    update();
    return () => observer.disconnect();
  }, []);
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
      <aside ref={tocRef} style={{ marginTop: offset }} className={`${styles.toc} ${collapsed ? styles.tocCollapsed : ''}`}>
        <div className={styles.panelBar}>
        <IconButton label={collapsed ? '목차 펼치기' : '목차 접기'} onClick={toggle}><PanelLeft /></IconButton>
        {!collapsed && <strong>목차</strong>}
        </div>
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
