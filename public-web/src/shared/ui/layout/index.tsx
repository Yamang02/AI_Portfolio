import type { ReactNode } from 'react';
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

export function DetailLayout({ back, header, children }: Slots & Readonly<{ back: ReactNode; header: ReactNode }>) {
  return (
    <main className={styles.page}>
      <div className={styles.detail}>
        <div className={styles.intro}>{back}{header}</div>
        <div className={styles.sections}>{children}</div>
      </div>
    </main>
  );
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
