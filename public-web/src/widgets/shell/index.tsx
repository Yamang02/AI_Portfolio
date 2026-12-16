'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
          <Link href="/resume">Portfolio</Link>
          <a href="https://www.yamang02.com/">프로필 ↗</a>
        </div>
        <nav className={styles.nav} aria-label="주 메뉴">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className={styles.footer}>
      © Portfolio <a href="https://github.com/Yamang02">GitHub ↗</a>{' '}
      <a href="mailto:ljj0210@gmail.com">이메일</a>
    </footer>
  );
}
