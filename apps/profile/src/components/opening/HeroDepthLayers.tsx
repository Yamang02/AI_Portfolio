import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { OPENING_BAND_LAYOUT, OPENING_FRAME_LAYOUT, OPENING_FRAME_SIZE } from './bandLayout';
import depth from './heroDepth.json';
import { getOpeningAssetUrl } from './openingAssets';

interface DepthLayer {
  readonly id: string;
  readonly depth: number;
  readonly vertical: number;
  readonly rows?: readonly number[];
}

function band(id: 'top' | 'middle' | 'bottom') {
  const layout = OPENING_BAND_LAYOUT.find(item => item.id === id);

  if (!layout) {
    throw new Error(`Missing opening band: ${id}`);
  }

  return layout;
}

const top = band('top');
const middle = band('middle');
const bottom = band('bottom');
const left = OPENING_FRAME_LAYOUT.leftPercent;
const right = 100 - OPENING_FRAME_LAYOUT.leftPercent - OPENING_FRAME_LAYOUT.widthPercent;
const inset = (from: number, to: number) => `inset(${from}% ${right}% ${100 - to}% ${left}%)`;
const middleEnd = middle.topPercent + middle.heightPercent;
const gaps = [
  { from: top.topPercent + top.heightPercent, to: middle.topPercent },
  { from: middleEnd, to: bottom.topPercent },
] as const;

export const HERO_DEPTH_CLIPS = {
  photo: inset(top.topPercent, bottom.topPercent + bottom.heightPercent),
  middle: inset(middle.topPercent, middleEnd),
  hand: inset(middleEnd, bottom.topPercent),
} as const;

const ALL_LAYERS: readonly DepthLayer[] = [...depth.layers, ...depth.middle, depth.hand];
// Seconds for one sway of the auto movement, the same pace as the approved mockup.
const SWAY_RADIANS_PER_SECOND = 1;
const AUTO_AMPLITUDE = 0.7;
const EASE_IN_MS = 1800;

function layerUrl(id: string, width: number) {
  return getOpeningAssetUrl(`hero-depth-${id}-${width}.webp`);
}

function layerStyle(layer: DepthLayer): CSSProperties {
  const [from, to] = layer.rows ?? [0, 100];
  // The frame is a size container, so cqw is a share of the frame and the same for every layer.
  return {
    height: `${to - from}%`,
    top: `${from}%`,
    transform: `translate3d(calc(var(--hero-dx, 0) * ${-layer.depth}cqw), calc(var(--hero-dy, 0) * ${(-layer.depth * layer.vertical).toFixed(3)}cqw), 0)`,
  };
}

function LayerImage({ layer, onDone }: { readonly layer: DepthLayer; readonly onDone: (ok: boolean) => void }) {
  return (
    <img
      alt=""
      className="absolute left-0 w-full will-change-transform"
      data-depth-layer={layer.id}
      decoding="async"
      draggable={false}
      onError={() => onDone(false)}
      onLoad={() => onDone(true)}
      sizes={OPENING_FRAME_SIZE}
      src={layerUrl(layer.id, depth.widths[0])}
      srcSet={depth.widths.map(width => `${layerUrl(layer.id, width)} ${width}w`).join(', ')}
      style={layerStyle(layer)}
    />
  );
}

/**
 * The final Hero as separate layers (wall, YAMANG, person, LEE JEONGJUN, the colour middle strip
 * and the hand over the second divider). At rest it matches the flat poster underneath, so it
 * fades in over it once every layer has loaded, then sways slowly by itself, follows a mouse over
 * the Hero, and wobbles a little when the page scrolls. The frame tilts with the same motion. Decorative only; the flat poster stays if any layer fails.
 */
