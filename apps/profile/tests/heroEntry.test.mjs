import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { act, createElement } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import { createDom } from './helpers/dom.mjs';
import { prerender } from './helpers/prerender.mjs';

let environment;
let server;
let App;
let FinalTitleBands;
let render;
let HeroForeground;
let HeroDepthLayers;
let HeroIntro;
let getProfileContent;
let markup;

before(async () => {
  markup = prerender('/src/App.tsx', 'App');
  environment = createDom({ reducedMotion: true });
  server = await createServer({ logLevel: 'silent', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom' });
  ({ App } = await server.ssrLoadModule('/src/App.tsx'));
  ({ render } = await server.ssrLoadModule('/src/entry-server.tsx'));
  ({ HeroForeground } = await server.ssrLoadModule('/src/components/opening/HeroForeground.tsx'));
  ({ HeroDepthLayers } = await server.ssrLoadModule('/src/components/opening/HeroDepthLayers.tsx'));
  ({ HeroIntro } = await server.ssrLoadModule('/src/components/opening/HeroIntro.tsx'));
  ({ getProfileContent } = await server.ssrLoadModule('/src/content/index.ts'));
  ({ FinalTitleBands } = await server.ssrLoadModule('/src/components/opening/FinalTitleBands.tsx'));
});
after(async () => { await server?.close(); environment?.close(); });

function parse(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template.content;
}

function heroObserver() {
  return environment.intersections.findLast(observer => (
    observer.options?.threshold === 0 && observer.targets.some(target => target.id === 'opening')
  ));
}

async function hydrateApp(container) {
  container.innerHTML = markup;
  container.querySelectorAll('video').forEach(video => { video.muted = video.defaultMuted; });
  container.querySelector('#opening').getBoundingClientRect = () => ({ top: 0, bottom: 800, left: 0, right: 1280, width: 1280, height: 800 });
  const errors = [];
  let root;
  await act(async () => {
    root = hydrateRoot(container, createElement(App, { locale: 'ko' }), { onRecoverableError: error => errors.push(error) });
  });
  assert.deepEqual(errors, []);
  return root;
}

test('prerendered page hides the GNB behind the Hero and offers contact and language in the Hero', () => {
  const page = parse(markup);
  const nav = page.querySelector('nav');
  assert.equal(nav.dataset.hidden, 'true');
  assert.ok(nav.hasAttribute('inert'));

  const hero = page.querySelector('#opening');
  assert.ok(hero.querySelector('a[href="/en/"][lang="en"]'), 'language switch is in the Hero');
  assert.ok(hero.querySelector('button[aria-label="연락하기"][data-contact-entry]'), 'contact icon is in the Hero');

  const intro = hero.querySelector('.hero-intro');
  assert.equal(intro.dataset.final, 'false');
  assert.ok(intro.hasAttribute('inert'));
  assert.match(intro.textContent, /이정준/);
  assert.equal(intro.querySelector('button[data-contact-entry]').textContent, '연락하기');
  const portfolio = intro.querySelector('a[href="https://portfolio.yamang02.com"]');
  assert.equal(portfolio.getAttribute('target'), '_blank');
  assert.equal(portfolio.getAttribute('rel'), 'noreferrer');
  assert.equal(hero.querySelector('[data-depth-live]').dataset.depthLive, 'false', 'the layered Hero waits for the end of the opening');
  assert.equal(hero.querySelector('[data-hero-depth]'), null, 'no layers before the final Hero');
  const headings = page.querySelectorAll('h1');
  assert.equal(headings.length, 1, 'the Hero name is the only page heading');
  assert.ok(hero.contains(headings[0]));
  assert.equal(page.querySelector('#identity').textContent.includes('안녕하세요'), false, 'the greeting is not repeated below the Hero');
});

test('the Hero sentence is a fixed greeting and a ransom-note word with the full tagline for readers', () => {
  const intro = parse(markup).querySelector('#opening .hero-intro');
  assert.equal(intro.querySelector('h1').textContent, '안녕하세요, 이정준입니다');
  const line = intro.querySelector('.hero-line');
  assert.equal(line.querySelector('.sr-only').textContent, '저는 상상하고, 설명하고, 설계하고, 만듭니다');
  const visual = line.querySelector('[aria-hidden="true"]');
  assert.equal(visual.textContent, '저는 상상합니다', 'no full stop in the Hero');
  assert.equal(visual.querySelector('.hero-ransom-word').dataset.role, 'artist');
  // Every Korean word has two characters, so the slot is fixed and "합니다" never moves.
  assert.equal(visual.querySelector('.hero-ransom-slot').style.width, '2.45em');
  assert.ok(intro.querySelector('button[aria-label="오프닝 애니메이션 다시 재생"]'), 'replay sits with the Hero copy');
  assert.ok(intro.querySelector('button[aria-label="자동 전환 정지"]'), 'the word cycle can be paused');
});

test('with reduced motion the ransom word waits paused, then changes without stop-motion frames', async () => {
  const content = getProfileContent('ko');
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  const props = {
    canReplay: true,
    content: { intro: content.intro, opening: content.opening, contactLabel: content.site.contact.title, connect: content.site.connect },
    isFinal: true,
    onOpenContact() {},
    onReplay() {},
  };
  try {
    await act(async () => { root.render(createElement(HeroIntro, props)); });
    const word = () => container.querySelector('.hero-ransom-word');
    assert.equal(word().dataset.role, 'artist');
    const play = container.querySelector('button[aria-label="자동 전환 재생"]');
    assert.ok(play, 'reduced motion starts paused');

    await act(async () => { play.click(); });
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 2150)); });
    assert.equal(word().dataset.role, 'educator');
    assert.equal(word().dataset.frame, undefined, 'no stop-motion frames with reduced motion');
    assert.equal(word().textContent, '설명');
  } finally {
    await act(async () => { root.unmount(); });
    container.remove();
  }
});

