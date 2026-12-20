'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useOptimistic, useState, useTransition, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, User, Users } from 'lucide-react';
import { CategoryPanel, ControlBox, EmptyState, IconText, ListHeader, LoadingContent } from '@/shared/ui';
import type { CategoryCount } from '@/entities/common';
import { serializeListQuery, type ListQuery, type QueryConfig } from './query';
import { removeConditionById } from './remove-condition';
import { ListRestoration } from './restoration';
import styles from './list.module.css';
import selection from '@/shared/ui/selection.module.css';

// visibleCount collapses a long option list behind a "더 보기" toggle; selected options always stay visible.
type Group = Readonly<{ key: string; label: string; options: readonly CategoryCount[]; single?: boolean; visibleCount?: number }>;
type Ending = Readonly<{ kind: 'all' }> | Readonly<{ kind: 'more'; size: number }> |
  Readonly<{ kind: 'pages'; size: number; pageCount: number }>;
type Props = Readonly<{
  query: ListQuery;
  config: QueryConfig;
  categories: readonly Group[];
  filters: readonly Group[];
  total: number;
  overall: number;
  area: string;
  ending: Ending;
  viewControl?: ReactNode;
  /** Shown to the right of the result count; replaces the default participation legend on project lists. */
  legend?: ReactNode;
  children: ReactNode;
}>;

