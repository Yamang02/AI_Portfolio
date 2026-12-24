import { Fragment } from 'react';
import type { Ref } from 'react';
import type { ProfileIntroContent, ProfileSiteContent } from '../../content/types';
import { ExternalLinkIcon } from '../Icon';

function verbSeparator(index: number, count: number, regularSeparator: string, finalSeparator: string) {
  if (index === 0) {
    return ' ';
  }

  return index === count - 1 ? finalSeparator : regularSeparator;
}

export interface HeroIntroContent {
  readonly intro: ProfileIntroContent;
  readonly contactLabel: ProfileSiteContent['contact']['title'];
  readonly connect: ProfileSiteContent['connect'];
}

interface HeroIntroProps {
  readonly content: HeroIntroContent;
  readonly contactRef?: Ref<HTMLButtonElement>;
  readonly isFinal: boolean;
  readonly onOpenContact: () => void;
}

/**
 * Final Hero copy: name, the existing one-line tagline and the two main actions.
 * It stays in the markup during the opening so prerendered pages keep the text and
 * narrow screens keep its space; it is invisible and inert until the titles finish.
 */
export function HeroIntro({ content, contactRef, isFinal, onOpenContact }: HeroIntroProps) {
  const { intro, connect, contactLabel } = content;

  return (
    <div
      aria-hidden={isFinal ? undefined : true}
      className="hero-intro w-full max-w-[var(--hero-poster-size)] text-left opacity-0 invisible translate-y-3 transition-[opacity,translate,visibility] duration-700 ease-out data-[final=true]:visible data-[final=true]:translate-y-0 data-[final=true]:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none hero-wide:w-[min(28rem,calc(100vw-var(--hero-poster-size)-8rem))] hero-wide:max-w-none hero-wide:min-w-0 hero-wide:data-[final=false]:hidden hero-wide:starting:translate-y-3 hero-wide:starting:opacity-0"
      data-final={isFinal ? 'true' : 'false'}
      inert={!isFinal}
    >
      <p className="font-label text-[11px] uppercase tracking-[0.22em] text-outline sm:text-xs">
        {intro.roles.map(role => role.label).join(' · ')}
      </p>
      <h1 className="mt-3 font-headline text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.1] tracking-tight text-on-surface">
        {intro.name}
      </h1>
      <p className="mt-3 font-headline text-[clamp(1.0625rem,1.6vw,1.375rem)] leading-[1.6] text-on-surface-variant [word-break:keep-all]">
        {intro.taglineSubject}
        {intro.roles.map((role, index) => (
          <Fragment key={role.id}>
            {verbSeparator(index, intro.roles.length, intro.verbSeparator, intro.finalVerbSeparator)}
            {role.verb}
          </Fragment>
        ))}
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button
          className="inline-flex min-h-12 items-center justify-center bg-primary px-6 font-body text-sm font-semibold text-on-primary transition-colors duration-200 hover:bg-primary-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none sm:text-base"
          data-contact-entry
          onClick={onOpenContact}
          ref={contactRef}
          type="button"
        >
          {contactLabel}
        </button>
        <a
          aria-label={connect.portfolioActionLabel}
          className="group inline-flex min-h-12 items-center justify-center gap-2 border border-outline-variant px-6 font-body text-sm font-semibold text-on-surface transition-colors duration-200 hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none sm:text-base"
          href={connect.portfolioHref}
          rel="noreferrer"
          target="_blank"
        >
          {connect.portfolioLabel}
          <ExternalLinkIcon className="size-4 text-on-surface-variant transition-colors duration-200 group-hover:text-primary" />
        </a>
      </div>
    </div>
  );
}