test('the identity tabs lead with the Hero verbs and each role links out in one line', () => {
  const identity = parse(markup).querySelector('#identity');
  const tabs = [...identity.querySelectorAll('[role="tab"]')].map(tab => tab.textContent);
  assert.deepEqual(tabs, ['상상Artist', '설명Educator', '설계Developer', '제작Entrepreneur']);

  const links = [...identity.querySelectorAll('a[target="_blank"]')].map(link => [link.textContent, link.getAttribute('href')]);
  assert.deepEqual(links, [
    ['성미회 작품 아카이브 보러가기', 'https://www.skkuartclub.kr/'],
    ['교육 이력 보러가기', 'https://portfolio.yamang02.com/resume/educator'],
    ['개발 이력 보러가기', 'https://portfolio.yamang02.com/resume/developer'],
    ['사업 이력 보러가기', 'https://portfolio.yamang02.com/resume/entrepreneur'],
  ]);
  assert.match(identity.textContent, /개발과 교육을 맡는 야망솔루션 대표/);
  assert.equal(identity.textContent.includes('Resume에 정리해 두었어요'), false, 'no explanatory sentence');

  // Every photo is a button that shows its role, like the tabs.
  assert.equal(identity.querySelectorAll('[role="group"] button[aria-pressed]').length, 4);
});

test('the hand and phone strip is clipped to the second divider and moves with the bottom band', () => {
  const html = renderToString(createElement(HeroForeground));
  const clip = /clip-path:\s*inset\(([^)]*)\)/.exec(html)?.[1];
  // Gap between the middle band (35.11 + 12.94) and the bottom band (50.78), inside the frame's side margins.
  assert.equal(clip, `48.05% ${100 - 2.71 - 94.51}% 49.22% 2.71%`);
  assert.match(html, /data-depth="foreground"/);
  assert.match(html, /hero-foreground-strip/);
});

test('the layered Hero keeps the poster layout: photo inside the frame, colour middle strip, hand over the second divider', () => {
  const html = renderToString(createElement(HeroDepthLayers));
  const page = parse(html);
  const root = page.querySelector('[data-hero-depth]');
  assert.equal(root.getAttribute('aria-hidden'), 'true');
  assert.equal(root.dataset.heroDepth, 'loading', 'hidden until every layer has loaded');
  assert.match(root.getAttribute('style'), /opacity:\s*0/);
  const clips = [...html.matchAll(/clip-path:\s*inset\(([^)]*)\)/g)].map(match => match[1]);
  assert.deepEqual(clips, [
    `2.71% ${100 - 2.71 - 94.51}% ${100 - 50.78 - 46.44}% 2.71%`,
    `35.11% ${100 - 2.71 - 94.51}% ${100 - 35.11 - 12.94}% 2.71%`,
    `${35.11 + 12.94}% ${100 - 2.71 - 94.51}% ${100 - 50.78}% 2.71%`,
  ]);
  const ids = [...page.querySelectorAll('[data-depth-layer]')].map(image => image.dataset.depthLayer);
  assert.deepEqual(ids, ['wall', 'yamang', 'person', 'name', 'wall-color', 'person-color', 'hand']);
  for (const image of page.querySelectorAll('[data-depth-layer]')) {
    assert.match(image.getAttribute('srcset'), /1024w.*2048w/);
    assert.equal(image.getAttribute('alt'), '');
  }
});

test('the English prerender localizes the Hero copy and actions', () => {
  const page = parse(render('en'));
  const intro = page.querySelector('#opening .hero-intro');
  assert.match(intro.textContent, /Lee Jeongjun/);
  assert.equal(intro.querySelector('button[data-contact-entry]').textContent, 'Contact');
  assert.ok(page.querySelector('#opening a[href="/"][lang="ko"]'));
  assert.equal(intro.querySelector('h1').textContent, 'Hello, I’m Lee Jeongjun');
  assert.equal(intro.querySelector('.hero-line .sr-only').textContent, 'I imagine, explain, design, and build');
  assert.equal(intro.querySelector('.hero-line [aria-hidden="true"]').textContent, 'I imagine');
  // Nothing follows the English word, so its slot fits the word.
  assert.equal(intro.querySelector('.hero-ransom-slot').getAttribute('style'), null);
});

