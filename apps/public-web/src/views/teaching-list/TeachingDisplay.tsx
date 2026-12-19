'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { TeachingListItem } from '@/entities/teaching';
import { serializeListQuery, type ListQuery } from '@/features/list-query';
import { ViewSegment } from '@/shared/ui';
import { TeachingRows } from './TeachingRows';

export function TeachingViewControl({ query }: Readonly<{ query: ListQuery }>) {
  const router = useRouter();
  return <ViewSegment value={query.view === 'table' ? 'table' : 'list'} onChange={(value) => {
    const next = { ...query, view: value === 'table' ? 'table' as const : undefined };
    router.replace(`${window.location.pathname}${serializeListQuery(next)}`, { scroll: false });
  }} />;
}

export function TeachingDisplay({ items, query }: Readonly<{ items: readonly TeachingListItem[]; query: ListQuery }>) {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 639px)');
    const update = () => setNarrow(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return <TeachingRows items={items} view={query.view === 'table' && !narrow ? 'table' : 'list'} />;
}
