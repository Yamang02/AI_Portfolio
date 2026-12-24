import type { Ref } from 'react';
import { AnimatedMailIcon } from './Icon';

interface ContactIconButtonProps {
  readonly buttonRef?: Ref<HTMLButtonElement>;
  readonly label: string;
  readonly onClick: () => void;
}

export function ContactIconButton({ buttonRef, label, onClick }: ContactIconButtonProps) {
  return (
    <div className="group relative">
      <button
        aria-label={label}
        className="ghost-icon-button text-on-surface-variant transition-colors duration-300 hover:bg-surface-container-high hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:text-surface-bright dark:hover:bg-inverse-surface"
        data-contact-entry
        onClick={onClick}
        ref={buttonRef}
        type="button"
      >
        <AnimatedMailIcon className="size-5" />
      </button>
      <span aria-hidden="true" className="pointer-events-none absolute right-0 top-full mt-2 whitespace-nowrap bg-inverse-surface px-3 py-1.5 font-label text-xs text-inverse-on-surface opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        {label}
      </span>
    </div>
  );
}