test('clicking a photo in the identity panel selects that role', async () => {
  const container = document.getElementById('root');
  let root;
  try {
    root = await hydrateApp(container);
    const identity = container.querySelector('#identity');
    const developerPhoto = [...identity.querySelectorAll('[role="group"] button')]
      .find(button => button.querySelector('img')?.getAttribute('alt') === '개발자 이정준');
    await act(async () => { developerPhoto.click(); });
    assert.equal(identity.querySelector('#intro-tab-developer').getAttribute('aria-selected'), 'true');
    assert.equal(developerPhoto.getAttribute('aria-pressed'), 'true');
  } finally {
    await act(async () => { root?.unmount(); });
    container.innerHTML = '';
  }
});

test('the GNB follows Hero visibility after hydration and hands focus to the Hero when it hides', async () => {
  const container = document.getElementById('root');
  let root;
  try {
    root = await hydrateApp(container);
    const nav = container.querySelector('nav');
    assert.equal(nav.dataset.hidden, 'true', 'Hero on screen at load keeps the GNB hidden');

    const observer = heroObserver();
    assert.ok(observer, 'Hero visibility is observed');
    await act(async () => observer.emit({ isIntersecting: false, intersectionRatio: 0 }));
    assert.equal(nav.dataset.hidden, 'false');
    assert.equal(nav.hasAttribute('inert'), false);

    nav.querySelector('a[href="#history"]').focus();
    assert.equal(document.activeElement.getAttribute('href'), '#history');
    await act(async () => observer.emit({ isIntersecting: true, intersectionRatio: 0.2 }));
    assert.equal(nav.dataset.hidden, 'true');
    assert.ok(nav.hasAttribute('inert'));
    assert.ok(document.activeElement.matches('#opening [data-contact-entry]'), 'focus moved to the Hero contact entry');
  } finally {
    await act(async () => root?.unmount());
  }
});

test('a page restored below the Hero shows the GNB on the first client render', async () => {
  const container = document.getElementById('root');
  container.innerHTML = markup;
  container.querySelectorAll('video').forEach(video => { video.muted = video.defaultMuted; });
  container.querySelector('#opening').getBoundingClientRect = () => ({ top: -2400, bottom: -1600, left: 0, right: 1280, width: 1280, height: 800 });
  let root;
  try {
    await act(async () => { root = hydrateRoot(container, createElement(App, { locale: 'ko' })); });
    assert.equal(container.querySelector('nav').dataset.hidden, 'false');
  } finally {
    await act(async () => root?.unmount());
  }
});

test('closing the contact form returns focus to the Hero CTA that opened it', async () => {
  const container = document.getElementById('root');
  let root;
  try {
    root = await hydrateApp(container);
    const cta = container.querySelector('#opening .hero-intro button[data-contact-entry]');
    assert.equal(cta.closest('[inert]'), null, 'reduced motion shows the final Hero at once');
    cta.focus();
    await act(async () => cta.click());
    const deadline = Date.now() + 2000;
    while (!container.querySelector('[role="dialog"]') && Date.now() < deadline) {
      await act(async () => new Promise(resolve => setTimeout(resolve, 20)));
    }
    assert.ok(container.querySelector('[role="dialog"]'));
    container.querySelector('#contact-name').focus();
    await act(async () => document.dispatchEvent(new environment.window.KeyboardEvent('keydown', { key: 'Escape' })));
    await act(async () => new Promise(resolve => requestAnimationFrame(() => resolve())));
    assert.equal(document.activeElement, cta);
  } finally {
    await act(async () => root?.unmount());
  }
});

test('final titles report completion after the bottom title, or at once when immediate', async t => {
  const container = document.getElementById('root');
  const root = createRoot(container);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  try {
    let completions = 0;
    const onComplete = () => { completions += 1; };
    await act(async () => root.render(createElement(FinalTitleBands, { accessibleLabel: 'YAMANG', onComplete, readyTitleIds: [] })));
    assert.equal(completions, 0);
    await act(async () => t.mock.timers.tick(1349));
    assert.equal(completions, 0);
    await act(async () => t.mock.timers.tick(1));
    assert.equal(completions, 1);

    await act(async () => root.render(createElement('div')));
    await act(async () => root.render(createElement(FinalTitleBands, { accessibleLabel: 'YAMANG', immediate: true, onComplete, readyTitleIds: [] })));
    assert.equal(completions, 2);
    assert.match(container.textContent, /LEE JEONGJUN/);
  } finally {
    await act(async () => root.unmount());
  }
});