export function HeroDepthLayers() {
  const rootRef = useRef<HTMLDivElement>(null);
  const loadedRef = useRef(new Set<string>());
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  const handleDone = (id: string) => (ok: boolean) => {
    if (!ok) {
      setState('failed');
      return;
    }

    loadedRef.current.add(id);

    if (loadedRef.current.size === ALL_LAYERS.length) {
      setState(current => current === 'loading' ? 'ready' : current);
    }
  };

  useEffect(() => {
    const root = rootRef.current;

    if (state !== 'ready' || !root) {
      return;
    }

    // The frame tilts and every layer inherits the same two numbers, so they are set on the frame.
    const target = root.parentElement ?? root;
    const section = root.closest('section') ?? target;
    let frameRequest: number | undefined;
    let isVisible = true;
    // Where a mouse over the Hero points (-1 to 1 from the frame's centre), and how far the
    // picture follows it instead of the auto sway; leaving the Hero hands back to the sway.
    let pointer: { x: number; y: number } | null = null;
    let followX = 0;
    let followY = 0;
    let follow = 0;
    let startedAt: number | undefined;
    let lastTime: number | undefined;
    let lastScrollY = window.scrollY;
    // A damped spring that scrolling kicks; it settles back to rest on its own.
    let wobble = 0;
    let wobbleSpeed = 0;
    const clamp = (value: number) => Math.max(-1, Math.min(1, value));

    const tick = (time: number) => {
      frameRequest = undefined;
      startedAt ??= time;
      const dt = Math.min(0.05, ((time - (lastTime ?? time)) / 1000));
      lastTime = time;

      const scrollY = window.scrollY;
      wobbleSpeed += clamp((scrollY - lastScrollY) / 80) * 2.4;
      lastScrollY = scrollY;
      wobbleSpeed += (-38 * wobble - 7 * wobbleSpeed) * dt;
      wobble += wobbleSpeed * dt;

      const elapsed = time - startedAt;
      const rampIn = Math.min(1, elapsed / EASE_IN_MS);
      const envelope = rampIn * rampIn * (3 - 2 * rampIn);
      const phase = elapsed / 1000 * SWAY_RADIANS_PER_SECOND;
      const ease = (rate: number) => 1 - Math.exp(-rate * dt);
      follow += ((pointer ? 1 : 0) - follow) * ease(4);
      followX += ((pointer?.x ?? followX) - followX) * ease(8);
      followY += ((pointer?.y ?? followY) - followY) * ease(8);
      const autoX = Math.sin(phase) * AUTO_AMPLITUDE * envelope;
      const autoY = Math.sin(phase * 0.7) * 0.6 * AUTO_AMPLITUDE * envelope;
      const x = clamp(autoX + (followX - autoX) * follow + wobble * 0.35);
      const y = clamp(autoY + (followY - autoY) * follow + wobble);

      target.style.setProperty('--hero-dx', x.toFixed(4));
      target.style.setProperty('--hero-dy', y.toFixed(4));
      schedule();
    };
    const schedule = () => {
      if (isVisible && document.visibilityState === 'visible') {
        frameRequest ??= window.requestAnimationFrame(tick);
      }
    };
    const pause = () => {
      if (frameRequest !== undefined) {
        window.cancelAnimationFrame(frameRequest);
        frameRequest = undefined;
      }

      lastTime = undefined;
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        schedule();
      } else {
        pause();
      }
    };
    const observer = typeof IntersectionObserver === 'undefined'
      ? undefined
      : new IntersectionObserver(([entry]) => {
        isVisible = entry?.isIntersecting ?? true;

        if (isVisible) {
          lastScrollY = window.scrollY;
          schedule();
        } else {
          pause();
        }
      });

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        return;
      }

      const bounds = target.getBoundingClientRect();

      if (bounds.width <= 0 || bounds.height <= 0) {
        return;
      }

      pointer = {
        x: clamp((event.clientX - bounds.left - bounds.width / 2) / (bounds.width / 2)),
        y: clamp((event.clientY - bounds.top - bounds.height / 2) / (bounds.height / 2)),
      };
      schedule();
    };
    const handlePointerLeave = () => {
      pointer = null;
    };

    observer?.observe(root);
    document.addEventListener('visibilitychange', handleVisibility);
    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('pointerleave', handlePointerLeave);
    schedule();

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerleave', handlePointerLeave);
      pause();
      target.style.removeProperty('--hero-dx');
      target.style.removeProperty('--hero-dy');
    };
  }, [state]);

  if (state === 'failed') {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out"
      data-hero-depth={state}
      ref={rootRef}
      style={{ opacity: state === 'ready' ? 1 : 0 }}
    >
      <div className="absolute inset-0" style={{ clipPath: HERO_DEPTH_CLIPS.photo }}>
        {depth.layers.map(layer => <LayerImage key={layer.id} layer={layer} onDone={handleDone(layer.id)} />)}
      </div>
      <div className="absolute inset-0" style={{ clipPath: HERO_DEPTH_CLIPS.middle }}>
        {depth.middle.map(layer => <LayerImage key={layer.id} layer={layer} onDone={handleDone(layer.id)} />)}
      </div>
      {gaps.map(gap => (
        <div
          className="absolute bg-white"
          key={gap.from}
          style={{ height: `${gap.to - gap.from}%`, left: `${left}%`, right: `${right}%`, top: `${gap.from}%` }}
        />
      ))}
      <div className="absolute inset-0" style={{ clipPath: HERO_DEPTH_CLIPS.hand }}>
        <LayerImage layer={depth.hand} onDone={handleDone(depth.hand.id)} />
      </div>
      <div className="hero-depth-sheen absolute inset-0" />
    </div>
  );
}
