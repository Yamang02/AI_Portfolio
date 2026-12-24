import { Fragment } from 'react';
import type { ProfileLocale, ProfileSiteContent } from '../content/types';

interface LanguageSwitchProps {
  readonly languageNames: ProfileSiteContent['languageNames'];
  readonly locale: ProfileLocale;
}

export function LanguageSwitch({ languageNames, locale }: LanguageSwitchProps) {
  return (
    <>
      {(['ko', 'en'] as const).map(targetLocale => {
        const isCurrent = targetLocale === locale;
        const targetLabel = targetLocale === 'ko' ? 'KO' : 'EN';

        return (
          <Fragment key={targetLocale}>
            {targetLocale === 'en' && <span aria-hidden="true" className="hidden font-body text-xs text-on-surface-variant md:inline">/</span>}
            <a
              aria-current={isCurrent ? 'page' : undefined}
              aria-label={languageNames[targetLocale]}
              className={`${isCurrent ? 'hidden text-primary' : 'inline-flex text-on-surface-variant'} min-h-6 min-w-6 items-center justify-center whitespace-nowrap font-body text-xs transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:inline-flex md:min-h-0 md:min-w-0 md:text-base`}
              href={targetLocale === 'ko' ? '/' : '/en/'}
              lang={targetLocale}
            >
              {targetLabel}
            </a>
          </Fragment>
        );
      })}
    </>
  );
}
