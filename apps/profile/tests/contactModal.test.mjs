import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { createServer } from 'vite';
import { createDom } from './helpers/dom.mjs';

let environment;
let server;
let ContactModal;
let content;

before(async () => {
  environment = createDom({ reducedMotion: true });
  server = await createServer({
    logLevel: 'silent',
    plugins: [{
      name: 'stub-emailjs',
      enforce: 'pre',
      load(id) {
        if (id.replaceAll('\\', '/').endsWith('/src/lib/emailjs.ts')) {
          return `export function sendContactEmail(message, toEmail) {
            return globalThis.__sendContactEmail(message, toEmail);
          }`;
        }
      },
    }],
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    appType: 'custom',
  });
  ({ ContactModal } = await server.ssrLoadModule('/src/components/ContactModal.tsx'));
  const { getProfileContent } = await server.ssrLoadModule('/src/content/index.ts');
  content = getProfileContent('ko').site.contact;
});
after(async () => { await server?.close(); environment?.close(); });

async function renderModal(onClose = () => {}) {
  const container = document.getElementById('root');
  container.innerHTML = '';
  let root;
  await act(async () => {
    root = createRoot(container);
    root.render(createElement(ContactModal, {
      content,
      closeLabel: '닫기',
      isOpen: true,
      onClose,
    }));
  });
  return { container, root };
}

function setValue(container, selector, value) {
  container.querySelector(selector).value = value;
}

async function fillValidForm(container) {
  const typeButton = [...container.querySelectorAll('button')]
    .find(button => button.textContent === '강의');
  await act(async () => typeButton.click());
  await act(async () => {
    setValue(container, '#contact-name', '홍길동');
    setValue(container, '#contact-email', 'hong@example.com');
    setValue(container, '#contact-subject', '바이브코딩 강의 문의');
    setValue(container, '#contact-message', '안녕하세요. 강의 일정 문의드립니다.');
  });
}

test('submitting an empty form shows inline errors for every field and focuses the first', async () => {
  const { container, root } = await renderModal();
  try {
    await act(async () => container.querySelector('#contact-submit').click());
    assert.match(container.textContent, /문의 유형을 선택해 주세요/);
    assert.match(container.textContent, /이름을 입력해 주세요/);
    assert.match(container.textContent, /올바른 이메일 주소를 입력해주세요/);
    assert.match(container.textContent, /제목을 입력해 주세요/);
    assert.match(container.textContent, /최소 10자 이상 입력해 주세요\. \(현재 0자\)/);
    assert.equal(document.activeElement.id, 'contact-inquiry-type');
    assert.equal(container.querySelector('#contact-email').getAttribute('aria-invalid'), 'true');
  } finally {
    await act(async () => root.unmount());
  }
});

test('invalid email and short message keep the entered values', async () => {
  const { container, root } = await renderModal();
  try {
    await fillValidForm(container);
    await act(async () => {
      setValue(container, '#contact-email', 'hong@');
      setValue(container, '#contact-message', '안녕하세요');
    });
    await act(async () => container.querySelector('#contact-submit').click());
    assert.match(container.textContent, /올바른 이메일 주소를 입력해주세요/);
    assert.match(container.textContent, /\(현재 5자\)/);
    assert.equal(container.querySelector('#contact-email').value, 'hong@');
    assert.equal(container.querySelector('#contact-message').value, '안녕하세요');
    assert.equal(document.activeElement.id, 'contact-email');
  } finally {
    await act(async () => root.unmount());
  }
});

test('a successful send replaces the form with the completion screen and passes the inquiry type', async () => {
  const sent = [];
  globalThis.__sendContactEmail = async (message, toEmail) => { sent.push({ message, toEmail }); };
  let closed = false;
  const { container, root } = await renderModal(() => { closed = true; });
  try {
    await fillValidForm(container);
    await act(async () => container.querySelector('#contact-submit').click());
    assert.equal(sent.length, 1);
    assert.equal(sent[0].message.inquiry_type, '강의');
    assert.equal(sent[0].message.subject, '바이브코딩 강의 문의');
    assert.equal(sent[0].toEmail, 'contact@yamangsolution.com');
    assert.match(container.textContent, /보냈습니다/);
    assert.match(container.textContent, /접수 확인 메일을 보냈습니다/);
    assert.match(container.textContent, /강의 · 바이브코딩 강의 문의/);
    assert.equal(container.querySelector('#contact-submit'), null);
    const closeButton = [...container.querySelectorAll('button')]
      .find(button => button.textContent === '닫기');
    await act(async () => closeButton.click());
    assert.equal(closed, true);
  } finally {
    await act(async () => root.unmount());
  }
});

test('a failed send keeps the input, shows the direct email, and offers a retry', async t => {
  globalThis.__sendContactEmail = async () => { throw new Error('send failed'); };
  t.mock.method(console, 'error', () => {});
  const { container, root } = await renderModal();
  try {
    await fillValidForm(container);
    await act(async () => container.querySelector('#contact-submit').click());
    assert.match(container.textContent, /전송에 실패했습니다/);
    assert.ok(container.querySelector('a[href="mailto:contact@yamangsolution.com"]'));
    assert.equal(container.querySelector('#contact-submit').textContent, '다시 전송');
    assert.equal(container.querySelector('#contact-name').value, '홍길동');
    assert.equal(container.querySelector('#contact-message').value, '안녕하세요. 강의 일정 문의드립니다.');
  } finally {
    await act(async () => root.unmount());
  }
});

test('while sending, the form is locked and Escape does not close the modal', async () => {
  let resolveSend;
  globalThis.__sendContactEmail = () => new Promise(resolve => { resolveSend = resolve; });
  let closed = false;
  const { container, root } = await renderModal(() => { closed = true; });
  try {
    await fillValidForm(container);
    await act(async () => container.querySelector('#contact-submit').click());
    assert.equal(container.querySelector('#contact-submit').disabled, true);
    assert.equal(container.querySelector('#contact-name').disabled, true);
    assert.match(container.querySelector('#contact-submit').textContent, /전송 중/);
    await act(async () => document.dispatchEvent(
      new environment.window.KeyboardEvent('keydown', { key: 'Escape' }),
    ));
    assert.equal(closed, false);
    await act(async () => resolveSend());
    assert.match(container.textContent, /보냈습니다/);
  } finally {
    await act(async () => root.unmount());
  }
});
