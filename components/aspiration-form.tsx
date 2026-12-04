'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AlertCircle, Check, CheckCircle2, Copy, ShieldAlert } from 'lucide-react';
import {
  ASPIRATION_CATEGORIES,
  ASPIRATION_LIMITS,
  ASPIRATION_ROLES,
  validateAspirationSubmission,
  type AspirationValidationResult,
} from '@/lib/aspiration-validation';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/language-provider';
import {
  ASPIRATION_CATEGORY_LABELS_I18N,
  ASPIRATION_ROLE_LABELS_I18N,
  ASPIRASI_COPY,
} from '@/lib/i18n-aspirasi';

interface SubmissionSuccess {
  referenceCode: string;
  createdAt: string;
}

type FieldErrorFlags = Partial<Record<keyof AspirationValidationResult['fieldErrors'], boolean>>;
type ServerErrorKey = 'rateLimit' | 'duplicate' | 'validationFailed' | 'networkError' | null;

export function AspirationForm() {
  const { locale } = useLanguage();
  const copy = ASPIRASI_COPY[locale];
  const catLabels = ASPIRATION_CATEGORY_LABELS_I18N[locale];
  const roleLabels = ASPIRATION_ROLE_LABELS_I18N[locale];
  const dateLocale = locale === 'id' ? 'id-ID' : 'en-US';

  const [category, setCategory] = useState<string>('');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [submitterRole, setSubmitterRole] = useState<string>('');
  const [submitterRoleOther, setSubmitterRoleOther] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submitterName, setSubmitterName] = useState('');
  const [submitterContact, setSubmitterContact] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [fieldErrorFlags, setFieldErrorFlags] = useState<FieldErrorFlags>({});
  const [serverErrorKey, setServerErrorKey] = useState<ServerErrorKey>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<SubmissionSuccess | null>(null);
  const [copied, setCopied] = useState(false);

  const serverErrorMessage = serverErrorKey ? copy.errors[serverErrorKey] : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerErrorKey(null);

    const validation = validateAspirationSubmission({
      category,
      title,
      details,
      submitterRole,
      submitterRoleOther: submitterRole === 'Lainnya' ? submitterRoleOther : '',
      isAnonymous,
      submitterName: isAnonymous ? '' : submitterName,
      submitterContact: isAnonymous ? '' : submitterContact,
      honeypot,
    });

    if (!validation.valid) {
      setFieldErrorFlags({
        category: Boolean(validation.fieldErrors.category),
        title: Boolean(validation.fieldErrors.title),
        details: Boolean(validation.fieldErrors.details),
        submitterRole: Boolean(validation.fieldErrors.submitterRole),
        submitterRoleOther: Boolean(validation.fieldErrors.submitterRoleOther),
        submitterName: Boolean(validation.fieldErrors.submitterName),
        submitterContact: Boolean(validation.fieldErrors.submitterContact),
        form: Boolean(validation.fieldErrors.form),
      });
      return;
    }

    setFieldErrorFlags({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/aspirasi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          title,
          details,
          submitterRole,
          submitterRoleOther: submitterRole === 'Lainnya' ? submitterRoleOther : '',
          isAnonymous,
          submitterName: isAnonymous ? '' : submitterName,
          submitterContact: isAnonymous ? '' : submitterContact,
          honeypot,
          website: honeypot,
        }),
      });

      const payload = (await response.json()) as {
        referenceCode?: string;
        createdAt?: string;
        code?: string;
      };

      if (!response.ok) {
        if (payload.code === 'RATE_LIMIT') {
          setServerErrorKey('rateLimit');
        } else if (payload.code === 'DUPLICATE') {
          setServerErrorKey('duplicate');
        } else {
          setServerErrorKey('validationFailed');
        }
        return;
      }

      if (payload.referenceCode && payload.createdAt) {
        setSuccess({
          referenceCode: payload.referenceCode,
          createdAt: payload.createdAt,
        });
        setCategory('');
        setTitle('');
        setDetails('');
        setSubmitterRole('');
        setSubmitterRoleOther('');
        setSubmitterName('');
        setSubmitterContact('');
        setIsAnonymous(true);
      }
    } catch {
      setServerErrorKey('networkError');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (success) {
    return (
      <section
        aria-live="polite"
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex items-start gap-3.5">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-ocean" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ocean">
              {copy.successEyebrow}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-ink">{copy.successTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{copy.successBody}</p>

            <div className="mt-5 rounded-lg border border-slate-200 bg-[#f4f7f6] px-4 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                    {copy.refCodeLabel}
                  </p>
                  <p className="mt-1 select-all font-mono text-lg font-bold tracking-wider text-ink">
                    {success.referenceCode}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(success.referenceCode);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2500);
                    } catch {
                      // fallback ignored
                    }
                  }}
                  className="rounded-lg"
                >
                  {copied ? (
                    <>
                      <Check size={14} aria-hidden="true" />
                      {copy.copiedCode}
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden="true" />
                      {copy.copyCode}
                    </>
                  )}
                </Button>
              </div>
              <p className="mt-2 text-xs text-slate-600">
                <strong>{copy.importantLead}</strong> {copy.importantBody}{' '}
                <Link href="/aspirasi/status" className="font-semibold text-ocean underline">
                  {copy.importantLink}
                </Link>
                .
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {copy.recordedLabel} {new Date(success.createdAt).toLocaleString(dateLocale)}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCopied(false);
                  setSuccess(null);
                }}
                className="rounded-lg"
              >
                {copy.submitAnother}
              </Button>
              <Button asChild size="sm" className="rounded-lg">
                <Link href="/aspirasi/status">{copy.trackStatusBtn}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="border-b border-slate-100 pb-5">
        <h2 className="text-lg font-semibold text-ink">{copy.formHeading}</h2>
        <p className="mt-1 text-sm text-slate-600">
          {copy.requiredPrefix} <span className="font-semibold text-red-600">*</span> {copy.requiredSuffix}
        </p>
      </div>

      {serverErrorMessage && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverErrorMessage}</span>
        </div>
      )}

      <div
        className="pointer-events-none fixed -left-[9999px] top-0 h-0 w-0 overflow-hidden opacity-0"
        aria-hidden="true"
      >
        <label htmlFor="aspiration-website">Website</label>
        <input
          id="aspiration-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="mt-6 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="aspiration-category" className="block text-sm font-medium text-ink">
              {copy.categoryLabel} <span className="text-red-600">*</span>
            </label>
            <select
              id="aspiration-category"
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-invalid={Boolean(fieldErrorFlags.category)}
              aria-describedby={fieldErrorFlags.category ? 'err-category' : undefined}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            >
              <option value="">{copy.categoryPlaceholder}</option>
              {ASPIRATION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {catLabels[cat]}
                </option>
              ))}
            </select>
            {fieldErrorFlags.category && (
              <p id="err-category" className="mt-1.5 text-xs font-medium text-red-600">
                {copy.errors.category}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="aspiration-role" className="block text-sm font-medium text-ink">
              {copy.roleLabel}{' '}
              <span className="text-xs font-normal text-slate-500">{copy.optionalTag}</span>
            </label>
            <select
              id="aspiration-role"
              name="submitterRole"
              value={submitterRole}
              onChange={(e) => {
                setSubmitterRole(e.target.value);
                if (e.target.value !== 'Lainnya') setSubmitterRoleOther('');
              }}
              aria-invalid={Boolean(fieldErrorFlags.submitterRole)}
              aria-describedby={fieldErrorFlags.submitterRole ? 'err-role' : 'hint-role'}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            >
              <option value="">{copy.rolePreferNot}</option>
              {ASPIRATION_ROLES.map((role) => (
                <option key={role} value={role}>
                  {roleLabels[role]}
                </option>
              ))}
            </select>
            <p id="hint-role" className="mt-1 text-[11px] text-slate-500">
              {copy.roleHint}
            </p>
            {fieldErrorFlags.submitterRole && (
              <p id="err-role" className="mt-1 text-xs font-medium text-red-600">
                {copy.errors.submitterRole}
              </p>
            )}
          </div>
        </div>

        {submitterRole === 'Lainnya' && (
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="aspiration-role-other" className="block text-sm font-medium text-ink">
                {copy.roleOtherLabel}{' '}
                <span className="text-xs font-normal text-slate-500">{copy.optionalTag}</span>
              </label>
              <span className="font-mono text-xs text-slate-500">
                {submitterRoleOther.length}/{ASPIRATION_LIMITS.roleOtherMax}
              </span>
            </div>
            <input
              id="aspiration-role-other"
              name="submitterRoleOther"
              type="text"
              value={submitterRoleOther}
              onChange={(e) => setSubmitterRoleOther(e.target.value)}
              maxLength={ASPIRATION_LIMITS.roleOtherMax}
              placeholder={copy.roleOtherPlaceholder}
              aria-invalid={Boolean(fieldErrorFlags.submitterRoleOther)}
              aria-describedby={fieldErrorFlags.submitterRoleOther ? 'err-role-other' : undefined}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            />
            {fieldErrorFlags.submitterRoleOther && (
              <p id="err-role-other" className="mt-1 text-xs font-medium text-red-600">
                {copy.errors.submitterRoleOther(ASPIRATION_LIMITS.roleOtherMax)}
              </p>
            )}
          </div>
        )}

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="aspiration-title" className="block text-sm font-medium text-ink">
              {copy.subjectLabel} <span className="text-red-600">*</span>
            </label>
            <span className="font-mono text-xs text-slate-500">
              {title.length}/{ASPIRATION_LIMITS.titleMax}
            </span>
          </div>
          <input
            id="aspiration-title"
            name="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={ASPIRATION_LIMITS.titleMax}
            placeholder={copy.subjectPlaceholder}
            aria-invalid={Boolean(fieldErrorFlags.title)}
            aria-describedby={fieldErrorFlags.title ? 'err-title' : undefined}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
          />
          {fieldErrorFlags.title && (
            <p id="err-title" className="mt-1.5 text-xs font-medium text-red-600">
              {copy.errors.titleMinMax(ASPIRATION_LIMITS.titleMin, ASPIRATION_LIMITS.titleMax)}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="aspiration-details" className="block text-sm font-medium text-ink">
              {copy.detailsLabel} <span className="text-red-600">*</span>
            </label>
            <span className="font-mono text-xs text-slate-500">
              {details.length}/{ASPIRATION_LIMITS.detailsMax}
            </span>
          </div>
          <textarea
            id="aspiration-details"
            name="details"
            rows={5}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            maxLength={ASPIRATION_LIMITS.detailsMax}
            placeholder={copy.detailsPlaceholder}
            aria-invalid={Boolean(fieldErrorFlags.details)}
            aria-describedby={fieldErrorFlags.details ? 'err-details' : 'hint-details'}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-6 text-ink placeholder:text-slate-400 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
          />
          <p id="hint-details" className="mt-1.5 text-xs text-slate-500">
            {copy.detailsHintPrefix} {ASPIRATION_LIMITS.detailsMin} {copy.detailsHintSuffix}
          </p>
          {fieldErrorFlags.details && (
            <p id="err-details" className="mt-1 text-xs font-medium text-red-600">
              {copy.errors.detailsMinMax(ASPIRATION_LIMITS.detailsMin, ASPIRATION_LIMITS.detailsMax)}
            </p>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-[#f8faf9] p-4">
          <div className="flex items-start gap-3">
            <input
              id="aspiration-anonymous"
              name="isAnonymous"
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-ocean focus:ring-ocean"
            />
            <div>
              <label htmlFor="aspiration-anonymous" className="cursor-pointer text-sm font-semibold text-ink">
                {copy.anonymousLabel}
              </label>
              <p className="mt-1 text-xs leading-5 text-slate-600">{copy.anonymousHint}</p>
            </div>
          </div>

          {!isAnonymous && (
            <div className="mt-4 grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
              <div>
                <label htmlFor="aspiration-name" className="block text-xs font-semibold text-slate-700">
                  {copy.nameLabel} <span className="font-normal text-slate-500">{copy.optionalTag}</span>
                </label>
                <input
                  id="aspiration-name"
                  name="submitterName"
                  type="text"
                  value={submitterName}
                  onChange={(e) => setSubmitterName(e.target.value)}
                  maxLength={ASPIRATION_LIMITS.nameMax}
                  placeholder={copy.namePlaceholder}
                  aria-invalid={Boolean(fieldErrorFlags.submitterName)}
                  aria-describedby={fieldErrorFlags.submitterName ? 'err-name' : undefined}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
                />
                {fieldErrorFlags.submitterName && (
                  <p id="err-name" className="mt-1 text-xs font-medium text-red-600">
                    {copy.errors.submitterName(ASPIRATION_LIMITS.nameMax)}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="aspiration-contact" className="block text-xs font-semibold text-slate-700">
                  {copy.contactLabel}{' '}
                  <span className="font-normal text-slate-500">{copy.optionalTag}</span>
                </label>
                <input
                  id="aspiration-contact"
                  name="submitterContact"
                  type="text"
                  value={submitterContact}
                  onChange={(e) => setSubmitterContact(e.target.value)}
                  maxLength={ASPIRATION_LIMITS.contactMax}
                  placeholder={copy.contactPlaceholder}
                  aria-invalid={Boolean(fieldErrorFlags.submitterContact)}
                  aria-describedby={fieldErrorFlags.submitterContact ? 'err-contact' : undefined}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
                />
                {fieldErrorFlags.submitterContact && (
                  <p id="err-contact" className="mt-1 text-xs font-medium text-red-600">
                    {copy.errors.submitterContact(ASPIRATION_LIMITS.contactMax)}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs leading-5 text-slate-600">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-ocean" aria-hidden="true" />
          <p>
            <strong>{copy.privacyLead}</strong> {copy.privacyBody}
          </p>
        </div>

        <div className="flex items-center justify-end pt-2">
          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full rounded-lg sm:w-auto">
            {isSubmitting ? copy.submitBusy : copy.submitIdle}
          </Button>
        </div>
      </div>
    </form>
  );
}
