import type { ReactNode } from 'react';

export default function Layout({ children, modal }: Readonly<{ children: ReactNode; modal: ReactNode }>) {
  return <>{children}{modal}</>;
}
