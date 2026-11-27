'use client';

import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Search } from 'lucide-react';
import {
  ASPIRATION_STATUS_LABELS,
  type AspirationStatus,
} from '@/lib/aspiration-validation';
import { Button } from '@/components/ui/button';

interface StatusLookupResult {
  referenceCode: string;
  status: AspirationStatus;
  createdAt: string;
  updatedAt: string;
  publicResponse: string | null;
}

export function AspirationStatusLookup() {
  const [referenceCode, setReferenceCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<StatusLookupResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResult(null);

    const trimmed = referenceCode.trim().toUpperCase();
    if (!/^PNS-ASP-\d{8}-[A-F0-9]{6}$/.test(trimmed)) {
      setError('Enter a valid reference code format (example: PNS-ASP-20261127-A1B2C3).');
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
        setError(
          response.status === 429
            ? 'Too many lookup attempts. Please wait a few minutes.'
            : 'No submission was found matching that reference code.',
        );
        return;
      }

      setResult(payload);
    } catch {
      setError('Network error while checking status. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <label htmlFor="lookup-ref-code" className="block text-sm font-semibold text-ink">
          Aspiration Reference Code
        </label>
        <p className="mt-1 text-xs text-slate-600">
          Enter the unique reference code generated when you submitted your aspiration.
        </p>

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
            {isLoading ? 'Checking...' : 'Check Status'}
          </Button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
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
                Reference Code
              </p>
              <p className="mt-0.5 font-mono text-base font-bold text-ink">
                {result.referenceCode}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-ocean/30 bg-[#edf5f7] px-3 py-1 text-xs font-semibold text-ocean">
              <CheckCircle2 size={14} aria-hidden="true" />
              Status: {ASPIRATION_STATUS_LABELS[result.status] ?? result.status}
            </span>
          </div>

          <div className="mt-4 grid gap-3 text-xs text-slate-600 sm:grid-cols-2">
            <div>
              <span className="font-semibold text-ink">Submitted:</span>{' '}
              {new Date(result.createdAt).toLocaleString('en-US')}
            </div>
            <div>
              <span className="font-semibold text-ink">Last Updated:</span>{' '}
              {new Date(result.updatedAt).toLocaleString('en-US')}
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-slate-200 bg-[#f8faf9] p-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
              Official Lab Response
            </h2>
            {result.publicResponse ? (
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-ink">
                {result.publicResponse}
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-500">
                No written response has been published yet for this reference code.
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
