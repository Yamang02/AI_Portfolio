import type { ProfileLocale, ProfileSiteContent } from '../content/types';

interface LanguageSwitchProps {
  readonly languageNames: ProfileSiteContent['languageNames'];
  readonly locale: ProfileLocale;
}

const LOCALE_CODES: Record<ProfileLocale, string> = { ko: 'KO', en: 'EN' };

/**
 * One control: a globe and the current language code, linking to the other language.
 * The visible code stays in the accessible name and the target language follows it.
 */
export function LanguageSwitch({ languageNames, locale }: LanguageSwitchProps) {
  const targetLocale: ProfileLocale = locale === 'ko' ? 'en' : 'ko';

  return (
    <a
      className="inline-flex h-10 shrink-0 items-center justify-center gap-[5px] rounded-full px-2.5 font-body text-[13px] font-semibold tracking-[0.04em] text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      href={targetLocale === 'ko' ? '/' : '/en/'}
      hrefLang={targetLocale}
      lang={targetLocale}
    >
      <svg aria-hidden="true" className="block size-[18px]" fill="none" focusable="false" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
      </svg>
      <span className="block -translate-y-[0.06em] leading-none" lang={locale}>{LOCALE_CODES[locale]}</span>
      <span className="sr-only">, {languageNames[targetLocale]}</span>
    </a>
  );
}
