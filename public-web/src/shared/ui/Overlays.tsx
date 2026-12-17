'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { createFocusTrap } from 'focus-trap';
import { IconButton } from './InteractivePrimitives';
import styles from './overlays.module.css';

type DialogProps = Readonly<{
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  kind?: 'modal' | 'sheet' | 'panel';
}>;

export function Dialog({ open, onClose, label, children, kind = 'modal' }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    dialog.showModal();
    const trap = createFocusTrap(dialog, {
      escapeDeactivates: false,
      allowOutsideClick: true,
      initialFocus: () => dialog.querySelector<HTMLElement>('button[aria-label$="닫기"]') ?? dialog,
      fallbackFocus: dialog,
    });
    trap.activate();
    return () => {
      trap.deactivate();
      if (dialog.open) dialog.close();
    };
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`${styles.dialog} ${styles[kind]}`}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const outside = event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom;
        if (outside) onClose();
      }}
    >
      {children}
    </dialog>
  );
}

type ModalProps = Readonly<{
  open: boolean;
  onClose: () => void;
  label: string;
  title: string;
  meta?: ReactNode;
  children: ReactNode;
}>;

export function Modal({ open, onClose, label, title, meta, children }: ModalProps) {
  return (
    <Dialog open={open} onClose={onClose} label={title}>
      <div className={styles.modalLabel}>
        <span>{label}</span>
        <IconButton label="닫기" onClick={onClose}><X /></IconButton>
      </div>
      <div className={styles.modalHeader}>
        <h2>{title}</h2>
        {meta}
      </div>
      <div className={styles.modalBody}>{children}</div>
    </Dialog>
  );
}

export function ModalSection({ title, children }: Readonly<{ title: string; children: ReactNode }>) {
  return <section><h3 className={styles.sectionTitle}>{title}</h3>{children}</section>;
}

export function ModalRows({ children }: Readonly<{ children: ReactNode }>) {
  return <div className={styles.rows}>{children}</div>;
}
