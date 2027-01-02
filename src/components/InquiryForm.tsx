import { useRef, useState, type FormEvent } from 'react';
import { useTranslation } from '@/utils/translation';
import { getPublishedPrivacyNotice, PRIVACY_PATH } from '@/config/privacy';
import Link from 'next/link';
import type { Locale } from '@/types/locale';
import TurnstileWidget from './TurnstileWidget';

type Props = {
  siteKey: string | null;
  locale: Locale;
  productId: string | null;
  disabled: boolean;
};

type Status =
  | 'idle'
  | 'sending'
  | 'sent'
  | 'invalid'
  | 'challenge'
  | 'missingProduct'
  | 'unavailable'
  | 'rateLimited';

export default function InquiryForm({ siteKey, locale, productId, disabled }: Props) {
  const t = useTranslation();
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [widgetVersion, setWidgetVersion] = useState(0);
  const sending = useRef(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current || disabled || !siteKey || !token) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    sending.current = true;
    setStatus('sending');
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name') || null,
          email: data.get('email'),
          message: data.get('message'),
          locale,
          productId,
          token,
        }),
        signal: AbortSignal.timeout(35000),
      });
      if (response.status === 429) {
        setStatus('rateLimited');
      } else {
        const result = await response.json();
        if (response.ok && result.code === 'sent') {
          form.reset();
          setStatus('sent');
        } else if (['invalid', 'challenge', 'missingProduct'].includes(result.code)) {
          setStatus(result.code);
        } else {
          setStatus('unavailable');
        }
      }
    } catch {
      setStatus('unavailable');
    } finally {
      // Tokens may be consumed even if the request times out. Request a new
      // challenge, while the server's idempotency key protects a retry.
      sending.current = false;
      setToken(null);
      setWidgetVersion((version) => version + 1);
    }
  };

  const feedback = {
    idle: '',
    sending: t.inquirySending,
    sent: t.inquirySent,
    invalid: t.inquiryInvalid,
    challenge: t.inquiryChallenge,
    missingProduct: t.inquiryMissingProduct,
    unavailable: t.inquiryFailed,
    rateLimited: t.inquiryRateLimited,
  }[status];

  return (
    <form method="post" action="/api/inquiry" onSubmit={handleSubmit} className="space-y-5">
      <fieldset
        disabled={disabled || !siteKey || status === 'sending'}
        aria-busy={status === 'sending'}
        className="min-w-0 space-y-5"
      >
        <legend className="text-sm text-text-secondary">{t.inquiryRequiredFields}</legend>
        <div>
          <label htmlFor="inquiry-name" className="inquiry-label">
            {t.inquiryName}
          </label>
          <input
            id="inquiry-name"
            name="name"
            autoComplete="name"
            maxLength={100}
            className="inquiry-input"
          />
        </div>
        <div>
          <label htmlFor="inquiry-email" className="inquiry-label">
            {t.inquiryEmail}
          </label>
          <input
            id="inquiry-email"
            type="email"
            name="email"
            autoComplete="email"
            required
            maxLength={254}
            className="inquiry-input"
          />
        </div>
        <div>
          <label htmlFor="inquiry-message" className="inquiry-label">
            {t.inquiryMessage}
          </label>
          <textarea
            id="inquiry-message"
            name="message"
            rows={6}
            required
            minLength={10}
            maxLength={2000}
            aria-describedby="inquiry-sensitive inquiry-privacy"
            className="inquiry-input resize-y"
          />
          <p id="inquiry-sensitive" className="mt-2 text-sm leading-6 text-text-secondary">
            {t.inquirySensitiveNotice}
          </p>
        </div>
        <p id="inquiry-privacy" className="text-sm leading-6 text-text-secondary">
          {t.inquiryPrivacy}
          {getPublishedPrivacyNotice() && (
            <>
              {' '}
              <Link
                href={PRIVACY_PATH}
                className="underline underline-offset-4 focus-visible:outline"
              >
                {t.privacyTitle}
              </Link>
            </>
          )}
        </p>
        {!disabled && siteKey && (
          <TurnstileWidget
            key={widgetVersion}
            siteKey={siteKey}
            locale={locale}
            onToken={setToken}
          />
        )}
        <button
          type="submit"
          disabled={!token || disabled || !siteKey || status === 'sending'}
          className="inquiry-button w-full sm:w-auto"
        >
          {status === 'sending' ? t.inquirySending : t.inquirySend}
        </button>
      </fieldset>
      <p role="status" aria-live="polite" className="min-h-6 text-sm leading-6 text-text">
        {feedback}
      </p>
    </form>
  );
}
