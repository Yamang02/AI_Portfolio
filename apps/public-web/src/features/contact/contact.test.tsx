// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactDialog, ResumeContact } from './index';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    },
  });
});

describe('ResumeContact', () => {
  it('keeps public links and the profile link while omitting unavailable email UI', () => {
    const html = renderToStaticMarkup(<ResumeContact links={[{ label: 'Portfolio', url: 'https://example.org' }]} />);

    expect(html).toContain('aria-label="프로필 사이트"');
    expect(html).toContain('Portfolio');
    expect(html).not.toContain('lucide-mail');
    expect(html).not.toContain('_printEmail_');
    expect(html).not.toContain('@');
  });

  it('titles the resume header links and draws Threads with its own mark', () => {
    const html = renderToStaticMarkup(<ResumeContact title="외부 링크" links={[{ label: 'threads', url: 'https://www.threads.com/@example' }]} />);
    expect(html).toContain('role="group" aria-label="외부 링크"');
    expect(html).toContain('>외부 링크</p>');
    expect(html).not.toContain('lucide-globe');
  });

  it('shows explicit email input only when one is supplied', () => {
    const html = renderToStaticMarkup(<ResumeContact links={[]} email="contact@example.org" />);

    expect(html).toContain('lucide-mail');
    expect(html).toContain('contact@example.org');
  });

  it('shows the supplied address and confirms clipboard copies', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    render(<ContactDialog open onClose={vi.fn()} email="contact@example.org" />);

    expect(screen.getByRole('dialog', { name: '메일 보내기' })).toBeTruthy();
    expect(screen.getByText('contact@example.org')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '메일 주소 복사' }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith('contact@example.org'));
    expect(await screen.findByText('복사됨')).toBeTruthy();
  });

  it('validates required fields before invoking send', async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    render(<ContactDialog open onClose={vi.fn()} email="contact@example.org" send={send} />);
    const form = screen.getByRole('dialog').querySelector('form')!;

    fireEvent.submit(form);

    await waitFor(() => expect(form.querySelectorAll(':invalid')).toHaveLength(4));
    expect(send).not.toHaveBeenCalled();
  });

  it('reports that the sender is unavailable when send rejects', async () => {
    const send = vi.fn().mockRejectedValue(new Error('sender unavailable'));
    render(<ContactDialog open onClose={vi.fn()} email="contact@example.org" send={send} />);
    const dialog = screen.getByRole('dialog');
    const form = dialog.querySelector('form')!;
    fireEvent.change(form.elements.namedItem('name') as HTMLInputElement, { target: { value: '보내는 사람' } });
    fireEvent.change(form.elements.namedItem('replyEmail') as HTMLInputElement, { target: { value: 'sender@example.com' } });
    fireEvent.change(form.elements.namedItem('subject') as HTMLInputElement, { target: { value: '문의 제목' } });
    fireEvent.change(form.elements.namedItem('message') as HTMLTextAreaElement, { target: { value: '문의 내용' } });

    fireEvent.submit(form);

    expect((await screen.findByRole('alert')).textContent).toContain('아직 메일을 보낼 수 없습니다. 위 주소로 직접 보내 주세요.');
    expect(send).toHaveBeenCalledWith({ name: '보내는 사람', replyEmail: 'sender@example.com', subject: '문의 제목', message: '문의 내용' });
  });

  it('treats a filled honeypot as success without invoking send', async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    render(<ContactDialog open onClose={vi.fn()} email="contact@example.org" send={send} />);
    const form = screen.getByRole('dialog').querySelector('form')!;
    fireEvent.change(form.elements.namedItem('website') as HTMLInputElement, { target: { value: 'bot' } });

    fireEvent.submit(form);

    expect((await screen.findByRole('status')).textContent).toContain('메시지를 보냈습니다.');
    expect(send).not.toHaveBeenCalled();
  });

  it('closes through the explicit email-enabled dialog control', () => {
    const onClose = vi.fn();
    render(<ContactDialog open onClose={onClose} email="contact@example.org" />);

    fireEvent.click(screen.getByRole('button', { name: '닫기' }));

    expect(onClose).toHaveBeenCalledOnce();
  });
});
