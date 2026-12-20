'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CircleUser, Copy, Mail, X } from 'lucide-react';
import type { Link } from '@/entities/common';
import { SiteIconLink } from '@/shared/ui';
import { Dialog } from '@/shared/ui/Overlays';
import styles from './contact.module.css';

export type ContactMessage = Readonly<{ name: string; replyEmail: string; subject: string; message: string }>;
export type ContactSend = (message: ContactMessage) => Promise<void>;
const defaultSend: ContactSend = async () => { throw new Error('아직 메일을 보낼 수 없습니다. 위 주소로 직접 보내 주세요.'); };

export function ResumeContact({ links, email, title, className }: Readonly<{ links: readonly Link[]; email?: string; title?: string; className?: string }>) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = () => { setOpen(false); window.setTimeout(() => buttonRef.current?.focus(), 0); };
  return <>
    <div className={className ? `${styles.links} ${className}` : styles.links} role={title ? 'group' : undefined} aria-label={title}>
      {title && <p className={styles.linksTitle} aria-hidden="true">{title}</p>}
      <a className={styles.textLink} href="https://www.yamang02.com/" target="_blank" rel="noreferrer" aria-label="프로필 사이트" title="프로필 사이트"><CircleUser aria-hidden="true" />프로필 사이트<span className={styles.printAddress} aria-hidden="true"> (yamang02.com)</span></a>
      {links.map((link) => <SiteIconLink key={link.url} label={link.label} url={link.url} variant="text" />)}
      {email && <button ref={buttonRef} className={styles.textLink} type="button" onClick={() => setOpen(true)}><Mail aria-hidden="true" />메일 보내기</button>}
    </div>
    {email && <span className={styles.printEmail} aria-hidden="true">{email}</span>}
    <ContactDialog open={open} onClose={close} email={email ?? ''} send={defaultSend} />
  </>;
}

export function ContactDialog({ open, onClose, email, send = defaultSend }: Readonly<{ open: boolean; onClose: () => void; email: string; send?: ContactSend }>) {
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const handleClose = () => { setState('idle'); formRef.current?.reset(); onClose(); };
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const copyEmail = async () => {
    if (!email) return;
    await navigator.clipboard.writeText(email);
    setCopied(true);
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    if (String(values.get('website') ?? '')) { setState('success'); return; }
    if (!form.reportValidity()) return;
    setState('sending');
    try {
      await send({ name: String(values.get('name') ?? ''), replyEmail: String(values.get('replyEmail') ?? ''), subject: String(values.get('subject') ?? ''), message: String(values.get('message') ?? '') });
      setState('success');
    } catch { setState('error'); }
  };
  return <Dialog open={open} onClose={handleClose} label="메일 보내기">
    <div className={styles.dialogHead}><h2>메일 보내기</h2><button type="button" aria-label="닫기" onClick={handleClose}><X aria-hidden="true" /></button></div>
    <div className={styles.dialogBody}>
      {email && <div className={styles.address}><span>{email}</span><button type="button" aria-label="메일 주소 복사" onClick={() => void copyEmail()}><Copy aria-hidden="true" /></button><span className={styles.live} aria-live="polite">{copied ? '복사됨' : ''}</span></div>}
      <hr />
      {state === 'success' ? <p role="status">메시지를 보냈습니다.</p> : <form ref={formRef} noValidate onSubmit={(event) => void submit(event)}>
        <label>이름<input name="name" required maxLength={50} /></label>
        <label>회신 받을 메일<input name="replyEmail" type="email" required /></label>
        <label>제목<input name="subject" required maxLength={100} /></label>
        <label>내용<textarea name="message" required maxLength={2000} rows={5} /></label>
        <div className={styles.honey} aria-hidden="true"><label>웹사이트<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        {state === 'error' && <p role="alert">아직 메일을 보낼 수 없습니다. 위 주소로 직접 보내 주세요.</p>}
        <div className={styles.actions}><button type="button" onClick={handleClose}>취소</button><button type="submit" disabled={state === 'sending'}>{state === 'sending' ? '보내는 중' : '보내기'}</button></div>
      </form>}
    </div>
  </Dialog>;
}
