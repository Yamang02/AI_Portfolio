'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useOptimistic, useState, useTransition, type ReactNode } from 'react';
import { User, Users } from 'lucide-react';
import { CategoryPanel, ControlBox, EmptyState, ListHeader, LoadingContent } from '@/shared/ui';
import type { CategoryCount } from '@/entities/common';
import { serializeListQuery, type ListQuery, type QueryConfig } from './query';
import { ListRestoration } from './restoration';
import styles from './list.module.css';

type Group = Readonly<{ key: string; label: string; options: readonly CategoryCount[]; single?: boolean }>;
type Props = Readonly<{
  query: ListQuery;
  config: QueryConfig;
  categories: readonly Group[];
  filters: readonly Group[];
  total: number;
  overall: number;
  area: string;
  children: ReactNode;
}>;

export function ListControls({ query: serverQuery,
  config,
  categories,
  filters,
  total,
  overall,
  area,
  children }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setOptimisticQuery] = useOptimistic(serverQuery);
  const [search, setSearch] = useState(query.search ?? '');
  const [visibleSeries, setVisibleSeries] = useState(false);
  useEffect(() => {
    const update = () => setSearch(new URLSearchParams(window.location.search).get('search') ?? '');
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  const sortKey = query.sort ?? Object.keys(config.sorts)[0] ?? '';
  const sortLabel = config.sorts[sortKey] ?? '';
  function navigate(next: ListQuery, keepPage = false) {
    const nextQuery = keepPage ? next : { ...next, page: 1 };
    startTransition(() => {
      setOptimisticQuery(nextQuery);
      router.push(`${window.location.pathname}${serializeListQuery(nextQuery)}`, { scroll: false });
    });
  }
  function select(group: Group, id: string) {
    const current = query.selections[group.key] ?? [];
    const selected = group.single ? (current.includes(id) ? [] : [id]) :
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id];
    navigate({ ...query, selections: { ...query.selections, [group.key]: selected } });
  }
  function groupControls(group: Group, isFilter = false) {
    const options = group.key === 'series' && !visibleSeries ? group.options.slice(0, 5) : group.options;
    return (
      <fieldset key={group.key} className={`${styles.group} ${isFilter ? styles.filterGroup : ''}`}>
        <legend><span>{group.label}</span>{!group.single && (query.selections[group.key]?.length ?? 0) > 0 &&
          <button type="button" aria-label={`${group.label} 선택 지우기`} onClick={() => navigate({ ...query, selections: {
            ...query.selections, [group.key]: [],
          } })}>지우기</button>}</legend>
        <div className={`${styles.options} ${group.single ? styles.singleOptions : ''} ${group.key === 'year' && options.length > 6 ? styles.longOptions : ''}`}>
        {group.single && <button type="button" className={styles.singleOption} aria-pressed={(query.selections[group.key]?.length ?? 0) === 0} onClick={() => navigate({ ...query, selections: {
          ...query.selections, [group.key]: [],
        } })}><span>전체</span></button>}
        {options.map((option) => group.single ? (
          <button type="button" key={option.id} className={`${styles.singleOption} ${option.count === 0 ? styles.zero : ''}`}
            aria-pressed={(query.selections[group.key] ?? []).includes(option.id)}
            disabled={option.count === 0 && !(query.selections[group.key] ?? []).includes(option.id)}
            onClick={() => select(group, option.id)}>
            <span>{option.name}</span>{' '}<b className={styles.count}>{option.count}</b>
          </button>
        ) : (
          <label key={option.id} className={option.count === 0 ? styles.zero : undefined}>
            <input type="checkbox"
              checked={(query.selections[group.key] ?? []).includes(option.id)}
              disabled={option.count === 0 && !(query.selections[group.key] ?? []).includes(option.id)}
              onChange={() => select(group, option.id)} />
            {group.key === 'participation' && (option.id === 'team' ? <Users size={16} /> : <User size={16} />)}
            <span>{option.name}</span>{' '}<b className={styles.count}>{option.count}</b>
          </label>
        ))}
        {group.key === 'series' && group.options.length > 5 && !visibleSeries &&
          <button type="button" onClick={() => setVisibleSeries(true)}>더 보기</button>}
        </div>
      </fieldset>
    );
  }
  const conditions = [
    ...(query.search ? [{ id: 'search', label: query.search }] : []),
    ...[...categories, ...filters].flatMap((group) => (query.selections[group.key] ?? []).map((id) => ({
      id: `${group.key}:${id}`,
        label: `${group.label}: ${group.options.find((option) => option.id === id)?.name ?? id}`,
    }))),
  ];
  function remove(label: string) {
    const condition = conditions.find((item) => item.label === label);
    if (!condition) return;
    if (condition.id === 'search') {
      setSearch('');
      navigate({ ...query, search: undefined });
      return;
    }
    const [key, ...rest] = condition.id.split(':');
    if (key) navigate({ ...query, selections: {
      ...query.selections, [key]: (query.selections[key] ?? []).filter((value) => value !== rest.join(':')),
    } });
  }
  function reset() {
    setSearch('');
    navigate({ selections: {}, page: 1 });
  }
  if (!overall) return <p>아직 공개한 {area} 없습니다.</p>;
  return (
    <div className={styles.layout}>
      <ListRestoration />
      {categories.length > 0 && <CategoryPanel count={categories.reduce(
        (count, group) => count + (query.selections[group.key]?.length ?? 0), 0,
      )}>{categories.map((group) => groupControls(group))}</CategoryPanel>}
      <div className={styles.main}>
        <ControlBox query={search} onQueryChange={(value) => {
          setSearch(value);
          navigate({ ...query, search: value.trim() || undefined });
        }} sortLabel={query.selections.series?.length ? '연재 순서' : sortLabel}
        sortOptions={query.selections.series?.length ? [] : Object.values(config.sorts)} onSort={(label) => {
          const key = Object.keys(config.sorts).find((item) => config.sorts[item] === label);
          navigate({ ...query, sort: key });
        }} filters={filters.map((group) => groupControls(group, true))} sortDisabled={Boolean(query.selections.series?.length)}
        filterCount={filters.reduce((count, group) => count + (query.selections[group.key]?.length ?? 0), 0)} />
        <ListHeader count={total} loading={pending} conditions={conditions.map((item) => item.label)}
          onRemove={remove} onReset={reset} legend={area === '프로젝트가' ? <ul aria-label="참여 형태 범례">
            <li><Users size={16} />팀</li><li><User size={16} />개인</li></ul> : undefined} />
        <LoadingContent loading={pending}>
          {total ? children : <EmptyState message={query.search ? `“${query.search}”에 맞는 기록이 없습니다` :
            '조건에 맞는 기록이 없습니다'} action={<button type="button" onClick={query.search ? () => {
              setSearch(''); navigate({ ...query, search: undefined });
            } : reset}>{query.search ? '검색어 지우기' : '조건 모두 해제'}</button>} />}
        </LoadingContent>
        {total > (query.page ?? 1) * 12 && <button type="button" className={styles.more}
          onClick={() => navigate({ ...query, page: (query.page ?? 1) + 1 }, true)}>더 보기</button>}
      </div>
    </div>
  );
}
