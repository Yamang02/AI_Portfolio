import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import styles from './chevron.module.css';

const icons = { left: ChevronLeft, right: ChevronRight, down: ChevronDown, up: ChevronUp };

/** One chevron for back links, row links and disclosure rows: the same size, stroke and color everywhere. */
export function Chevron({ direction, className }: Readonly<{ direction: keyof typeof icons; className?: string }>) {
  const Icon = icons[direction];
  return <Icon className={className ? `${styles.chevron} ${className}` : styles.chevron} size={18} strokeWidth={2} aria-hidden="true" />;
}