export function ListControls({ query: serverQuery,
  config,
  categories,
  filters,
  total,
  overall,
  area,
  ending,
  viewControl,
  legend,
  children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [query, setOptimisticQuery] = useOptimistic(serverQuery);
  const [search, setSearch] = useState(query.search ?? '');
  const [expandedGroups, setExpandedGroups] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => {
    const update = () => setSearch(new URLSearchParams(window.location.search).get('search') ?? '');
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  useEffect(() => {
    const target = `${window.location.pathname}${window.location.search}`;
    if (ending.kind === 'pages' && sessionStorage.getItem('list-scroll-header') === target) {
      sessionStorage.removeItem('list-scroll-header');
      requestAnimationFrame(() => document.getElementById('list-results-header')?.scrollIntoView());
    }
  }, [ending.kind, query.page]);
  const sortKey = query.sort ?? Object.keys(config.sorts)[0] ?? '';
  const sortLabel = config.sorts[sortKey] ?? '';
  function navigate(next: ListQuery, keepPage = false) {
    const nextQuery = keepPage ? next : { ...next, page: 1 };
    startTransition(() => {
      setOptimisticQuery(nextQuery);
      router.push(`${window.location.pathname}${serializeListQuery(nextQuery, ending.kind !== 'all')}`, { scroll: false });
    });
  }
  function select(group: Group, id: string) {
    const current = query.selections[group.key] ?? [];
    const selected = group.single ? (current.includes(id) ? [] : [id]) :
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id];
    navigate({ ...query, selections: { ...query.selections, [group.key]: selected } });
  }
  function groupControls(group: Group, isFilter = false) {
    const visibleCount = group.visibleCount ?? (group.key === 'series' ? 5 : undefined);
    const collapsed = visibleCount !== undefined && group.options.length > visibleCount && !expandedGroups.has(group.key);
    const selected = query.selections[group.key] ?? [];
    const options = collapsed
      ? group.options.filter((option, index) => index < visibleCount || selected.includes(option.id))
      : group.options;
    return (
      <fieldset key={group.key} className={`${styles.group} ${isFilter ? styles.filterGroup : ''}`}>
        <legend><span>{group.label}</span></legend>
        <div className={`${styles.options} ${group.single ? styles.singleOptions : ''} ${group.key === 'year' && options.length > 6 ? styles.longOptions : ''}`}>
        {group.single && <button type="button" className={`${styles.singleOption} ${selection.railOption}`} aria-pressed={(query.selections[group.key]?.length ?? 0) === 0} onClick={() => navigate({ ...query, selections: {
          ...query.selections, [group.key]: [],
        } })}><span>전체</span></button>}
        {options.map((option) => group.single ? (
          <button type="button" key={option.id} className={`${styles.singleOption} ${selection.railOption} ${option.count === 0 ? styles.zero : ''}`}
            aria-pressed={(query.selections[group.key] ?? []).includes(option.id)}
            disabled={option.count === 0 && !(query.selections[group.key] ?? []).includes(option.id)}
            onClick={() => select(group, option.id)}>
            <span className={styles.optionName} title={option.name}>{option.name}</span>{' '}<b className={styles.count}>{option.count}</b>
          </button>
        ) : (
          <label key={option.id} className={option.count === 0 ? styles.zero : undefined}>
            <input type="checkbox"
              checked={(query.selections[group.key] ?? []).includes(option.id)}
              disabled={option.count === 0 && !(query.selections[group.key] ?? []).includes(option.id)}
              onChange={() => select(group, option.id)} />
            {group.key === 'participation' && (option.id === 'team' ? <Users size={16} /> : <User size={16} />)}
            <span className={styles.optionName} title={option.name}>{option.name}</span>{' '}<b className={styles.count}>{option.count}</b>
          </label>
        ))}
        {collapsed &&
          <button type="button" onClick={() => setExpandedGroups(new Set([...expandedGroups, group.key]))}>
            더 보기 <span className={styles.count}>{group.options.length - options.length}</span>
          </button>}
        </div>
      </fieldset>
    );
  }
  const conditions = [
    ...(query.search ? [{ id: 'search', label: `“${query.search}”`, ariaLabel: `검색어 ${query.search} 조건 해제` }] : []),
    ...[...categories, ...filters].flatMap((group) => (query.selections[group.key] ?? []).map((id) => ({
      id: `${group.key}:${id}`,
      label: group.options.find((option) => option.id === id)?.name ?? id,
      ariaLabel: `${group.label}: ${group.options.find((option) => option.id === id)?.name ?? id} 조건 해제`,
    }))),
  ];
  function remove(id: string) {
    const condition = conditions.find((item) => item.id === id);
    if (!condition) return;
    if (condition.id === 'search') {
      clearSearch();
      return;
    }
    const nextQuery = removeConditionById(query, condition.id);
    if (nextQuery) navigate(nextQuery);
  }
  function clearSearch() {
    setSearch('');
    navigate({ ...query, search: undefined });
  }
  function reset() {
    setSearch('');
    navigate({ selections: {}, page: 1, view: query.view });
  }
  function rememberPageNavigation(href: string) {
    sessionStorage.setItem('list-scroll-header', href);
  }
  function pageHref(page: number) {
    return `${pathname}${serializeListQuery({ ...query, page })}`;
  }
  if (!overall) return <p>아직 공개한 {area} 없습니다.</p>;
  return (
    <div className={styles.layout}>
      <ListRestoration />
      {categories.length > 0 && <CategoryPanel count={categories.reduce(
        (count, group) => count + (query.selections[group.key]?.length ?? 0), 0,
      )}>{categories.map((group) => groupControls(group))}</CategoryPanel>}
      <div className={styles.main}>
        <ControlBox query={search} onClearQuery={clearSearch} onQueryChange={(value) => {
          setSearch(value);
          navigate({ ...query, search: value.trim() || undefined });
        }} sortLabel={query.selections.series?.length ? '연재 순서' : sortLabel}
        sortOptions={query.selections.series?.length ? [] : Object.values(config.sorts)} onSort={(label) => {
          const key = Object.keys(config.sorts).find((item) => config.sorts[item] === label);
          navigate({ ...query, sort: key });
        }} filters={filters.map((group) => groupControls(group, true))} sortDisabled={Boolean(query.selections.series?.length)}
        filterCount={filters.reduce((count, group) => count + (query.selections[group.key]?.length ?? 0), 0)} />
      <div id="list-results-header"><ListHeader count={total} loading={pending} keepCountWhileLoading conditions={conditions}
          onRemove={remove} onReset={reset} legend={viewControl ?? legend ?? (area === '프로젝트가' ? <ul aria-label="참여 형태 범례">
            <li><IconText size="caption" icon={<Users aria-hidden="true" />}>팀</IconText></li>
            <li><IconText size="caption" icon={<User aria-hidden="true" />}>개인</IconText></li></ul> : undefined)} /></div>
        <LoadingContent loading={pending}>
          {total ? children : <EmptyState message={query.search ? `“${query.search}”에 맞는 기록이 없습니다` :
            '조건에 맞는 기록이 없습니다'} action={<button type="button" onClick={query.search ? clearSearch : reset}>
              {query.search ? '검색어 지우기' : '조건 모두 해제'}</button>} />}
        </LoadingContent>
        {ending.kind === 'more' && total > (query.page ?? 1) * ending.size && <button type="button" className={styles.more}
          onClick={() => navigate({ ...query, page: (query.page ?? 1) + 1 }, true)}>더 보기</button>}
        {ending.kind === 'pages' && ending.pageCount > 1 && <nav className={styles.pagination} aria-label="페이지">
          <div className={styles.widePages}>
            {(query.page ?? 1) === 1 ? <span aria-disabled="true" aria-label="이전 페이지"><ChevronLeft aria-hidden="true" /></span> :
              <Link href={pageHref((query.page ?? 1) - 1)} onNavigate={() => rememberPageNavigation(pageHref((query.page ?? 1) - 1))} aria-label="이전 페이지"><ChevronLeft aria-hidden="true" /></Link>}
            {pageNumbers(query.page ?? 1, ending.pageCount).map((number, index) => number === null ?
              <span className={styles.ellipsis} key={`ellipsis-${index}`} aria-hidden="true">…</span> :
              <Link key={number} href={pageHref(number)} onNavigate={() => rememberPageNavigation(pageHref(number))}
                aria-current={number === (query.page ?? 1) ? 'page' : undefined}><span className={`${styles.pageNumber}${number === (query.page ?? 1) ? ` ${selection.underlineTab}` : ''}`}>{number}</span></Link>)}
            {(query.page ?? 1) === ending.pageCount ? <span aria-disabled="true" aria-label="다음 페이지"><ChevronRight aria-hidden="true" /></span> :
              <Link href={pageHref((query.page ?? 1) + 1)} onNavigate={() => rememberPageNavigation(pageHref((query.page ?? 1) + 1))} aria-label="다음 페이지"><ChevronRight aria-hidden="true" /></Link>}
          </div>
          <div className={styles.narrowPages}>
            {(query.page ?? 1) === 1 ? <span aria-disabled="true" aria-label="이전 페이지"><ChevronLeft aria-hidden="true" /> 이전</span> :
              <Link href={pageHref((query.page ?? 1) - 1)} onNavigate={() => rememberPageNavigation(pageHref((query.page ?? 1) - 1))} aria-label="이전 페이지"><ChevronLeft aria-hidden="true" /> 이전</Link>}
            <span>{query.page ?? 1} / {ending.pageCount}</span>
            {(query.page ?? 1) === ending.pageCount ? <span aria-disabled="true" aria-label="다음 페이지">다음 <ChevronRight aria-hidden="true" /></span> :
              <Link href={pageHref((query.page ?? 1) + 1)} onNavigate={() => rememberPageNavigation(pageHref((query.page ?? 1) + 1))} aria-label="다음 페이지">다음 <ChevronRight aria-hidden="true" /></Link>}
          </div>
        </nav>}
      </div>
    </div>
  );
}

function pageNumbers(current: number, count: number): (number | null)[] {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  if (current <= 3) return [1, 2, 3, 4, null, count];
  if (current >= count - 2) return [1, null, count - 3, count - 2, count - 1, count];
  return [1, null, current - 1, current, current + 1, null, count];
}
