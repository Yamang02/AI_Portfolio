import { useState } from 'react';
import { OPENING_BAND_LAYOUT, OPENING_FRAME_LAYOUT } from './bandLayout';
import foreground from './heroForeground.json';
import { getOpeningAssetUrl } from './openingAssets';

function band(id: 'middle' | 'bottom') {
  const layout = OPENING_BAND_LAYOUT.find(item => item.id === id);

  if (!layout) {
    throw new Error(`Missing opening band: ${id}`);
  }

  return layout;
}

const middle = band('middle');
const bottom = band('bottom');
const stripTopPercent = foreground.stripTopRow / foreground.sourceSize * 100;
const stripHeightPercent = (foreground.stripBottomRow - foreground.stripTopRow) / foreground.sourceSize * 100;
// Only the white gap between the middle and bottom bands is revealed; everything below it
// stays the original bottom photo with its composited title.
const gapClip = `inset(${middle.topPercent + middle.heightPercent}% ${100 - OPENING_FRAME_LAYOUT.leftPercent - OPENING_FRAME_LAYOUT.widthPercent}% ${100 - bottom.topPercent}% ${OPENING_FRAME_LAYOUT.leftPercent}%)`;
// The strip scales around the bottom band's centre, expressed in the strip's own box.
const originX = OPENING_FRAME_LAYOUT.leftPercent + OPENING_FRAME_LAYOUT.widthPercent / 2;
const originY = (bottom.topPercent + bottom.heightPercent / 2 - stripTopPercent) / stripHeightPercent * 100;

/** Hand and phone crossing the second divider in front of it (brief T05). Decorative only. */
export function HeroForeground() {
  const [hasFailed, setHasFailed] = useState(false);

  if (hasFailed) {
    return null;
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ clipPath: gapClip }}>
      <img
        alt=""
        className="hero-depth absolute left-0 w-full"
        data-depth="foreground"
        decoding="async"
        height={foreground.stripBottomRow - foreground.stripTopRow}
        onError={() => setHasFailed(true)}
        src={getOpeningAssetUrl(foreground.output)}
        style={{
          height: `${stripHeightPercent}%`,
          top: `${stripTopPercent}%`,
          transformOrigin: `${originX}% ${originY}%`,
        }}
        width={foreground.sourceSize}
      />
    </div>
  );
}
