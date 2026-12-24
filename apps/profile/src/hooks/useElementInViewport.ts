import { useLayoutEffect, useState } from 'react';

function isInViewport(element: Element) {
  const bounds = element.getBoundingClientRect();
  return bounds.bottom > 0 && bounds.top < window.innerHeight;
}

/**
 * Whether any part of the element with `elementId` is inside the viewport.
 * Starts as `initialValue` so the prerendered markup matches the first client render,
 * then measures before paint and follows IntersectionObserver crossings.
 */
export function useElementInViewport(elementId: string, initialValue = true): boolean {
  const [isVisible, setIsVisible] = useState(initialValue);

  useLayoutEffect(() => {
    const element = document.getElementById(elementId);

    if (!element) {
      setIsVisible(false);
      return;
    }

    setIsVisible(isInViewport(element));
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) {
        setIsVisible(entry.isIntersecting);
      }
    }, { threshold: 0 });
    observer.observe(element);

    return () => observer.disconnect();
  }, [elementId]);

  return isVisible;
}
