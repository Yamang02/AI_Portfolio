import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, motion, useReducedMotion } from 'motion/react';
import type { ProfileLocale, ProfileOpening, ProfileSiteContent } from '../../content/types';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { ContactIconButton } from '../ContactIconButton';
import { LanguageSwitch } from '../LanguageSwitch';
import { OPENING_BAND_LAYOUT, OPENING_FRAME_LAYOUT } from './bandLayout';
import type { OpeningBandId, OpeningTearId } from './bandLayout';
import { BandPicture } from './BandPicture';
import { OpeningPicture } from './OpeningPicture';
import { decodeFinalTitleImages, FinalTitleBands } from './FinalTitleBands';
import type { FinalTitleBandId } from './FinalTitleBands';
import { HeroForeground } from './HeroForeground';
import { HeroIntro } from './HeroIntro';
import type { HeroIntroContent } from './HeroIntro';
import { decodeOpeningImages, loadOpeningImages } from './openingImages';
import { ScrollHint } from '../ScrollHint';
import { TearFibers, TornPiece, getAllFiberUrls, getPieceBackUrl } from './TornPiece';
import {
  FIBER_HIDDEN_CLIP,
  OPENING_PIECE_IDS,
  OPENING_TEMPO,
  OPENING_TOTAL_DURATION,
  getColumnFrame,
  getFiberClip,
} from './openingTimeline';

interface OpeningSceneProps {
  readonly content: ProfileOpening;
  readonly hero: HeroIntroContent;
  readonly languageNames: ProfileSiteContent['languageNames'];
  readonly locale: ProfileLocale;
  readonly onOpenContact: () => void;
}

/** Same media condition as the `hero-wide` CSS variant in styles/index.css. */
export const HERO_WIDE_QUERY = '(orientation: landscape) and (min-width: 640px)';
const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

type OpeningPhase = 'static' | 'webgl' | 'columns' | 'done';
type PieceImageUrls = Record<OpeningBandId, string>;

const START_DELAY_MS = 600;
const FALLBACK_FADE_DURATION = 0.6;
const TEAR_IDS: readonly OpeningTearId[] = ['first', 'second'];
const SCROLL_HINT_DELAY_MS = OPENING_TEMPO.finalTitles.bottomDelayMs + OPENING_TEMPO.scrollHint.delayAfterTitleMs;
const POSTER_LAYOUT_TRANSITION = { layout: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } } as const;

