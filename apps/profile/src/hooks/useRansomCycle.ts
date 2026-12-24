import { useCallback, useEffect, useRef, useState } from 'react';

/** Stop-motion frames before a word settles, shown at this rate. */
export const RANSOM_FRAME_COUNT = 3;
const FRAME_MS = 125;
/** How long a settled word stays before the next one is stuck on. */
const HOLD_MS = 2000;

interface RansomCycleOptions {
  readonly wordCount: number;
  /** The Hero copy is showing (the opening has finished). */
  readonly isActive: boolean;
  readonly prefersReducedMotion: boolean;
}

export interface RansomCycle {
  readonly index: number;
  /** 0..RANSOM_FRAME_COUNT-1 while the word is being stuck on, RANSOM_FRAME_COUNT once it rests. */
  readonly frame: number;
  readonly isPaused: boolean;
  readonly togglePause: () => void;
}

/**
 * Drives the Hero's ransom-note word: each word lands in a few jerky frames, rests, then the
 * next one replaces it, looping. It stops while the tab is hidden, and with reduced motion it
 * starts paused and words change without the stop-motion frames.
 */
export function useRansomCycle({ wordCount, isActive, prefersReducedMotion }: RansomCycleOptions): RansomCycle {
  const [index, setIndex] = useState(0);
  const [frame, setFrame] = useState(RANSOM_FRAME_COUNT);
  const [isPaused, setIsPaused] = useState(prefersReducedMotion);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const indexRef = useRef(0);

  const clear = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    setIsPaused(prefersReducedMotion);
  }, [prefersReducedMotion]);

  useEffect(() => {
    const update = () => setIsDocumentVisible(document.visibilityState === 'visible');

    update();
    document.addEventListener('visibilitychange', update);

    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  // Back to the first word, at rest, whenever the Hero copy hides (for example on replay).
  useEffect(() => {
    if (isActive) {
      return;
    }

    clear();
    indexRef.current = 0;
    setIndex(0);
    setFrame(RANSOM_FRAME_COUNT);
  }, [clear, isActive]);

  const isRunning = isActive && isDocumentVisible && !isPaused && wordCount > 1;

  useEffect(() => {
    if (!isRunning) {
      clear();
      setFrame(RANSOM_FRAME_COUNT);
      return undefined;
    }

    const land = (wordIndex: number, nextFrame: number) => {
      indexRef.current = wordIndex;
      setIndex(wordIndex);
      setFrame(nextFrame);

      if (nextFrame < RANSOM_FRAME_COUNT) {
        timerRef.current = setTimeout(() => land(wordIndex, nextFrame + 1), FRAME_MS);
        return;
      }

      timerRef.current = setTimeout(
        () => land((wordIndex + 1) % wordCount, prefersReducedMotion ? RANSOM_FRAME_COUNT : 0),
        HOLD_MS,
      );
    };

    // The current word stamps on as the copy appears or playback resumes, then the cycle carries on.
    timerRef.current = setTimeout(() => land(indexRef.current, prefersReducedMotion ? RANSOM_FRAME_COUNT : 0), 0);

    return clear;
  }, [clear, isRunning, prefersReducedMotion, wordCount]);

  const togglePause = useCallback(() => setIsPaused(paused => !paused), []);

  return { index, frame, isPaused, togglePause };
}
