'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import selection from '@/shared/ui/selection.module.css';
import styles from './shell.module.css';

const links = [
  { href: '/resume', label: '이력' },
  { href: '/projects', label: '프로젝트' },
  { href: '/teaching', label: '교육' },
  { href: '/writing', label: '글' },
] as const;

export function Header() {
  const pathname = usePathname();
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <Link href="/resume" aria-label="야망록" className={styles.brandName}>야망록</Link>
        </div>
        <nav className={styles.nav} aria-label="주 메뉴">
          {links.map(({ href, label }) => {
            const current = pathname === href || pathname.startsWith(`${href}/`);
            return <Link key={href} href={href} aria-current={current ? 'page' : undefined}>
              <span className={`${styles.navLabel}${current ? ` ${selection.underlineTab}` : ''}`}>{label}</span>
            </Link>;
          })}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className={styles.footer}>
      © 2026 야망솔루션 · 대표 이정준 · 사업자등록번호 882-30-01752 · 정보통신업 · 컴퓨터 프로그래밍 서비스업
    </footer>
  );
}
