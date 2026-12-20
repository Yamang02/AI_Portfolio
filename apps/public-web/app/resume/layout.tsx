import type { ReactNode } from 'react';

export default function ResumeLayout({ children, modal }: Readonly<{ children: ReactNode; modal: ReactNode }>) {
  return <>{children}{modal}</>;
}
