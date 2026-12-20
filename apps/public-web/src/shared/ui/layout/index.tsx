"use client";

import { useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './layout.module.css';

type Slots = Readonly<{ children: ReactNode }>;
type ListLayoutProps = Slots & Readonly<{
  title: ReactNode;
  band?: ReactNode;
  controls?: ReactNode;
  listHeader?: ReactNode;
}>;

export function ListLayout({ title, band, controls, listHeader, children }: ListLayoutProps) {
  return (
    <main className={styles.page}>
      <div className={styles.list}>
        <div>{title}</div>
        {band}
        {controls}
        <div className={styles.listBody}>
          {listHeader}
          {children}
        </div>
      </div>
    </main>
  );
}

export function DetailLayout({ back, header, info, children }: Slots & Readonly<{ back: ReactNode; header: ReactNode; info?: ReactNode }>) {
  const titleRef = useRef<HTMLDivElement>(null);
  const [titleVisible, setTitleVisible] = useState(true);
  const [title, setTitle] = useState('');
  useEffect(() => {
    const heading = titleRef.current?.querySelector('h1');
    if (!heading) return;
    setTitle(heading.textContent ?? '');
    const observer = new IntersectionObserver(([entry]) => setTitleVisible(entry?.isIntersecting ?? true));
    observer.observe(heading);
    return () => observer.disconnect();
  }, []);
  return (
    <main className={styles.page} data-detail-title-visible={String(titleVisible)}>
      <div className={`${styles.detail} ${styles.detailPage}`}>
        <div className={styles.backBar} hidden={titleVisible}>
          {back}
          <span className={styles.stickyTitle}>{title}</span>
        </div>
        <div className={styles.detailGrid}>
          <div className={styles.detailintro} ref={titleRef}>{header}</div>
          {info && <aside className={styles.detailInfo}>{info}</aside>}
          <div className={styles.detailsections}>{children}</div>
        </div>
      </div>
    </main>
  );
}

/**
 * Detail title with the back link beside it. `eyebrow` is a line above the title (a post's series).
 * On narrow screens `narrowBack` moves the back link onto that line, so the title gets the full width.
 */
export function DetailTitle({ back, narrowBack, eyebrow, children }: Slots & Readonly<{ back: ReactNode; narrowBack?: ReactNode; eyebrow?: ReactNode }>) {
  const row = <div className={`${styles.titleRow} ${narrowBack ? styles.titleRowNarrowBack : ''}`}><span className={styles.titleBack}>{back}</span>{children}</div>;
  if (!eyebrow && !narrowBack) return row;
  return <div className={styles.titleBlock}>
    <div className={`${styles.eyebrow} ${eyebrow ? '' : styles.eyebrowNarrowOnly}`}>
      {narrowBack && <span className={styles.eyebrowBack}>{narrowBack}</span>}
      {eyebrow && <div className={styles.eyebrowContent}>{eyebrow}</div>}
    </div>
    {row}
  </div>;
}

export function ResumeLayout({
  header, navigation, children,
}: Slots & Readonly<{ header: ReactNode; navigation: ReactNode }>) {
  return (
    <main className={styles.page}>
      <div className={styles.detail}>
        <div className={styles.intro}>{header}{navigation}</div>
        <div className={styles.sections}>{children}</div>
      </div>
    </main>
  );
}

export function SmallLayout({ children }: Slots) {
  return <div className={styles.small}>{children}</div>;
}

export function SectionHeader({ children, action }: Slots & Readonly<{ action?: ReactNode }>) {
  return (
    <div className={styles.sectionHeader}>
      <h2>{children}</h2>
      {action}
    </div>
  );
}

export function Section({ id, title, action, children }: Slots & Readonly<{
  id?: string;
  title: ReactNode;
  action?: ReactNode;
}>) {
  return (
    <section id={id} className={styles.section}>
      <SectionHeader action={action}>{title}</SectionHeader>
      <div>{children}</div>
    </section>
  );
}
