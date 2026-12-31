import type { CSSProperties, ReactNode } from 'react';
import styles from './skeleton.module.css';

function Bar({ width, height, className }: Readonly<{ width?: string; height?: number; className?: string }>) {
  const style: CSSProperties = {};
  if (width) style.width = width;
  if (height) style.height = height;
  return <div aria-hidden="true" className={`${styles.bar} ${className ?? ''}`} style={style} />;
}

function Root({ children, className }: Readonly<{ children: ReactNode; className?: string }>) {
  return (
    <div role="status" aria-label="불러오는 중" aria-busy="true" className={`${styles.root} ${className ?? ''}`}>
      {children}
    </div>
  );
}

function Controls() {
  return (
    <div className={styles.controls}>
      <div className={styles.controlRow}>
        <Bar className={styles.search} height={44} />
        <Bar width="44px" height={44} />
        <Bar width="44px" height={44} />
      </div>
      <div className={styles.listHeader}>
        <Bar width="72px" height={28} />
      </div>
    </div>
  );
}

function ProjectCard() {
  return (
    <div className={styles.card}>
      <Bar className={styles.cardThumb} />
      <div className={styles.cardText}>
        <Bar width="42%" height={12} />
        <Bar width="88%" height={16} />
        <Bar width="64%" height={16} />
        <div className={styles.cardSummary}>
          <Bar height={14} />
          <Bar height={14} />
          <Bar width="72%" height={14} />
        </div>
        <Bar width="52%" height={12} className={styles.cardTech} />
      </div>
    </div>
  );
}

function ProjectGrid() {
  return (
    <div className={styles.cardGrid}>
      {Array.from({ length: 6 }, (_, i) => <ProjectCard key={i} />)}
    </div>
  );
}

export function ProjectListSkeleton() {
  return (
    <Root className={`${styles.stack} ${styles.bandOffset}`}>
      <section className={styles.section}>
        <h2>주요 프로젝트</h2>
        <div className={styles.cardGrid}>
          {Array.from({ length: 3 }, (_, i) => <ProjectCard key={i} />)}
        </div>
      </section>
      <div className={styles.allHeader}>
        <h2>전체 프로젝트</h2>
      </div>
      <Controls />
      <ProjectGrid />
    </Root>
  );
}

export function WritingListSkeleton() {
  return (
    <Root className={styles.stack}>
      <Controls />
      <div>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={styles.writingRow}>
            <Bar className={styles.writingThumb} />
            <div className={styles.writingText}>
              <Bar width="34%" height={12} />
              <Bar width={`${82 - i * 8}%`} height={18} />
              <Bar height={14} />
              <Bar width="68%" height={14} />
            </div>
          </div>
        ))}
      </div>
    </Root>
  );
}

export function TeachingListSkeleton() {
  return (
    <Root className={`${styles.stack} ${styles.bandOffset}`}>
      <div className={styles.band}>
        <div className={styles.bandCells}>
          {Array.from({ length: 4 }, (_, i) => <Bar key={i} width="84px" height={30} />)}
        </div>
        <Bar width="46%" height={14} />
      </div>
      <Controls />
      <div>
        <Bar width="64px" height={33} className={styles.yearHeader} />
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className={styles.teachingRow}>
            <div className={styles.teachingText}>
              <Bar width={`${76 - i * 7}%`} height={16} />
              <Bar width="44%" height={14} className={styles.teachingOrg} />
            </div>
            <Bar width="92px" height={14} className={styles.teachingPeriod} />
          </div>
        ))}
      </div>
    </Root>
  );
}

export function DetailSkeleton() {
  return (
    <main className={styles.page}>
      <Root className={styles.detail}>
        <div className={styles.detailTitleRow}>
          <Bar width="60%" height={38} className={styles.detailTitle} />
        </div>
        <Bar width="40%" height={14} className={styles.detailMeta} />
        <div className={styles.detailBody}>
          <Bar height={16} />
          <Bar height={16} />
          <Bar width="92%" height={16} />
          <Bar width="64%" height={16} />
          <Bar height={16} className={styles.detailParagraph} />
          <Bar height={16} />
          <Bar width="78%" height={16} />
        </div>
      </Root>
    </main>
  );
}

export function ResumeSkeleton() {
  return (
    <main className={styles.page}>
      <Root className={styles.resume}>
        <div className={styles.profile}>
          <Bar width="80px" height={80} className={styles.avatar} />
          <Bar width="120px" height={24} />
          <Bar width="180px" height={14} />
          <Bar width="280px" height={16} />
          <Bar width="220px" height={14} />
        </div>
        <div className={styles.resumeNav}>
          {Array.from({ length: 4 }, (_, i) => <Bar key={i} width="72px" height={16} />)}
        </div>
        <section className={styles.section}>
          <Bar width="96px" height={33} />
          <div>
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className={styles.resumeRow}>
                <Bar width="150px" height={14} />
                <Bar width={`${72 - i * 8}%`} height={16} />
                <Bar width="96px" height={14} className={styles.resumeMeta} />
              </div>
            ))}
          </div>
        </section>
      </Root>
    </main>
  );
}
