'use client';

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import styles from './ui.module.css';

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'title'> & Readonly<{
  label: string;
  children: ReactNode;
  active?: boolean;
  size?: 'small' | 'default';
}>;

export function IconButton({ label, children, active, size = 'default', ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      {...props}
      title={label}
      aria-label={label}
      data-active={active}
      data-size={size}
      className={styles.iconButton}
    >
      {children}
    </button>
  );
}

export function RemovableChip({ label, ariaLabel, onRemove }: Readonly<{ label: string; ariaLabel: string; onRemove: () => void }>) {
  return (
    <button type="button" className={styles.selectedChip} onClick={onRemove} aria-label={ariaLabel}>
      {label} ×
    </button>
  );
}

export function Checkbox({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & Readonly<{ label: string }>) {
  return <label className={styles.checkbox}><input {...props} type="checkbox" />{label}</label>;
}
