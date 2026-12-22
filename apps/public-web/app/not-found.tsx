import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: '찾을 수 없음', robots: { index: false, follow: false } };
import { MotionTitle } from '@/features/jamo-motion';
import { SmallLayout } from '@/shared/ui';
import styles from './not-found.module.css';

export default function NotFound() {
  return <main className={styles.page}><SmallLayout>
    <MotionTitle title="찾는 기록이 없습니다" notFound />
    <nav aria-label="다른 페이지">
      <Link href="/resume">이력</Link>
      <Link href="/projects">프로젝트</Link>
      <Link href="/teaching">교육</Link>
      <Link href="/writing">글</Link>
    </nav>
  </SmallLayout></main>;
}
