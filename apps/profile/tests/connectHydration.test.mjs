import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { act, createElement } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { createServer } from 'vite';
import { createDom } from './helpers/dom.mjs';
import { prerender } from './helpers/prerender.mjs';

let environment;
let server;
let ConnectSection;
let content;
let markup;

before(async () => {
  markup = prerender('/src/components/ConnectSection.tsx', 'ConnectSection', 'site.connect');
  assert.match(markup, /<video/);
  environment = createDom({ reducedMotion: true });
  server = await createServer({ logLevel: 'silent', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom' });
  ({ ConnectSection } = await server.ssrLoadModule('/src/components/ConnectSection.tsx'));
  const { getProfileContent } = await server.ssrLoadModule('/src/content/index.ts');
  content = getProfileContent('ko');
});

after(async () => { await server?.close(); environment?.close(); });

for (const reducedMotion of [true, false]) {
  test(`connect hydrates without mismatch when reduced motion is ${reducedMotion}`, async () => {
    environment.setReducedMotion(reducedMotion);
    const container = document.getElementById('root');
    container.innerHTML = markup;
    container.querySelectorAll('video').forEach(video => { video.muted = video.defaultMuted; });
    const errors = [];
    const warnings = [];
    const originalConsoleError = console.error;
    console.error = (...args) => warnings.push(args);
    let root;
    try {
      await act(async () => {
        root = hydrateRoot(container, createElement(ConnectSection, {
          content: content.site.connect, onOpenContact() {},
        }), { onRecoverableError: error => errors.push(error) });
      });
      assert.deepEqual(errors, []);
      assert.deepEqual(warnings, []);
      assert.equal(container.querySelectorAll('video').length, reducedMotion ? 0 : 1);
      // The card is reachable from the start, whatever the motion setting.
      assert.equal(container.querySelector('ul').hasAttribute('aria-hidden'), false);
      assert.equal(container.querySelector('#connect-card-name').textContent, '이정준');
    } finally {
      await act(async () => root?.unmount());
      console.error = originalConsoleError;
    }
  });
}

test('connect responds to reduced-motion changes without reloading', async () => {
  environment.setReducedMotion(false);
  const container = document.getElementById('root');
  container.innerHTML = markup;
  container.querySelectorAll('video').forEach(video => { video.muted = video.defaultMuted; });
  let root;
  try {
    await act(async () => {
      root = hydrateRoot(container, createElement(ConnectSection, { content: content.site.connect, onOpenContact() {} }));
    });
    assert.ok(container.querySelector('video'));
    await act(async () => environment.setReducedMotion(true));
    assert.equal(container.querySelector('video'), null);
    assert.equal(container.querySelector('ul').hasAttribute('aria-hidden'), false);
  } finally {
    await act(async () => root?.unmount());
  }
});

test('the card prints name, nickname and handles, and shows the email only after the page runs', async () => {
  assert.match(markup, /이정준/);
  assert.match(markup, /Lee Jeongjun/);
  assert.match(markup, /Yamang/);
  assert.match(markup, />Yamang02</);
  assert.match(markup, />yamang_dev</);
  assert.doesNotMatch(markup, /contact@yamangsolution\.com/);
  assert.doesNotMatch(markup, /야망솔루션 홈페이지/);

  environment.setReducedMotion(true);
  const container = document.getElementById('root');
  container.innerHTML = markup;
  let root;
  let opened = 0;
  try {
    await act(async () => {
      root = hydrateRoot(container, createElement(ConnectSection, { content: content.site.connect, onOpenContact() { opened += 1; } }));
    });
    const button = container.querySelector('.connect-card button');
    assert.match(button.textContent, /contact@yamangsolution\.com/);
    assert.match(button.textContent, /메일 쓰기 창 열기/);
    await act(async () => button.click());
    assert.equal(opened, 1);
    const links = [...container.querySelectorAll('.connect-card a')];
    assert.deepEqual(links.map(link => link.getAttribute('href')), ['https://github.com/Yamang02', 'https://www.threads.com/@yamang_dev']);
    assert.ok(links.every(link => link.getAttribute('target') === '_blank' && /새 창/.test(link.textContent)));
  } finally {
    await act(async () => root?.unmount());
  }
});
