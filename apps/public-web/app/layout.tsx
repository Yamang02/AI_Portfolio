import '@fontsource-variable/pretendard/dynamic-subset.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@/shared/styles/global.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Header, Footer } from '@/widgets/shell';
import styles from '@/widgets/shell/shell.module.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://portfolio.yamang02.com'),
  title: { default: 'YamangLog', template: '%s | YamangLog' },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ko">
      <body className={styles.root}>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
