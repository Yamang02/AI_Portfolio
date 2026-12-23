"use client";

import Link from "next/link";

import { SmallLayout } from "@/shared/ui";
import styles from "./not-found.module.css";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className={styles.page}>
      <SmallLayout>
        <h1>요청을 처리하지 못했습니다</h1>
        <p>요청이 많거나 일시적인 문제가 있을 수 있습니다. 잠시 후 다시 시도해 주세요.</p>
        <nav aria-label="다른 페이지">
          <button type="button" onClick={reset}>다시 시도</button>
          <Link href="/">홈</Link>
          <Link href="/writing">글</Link>
        </nav>
      </SmallLayout>
    </main>
  );
}
