import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { AspirationStatusLookup } from '@/components/aspiration-status-lookup';

export const metadata = {
  title: 'Track Aspiration Status — PNS Lab',
  description:
    'Check the review progress of your submission using your unique reference code.',
};

export default function AspirasiStatusPage() {
  return (
    <div className="min-h-screen bg-[#f4f7f6] text-ink flex flex-col">
      <SiteHeader />

      <main id="main-content" className="flex-1 py-10 sm:py-14">
        <div className="mx-auto w-full max-w-[760px] px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/aspirasi"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-ocean"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back to Aspiration Form
            </Link>
          </div>

          <header className="mt-5 border-b border-slate-200 pb-6">
            <span className="eyebrow">Submission Tracking</span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Track Aspiration Status
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              To protect submitter privacy, this page displays only the current review status,
              timestamps, and official lab response — never the submission text, identity, or
              internal admin notes.
            </p>
          </header>

          <div className="mt-8">
            <AspirationStatusLookup />
          </div>
        </div>
      </main>
    </div>
  );
}
