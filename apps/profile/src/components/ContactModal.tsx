import { useCallback, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { ProfileSiteContent } from '../content/types';
import { useModalBehavior } from '../hooks/useModalBehavior';
import { sendContactEmail } from '../lib/emailjs';
import { Icon } from './Icon';

interface ContactModalProps {
  readonly content: ProfileSiteContent['contact'];
  readonly closeLabel: string;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

type ContactField = 'inquiryType' | 'name' | 'email' | 'subject' | 'message';
type ContactStatus = 'idle' | 'sending' | 'sent' | 'failed';

const FIELD_ELEMENT_IDS: Record<ContactField, string> = {
  inquiryType: 'contact-inquiry-type',
  name: 'contact-name',
  email: 'contact-email',
  subject: 'contact-subject',
  message: 'contact-message',
};

const LABEL_CLASS = 'mb-2 block font-label text-xs uppercase tracking-wider text-on-surface-variant';

function inputClass(hasError: boolean) {
  return `w-full rounded-lg border bg-surface-container-low px-4 py-3 font-body text-sm text-on-surface transition-colors duration-200 placeholder:text-outline focus:bg-surface focus:outline-none disabled:opacity-60 ${
    hasError
      ? 'border-error focus:border-error'
      : 'border-outline-variant/40 focus:border-primary'
  }`;
}

export function ContactModal({ content, closeLabel, isOpen, onClose }: ContactModalProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<ContactStatus>('idle');
  const [inquiryType, setInquiryType] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [sentSummary, setSentSummary] = useState<string | null>(null);
  const isSending = status === 'sending';

  const closeModal = useCallback(() => {
    if (isSending) {
      return;
    }
    formRef.current?.reset();
    setStatus('idle');
    setInquiryType(null);
    setErrors({});
    setSentSummary(null);
    onClose();
  }, [isSending, onClose]);

  useModalBehavior(isOpen, closeModal);

  const clearError = (field: ContactField) => {
    setErrors(current => {
      if (!current[field]) {
        return current;
      }
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const fromName = String(formData.get('from_name') ?? '').trim();
    const fromEmail = String(formData.get('from_email') ?? '').trim();
    const subject = String(formData.get('subject') ?? '').trim();
    const message = String(formData.get('message') ?? '').trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const nextErrors: Partial<Record<ContactField, string>> = {};
    if (!inquiryType) {
      nextErrors.inquiryType = content.inquiryTypeValidationMessage;
    }
    if (!fromName) {
      nextErrors.name = content.nameValidationMessage;
    }
    if (!emailRegex.test(fromEmail)) {
      nextErrors.email = content.emailValidationMessage;
    }
    if (!subject) {
      nextErrors.subject = content.subjectValidationMessage;
    }
    if (message.length < 10) {
      nextErrors.message = content.messageValidationMessage.replace('{count}', String(message.length));
    }
    setErrors(nextErrors);

    const firstErrorField = (Object.keys(FIELD_ELEMENT_IDS) as ContactField[])
      .find(field => nextErrors[field]);
    if (firstErrorField || !inquiryType) {
      if (firstErrorField) {
        formRef.current
          ?.querySelector<HTMLElement>(`#${FIELD_ELEMENT_IDS[firstErrorField]}`)
          ?.focus();
      }
      return;
    }

    setStatus('sending');

    try {
      await sendContactEmail({
        from_name: fromName,
        from_email: fromEmail,
        inquiry_type: inquiryType,
        subject,
        message,
      }, content.toEmail);
      const typeLabel = content.inquiryTypes.find(type => type.value === inquiryType)?.label
        ?? inquiryType;
      setSentSummary(`${typeLabel} · ${subject}`);
      setStatus('sent');
    } catch (error) {
      console.error('Contact form send failed', error);
      setStatus('failed');
    }
  };

  const fieldError = (field: ContactField) => errors[field] ? (
    <p className="mt-1.5 font-body text-[0.8125rem] text-error" id={`${FIELD_ELEMENT_IDS[field]}-error`}>
      {errors[field]}
    </p>
  ) : null;

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-[150] items-center justify-center bg-black/60 p-4 backdrop-blur-sm md:p-8 ${isOpen ? 'flex' : 'hidden'}`}
      onClick={event => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <div
        aria-modal={isOpen}
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-xl bg-surface shadow-2xl md:max-h-[calc(100dvh-4rem)]"
        role="dialog"
      >
        <div className="flex items-center justify-between border-b border-outline-variant/20 px-8 pb-6 pt-8">
          <div>
            <p className="mb-1 font-label text-[0.65rem] uppercase tracking-widest text-secondary">
              {content.eyebrow}
            </p>
            <h2 className="font-headline text-2xl text-on-surface">{content.title}</h2>
          </div>
          <button
            aria-label={closeLabel}
            className="flex size-9 items-center justify-center rounded-full bg-surface-container transition-colors duration-200 hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isSending}
            onClick={closeModal}
            type="button"
          >
            <Icon className="text-xl text-on-surface-variant" name="close" />
          </button>
        </div>
        {status === 'sent' ? (
          <div className="px-8 py-10 text-center" role="status">
            <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
              <Icon className="text-2xl" name="check" />
            </div>
            <h3 className="mb-2.5 font-headline text-2xl text-on-surface">{content.successTitle}</h3>
            <p className="font-body text-sm leading-relaxed text-on-surface-variant">
              {content.successDescription}
            </p>
            {sentSummary && (
              <p className="mt-5 inline-block border border-outline-variant/40 bg-surface-container-low px-3.5 py-2 font-body text-[0.8125rem] text-on-surface">
                {sentSummary}
              </p>
            )}
            <div className="mt-7">
              <button
                className="rounded-none bg-primary px-6 py-2.5 font-label text-sm text-on-primary transition-colors duration-200 hover:bg-primary-dim"
                onClick={closeModal}
                type="button"
              >
                {closeLabel}
              </button>
            </div>
          </div>
        ) : (
          <form className="space-y-5 px-8 py-6" noValidate onSubmit={handleSubmit} ref={formRef}>
            {status === 'failed' && (
              <div
                className="border border-error/40 bg-error-container/20 px-4 py-3 font-body text-sm leading-relaxed text-on-error-container"
                role="alert"
              >
                <p>{content.sendFailedMessage}</p>
                <p className="mt-1">
                  {content.directEmailLabel}{' '}
                  <a className="text-error underline underline-offset-2" href={`mailto:${content.toEmail}`}>
                    {content.toEmail}
                  </a>
                </p>
              </div>
            )}
            <div>
              <span className={LABEL_CLASS} id="contact-inquiry-type-label">
                {content.inquiryTypeLabel}
              </span>
              <div
                aria-describedby={errors.inquiryType ? 'contact-inquiry-type-error' : undefined}
                aria-labelledby="contact-inquiry-type-label"
                className="grid grid-cols-3 gap-2"
                role="group"
              >
                {content.inquiryTypes.map((type, index) => {
                  const isSelected = inquiryType === type.value;
                  return (
                    <button
                      aria-pressed={isSelected}
                      className={`rounded-none border px-2 py-2.5 font-label text-sm transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                        isSelected
                          ? 'border-primary bg-primary font-semibold text-on-primary'
                          : errors.inquiryType
                            ? 'border-error bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                            : 'border-outline-variant/40 bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                      }`}
                      disabled={isSending}
                      id={index === 0 ? 'contact-inquiry-type' : undefined}
                      key={type.value}
                      onClick={() => {
                        setInquiryType(type.value);
                        clearError('inquiryType');
                      }}
                      type="button"
                    >
                      {type.label}
                    </button>
                  );
                })}
              </div>
              {fieldError('inquiryType')}
            </div>
            <div>
              <label className={LABEL_CLASS} htmlFor="contact-name">
                {content.nameLabel}
              </label>
              <input
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
                aria-invalid={Boolean(errors.name)}
                className={inputClass(Boolean(errors.name))}
                disabled={isSending}
                id="contact-name"
                name="from_name"
                onChange={() => clearError('name')}
                placeholder={content.namePlaceholder}
                required
                type="text"
              />
              {fieldError('name')}
            </div>
            <div>
              <label className={LABEL_CLASS} htmlFor="contact-email">
                {content.emailLabel}
              </label>
              <input
                aria-describedby={errors.email ? 'contact-email-error' : undefined}
                aria-invalid={Boolean(errors.email)}
                autoComplete="email"
                className={inputClass(Boolean(errors.email))}
                disabled={isSending}
                id="contact-email"
                inputMode="email"
                name="from_email"
                onChange={() => clearError('email')}
                placeholder={content.emailPlaceholder}
                required
                type="email"
              />
              {fieldError('email')}
            </div>
            <div>
              <label className={LABEL_CLASS} htmlFor="contact-subject">
                {content.subjectLabel}
              </label>
              <input
                aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                aria-invalid={Boolean(errors.subject)}
                className={inputClass(Boolean(errors.subject))}
                disabled={isSending}
                id="contact-subject"
                name="subject"
                onChange={() => clearError('subject')}
                placeholder={content.subjectPlaceholder}
                required
                type="text"
              />
              {fieldError('subject')}
            </div>
            <div>
              <label className={LABEL_CLASS} htmlFor="contact-message">
                {content.messageLabel}
              </label>
              <textarea
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                aria-invalid={Boolean(errors.message)}
                className={`${inputClass(Boolean(errors.message))} resize-none`}
                disabled={isSending}
                id="contact-message"
                name="message"
                onChange={() => clearError('message')}
                placeholder={content.messagePlaceholder}
                required
                rows={4}
              />
              {fieldError('message')}
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                className="rounded-none border border-outline-variant/40 px-6 py-2.5 font-label text-sm text-on-surface-variant transition-colors duration-200 hover:bg-surface-container-low hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isSending}
                onClick={closeModal}
                type="button"
              >
                {content.cancelLabel}
              </button>
              <button
                className="rounded-none bg-primary px-6 py-2.5 font-label text-sm text-on-primary transition-colors duration-200 hover:bg-primary-dim disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isSending}
                id="contact-submit"
                type="submit"
              >
                {isSending
                  ? content.sendingLabel
                  : status === 'failed'
                    ? content.retryLabel
                    : content.submitLabel}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
