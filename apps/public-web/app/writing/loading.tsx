import { ListLayout, WritingListSkeleton } from '@/shared/ui';

export default function Loading() {
  return <ListLayout title={<h1>글</h1>}><WritingListSkeleton /></ListLayout>;
}
