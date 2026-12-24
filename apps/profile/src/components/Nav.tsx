import { useEffect, useRef, useState } from 'react';
import type { ProfileLocale, ProfileSiteContent } from '../content/types';
import { useScrollSpy } from '../hooks/useScrollSpy';
import { ContactIconButton } from './ContactIconButton';
import { LanguageSwitch } from './LanguageSwitch';

interface NavProps {
  readonly content: ProfileSiteContent;
  readonly locale: ProfileLocale;
  readonly onOpenContact: () => void;
  /** True while the Hero is on screen: the bar is moved away and taken out of focus, pointer and AT reach. */
  readonly isHidden?: boolean;
  /** Called when the bar hides while focus is inside it, so focus can move to a visible control. */
  readonly onFocusLost?: () => void;
}

export function Nav({ content, locale, onOpenContact, isHidden = false, onFocusLost }: NavProps) {
  const navRef = useRef<HTMLElement>(null);
  const hasFocusRef = useRef(false);
  const [logoText, setLogoText] = useState(content.logoTexts[0] ?? { text: '', compactText: '' });
  const [isLogoVisible, setIsLogoVisible] = useState(true);
  const activeSection = useScrollSpy(content.navigation);

  useEffect(() => {
    let logoIndex = 0;
    let fadeTimeout: number | undefined;
    const intervalId = window.setInterval(() => {
      setIsLogoVisible(false);
      fadeTimeout = window.setTimeout(() => {
        logoIndex = (logoIndex + 1) % content.logoTexts.length;
        setLogoText(content.logoTexts[logoIndex] ?? { text: '', compactText: '' });
        setIsLogoVisible(true);
      }, 400);
    }, 3000);

    return () => {
      window.clearInterval(intervalId);
      if (fadeTimeout !== undefined) {
        window.clearTimeout(fadeTimeout);
      }
    };
  }, [content.logoTexts]);

  useEffect(() => {
    const nav = navRef.current;

    if (!isHidden || !nav) {
      return;
    }

    // A control can be blurred by `inert` before this effect runs, leaving focus on <body>.
    const active = document.activeElement;
    const isFocusInside = active !== null && nav.contains(active);
    const wasBlurredByHiding = hasFocusRef.current && (active === null || active === document.body);

    if (isFocusInside || wasBlurredByHiding) {
      hasFocusRef.current = false;
      onFocusLost?.();
    }
  }, [isHidden, onFocusLost]);

  return (
    <nav
      className={`${isHidden ? 'pointer-events-none -translate-y-full opacity-0' : 'translate-y-0 opacity-100'} fixed top-0 z-50 w-full bg-surface/80 transition-all duration-300 motion-reduce:transition-none dark:bg-inverse-surface/80 backdrop-blur-xl`}
      data-hidden={isHidden ? 'true' : 'false'}
      data-locale={locale}
      inert={isHidden}
      onBlur={event => {
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) {
          hasFocusRef.current = false;
        }
      }}
      onFocus={() => {
        hasFocusRef.current = true;
      }}
      ref={navRef}
    >
      <div className="mx-auto grid h-[var(--profile-nav-height)] w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2 border-b border-outline-variant/20 px-3 md:gap-0 md:px-8">
        <div className="flex min-w-0 items-center">
          <span
            className="block truncate text-on-surface tracking-tighter dark:text-surface-bright font-headline text-base font-bold leading-[1.5] sm:text-lg md:text-xl"
            data-has-compact={logoText.compactText ? 'true' : undefined}
            id="logo-text"
            style={{ opacity: isLogoVisible ? 1 : 0, transition: 'opacity 0.4s ease' }}
          >
            <span className="profile-logo-full">{logoText.text}</span>
            {logoText.compactText && <span className="profile-logo-compact">{logoText.compactText}</span>}
          </span>
        </div>
        <div className="profile-nav-links flex items-stretch space-x-3 sm:space-x-4 md:space-x-12">
          {content.navigation.map(({ href, label }) => {
            const isActive = href.slice(1) === activeSection;
            const activeClass = isActive ? 'text-primary' : 'text-on-surface-variant';

            return (
              <a
                className={`${activeClass} relative flex items-center whitespace-nowrap font-body text-xs transition-colors duration-300 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm md:text-base`}
                href={href}
                key={href}
              >
                {label}
                {isActive && <span aria-hidden="true" className="absolute inset-x-0 bottom-[13px] h-px bg-primary" />}
              </a>
            );
          })}
        </div>
        <div className="flex items-center justify-end gap-1">
          <LanguageSwitch languageNames={content.languageNames} locale={locale} />
          <ContactIconButton label={content.contact.title} onClick={onOpenContact} />
        </div>
      </div>
    </nav>
  );
}
