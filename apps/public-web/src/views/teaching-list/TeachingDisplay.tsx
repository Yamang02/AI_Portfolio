import type { TeachingListItem } from '@/entities/teaching';
import { TeachingRows } from './TeachingRows';

export function TeachingDisplay({ items }: Readonly<{ items: readonly TeachingListItem[] }>) {
  return <TeachingRows items={items} />;
}
