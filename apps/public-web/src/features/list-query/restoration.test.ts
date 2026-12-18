import { afterEach, expect, it, vi } from 'vitest';
import { getListReturnHref, rememberListReturn, restoreListScroll } from './restoration';

afterEach(() => vi.unstubAllGlobals());

it('restores only the originating list and detail, including loaded pages and scroll', () => {
  const scrollTo = vi.fn();
  vi.stubGlobal('window', { location: { pathname: '/writing', search: '?series=building&page=2' },
    scrollY: 530, scrollTo });
  expect(getListReturnHref('/writing', '/writing/note')).toBe('/writing');
  rememberListReturn('/writing/note?series=building');
  expect(getListReturnHref('/writing', '/writing/note')).toBe('/writing?series=building&page=2');
  expect(getListReturnHref('/writing', '/writing/essay')).toBe('/writing');
  expect(getListReturnHref('/projects', '/writing/note')).toBe('/projects');
  restoreListScroll('/writing?series=building&page=2');
  expect(scrollTo).toHaveBeenCalledWith(0, 530);
  expect(getListReturnHref('/writing', '/writing/note')).toBe('/writing');
});
