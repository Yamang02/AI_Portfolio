import { useEffect, useRef } from 'react';
import connectWidePosterAvif from '../assets/connect/monet-connect-wide-poster.avif';
import connectWidePosterWebp from '../assets/connect/monet-connect-wide-poster.webp';
import connectWideVideo from '../assets/connect/monet-connect-wide-loop.mp4';
import connectNarrowPosterAvif from '../assets/connect/monet-connect-narrow-poster.avif';
import connectNarrowPosterWebp from '../assets/connect/monet-connect-narrow-poster.webp';
import connectNarrowVideo from '../assets/connect/monet-connect-narrow-loop.mp4';
import { ConnectCard } from './connect/ConnectCard';
import type { ProfileSiteContent } from '../content/types';
import { useInView } from '../hooks/useInView';
import { useIsPortrait } from '../hooks/useIsPortrait';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const wideTopFade = 'linear-gradient(180deg, #f8f9fa 0%, rgba(248,249,250,0.92) 5%, rgba(248,249,250,0.76) 12%, rgba(248,249,250,0.32) 22%, transparent 34%, transparent 100%)';
const narrowTopFade = 'linear-gradient(180deg, #f8f9fa 0%, rgba(248,249,250,0.97) 4%, rgba(248,249,250,0.9) 8%, rgba(248,249,250,0.78) 12%, rgba(248,249,250,0.62) 16%, rgba(248,249,250,0.45) 20%, rgba(248,249,250,0.28) 24%, rgba(248,249,250,0.14) 28%, rgba(248,249,250,0.05) 32%, transparent 36%, transparent 100%)';

interface ConnectSectionProps {
  readonly content: ProfileSiteContent['connect'];
  readonly onOpenContact: () => void;
}

export function ConnectSection({ content, onOpenContact }: ConnectSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const posterRef = useRef<HTMLImageElement | null>(null);
  const isInView = useInView(sectionRef, { threshold: 0.05 });
  const hasPassedRevealPoint = useInView(sectionRef, { threshold: 0.5 });
  const prefersReducedMotion = usePrefersReducedMotion();
  const isPortrait = useIsPortrait();
  const videoSrc = isPortrait ? connectNarrowVideo : connectWideVideo;
  const shouldPlay = isInView && !prefersReducedMotion;
  const isBackgroundVisible = prefersReducedMotion || hasPassedRevealPoint;

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !shouldPlay) {
      video?.pause();
      return;
    }

    void video.play().catch(() => undefined);

    return () => video.pause();
  }, [shouldPlay]);

  return (
    <section
      className="relative isolate min-h-[100svh] portrait:min-h-[max(100svh,177.78vw)] overflow-hidden bg-surface"
      aria-labelledby="connect-title"
      id="connect"
      ref={sectionRef}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-out motion-reduce:transition-none ${isBackgroundVisible ? (prefersReducedMotion ? 'opacity-100 delay-0' : 'opacity-100 delay-500') : 'opacity-0 delay-0'}`}
      >
        <picture className="absolute inset-0 block size-full">
          <source media="(orientation: portrait)" srcSet={connectNarrowPosterAvif} type="image/avif" />
          <source media="(orientation: portrait)" srcSet={connectNarrowPosterWebp} type="image/webp" />
          <source srcSet={connectWidePosterAvif} type="image/avif" />
          <img
            alt=""
            className="size-full object-cover object-center landscape:object-[30%_50%] landscape:md:object-center"
            decoding="async"
            loading="lazy"
            ref={posterRef}
            src={connectWidePosterWebp}
          />
        </picture>
        {!prefersReducedMotion && (
          <video
            aria-hidden="true"
            className="absolute inset-0 size-full object-cover object-center landscape:object-[30%_50%] landscape:md:object-center"
            loop
            muted
            playsInline
            preload="none"
            ref={videoRef}
            src={shouldPlay ? videoSrc : undefined}
            tabIndex={-1}
          />
        )}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] backdrop-blur-[14px] [mask-image:radial-gradient(ellipse_at_center,transparent_74%,black_100%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,transparent_74%,black_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{ background: isPortrait ? narrowTopFade : wideTopFade }}
      />
      <h2 className="sr-only" id="connect-title">{content.title}</h2>
      <div className="connect-card-stage">
        <ConnectCard
          content={content}
          isLive={shouldPlay && isBackgroundVisible}
          isRevealed={isBackgroundVisible}
          onOpenContact={onOpenContact}
          posterRef={posterRef}
          videoRef={videoRef}
        />
      </div>
    </section>
  );
}
