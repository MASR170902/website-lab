'use client';

import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Search } from 'lucide-react';
import type { AspirationStatus } from '@/lib/aspiration-validation';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/language-provider';
import {
  ASPIRATION_STATUS_LABELS_I18N,
  ASPIRASI_COPY,
} from '@/lib/i18n-aspirasi';

interface StatusLookupResult {
  referenceCode: string;
  status: AspirationStatus;
  createdAt: string;
  updatedAt: string;
  publicResponse: string | null;
}

type LookupErrorKey = 'invalidFormat' | 'tooMany' | 'notFound' | 'network' | null;

export function AspirationStatusLookup() {
  const { locale } = useLanguage();
  const copy = ASPIRASI_COPY[locale].statusPage;
  const statusLabels = ASPIRATION_STATUS_LABELS_I18N[locale];
  const dateLocale = locale === 'id' ? 'id-ID' : 'en-US';

  const [referenceCode, setReferenceCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorKey, setErrorKey] = useState<LookupErrorKey>(null);
  const [result, setResult] = useState<StatusLookupResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorKey(null);
    setResult(null);

    const trimmed = referenceCode.trim().toUpperCase();
    if (!/^PNS-ASP-\d{8}-[A-F0-9]{6}$/.test(trimmed)) {
      setErrorKey('invalidFormat');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/aspirasi/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referenceCode: trimmed }),
      });

      const payload = (await response.json()) as StatusLookupResult & { error?: string };
      if (!response.ok) {
        setErrorKey(response.status === 429 ? 'tooMany' : 'notFound');
        return;
      }

      setResult(payload);
    } catch {
      setErrorKey('network');
    } finally {
      setIsLoading(false);
    }
  }

  const errorMessage = errorKey ? copy[errorKey] : null;

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <label htmlFor="lookup-ref-code" className="block text-sm font-semibold text-ink">
          {copy.label}
        </label>
        <p className="mt-1 text-xs text-slate-600">{copy.hint}</p>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="lookup-ref-code"
              type="text"
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value)}
              placeholder="PNS-ASP-YYYYMMDD-XXXXXX"
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 font-mono text-sm uppercase text-ink placeholder:text-slate-400 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            />
          </div>
          <Button type="submit" size="lg" disabled={isLoading} className="rounded-lg sm:w-auto">
            {isLoading ? copy.checkBusy : copy.checkIdle}
          </Button>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}
      </form>

      {result && (
        <section
          aria-live="polite"
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                {ASPIRASI_COPY[locale].refCodeLabel}
              </p>
              <p className="mt-0.5 font-mono text-base font-bold text-ink">
                {result.referenceCode}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-ocean/30 bg-[#edf5f7] px-3 py-1 text-xs font-semibold text-ocean">
              <CheckCircle2 size={14} aria-hidden="true" />
              {copy.statusPrefix} {statusLabels[result.status] ?? result.status}
            </span>
          </div>

          <div className="mt-4 grid gap-3 text-xs text-slate-600 sm:grid-cols-2">
            <div>
              <span className="font-semibold text-ink">{copy.submittedLabel}</span>{' '}
              {new Date(result.createdAt).toLocaleString(dateLocale)}
            </div>
            <div>
              <span className="font-semibold text-ink">{copy.updatedLabel}</span>{' '}
              {new Date(result.updatedAt).toLocaleString(dateLocale)}
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-slate-200 bg-[#f8faf9] p-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
              {copy.responseTitle}
            </h2>
            {result.publicResponse ? (
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-ink">
                {result.publicResponse}
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-500">{copy.responseEmpty}</p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
