'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AlertCircle, Check, CheckCircle2, Copy, ShieldAlert } from 'lucide-react';
import {
  ASPIRATION_CATEGORIES,
  ASPIRATION_CATEGORY_LABELS,
  ASPIRATION_LIMITS,
  ASPIRATION_ROLES,
  ASPIRATION_ROLE_LABELS,
  validateAspirationSubmission,
  type AspirationValidationResult,
} from '@/lib/aspiration-validation';
import { Button } from '@/components/ui/button';

interface SubmissionSuccess {
  referenceCode: string;
  createdAt: string;
}

export function AspirationForm() {
  const [category, setCategory] = useState<string>('');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [submitterRole, setSubmitterRole] = useState<string>('');
  const [submitterRoleOther, setSubmitterRoleOther] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submitterName, setSubmitterName] = useState('');
  const [submitterContact, setSubmitterContact] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [fieldErrors, setFieldErrors] = useState<AspirationValidationResult['fieldErrors']>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<SubmissionSuccess | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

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
      const translatedErrors: AspirationValidationResult['fieldErrors'] = {};
      if (validation.fieldErrors.category) translatedErrors.category = 'Please select a valid category.';
      if (validation.fieldErrors.title)
        translatedErrors.title = `Title must be between ${ASPIRATION_LIMITS.titleMin} and ${ASPIRATION_LIMITS.titleMax} characters.`;
      if (validation.fieldErrors.details)
        translatedErrors.details = `Details must be between ${ASPIRATION_LIMITS.detailsMin} and ${ASPIRATION_LIMITS.detailsMax} characters.`;
      if (validation.fieldErrors.submitterRole)
        translatedErrors.submitterRole = 'Selected submitter role is invalid.';
      if (validation.fieldErrors.submitterRoleOther)
        translatedErrors.submitterRoleOther = `Custom role must be at most ${ASPIRATION_LIMITS.roleOtherMax} characters.`;
      if (validation.fieldErrors.submitterName)
        translatedErrors.submitterName = `Name must be at most ${ASPIRATION_LIMITS.nameMax} characters.`;
      if (validation.fieldErrors.submitterContact)
        translatedErrors.submitterContact = `Contact must be at most ${ASPIRATION_LIMITS.contactMax} characters.`;
      if (validation.fieldErrors.form) translatedErrors.form = 'Submission could not be processed.';
      setFieldErrors(translatedErrors);
      return;
    }

    setFieldErrors({});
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
        }),
      });

      const payload = (await response.json()) as {
        referenceCode?: string;
        createdAt?: string;
        error?: string;
        code?: string;
      };

      if (!response.ok) {
        if (payload.code === 'RATE_LIMIT') {
          setServerError('Temporary submission limit reached. Please wait a few minutes before trying again.');
        } else if (payload.code === 'DUPLICATE') {
          setServerError('An identical submission was just recorded. Please check your previous reference code or edit the content.');
        } else {
          setServerError('Submission failed validation. Please review your entries and try again.');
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
      setServerError('Network error while sending submission. Please check your connection.');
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
              Submission Recorded
            </p>
            <h2 className="mt-1 text-xl font-semibold text-ink">
              Thank you — your feedback has been received.
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Keep this reference code to track review progress or when referencing this
              submission with lab coordinators.
            </p>

            <div className="mt-5 rounded-lg border border-slate-200 bg-[#f4f7f6] px-4 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                    Reference Code
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold tracking-wider text-ink select-all">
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
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden="true" />
                      Copy Code
                    </>
                  )}
                </Button>
              </div>
              <p className="mt-2 text-xs text-slate-600">
                <strong>Important:</strong> Save this code securely, especially when submitting
                anonymously since no contact details are stored. Use it anytime on{' '}
                <Link href="/aspirasi/status" className="font-semibold text-ocean underline">
                  Track Aspiration Status
                </Link>
                .
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Recorded (UTC): {new Date(success.createdAt).toLocaleString('en-US')}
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
                Submit Another Aspiration
              </Button>
              <Button asChild size="sm" className="rounded-lg">
                <Link href="/aspirasi/status">Track Status</Link>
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
        <h2 className="text-lg font-semibold text-ink">Aspiration Submission Form</h2>
        <p className="mt-1 text-sm text-slate-600">
          Fields marked with <span className="font-semibold text-red-600">*</span> are required.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Honeypot field positioned offscreen and excluded from assistive tech & tab order */}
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
              Category <span className="text-red-600">*</span>
            </label>
            <select
              id="aspiration-category"
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-invalid={Boolean(fieldErrors.category)}
              aria-describedby={fieldErrors.category ? 'err-category' : undefined}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            >
              <option value="">Select category...</option>
              {ASPIRATION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {ASPIRATION_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
            {fieldErrors.category && (
              <p id="err-category" className="mt-1.5 text-xs font-medium text-red-600">
                {fieldErrors.category}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="aspiration-role" className="block text-sm font-medium text-ink">
              Submitter Role <span className="text-xs font-normal text-slate-500">(Optional)</span>
            </label>
            <select
              id="aspiration-role"
              name="submitterRole"
              value={submitterRole}
              onChange={(e) => {
                setSubmitterRole(e.target.value);
                if (e.target.value !== 'Lainnya') setSubmitterRoleOther('');
              }}
              aria-invalid={Boolean(fieldErrors.submitterRole)}
              aria-describedby={fieldErrors.submitterRole ? 'err-role' : 'hint-role'}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            >
              <option value="">Prefer not to say</option>
              {ASPIRATION_ROLES.map((role) => (
                <option key={role} value={role}>
                  {ASPIRATION_ROLE_LABELS[role]}
                </option>
              ))}
            </select>
            <p id="hint-role" className="mt-1 text-[11px] text-slate-500">
              Self-declared metadata (not verified identity); remains optional even when anonymous.
            </p>
            {fieldErrors.submitterRole && (
              <p id="err-role" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.submitterRole}
              </p>
            )}
          </div>
        </div>

        {submitterRole === 'Lainnya' && (
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="aspiration-role-other" className="block text-sm font-medium text-ink">
                Specify Other Role <span className="text-xs font-normal text-slate-500">(Optional)</span>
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
              placeholder="e.g., Alumni, Visiting Researcher"
              aria-invalid={Boolean(fieldErrors.submitterRoleOther)}
              aria-describedby={fieldErrors.submitterRoleOther ? 'err-role-other' : undefined}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            />
            {fieldErrors.submitterRoleOther && (
              <p id="err-role-other" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.submitterRoleOther}
              </p>
            )}
          </div>
        )}

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="aspiration-title" className="block text-sm font-medium text-ink">
              Subject / Short Title <span className="text-red-600">*</span>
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
            placeholder="Summarize your feedback, request, or observation"
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={fieldErrors.title ? 'err-title' : undefined}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
          />
          {fieldErrors.title && (
            <p id="err-title" className="mt-1.5 text-xs font-medium text-red-600">
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="aspiration-details" className="block text-sm font-medium text-ink">
              Detailed Description <span className="text-red-600">*</span>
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
            placeholder="Describe the context, issue, or suggested improvement for PNS Lab..."
            aria-invalid={Boolean(fieldErrors.details)}
            aria-describedby={fieldErrors.details ? 'err-details' : 'hint-details'}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-6 text-ink placeholder:text-slate-400 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
          />
          <p id="hint-details" className="mt-1.5 text-xs text-slate-500">
            Minimum {ASPIRATION_LIMITS.detailsMin} characters. Do not include passwords or sensitive credentials.
          </p>
          {fieldErrors.details && (
            <p id="err-details" className="mt-1 text-xs font-medium text-red-600">
              {fieldErrors.details}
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
              <label htmlFor="aspiration-anonymous" className="text-sm font-semibold text-ink cursor-pointer">
                Submit Anonymously
              </label>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                When checked, your name and contact details are discarded and will not be stored or shown to administrators.
              </p>
            </div>
          </div>

          {!isAnonymous && (
            <div className="mt-4 grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
              <div>
                <label htmlFor="aspiration-name" className="block text-xs font-semibold text-slate-700">
                  Full Name <span className="font-normal text-slate-500">(Optional)</span>
                </label>
                <input
                  id="aspiration-name"
                  name="submitterName"
                  type="text"
                  value={submitterName}
                  onChange={(e) => setSubmitterName(e.target.value)}
                  maxLength={ASPIRATION_LIMITS.nameMax}
                  placeholder="Your name"
                  aria-invalid={Boolean(fieldErrors.submitterName)}
                  aria-describedby={fieldErrors.submitterName ? 'err-name' : undefined}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
                />
                {fieldErrors.submitterName && (
                  <p id="err-name" className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.submitterName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="aspiration-contact" className="block text-xs font-semibold text-slate-700">
                  Email / Follow-up Contact <span className="font-normal text-slate-500">(Optional)</span>
                </label>
                <input
                  id="aspiration-contact"
                  name="submitterContact"
                  type="text"
                  value={submitterContact}
                  onChange={(e) => setSubmitterContact(e.target.value)}
                  maxLength={ASPIRATION_LIMITS.contactMax}
                  placeholder="name@ittelkom-pwt.ac.id"
                  aria-invalid={Boolean(fieldErrors.submitterContact)}
                  aria-describedby={fieldErrors.submitterContact ? 'err-contact' : undefined}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
                />
                {fieldErrors.submitterContact && (
                  <p id="err-contact" className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.submitterContact}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs leading-5 text-slate-600">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-ocean" aria-hidden="true" />
          <p>
            <strong>Privacy &amp; Security Notice:</strong> Aspiration records are private and strictly
            restricted to authenticated lab administrators. To prevent spam and duplicate floods, the
            server processes a one-way hashed request fingerprint and submission timestamp.
          </p>
        </div>

        <div className="flex items-center justify-end pt-2">
          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full rounded-lg sm:w-auto">
            {isSubmitting ? 'Submitting...' : 'Submit Aspiration'}
          </Button>
        </div>
      </div>
    </form>
  );
}
