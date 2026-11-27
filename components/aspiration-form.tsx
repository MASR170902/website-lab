'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, AlertCircle, ShieldAlert } from 'lucide-react';
import {
  ASPIRATION_CATEGORIES,
  ASPIRATION_LIMITS,
  ASPIRATION_ROLES,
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
      setFieldErrors(validation.fieldErrors);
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
        fieldErrors?: AspirationValidationResult['fieldErrors'];
      };

      if (!response.ok) {
        if (payload.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setServerError(payload.error || 'Pengajuan gagal diproses. Silakan coba lagi.');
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
      setServerError('Koneksi bermasalah saat mengirim aspirasi. Silakan periksa jaringan Anda.');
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
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ocean">
              Aspirasi Diterima
            </p>
            <h2 className="mt-1 text-xl font-semibold text-ink">
              Terima kasih, masukan Anda telah tercatat.
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Simpan kode referensi berikut sebagai bukti pengajuan atau jika Anda perlu
              merujuk laporan ini saat berkomunikasi dengan pengelola laboratorium.
            </p>

            <div className="mt-5 rounded-lg border border-slate-200 bg-[#f4f7f6] px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                Kode Referensi
              </p>
              <p className="mt-1 font-mono text-lg font-bold tracking-wider text-ink select-all">
                {success.referenceCode}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Waktu tercatat (UTC): {new Date(success.createdAt).toLocaleString('id-ID')}
              </p>
            </div>

            <div className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSuccess(null)}
                className="rounded-lg"
              >
                Kirim Aspirasi Lainnya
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
        <h2 className="text-lg font-semibold text-ink">Formulir Pengajuan Aspirasi</h2>
        <p className="mt-1 text-sm text-slate-600">
          Kolom bertanda <span className="font-semibold text-red-600">*</span> wajib diisi.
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

      {/* Honeypot field hidden from users and assistive tech */}
      <div className="hidden" aria-hidden="true">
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
              Kategori <span className="text-red-600">*</span>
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
              <option value="">Pilih kategori...</option>
              {ASPIRATION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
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
              Peran Pengirim <span className="text-xs font-normal text-slate-500">(Opsional)</span>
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
              <option value="">Tidak disebutkan</option>
              {ASPIRATION_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
            <p id="hint-role" className="mt-1 text-[11px] text-slate-500">
              Bersifat deklarasi mandiri (bukan verifikasi identitas) dan tetap opsional saat anonim.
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
                Sebutkan Peran Lainnya <span className="text-xs font-normal text-slate-500">(Opsional)</span>
              </label>
              <span className="font-mono text-xs text-slate-400">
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
              placeholder="Contoh: Alumni, Peneliti Tamu, dll."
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
              Judul Singkat <span className="text-red-600">*</span>
            </label>
            <span className="font-mono text-xs text-slate-400">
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
            placeholder="Ringkas topik aspirasi atau kendala Anda"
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
              Uraian Aspirasi / Masukan <span className="text-red-600">*</span>
            </label>
            <span className="font-mono text-xs text-slate-400">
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
            placeholder="Jelaskan konteks, situasi, atau saran perbaikan yang ingin disampaikan kepada pengelola PNS Lab..."
            aria-invalid={Boolean(fieldErrors.details)}
            aria-describedby={fieldErrors.details ? 'err-details' : 'hint-details'}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-6 text-ink placeholder:text-slate-400 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
          />
          <p id="hint-details" className="mt-1.5 text-xs text-slate-500">
            Minimal {ASPIRATION_LIMITS.detailsMin} karakter. Hindari menuliskan kata sandi atau data kredensial sensitif.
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
                Kirim sebagai Anonim
              </label>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                Jika dicentang, nama dan kontak Anda tidak akan disimpan di database maupun ditampilkan kepada admin.
              </p>
            </div>
          </div>

          {!isAnonymous && (
            <div className="mt-4 grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
              <div>
                <label htmlFor="aspiration-name" className="block text-xs font-semibold text-slate-700">
                  Nama Lengkap <span className="font-normal text-slate-500">(Opsional)</span>
                </label>
                <input
                  id="aspiration-name"
                  name="submitterName"
                  type="text"
                  value={submitterName}
                  onChange={(e) => setSubmitterName(e.target.value)}
                  maxLength={ASPIRATION_LIMITS.nameMax}
                  placeholder="Nama Anda"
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
                  Email / Kontak Tindak Lanjut <span className="font-normal text-slate-500">(Opsional)</span>
                </label>
                <input
                  id="aspiration-contact"
                  name="submitterContact"
                  type="text"
                  value={submitterContact}
                  onChange={(e) => setSubmitterContact(e.target.value)}
                  maxLength={ASPIRATION_LIMITS.contactMax}
                  placeholder="nama@ittelkom-pwt.ac.id"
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
            <strong>Catatan Privasi &amp; Keamanan:</strong> Daftar aspirasi bersifat privat dan hanya
            dapat diakses oleh pengelola laboratorium yang terautentikasi. Untuk mencegah spam dan
            duplikasi, sistem memproses sidik permintaan terenkripsi (*hashed*) serta waktu pengajuan.
          </p>
        </div>

        <div className="flex items-center justify-end pt-2">
          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full rounded-lg sm:w-auto">
            {isSubmitting ? 'Mengirim Aspirasi...' : 'Kirim Aspirasi'}
          </Button>
        </div>
      </div>
    </form>
  );
}
