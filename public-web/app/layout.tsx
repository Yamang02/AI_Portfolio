import '@fontsource-variable/pretendard/dynamic-subset.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@/shared/styles/global.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Header, Footer } from '@/widgets/shell';

export const metadata: Metadata = {
  title: 'Portfolio',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
