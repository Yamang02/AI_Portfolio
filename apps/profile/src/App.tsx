import { useCallback, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { getProfileContent } from './content';
import type { ProfileLocale } from './content/types';
import { ConnectSection } from './components/ConnectSection';
import { Footer } from './components/Footer';
import { HistorySection } from './components/history/HistorySection';
import { IntroSection } from './components/intro/IntroSection';
import { Nav } from './components/Nav';
import { OpeningScene } from './components/opening/OpeningScene';
import { useElementInViewport } from './hooks/useElementInViewport';
import './styles/index.css';

interface AppProps {
  readonly locale: ProfileLocale;
}

const HERO_ID = 'opening';

function isUsableFocusTarget(element: Element | null): element is HTMLElement {
  return element instanceof HTMLElement && element.isConnected && element.closest('[inert]') === null;
}

/** First contact control that can take focus now: the Hero's while it is on screen, otherwise the GNB's. */
function focusContactEntry() {
  const candidates = Array.from(document.querySelectorAll('[data-contact-entry]'));
  candidates.find(isUsableFocusTarget)?.focus({ preventScroll: true });
}

interface ContactModalState {
  readonly Component: typeof import('./components/ContactModal').ContactModal;
  readonly isOpen: boolean;
}

export function App({ locale }: AppProps) {
  const profileContent = getProfileContent(locale);
  const [contactModal, setContactModal] = useState<ContactModalState | null>(null);
  const contactReturnFocusRef = useRef<Element | null>(null);
  const isHeroVisible = useElementInViewport(HERO_ID);
  const openContact = useCallback(async () => {
    contactReturnFocusRef.current = document.activeElement;
    try {
      const { ContactModal: Component } = await import('./components/ContactModal');
      setContactModal({ Component, isOpen: true });
    } catch (error) {
      console.error('Contact form load failed', error);
      window.alert(profileContent.site.contact.loadFailedMessage);
    }
  }, []);
  const closeContact = useCallback(() => {
    setContactModal(current => current ? { ...current, isOpen: false } : current);
    // The control that opened the form can be gone by now (the Hero switched from the icon to
    // the text CTA, or the GNB was hidden), so fall back to whichever contact entry is usable.
    const returnTarget = contactReturnFocusRef.current;
    contactReturnFocusRef.current = null;
    window.requestAnimationFrame(() => {
      if (isUsableFocusTarget(returnTarget)) {
        returnTarget.focus({ preventScroll: true });
      } else {
        focusContactEntry();
      }
    });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-surface font-body text-on-surface selection:bg-primary-container selection:text-on-primary-container">
        <Nav
          content={profileContent.site}
          isHidden={isHeroVisible}
          locale={locale}
          onFocusLost={focusContactEntry}
          onOpenContact={openContact}
        />
        <main>
          <OpeningScene
            content={profileContent.opening}
            hero={{
              intro: profileContent.intro,
              opening: profileContent.opening,
              contactLabel: profileContent.site.contact.title,
              connect: profileContent.site.connect,
            }}
            languageNames={profileContent.site.languageNames}
            logoText={profileContent.site.logoTexts[0]?.text ?? ''}
            locale={locale}
            onOpenContact={openContact}
          />
          <IntroSection content={profileContent.intro} />
          <HistorySection content={profileContent.history} locale={locale} />
          <ConnectSection content={profileContent.site.connect} onOpenContact={openContact} />
        </main>
        <Footer content={profileContent.site.footer} />
        {contactModal && (
          <contactModal.Component
            closeLabel={profileContent.site.closeLabel}
            content={profileContent.site.contact}
            isOpen={contactModal.isOpen}
            onClose={closeContact}
          />
        )}
      </div>
    </MotionConfig>
  );
}
