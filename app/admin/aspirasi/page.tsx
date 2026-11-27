import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/require-admin';
import { listAspirationsForAdmin } from '@/lib/aspirations-db';
import { logout } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { AdminAspirasiDashboard } from '@/components/admin-aspirasi-dashboard';
import { ThemeToggle } from '@/components/theme-toggle';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Aspiration Space Dashboard — PNS Lab',
  robots: { index: false, follow: false },
};

export default async function AdminAspirasiPage() {
  await requireAdmin(['admin']);
  const initialData = listAspirationsForAdmin({ sort: 'newest', page: 1, pageSize: 10 });

  return (
    <div className="min-h-screen bg-[#f4f7f6] text-ink">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ocean">
              PNS Lab · Admin Area
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-ink">
              Aspiration Space Dashboard
            </h1>
          </div>
          <nav aria-label="Admin Navigation" className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-ocean hover:text-ocean"
            >
              Manage Lab Content
            </Link>
            <Link
              href="/aspirasi"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-ocean hover:text-ocean"
            >
              View Public Form
            </Link>
            <ThemeToggle />
            <form action={logout}>
              <Button type="submit" variant="outline" size="sm" className="rounded-lg">
                Logout
              </Button>
            </form>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6">
        <AdminAspirasiDashboard initialData={initialData} />
      </main>
    </div>
  );
}
