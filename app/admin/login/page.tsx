import Link from 'next/link';
import { Lock } from 'lucide-react';
import { login } from '@/app/actions';
import { Button } from '@/components/ui/button';

export default async function AdminLoginPage(props: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const searchParams = await props.searchParams;
  const error = searchParams.error;
  const nextPath =
    typeof searchParams.next === 'string' && searchParams.next.startsWith('/admin')
      ? searchParams.next
      : '/admin';

  return (
    <main className="min-h-screen bg-[#f4f7f6] px-4 py-16 flex flex-col items-center justify-center">
      <div className="w-full max-w-[420px] rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-[#f4f7f6] text-ocean">
            <Lock size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ocean">
              PNS Lab · Restricted
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-ink">Admin Login</h1>
          </div>
        </div>

        <p className="mb-6 text-sm leading-6 text-slate-600">
          Masuk untuk mengelola konten laboratorium dan meninjau pengajuan Ruang Aspirasi.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {error === 'configuration'
              ? 'Autentikasi admin belum dikonfigurasi pada server.'
              : 'Kata sandi tidak sesuai. Silakan periksa kembali.'}
          </div>
        )}

        <form action={login} className="flex flex-col gap-4">
          <input type="hidden" name="next" value={nextPath} />
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
            Kata sandi administrator
            <input
              type="password"
              name="password"
              placeholder="Masukkan kata sandi"
              required
              autoComplete="current-password"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            />
          </label>
          <Button type="submit" size="lg" className="mt-1 w-full rounded-lg">
            Masuk ke Dashboard
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link href="/" className="text-xs font-medium text-slate-500 hover:text-ocean">
            Kembali ke beranda PNS Lab
          </Link>
        </div>
      </div>
    </main>
  );
}
