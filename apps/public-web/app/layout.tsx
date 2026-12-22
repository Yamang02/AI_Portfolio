import '@fontsource-variable/pretendard/dynamic-subset.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@/shared/styles/global.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Header, Footer } from '@/widgets/shell';
import { Analytics } from '@/shared/analytics';
import { SITE_DESCRIPTION, SITE_INDEXABLE, SITE_NAME, SITE_ORIGIN } from '@/shared/seo';
import styles from '@/widgets/shell/shell.module.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { siteName: SITE_NAME, locale: 'ko_KR', type: 'website' },
  twitter: { card: 'summary_large_image' },
  robots: SITE_INDEXABLE ? { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } } : { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ko">
      <body className={styles.root}>
        <Header />
        {children}
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
