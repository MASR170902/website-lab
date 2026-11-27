import Link from 'next/link';
import { ArrowLeft, Lock, MessageSquarePlus, ShieldCheck } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { AspirationForm } from '@/components/aspiration-form';

export const metadata = {
  title: 'Aspiration Space — PNS Lab',
  description:
    'Official feedback, suggestion, and issue-reporting channel for academic, practicum, facility, and security matters at Programming & Network Security Lab.',
};

export default function AspirasiPage() {
  return (
    <div className="min-h-screen bg-[#f4f7f6] text-ink flex flex-col">
      <SiteHeader />

      <main id="main-content" className="flex-1 py-10 sm:py-14">
        <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-ocean"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back to Home
            </Link>
            <Link
              href="/aspirasi/status"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-ocean hover:border-ocean"
            >
              Track Status by Reference Code
            </Link>
          </div>

          <header className="mt-5 border-b border-slate-200 pb-8">
            <span className="eyebrow">Official Feedback Channel</span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              PNS Lab Aspiration Space
            </h1>
            <p className="mt-3 max-w-[680px] text-sm leading-7 text-slate-600 sm:text-base">
              A structured channel for students, practicum participants, lab assistants, lecturers,
              and partners to share constructive feedback, practicum issues, facility requests,
              or system security observations at Programming &amp; Network Security Laboratory.
            </p>
          </header>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
            <AspirationForm />

            <aside className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <MessageSquarePlus className="h-4 w-4 text-ocean" aria-hidden="true" />
                  <span>Handling Workflow</span>
                </div>
                <ol className="mt-3 space-y-2.5 text-xs leading-5 text-slate-600">
                  <li>
                    <strong className="text-ink">1. Submitted (New):</strong> Your submission is securely
                    recorded and you receive a unique reference code.
                  </li>
                  <li>
                    <strong className="text-ink">2. Verification (Under Review):</strong> Lab leadership
                    reviews the context and priority of the report.
                  </li>
                  <li>
                    <strong className="text-ink">3. Follow-Up (In Progress):</strong> Technical or
                    operational corrective action is coordinated.
                  </li>
                  <li>
                    <strong className="text-ink">4. Completion (Resolved):</strong> Follow-up is completed
                    and logged in the internal audit trail.
                  </li>
                </ol>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <Lock className="h-4 w-4 text-ocean" aria-hidden="true" />
                  <span>About Anonymous Mode</span>
                </div>
                <p className="mt-2.5 text-xs leading-5 text-slate-600">
                  When <strong>Anonymous</strong> mode is enabled, the server strictly discards your
                  name and contact details and never stores them in the database.
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-600">
                  To protect the service from spam (rate limiting &amp; duplicate prevention), the
                  system processes only a one-way cryptographic hash and never stores your raw IP address.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <ShieldCheck className="h-4 w-4 text-ocean" aria-hidden="true" />
                  <span>Urgent Lab Contact</span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-600">
                  For urgent security incidents or direct coordination, please email{' '}
                  <a
                    href="mailto:lab-psd@ittelkom-pwt.ac.id"
                    className="font-semibold text-ocean underline underline-offset-2"
                  >
                    lab-psd@ittelkom-pwt.ac.id
                  </a>
                  .
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
