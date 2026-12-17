'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import styles from './shell.module.css';

const links = [
  { href: '/resume', label: '이력' },
  { href: '/projects', label: '프로젝트' },
  { href: '/teaching', label: '교육' },
  { href: '/writing', label: '글' },
] as const;

export function Header() {
  const pathname = usePathname();
  const brandLogRef = useRef<HTMLSpanElement>(null);
  function animateBrandLog() {
    const brandLog = brandLogRef.current;
    if (!brandLog || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    brandLog.getAnimations().forEach((animation) => animation.cancel());
    brandLog.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(1.15)', offset: 0.5 }, { transform: 'scaleX(1)' }], {
      duration: 400,
      iterations: 1,
      easing: 'ease-in-out',
    });
  }
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <Link href="/resume" aria-label="야망록" className={styles.brandName} onMouseEnter={animateBrandLog} onFocus={animateBrandLog}>
            <span className={styles.brandAmbition} aria-hidden="true">야망</span>
            <span className={styles.brandLog} ref={brandLogRef} aria-hidden="true">록</span>
          </Link>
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
      © 2026 야망솔루션 · 대표 이정준 · 사업자등록번호 882-30-01752 · 정보통신업 · 컴퓨터 프로그래밍 서비스업
    </footer>
  );
}
