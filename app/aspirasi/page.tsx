import Link from 'next/link';
import { ArrowLeft, Lock, MessageSquarePlus, ShieldCheck } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { AspirationForm } from '@/components/aspiration-form';

export const metadata = {
  title: 'Ruang Aspirasi — PNS Lab',
  description:
    'Kanal resmi penyampaian masukan, saran, dan pelaporan terkait kegiatan akademik, praktikum, fasilitas, dan sistem keamanan di Programming & Network Security Lab.',
};

export default function AspirasiPage() {
  return (
    <div className="min-h-screen bg-[#f4f7f6] text-ink flex flex-col">
      <SiteHeader />

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-ocean"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Kembali ke Beranda
          </Link>

          <header className="mt-5 border-b border-slate-200 pb-8">
            <span className="eyebrow">Kanal Masukan Resmi</span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Ruang Aspirasi PNS Lab
            </h1>
            <p className="mt-3 max-w-[680px] text-sm leading-7 text-slate-600 sm:text-base">
              Saluran terstruktur bagi mahasiswa, asisten, dosen, dan mitra untuk menyampaikan saran
              perbaikan, kendala praktikum, kebutuhan fasilitas, maupun catatan keamanan sistem di
              Programming &amp; Network Security Laboratory.
            </p>
          </header>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
            <AspirationForm />

            <aside className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <MessageSquarePlus className="h-4 w-4 text-ocean" aria-hidden="true" />
                  <span>Alur Penanganan</span>
                </div>
                <ol className="mt-3 space-y-2.5 text-xs leading-5 text-slate-600">
                  <li>
                    <strong className="text-ink">1. Pengajuan (Baru):</strong> Masukan tersimpan aman
                    dan Anda menerima kode referensi unik.
                  </li>
                  <li>
                    <strong className="text-ink">2. Peninjauan (Ditinjau):</strong> Pengelola lab
                    memverifikasi konteks dan prioritas laporan.
                  </li>
                  <li>
                    <strong className="text-ink">3. Tindak Lanjut (Diproses):</strong> Koordinasi
                    perbaikan teknis atau kebijakan dilakukan.
                  </li>
                  <li>
                    <strong className="text-ink">4. Penyelesaian (Selesai):</strong> Penanganan
                    selesai dan tercatat dalam riwayat internal lab.
                  </li>
                </ol>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <Lock className="h-4 w-4 text-ocean" aria-hidden="true" />
                  <span>Tentang Mode Anonim</span>
                </div>
                <p className="mt-2.5 text-xs leading-5 text-slate-600">
                  Saat opsi <strong>Anonim</strong> aktif, server menolak menyimpan nama maupun
                  kontak Anda ke dalam basis data.
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-600">
                  Untuk menjaga keandalan sistem dari penyalahgunaan (rate limiting &amp; pencegahan
                  duplikasi), sistem hanya memproses hash satu arah yang tidak menyimpan alamat IP
                  mentah Anda.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <ShieldCheck className="h-4 w-4 text-ocean" aria-hidden="true" />
                  <span>Kontak Darurat Lab</span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-600">
                  Untuk insiden keamanan mendesak atau koordinasi langsung, hubungi{' '}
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
