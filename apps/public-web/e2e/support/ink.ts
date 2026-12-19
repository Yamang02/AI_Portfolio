import { expect } from '@playwright/test';

export type InkBounds = Readonly<{ top: number; bottom: number; left: number; right: number }>;
export type InkLine = 'first' | 'last' | number;

type InkElement = Element & { getBoundingClientRect: () => DOMRect };

/** Measures visible text ink in a line, or the visible bounds of a non-text element. */
export function measureInk(element: InkElement, line: InkLine = 'first'): InkBounds {
  const elementRect = element.getBoundingClientRect();
  if (element instanceof SVGElement) {
    return { top: elementRect.top, bottom: elementRect.bottom, left: elementRect.left, right: elementRect.right };
  }

  const range = document.createRange();
  range.selectNodeContents(element);
  const rects = [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
  if (rects.length === 0) return { top: elementRect.top, bottom: elementRect.bottom, left: elementRect.left, right: elementRect.right };

  const lines: Array<{ top: number; bottom: number; left: number; right: number; text: string }> = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const textRange = document.createRange();
    textRange.selectNodeContents(node);
    const textRects = [...textRange.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
    for (const rect of textRects) {
      let current = lines.find((candidate) => Math.abs(candidate.top - rect.top) <= 1);
      if (!current) {
        current = { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, text: '' };
        lines.push(current);
      }
      current.top = Math.min(current.top, rect.top);
      current.bottom = Math.max(current.bottom, rect.bottom);
      current.left = Math.min(current.left, rect.left);
      current.right = Math.max(current.right, rect.right);
      const characters = node.textContent ?? '';
      let fragment = '';
      for (let offset = 0; offset < characters.length; offset++) {
        const characterRange = document.createRange();
        characterRange.setStart(node, offset);
        characterRange.setEnd(node, offset + 1);
        const characterRect = characterRange.getBoundingClientRect();
        if (Math.abs(characterRect.top - rect.top) <= 1) fragment += characters[offset];
      }
      current.text += fragment;
    }
  }
  lines.sort((a, b) => a.top - b.top);
  const index = typeof line === 'number' ? Math.max(0, Math.min(line, lines.length - 1)) : line === 'last' ? lines.length - 1 : 0;
  const lineBounds = lines[index]!;
  const style = getComputedStyle(element);
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return { top: lineBounds.top, bottom: lineBounds.bottom, left: lineBounds.left, right: lineBounds.right };
  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const metrics = context.measureText(lineBounds.text.trim());
  const fontAscent = metrics.fontBoundingBoxAscent || Number.parseFloat(style.fontSize);
  const fontDescent = metrics.fontBoundingBoxDescent;
  const lineHeight = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.2;
  const contentHeight = Math.min(lineHeight, fontAscent + fontDescent);
  const baseline = lineBounds.top + (lineHeight - contentHeight) / 2 + fontAscent;
  return {
    top: baseline - metrics.actualBoundingBoxAscent,
    bottom: baseline + metrics.actualBoundingBoxDescent,
    left: lineBounds.left - metrics.actualBoundingBoxLeft,
    right: lineBounds.left + metrics.actualBoundingBoxRight,
  };
}

/** Asserts the visible gap between two measured bounds. */
export function expectGap(a: InkBounds, b: InkBounds, expected: number, tolerance = 1): void {
  const gap = b.left >= a.right ? b.left - a.right : b.top - a.bottom;
  expect(Math.abs(gap - expected)).toBeLessThanOrEqual(tolerance);
}

/** Measures an icon's drawn stroke ink (geometry plus half the stroke), not its padded icon box. Self-contained for `evaluate`. */
export function measureIconInk(element: Element): InkBounds {
  const svg = element as SVGSVGElement;
  const rect = svg.getBoundingClientRect();
  const viewBox = svg.viewBox.baseVal;
  const box = svg.getBBox();
  const scale = rect.height / viewBox.height;
  const halfStroke = Number.parseFloat(getComputedStyle(svg).strokeWidth || '0') / 2;
  return { top: rect.top + (box.y - halfStroke - viewBox.y) * scale,
    bottom: rect.top + (box.y + box.height + halfStroke - viewBox.y) * scale,
    left: rect.left + (box.x - halfStroke - viewBox.x) * scale,
    right: rect.left + (box.x + box.width + halfStroke - viewBox.x) * scale };
}
