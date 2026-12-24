import { Fragment } from 'react';
import type { Ref } from 'react';
import type { ProfileIntroContent, ProfileIntroRole, ProfileOpening, ProfileSiteContent } from '../../content/types';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { RANSOM_FRAME_COUNT, useRansomCycle } from '../../hooks/useRansomCycle';
import { ExternalLinkIcon } from '../Icon';

function verbSeparator(index: number, count: number, regularSeparator: string, finalSeparator: string) {
  if (index === 0) {
    return ' ';
  }

  return index === count - 1 ? finalSeparator : regularSeparator;
}

/**
 * Korean words are all the same length and "합니다" follows them, so the slot keeps the width of
 * the longest word and nothing after it moves. English has nothing after the word, so it fits.
 */
function ransomSlotWidth(roles: readonly ProfileIntroRole[], textAfter: string) {
  if (textAfter.length === 0) {
    return undefined;
  }

  const longest = Math.max(...roles.map(role => Array.from(role.heroWord).length));

  // Paper patch: 0.9em glyphs plus 0.36em padding on each side, the
  // padding itself set in the paper's 0.9em font size (0.36 * 0.9 * 2).
  return `${(longest * 0.9 + 0.65).toFixed(2)}em`;
}

export interface HeroIntroContent {
  readonly intro: ProfileIntroContent;
  readonly opening: Pick<ProfileOpening, 'replayLabel'>;
  readonly contactLabel: ProfileSiteContent['contact']['title'];
  readonly connect: ProfileSiteContent['connect'];
}

interface HeroIntroProps {
  readonly content: HeroIntroContent;
  readonly contactRef?: Ref<HTMLButtonElement>;
  readonly replayRef?: Ref<HTMLButtonElement>;
  readonly isFinal: boolean;
  readonly canReplay: boolean;
  readonly onOpenContact: () => void;
  readonly onReplay: () => void;
}

/**
 * Final Hero copy: a fixed greeting, the ransom-note sentence whose one word changes like cut
 * paper, the two main actions and the opening controls. It stays in the markup during the
 * opening so prerendered pages keep the text; it is invisible and inert until the titles finish.
 */
export function HeroIntro({ content, contactRef, replayRef, isFinal, canReplay, onOpenContact, onReplay }: HeroIntroProps) {
  const { intro, opening, connect, contactLabel } = content;
  const prefersReducedMotion = usePrefersReducedMotion();
  const cycle = useRansomCycle({ wordCount: intro.roles.length, isActive: isFinal, prefersReducedMotion });
  const role = intro.roles[cycle.index];
  const slotWidth = ransomSlotWidth(intro.roles, intro.heroSentenceAfter);

  return (
    <div
      aria-hidden={isFinal ? undefined : true}
      className="hero-intro w-full max-w-[var(--hero-poster-size)] text-left opacity-0 invisible translate-y-3 transition-[opacity,translate,visibility] duration-700 ease-out data-[final=true]:visible data-[final=true]:translate-y-0 data-[final=true]:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none hero-wide:h-[var(--hero-poster-size)] hero-wide:w-[min(32rem,calc(100vw-var(--hero-poster-size)-8rem))] hero-wide:max-w-none hero-wide:min-w-0 hero-wide:data-[final=false]:hidden hero-wide:starting:translate-y-3 hero-wide:starting:opacity-0"
      data-final={isFinal ? 'true' : 'false'}
      inert={!isFinal}
    >
      <div className="hero-copy">
        <h1 className="hero-greeting font-headline font-normal text-on-surface-variant">
          {intro.heroGreetingBefore}
          <strong className="font-bold text-on-surface">{intro.name}</strong>
          {intro.heroGreetingAfter}
        </h1>
        <p className="hero-line font-headline font-bold text-on-surface">
          <span className="sr-only">
            {intro.taglineSubject}
            {intro.roles.map((item, index) => (
              <Fragment key={item.id}>
                {verbSeparator(index, intro.roles.length, intro.verbSeparator, intro.finalVerbSeparator)}
                {item.verb}
              </Fragment>
            ))}
          </span>
          <span aria-hidden="true">
            {intro.taglineSubject}
            {' '}
            <span className="hero-ransom-slot" style={slotWidth ? { width: slotWidth } : undefined}>
              <span
                className="hero-ransom-word"
                data-frame={cycle.frame < RANSOM_FRAME_COUNT ? cycle.frame : undefined}
                data-role={role.id}
              >
                <span className="hero-ransom-paper">{role.heroWord}</span>
              </span>
            </span>
            {intro.heroSentenceAfter}
          </span>
        </p>
        <div className="hero-actions">
          <div className="flex flex-wrap items-center gap-3">
            <button
              className="inline-flex min-h-13 items-center justify-center bg-primary px-8 font-body text-base font-semibold tracking-[0.02em] text-on-primary transition-colors duration-200 hover:bg-primary-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
              data-contact-entry
              onClick={onOpenContact}
              ref={contactRef}
              type="button"
            >
              {contactLabel}
            </button>
            <a
              aria-label={connect.portfolioActionLabel}
              className="group inline-flex min-h-13 items-center justify-center gap-2 border border-outline-variant px-6 font-body text-base font-semibold tracking-[0.02em] text-on-surface transition-colors duration-200 hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
              href={connect.portfolioHref}
              rel="noreferrer"
              target="_blank"
            >
              {connect.portfolioLabel}
              <ExternalLinkIcon className="size-3.5 text-on-surface-variant transition-colors duration-200 group-hover:text-primary" />
            </a>
          </div>
          <div className="-ml-[9px] mt-4 flex items-center">
            <button
              aria-disabled={!canReplay}
              aria-label={opening.replayLabel}
              className="hero-control-button"
              onClick={canReplay ? onReplay : undefined}
              ref={replayRef}
              title={opening.replayLabel}
              type="button"
            >
              <svg aria-hidden="true" className="block size-[18px]" fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5" />
                <path d="M3.5 3.5V8.5h5" />
              </svg>
            </button>
            <button
              aria-label={cycle.isPaused ? intro.playLabel : intro.pauseLabel}
              className="hero-control-button"
              onClick={cycle.togglePause}
              title={cycle.isPaused ? intro.playLabel : intro.pauseLabel}
              type="button"
            >
              {cycle.isPaused
                ? (
                  <svg aria-hidden="true" className="block size-[18px]" fill="currentColor" focusable="false" viewBox="0 0 24 24">
                    <path d="M8.5 5.5v13l10-6.5z" />
                  </svg>
                )
                : (
                  <svg aria-hidden="true" className="block size-[18px]" fill="currentColor" focusable="false" viewBox="0 0 24 24">
                    <path d="M7 5.5h3.5v13H7zm6.5 0H17v13h-3.5z" />
                  </svg>
                )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
