import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '@/utils/translation';
import useTheme from '@/hooks/useTheme';
import type { Locale } from '@/types/locale';

type Turnstile = {
  ready: (callback: () => void) => void;
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      theme: 'light' | 'dark';
      language: Locale;
      size: 'flexible';
      'response-field': false;
      callback: (token: string) => void;
      'error-callback': () => void;
      'expired-callback': () => void;
      'timeout-callback': () => void;
    }
  ) => string;
  remove: (id: string) => void;
};

type Props = {
  siteKey: string;
  locale: Locale;
  onToken: (token: string | null) => void;
};

export default function TurnstileWidget({ siteKey, locale, onToken }: Props) {
  const t = useTranslation();
  const { theme } = useTheme();
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const turnstile = (window as Window & { turnstile?: Turnstile }).turnstile;
    if (!ready || !turnstile || !container.current) return;
    let active = true;
    const invalidate = () => {
      if (active) onToken(null);
    };
    const fail = () => {
      if (!active) return;
      invalidate();
      setError(true);
    };
    let id: string | undefined;
    try {
      turnstile.ready(() => {
        if (!active || !container.current) return;
        try {
          id = turnstile.render(container.current, {
            sitekey: siteKey,
            action: 'inquiry',
            theme,
            language: locale,
            size: 'flexible',
            'response-field': false,
            callback: (token) => {
              if (!active) return;
              setError(false);
              onToken(token);
            },
            'expired-callback': invalidate,
            'error-callback': fail,
            'timeout-callback': fail,
          });
        } catch {
          fail();
        }
      });
    } catch {
      fail();
    }
    return () => {
      active = false;
      onToken(null);
      if (id !== undefined) turnstile.remove(id);
    };
  }, [ready, siteKey, locale, theme, onToken]);

  return (
    <div>
      <Script
        id="turnstile"
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
        onError={() => {
          onToken(null);
          setError(true);
        }}
      />
      <div ref={container} className="min-h-[65px] max-w-full" />
      {error && (
        <p role="alert" className="mt-2 text-sm text-text-secondary">
          {t.verificationError}
        </p>
      )}
    </div>
  );
}