function waitForPaint() {
  return new Promise<void>(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

function playColumns(root: HTMLElement) {
  const columns = Array.from(root.querySelectorAll<HTMLElement>('[data-column]')).map(element => ({
    element,
    pieceId: element.dataset.piece as OpeningBandId,
    columnIndex: Number(element.dataset.column),
    transform: '',
    opacity: 1,
  }));
  const fibers = TEAR_IDS.map(tearId => ({
    tearId,
    element: root.querySelector<HTMLElement>(`[data-fiber-tear="${tearId}"]`),
    clip: FIBER_HIDDEN_CLIP,
  }));

  return animate(0, OPENING_TOTAL_DURATION, {
    duration: OPENING_TOTAL_DURATION,
    ease: 'linear',
    onUpdate: elapsed => {
      for (const column of columns) {
        const frame = getColumnFrame(column.pieceId, column.columnIndex, elapsed);

        if (frame.transform !== column.transform) {
          column.transform = frame.transform;
          column.element.style.transform = frame.transform;
        }

        if (frame.opacity !== column.opacity) {
          column.opacity = frame.opacity;
          column.element.style.opacity = String(frame.opacity);
        }
      }

      for (const fiber of fibers) {
        const clip = getFiberClip(fiber.tearId, elapsed);

        if (fiber.element && clip !== fiber.clip) {
          fiber.clip = clip;
          fiber.element.style.clipPath = clip;
        }
      }
    },
  });
}

export function OpeningScene({ content, hero, languageNames, locale, onOpenContact }: OpeningSceneProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const contactIconRef = useRef<HTMLButtonElement>(null);
  const contactCtaRef = useRef<HTMLButtonElement>(null);
  const replayRef = useRef<HTMLButtonElement>(null);
  const replayFocusRef = useRef(false);
  const contactIconFocusRef = useRef(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const staticLayerRef = useRef<HTMLDivElement>(null);
  const webglLayerRef = useRef<HTMLDivElement>(null);
  const columnLayerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<OpeningPhase>('static');
  const [pieceImageUrls, setPieceImageUrls] = useState<PieceImageUrls | null>(null);
  const [readyTitleIds, setReadyTitleIds] = useState<readonly FinalTitleBandId[]>([]);
  const [hasReachedFinal, setHasReachedFinal] = useState(false);
  const [isScrollHintDue, setIsScrollHintDue] = useState(false);
  const [isAtOpeningStart, setIsAtOpeningStart] = useState(true);
  const [areTitlesComplete, setAreTitlesComplete] = useState(false);
  const [isSkipped, setIsSkipped] = useState(false);
  const prefersReducedMotionLayout = usePrefersReducedMotion();
  const isWide = useMediaQuery(HERO_WIDE_QUERY);
  const hasFinePointer = useMediaQuery(FINE_POINTER_QUERY);
  // Reduced motion shows the final layout from the start so nothing moves when the opening ends.
  const isFinal = prefersReducedMotionLayout || (phase === 'done' && areTitlesComplete);
  const isTitleImmediate = isSkipped || prefersReducedMotionLayout;
  const handleTitlesComplete = useCallback(() => setAreTitlesComplete(true), []);
  // Cursor depth only on the final Hero with a mouse; touch and reduced motion keep a still poster.
  const isParallax = isFinal && hasFinePointer && !prefersReducedMotionLayout;

  const canReplay = hasReachedFinal && phase === 'done';

  const handleReplay = () => {
    if (phase !== 'done') {
      return;
    }

    // The replay control hides with the Hero copy, so keyboard focus moves to the contact icon.
    replayFocusRef.current = document.activeElement === replayRef.current;

    setIsScrollHintDue(false);
    setAreTitlesComplete(false);
    setIsSkipped(false);
    setPieceImageUrls(null);
    setPhase('static');
  };

  // Hand the contact entry over between the top icon (opening) and the text CTA (final Hero)
  // so keyboard focus is never left on a control that has just disappeared.
  useEffect(() => {
    const active = document.activeElement;
    const hasLostFocus = active === null || active === document.body;

    if (isFinal && contactIconFocusRef.current && (hasLostFocus || active === contactIconRef.current)) {
      contactIconFocusRef.current = false;
      contactCtaRef.current?.focus({ preventScroll: true });
    } else if (!isFinal && (active === contactCtaRef.current || replayFocusRef.current)) {
      replayFocusRef.current = false;
      contactIconRef.current?.focus({ preventScroll: true });
    }
  }, [isFinal]);

  useEffect(() => {
    const updateOpeningPosition = () => setIsAtOpeningStart(window.scrollY <= 1);

    updateOpeningPosition();
    window.addEventListener('scroll', updateOpeningPosition, { passive: true });

    return () => window.removeEventListener('scroll', updateOpeningPosition);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void decodeFinalTitleImages(controller.signal).then(ids => {
      if (!controller.signal.aborted) {
        setReadyTitleIds(ids);
      }
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (phase !== 'done') {
      return;
    }

    const timer = window.setTimeout(() => setIsScrollHintDue(true), SCROLL_HINT_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section || (phase !== 'webgl' && phase !== 'columns')) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting) {
        setHasReachedFinal(true);
        setIsSkipped(true);
        setPhase('done');
      }
    });

    observer.observe(section);

    return () => observer.disconnect();
  }, [phase]);

  useEffect(() => {
    const frame = frameRef.current;
    const staticLayer = staticLayerRef.current;

    if (!frame || !staticLayer || phase !== 'static') {
      return;
    }

    let isDisposed = false;
    let isReady = false;
    let hasStarted = false;
    let startTimer: number | undefined;
    let fadeControls: ReturnType<typeof animate> | undefined;
    const controller = new AbortController();

    const start = () => {
      hasStarted = true;

      if (prefersReducedMotion) {
        fadeControls = animate(staticLayer, { opacity: 0 }, { duration: FALLBACK_FADE_DURATION, ease: 'easeInOut' });
        void fadeControls.then(() => {
          if (!isDisposed) {
            setHasReachedFinal(true);
            setPhase('done');
          }
        });
        return;
      }

      const urls = Object.fromEntries(OPENING_PIECE_IDS.map(pieceId => {
        const image = frame.querySelector<HTMLImageElement>(`[data-opening-piece="${pieceId}"]`);
        return [pieceId, image?.currentSrc || image?.src || ''];
      })) as PieceImageUrls;

      setPieceImageUrls(urls);
      setPhase('webgl');
    };

    const startWhenReady = () => {
      if (isDisposed || !isReady || hasStarted || document.hidden || startTimer !== undefined) {
        return;
      }

      startTimer = window.setTimeout(() => {
        startTimer = undefined;

        if (!isDisposed && !document.hidden && !hasStarted) {
          start();
        }
      }, START_DELAY_MS);
    };

    const handleVisibilityChange = () => {
      if (document.hidden && startTimer !== undefined) {
        window.clearTimeout(startTimer);
        startTimer = undefined;
        return;
      }

      startWhenReady();
    };

    const sceneImages = Array.from(frame.querySelectorAll<HTMLImageElement>('[data-opening-image]'));
    document.addEventListener('visibilitychange', handleVisibilityChange);
    void decodeOpeningImages(sceneImages, controller.signal).then(() => {
      isReady = true;
      startWhenReady();
    }).catch(() => {
      if (!isDisposed) {
        setHasReachedFinal(true);
        setPhase('done');
      }
    });

    return () => {
      isDisposed = true;
      controller.abort();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      fadeControls?.stop();

      if (startTimer !== undefined) {
        window.clearTimeout(startTimer);
      }
    };
  }, [phase, prefersReducedMotion]);

  useEffect(() => {
    const frame = frameRef.current;
    const mountNode = webglLayerRef.current;
    const staticLayer = staticLayerRef.current;

    if (phase !== 'webgl' || !frame || !mountNode || !staticLayer || !pieceImageUrls) {
      return;
    }

    if (prefersReducedMotion) {
      setPhase('static');
      return;
    }

    let isDisposed = false;
    let renderer: import('./curlRenderer').CurlRendererHandle | undefined;
    let controls: ReturnType<typeof animate> | undefined;
    const controller = new AbortController();
    const fallbackTimer = window.setTimeout(() => {
      if (!isDisposed) {
        setPhase('columns');
      }
    }, 3000);

    const finish = () => {
      if (!isDisposed) {
        setHasReachedFinal(true);
        setPhase('done');
      }
    };

    const run = async () => {
      const { createCurlRenderer } = await import('./curlRenderer');

      if (isDisposed) {
        return;
      }

      const nextRenderer = await createCurlRenderer({
        frame,
        mountNode,
        pieceImageUrls,
        signal: controller.signal,
        onContextLost: finish,
      });

      if (isDisposed) {
        nextRenderer.destroy();
        return;
      }

      renderer = nextRenderer;
      window.clearTimeout(fallbackTimer);
      await waitForPaint();

      if (isDisposed) {
        return;
      }

      staticLayer.style.visibility = 'hidden';
      controls = animate(0, OPENING_TOTAL_DURATION, {
        duration: OPENING_TOTAL_DURATION,
        ease: 'linear',
        onUpdate: elapsed => renderer?.renderAt(elapsed),
      });
      await controls;
      finish();
    };

    void run().catch(() => {
      if (!isDisposed) {
        window.clearTimeout(fallbackTimer);
        setPhase('columns');
      }
    });

    return () => {
      isDisposed = true;
      controller.abort();
      window.clearTimeout(fallbackTimer);
      controls?.stop();
      renderer?.destroy();
    };
  }, [phase, prefersReducedMotion, pieceImageUrls]);

  useEffect(() => {
    const columnLayer = columnLayerRef.current;
    const staticLayer = staticLayerRef.current;

    if (phase !== 'columns' || !columnLayer || !staticLayer) {
      return;
    }

    let isDisposed = false;
    let controls: ReturnType<typeof animate> | undefined;
    const controller = new AbortController();

    const run = async () => {
      await loadOpeningImages([
        ...OPENING_PIECE_IDS.map(getPieceBackUrl),
        ...getAllFiberUrls(),
      ], controller.signal);
      await waitForPaint();

      if (isDisposed) {
        return;
      }

      staticLayer.style.visibility = 'hidden';
      controls = playColumns(columnLayer);
      await controls;

      if (!isDisposed) {
        setHasReachedFinal(true);
        setPhase('done');
      }
    };

    void run().catch(() => {
      if (!isDisposed) {
        setHasReachedFinal(true);
        setPhase('done');
      }
    });

    return () => {
      isDisposed = true;
      controller.abort();
      controls?.stop();
    };
  }, [phase]);

  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;

    if (!isParallax || !section || !frame) {
      return;
    }

    let frameRequest: number | undefined;
    let pointer: { x: number } | null = null;
    const clamp = (value: number) => Math.max(-1, Math.min(1, value));
    const apply = () => {
      frameRequest = undefined;
      const bounds = frame.getBoundingClientRect();
      const x = pointer && bounds.width > 0 ? clamp((pointer.x - bounds.left - bounds.width / 2) / (bounds.width / 2)) : 0;
      frame.style.setProperty('--hero-px', x.toFixed(3));
    };
    const schedule = () => {
      frameRequest ??= window.requestAnimationFrame(apply);
    };
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        return;
      }

      pointer = { x: event.clientX };
      schedule();
    };
    const handlePointerLeave = () => {
      pointer = null;
      schedule();
    };

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('pointerleave', handlePointerLeave);
    document.addEventListener('visibilitychange', handlePointerLeave);

    return () => {
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handlePointerLeave);

      if (frameRequest !== undefined) {
        window.cancelAnimationFrame(frameRequest);
      }

      frame.style.removeProperty('--hero-px');
    };
  }, [isParallax]);

  return (
    <section
      aria-label={content.heading}
      className="relative flex min-h-svh w-full flex-col overflow-x-clip"
      id="opening"
      ref={sectionRef}
    >
      <div className="absolute inset-x-0 top-0 z-10">
        <div className="mx-auto flex min-h-[54px] w-full max-w-7xl items-center justify-end gap-1 px-3 py-1 md:px-8">
          <LanguageSwitch languageNames={languageNames} locale={locale} />
          {!isFinal && (
            <div
              onBlur={() => { contactIconFocusRef.current = false; }}
              onFocus={() => { contactIconFocusRef.current = true; }}
            >
              <ContactIconButton buttonRef={contactIconRef} label={hero.contactLabel} onClick={onOpenContact} />
            </div>
          )}
        </div>
      </div>
      <div
        className="hero-stage flex flex-1 flex-col items-center justify-center gap-8 px-4 pb-6 pt-[88px] hero-wide:flex-row hero-wide:gap-[clamp(4rem,6vw,6rem)] hero-wide:pb-[88px]"
        data-final={isFinal ? 'true' : 'false'}
      >
        <motion.div
          className="hero-poster relative mb-[52px] shrink-0 hero-wide:mb-0"
          layout
          style={{ aspectRatio: '1' }}
          transition={POSTER_LAYOUT_TRANSITION}
        >
          <div
            className="relative size-full bg-white"
            data-parallax={isParallax ? 'on' : 'off'}
            ref={frameRef}
            style={{
              aspectRatio: '1',
              containerType: 'size',
              overflow: 'clip',
              perspective: '1200px',
              perspectiveOrigin: '50% 50%',
            }}
          >
            {OPENING_BAND_LAYOUT.map(band => (
              <div
                className="absolute overflow-clip"
                key={`hero-${band.id}`}
                style={{
                  height: `${band.heightPercent}%`,
                  left: `${OPENING_FRAME_LAYOUT.leftPercent}%`,
                  top: `${band.topPercent}%`,
                  width: `${OPENING_FRAME_LAYOUT.widthPercent}%`,
                }}
              >
                <div className="hero-depth absolute inset-0" data-depth={band.id}>
                  <BandPicture alt={band.id === 'middle' ? content.heroAlt : ''} name={`hero-${band.id}`} />
                </div>
              </div>
            ))}

            {phase !== 'done' && (
              <div aria-hidden="true" className="absolute inset-0" ref={staticLayerRef}>
                {OPENING_PIECE_IDS.map(pieceId => (
                  <OpeningPicture highPriority={pieceId === 'bottom'} key={pieceId} pieceId={pieceId} />
                ))}
              </div>
            )}

            {phase === 'webgl' && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0" ref={webglLayerRef} />
            )}

            {phase === 'columns' && pieceImageUrls && (
              <div
                aria-hidden="true"
                className="absolute inset-0"
                ref={columnLayerRef}
                style={{ containerType: 'inline-size' }}
              >
                {OPENING_PIECE_IDS.map(pieceId => (
                  <TornPiece imageUrl={pieceImageUrls[pieceId]} key={pieceId} pieceId={pieceId} />
                ))}
                <TearFibers />
              </div>
            )}

            {phase === 'done' && (
              <FinalTitleBands
                accessibleLabel={content.finalTitleLabel}
                immediate={isTitleImmediate}
                onComplete={handleTitlesComplete}
                readyTitleIds={readyTitleIds}
              />
            )}

            {isFinal && phase === 'done' && <HeroForeground />}
          </div>
        </motion.div>
        <HeroIntro
          canReplay={canReplay}
          content={hero}
          contactRef={contactCtaRef}
          isFinal={isFinal}
          onOpenContact={onOpenContact}
          onReplay={handleReplay}
          replayRef={replayRef}
        />
      </div>
      <ScrollHint
        className="relative mx-auto mb-6 h-14 hero-wide:absolute hero-wide:bottom-6 hero-wide:left-1/2 hero-wide:mb-0 hero-wide:-translate-x-1/2"
        isVisible={isScrollHintDue && (isAtOpeningStart || !isWide)}
        label={content.scrollLabel}
      />
      <p className="sr-only">{content.artworkCredit}</p>
    </section>
  );
}
