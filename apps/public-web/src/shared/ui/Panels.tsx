'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowUpDown, ListFilter, PanelLeft, RotateCcw, Search, X } from 'lucide-react';
import { IconText } from './IconText';
import { IconButton, RemovableChip } from './InteractivePrimitives';
import selection from './selection.module.css';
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
  /** Below 1280px the category panel opens as an overlay; its labelled button sits in this control row. */
  onOpenCategories?: () => void;
  /** Number of selected categories, shown as a count on the 분류 button. */
  categoryCount?: number;
  /** True when the sort is not the list's default; the sort icon turns green. */
  sortActive?: boolean;
}>;

export function ControlBox({ query, onQueryChange, onClearQuery = () => onQueryChange(''), sortLabel, sortOptions, onSort, filters, filterCount = 0, sortDisabled = false, onOpenCategories, categoryCount = 0, sortActive = false }: ControlBoxProps) {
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
      {onOpenCategories && <button type="button" className={`${styles.controlButton} ${styles.categoryButton}`}
        onClick={onOpenCategories} data-active={categoryCount > 0}
        aria-label={categoryCount > 0 ? `분류, ${categoryCount}개 선택` : '분류'} title={categoryCount > 0 ? `분류, ${categoryCount}개 선택` : '분류'}>
        <span className={styles.conditionIcon}><PanelLeft aria-hidden="true" />
          {categoryCount > 0 && <span className={styles.countBadge} aria-hidden="true">{categoryCount}</span>}</span>
      </button>}
      <button ref={sortButtonRef} type="button" popoverTarget={id} className={styles.controlButton}
        disabled={sortDisabled} data-active={sortActive} aria-label={`정렬: ${sortLabel}`} title={`정렬: ${sortLabel}`}>
          <IconText size="body-sm" icon={<ArrowUpDown aria-hidden="true" />} className={styles.controlPair}>{sortLabel}</IconText></button>
      <div ref={popoverRef} id={id} popover="auto" className={styles.popover}>
        {sortOptions.map((option) => (
          <button
            type="button"
            key={option}
            className={selection.railOption}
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
        <IconText size="body-sm" icon={<span className={styles.conditionIcon}><ListFilter aria-hidden="true" />{filterCount > 0 && <span className={styles.conditionDot} aria-hidden="true" />}</span>} className={styles.controlPair}>필터</IconText>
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
  keepCountWhileLoading?: boolean;
  conditions: readonly (string | Readonly<{ id: string; label: string; ariaLabel: string }>)[];
  onRemove: (id: string) => void;
  onReset: () => void;
  legend?: ReactNode;
}>;

export function ListHeader({ count, loading, keepCountWhileLoading = false, conditions, onRemove, onReset, legend }: ListHeaderProps) {
  const chips = conditions.map((condition) => typeof condition === 'string'
    ? { id: condition, label: condition, ariaLabel: `${condition} 조건 해제`, removeId: condition }
    : { ...condition, removeId: condition.id });
  return (
    <div className={styles.listHeader}>
      <div className={styles.listHeaderMain}>
        <strong aria-label={loading ? (keepCountWhileLoading ? '목록 불러오는 중' : '… 불러오는 중') : `${count}건`}
          data-loading={loading && keepCountWhileLoading ? true : undefined}>
          {loading && !keepCountWhileLoading ? '… 불러오는 중' : `${count}건`}
        </strong>
        {conditions.length > 0 && <IconButton label="조건 모두 해제" size="small" onClick={onReset}><RotateCcw aria-hidden="true" /></IconButton>}
        {conditions.length > 0 && <div className={styles.conditionChips}>
          {chips.map(({ id, label, ariaLabel, removeId }) => <RemovableChip key={id} label={label} ariaLabel={ariaLabel} onRemove={() => onRemove(removeId)} />)}
        </div>}
      </div>
      {legend}
    </div>
  );
}

export function CategoryPanel({ children, open: controlledOpen, onOpenChange }: Readonly<{
  children: ReactNode;
  count?: number;
  /** When given, the overlay is opened from outside (the control row's 분류 button) and no own trigger is drawn. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}>) {
  const [ownOpen, setOwnOpen] = useState(false);
  const controlled = controlledOpen !== undefined;
  const open = controlled ? controlledOpen : ownOpen;
  const setOpen = (value: boolean) => (controlled ? onOpenChange?.(value) : setOwnOpen(value));
  return (
    <>
      {/* The rail sits outside the 720 column, so it no longer folds away. */}
      <aside className={styles.category} aria-label="분류 패널">
        <div className={styles.panelBar}><strong>분류</strong></div>
        <div className={styles.categoryOptions}>{children}</div>
      </aside>
      {!controlled && <div className={styles.mobilePanelButton}>
        <IconButton label="분류" onClick={() => setOpen(true)}><PanelLeft aria-hidden="true" /></IconButton>
      </div>}
      <Dialog open={open} onClose={() => setOpen(false)} label="분류" kind="panel">
        <div className={styles.panelBar}>
          <strong>분류</strong>
          <IconButton label="분류 닫기" onClick={() => setOpen(false)}><X /></IconButton>
        </div>
        <div className={styles.categoryOptions}>{children}</div>
      </Dialog>
    </>
  );
}

type TocItem = Readonly<{ id: string; label: string; level?: number }>;
type TocBox = Readonly<{ top: number; height: number; x: number }>;

/** One continuous rail line (2026-12-25 user decision): vertical at each
 * heading depth, easing sideways in an S-curve where the depth changes —
 * never a right-angle step or a horizontal connector. The active item's
 * stretch of the same path is overdrawn in green. */
function TocLinks({ items, current, onSelect }: Readonly<{
  items: readonly TocItem[];
  current: string;
  onSelect: (id: string) => void;
}>) {
  const navRef = useRef<HTMLElement>(null);
  const [boxes, setBoxes] = useState<readonly TocBox[]>([]);
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const next = [...nav.querySelectorAll('a')].map((link) => ({
        top: link.offsetTop,
        height: link.offsetHeight,
        x: (Number(link.dataset.level ?? 1) - 1) * 14 + 0.5,
      }));
      setBoxes((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [items]);
  const totalHeight = boxes.length ? (boxes[boxes.length - 1]?.top ?? 0) + (boxes[boxes.length - 1]?.height ?? 0) : 0;
  // x position of the line at height y: depth changes ease over a 16px
  // window centred on the boundary between the two items.
  const xAt = (y: number) => {
    for (let i = 1; i < boxes.length; i += 1) {
      const boundary = boxes[i]?.top ?? 0;
      if (y < boundary - 8) return boxes[i - 1]?.x ?? 0.5;
      if (y <= boundary + 8) {
        const t = (y - (boundary - 8)) / 16;
        const ease = t * t * (3 - 2 * t);
        return (boxes[i - 1]?.x ?? 0.5) + ((boxes[i]?.x ?? 0.5) - (boxes[i - 1]?.x ?? 0.5)) * ease;
      }
    }
    return boxes[boxes.length - 1]?.x ?? 0.5;
  };
  const path = (from: number, to: number) => {
    if (to <= from) return '';
    const points: string[] = [];
    for (let y = from; y < to; y += 2) points.push(`${xAt(y).toFixed(2)},${y}`);
    points.push(`${xAt(to).toFixed(2)},${to}`);
    return `M${points.join(' L')}`;
  };
  const activeIndex = items.findIndex(({ id }) => id === current);
  const activeBox = boxes[activeIndex];
  return (
    <nav aria-label="목차 항목" className={styles.tocLinks} ref={navRef}>
      {boxes.length > 0 && (
        <svg aria-hidden="true" className={styles.tocRail} width={Math.max(...boxes.map(({ x }) => x)) + 2} height={totalHeight}>
          <path d={path(0, totalHeight)} className={styles.tocRailLine} />
          {activeBox && (
            <path
              d={path(activeBox.top, activeBox.top + activeBox.height)}
              className={styles.tocRailActive}
            />
          )}
        </svg>
      )}
      {items.map(({ id, label, level = 1 }) => (
        <a
          key={id}
          className={selection.railOption}
          data-level={level}
          style={{ '--toc-indent': `${(level - 1) * 14}px` } as CSSProperties}
          href={`#${id}`}
          aria-current={current === id ? 'location' : undefined}
          onClick={() => onSelect(id)}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}


export function TableOfContents({ items }: Readonly<{ items: readonly TocItem[] }>) {
  const [open, setOpen] = useState(false);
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
  const links = <TocLinks items={items} current={current} onSelect={(id) => { setCurrent(id); setOpen(false); }} />;
  if (items.length < 3) return null;
  return (
    <>
      <aside aria-label="목차" className={styles.toc}>
        {links}
      </aside>
      <div className={styles.tocBar}>
        <button type="button" aria-label="목차 열기" title="목차 열기" onClick={() => setOpen(true)}>목차 열기</button>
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
