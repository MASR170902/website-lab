'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  Search,
  Shield,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  ASPIRATION_CATEGORIES,
  ASPIRATION_LIMITS,
  ASPIRATION_ROLES,
  ASPIRATION_STATUSES,
  type AspirationStatus,
} from '@/lib/aspiration-validation';
import type {
  AdminAspirationListResult,
  AspirationHistoryRecord,
  MaskedAspirationRecord,
} from '@/lib/aspirations-db';
import { Button } from '@/components/ui/button';

interface AdminAspirasiDashboardProps {
  initialData: AdminAspirationListResult;
}

const STATUS_BADGE_STYLES: Record<AspirationStatus, string> = {
  Baru: 'border-sky-200 bg-sky-50 text-sky-800',
  Ditinjau: 'border-amber-200 bg-amber-50 text-amber-800',
  Diproses: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  Selesai: 'border-emerald-200 bg-emerald-50 text-emerald-800',
};

function formatRoleLabel(role: string | null, roleOther: string | null): string {
  if (!role) return 'Tidak disebutkan';
  if (role === 'Lainnya' && roleOther) return `Lainnya (${roleOther})`;
  return role;
}

export function AdminAspirasiDashboard({ initialData }: AdminAspirasiDashboardProps) {
  const [data, setData] = useState<AdminAspirationListResult>(initialData);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [submitterRole, setSubmitterRole] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'status'>('newest');
  const [page, setPage] = useState(1);

  const [isLoadingList, setIsLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(initialData.items[0]?.id ?? null);
  const [detail, setDetail] = useState<{
    item: MaskedAspirationRecord;
    history: AspirationHistoryRecord[];
  } | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const [editStatus, setEditStatus] = useState<AspirationStatus>('Baru');
  const [editInternalNotes, setEditInternalNotes] = useState('');
  const [editPublicResponse, setEditPublicResponse] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const fetchList = useCallback(
    async (
      targetPage = page,
      overrides?: { status?: string; submitterRole?: string },
    ) => {
      setIsLoadingList(true);
      setListError(null);
      try {
        const nextStatus = overrides?.status ?? status;
        const nextRole = overrides?.submitterRole ?? submitterRole;
        const params = new URLSearchParams();
        if (q.trim()) params.set('q', q.trim());
        if (category !== 'ALL') params.set('category', category);
        if (nextStatus !== 'ALL') params.set('status', nextStatus);
        if (nextRole !== 'ALL') params.set('submitterRole', nextRole);
        if (dateFrom) params.set('dateFrom', dateFrom);
        if (dateTo) params.set('dateTo', dateTo);
        params.set('sort', sort);
        params.set('page', String(targetPage));
        params.set('pageSize', '10');

        const res = await fetch(`/api/admin/aspirasi?${params.toString()}`, {
          cache: 'no-store',
        });
        if (!res.ok) {
          throw new Error('Gagal memuat daftar aspirasi.');
        }
        const json = (await res.json()) as AdminAspirationListResult;
        setData(json);
        setPage(json.pagination.page);
      } catch {
        setListError('Gagal memuat daftar aspirasi. Pastikan sesi admin masih aktif.');
      } finally {
        setIsLoadingList(false);
      }
    },
    [q, category, status, submitterRole, dateFrom, dateTo, sort, page],
  );

  const fetchDetail = useCallback(async (id: string) => {
    setIsLoadingDetail(true);
    setDetailError(null);
    setSaveMessage(null);
    try {
      const res = await fetch(`/api/admin/aspirasi/${encodeURIComponent(id)}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error('Gagal memuat detail aspirasi.');
      }
      const json = (await res.json()) as {
        item: MaskedAspirationRecord;
        history: AspirationHistoryRecord[];
      };
      setDetail(json);
      setEditStatus(json.item.status);
      setEditInternalNotes(json.item.internalNotes ?? '');
      setEditPublicResponse(json.item.publicResponse ?? '');
    } catch {
      setDetailError('Gagal memuat detail aspirasi.');
    } finally {
      setIsLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    if (selectedId) {
      void fetchDetail(selectedId);
    } else {
      setDetail(null);
    }
  }, [selectedId, fetchDetail]);

  async function handleFilterSubmit(e: FormEvent) {
    e.preventDefault();
    setPage(1);
    await fetchList(1);
  }

  async function handleResetFilters() {
    setQ('');
    setCategory('ALL');
    setStatus('ALL');
    setSubmitterRole('ALL');
    setDateFrom('');
    setDateTo('');
    setSort('newest');
    setPage(1);

    setIsLoadingList(true);
    setListError(null);
    try {
      const res = await fetch('/api/admin/aspirasi?sort=newest&page=1&pageSize=10', {
        cache: 'no-store',
      });
      if (res.ok) {
        const json = (await res.json()) as AdminAspirationListResult;
        setData(json);
      }
    } finally {
      setIsLoadingList(false);
    }
  }

  async function handleSaveUpdate(e: FormEvent) {
    e.preventDefault();
    if (!detail) return;
    setIsSaving(true);
    setSaveMessage(null);
    setDetailError(null);

    try {
      const res = await fetch(`/api/admin/aspirasi/${encodeURIComponent(detail.item.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          internalNotes: editInternalNotes,
          publicResponse: editPublicResponse,
        }),
      });
      const json = (await res.json()) as {
        item?: MaskedAspirationRecord;
        history?: AspirationHistoryRecord[];
        error?: string;
      };
      if (!res.ok || !json.item || !json.history) {
        setDetailError(json.error || 'Gagal menyimpan pembaruan.');
        return;
      }
      setDetail({ item: json.item, history: json.history });
      setSaveMessage('Perubahan status dan catatan berhasil disimpan.');
      await fetchList(page);
    } catch {
      setDetailError('Terjadi kendala saat menyimpan perubahan.');
    } finally {
      setIsSaving(false);
    }
  }

  const roleFilterEntries: { label: string; value: string; count: number }[] = [
    ...ASPIRATION_ROLES.map((r) => ({
      label: r,
      value: r,
      count: data.roleCounts[r] ?? 0,
    })),
    {
      label: 'Tidak disebutkan',
      value: 'UNSPECIFIED',
      count: data.roleCounts['Tidak disebutkan'] ?? 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Status Summary Counts */}
      <section aria-label="Ringkasan status aspirasi" className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Total Aspirasi', value: data.counts.total, filter: 'ALL' },
          { label: 'Baru', value: data.counts.Baru, filter: 'Baru' },
          { label: 'Ditinjau', value: data.counts.Ditinjau, filter: 'Ditinjau' },
          { label: 'Diproses', value: data.counts.Diproses, filter: 'Diproses' },
          { label: 'Selesai', value: data.counts.Selesai, filter: 'Selesai' },
        ].map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => {
              setStatus(card.filter);
              setPage(1);
              void fetchList(1, { status: card.filter });
            }}
            className={`rounded-xl border p-4 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-ocean ${
              status === card.filter
                ? 'border-ocean bg-white shadow-xs'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <p className="text-xs font-medium text-slate-500">{card.label}</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-ink">{card.value}</p>
          </button>
        ))}
      </section>

      {/* Authoritative Backend Role Summary */}
      <section
        aria-label="Ringkasan berdasarkan peran pengirim"
        className="rounded-xl border border-slate-200 bg-white p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
            Ringkasan Peran Pengirim (Deklarasi Mandiri · Data Server)
          </h2>
          {submitterRole !== 'ALL' && (
            <button
              type="button"
              onClick={() => {
                setSubmitterRole('ALL');
                setPage(1);
              }}
              className="text-xs font-semibold text-ocean hover:underline"
            >
              Tampilkan Semua Peran
            </button>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {roleFilterEntries.map((entry) => {
            const active = submitterRole === entry.value;
            return (
              <button
                key={entry.value}
                type="button"
                onClick={() => {
                  const nextRole = active ? 'ALL' : entry.value;
                  setSubmitterRole(nextRole);
                  setPage(1);
                  void fetchList(1, { submitterRole: nextRole });
                }}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ocean ${
                  active
                    ? 'border-ocean bg-[#edf5f7] text-ocean'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                }`}
              >
                <span>{entry.label}</span>
                <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink border border-slate-200">
                  {entry.count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <form
        onSubmit={handleFilterSubmit}
        className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
          <Filter size={14} aria-hidden="true" />
          <span>Pencarian &amp; Filter</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <label htmlFor="filter-q" className="sr-only">
              Cari kode referensi, judul, atau isi
            </label>
            <Search
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="filter-q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari kode, judul, atau isi..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            />
          </div>

          <div>
            <label htmlFor="filter-category" className="sr-only">
              Filter kategori
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            >
              <option value="ALL">Semua Kategori</option>
              {ASPIRATION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-status" className="sr-only">
              Filter status
            </label>
            <select
              id="filter-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            >
              <option value="ALL">Semua Status</option>
              {ASPIRATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-role" className="sr-only">
              Filter peran pengirim
            </label>
            <select
              id="filter-role"
              value={submitterRole}
              onChange={(e) => setSubmitterRole(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
            >
              <option value="ALL">Semua Peran Pengirim</option>
              {ASPIRATION_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
              <option value="UNSPECIFIED">Tidak disebutkan</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span>Dari:</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-ink focus:border-ocean focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span>Sampai:</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-ink focus:border-ocean focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span>Urutkan:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as 'newest' | 'oldest' | 'status')}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-ink focus:border-ocean focus:outline-none"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
                <option value="status">Prioritas Status</option>
              </select>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
              Reset
            </Button>
            <Button type="submit" size="sm" disabled={isLoadingList}>
              {isLoadingList ? 'Memuat...' : 'Terapkan Filter'}
            </Button>
          </div>
        </div>
      </form>

      {listError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={16} aria-hidden="true" />
          <span>{listError}</span>
        </div>
      )}

      {/* Master-Detail View */}
      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:items-start">
        {/* List Column */}
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">
              Daftar Aspirasi ({data.pagination.totalFiltered})
            </h2>
            <span className="text-xs text-slate-500">
              Hal. {data.pagination.page} / {data.pagination.totalPages}
            </span>
          </div>

          {data.items.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Tidak ada aspirasi yang sesuai dengan kriteria pencarian saat ini.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {data.items.map((item) => {
                const isSelected = selectedId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full px-4 py-3.5 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-ocean ${
                        isSelected ? 'bg-[#f0f6f8]' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-ocean">
                          {item.referenceCode}
                        </span>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                            STATUS_BADGE_STYLES[item.status]
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-ink line-clamp-1">
                        {item.title}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span>{item.category}</span>
                        <span>·</span>
                        <span>{item.isAnonymous ? 'Anonim' : item.submitterDisplay}</span>
                        <span>·</span>
                        <span>{formatRoleLabel(item.submitterRole, item.submitterRoleOther)}</span>
                        <span>·</span>
                        <span>{new Date(item.createdAt).toLocaleDateString('id-ID')}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Server-side Pagination */}
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || isLoadingList}
              onClick={() => void fetchList(page - 1)}
            >
              <ChevronLeft size={14} aria-hidden="true" />
              Sebelumnya
            </Button>
            <span className="text-xs font-medium text-slate-600">
              Halaman {data.pagination.page} dari {data.pagination.totalPages}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= data.pagination.totalPages || isLoadingList}
              onClick={() => void fetchList(page + 1)}
            >
              Berikutnya
              <ChevronRight size={14} aria-hidden="true" />
            </Button>
          </div>
        </section>

        {/* Detail Column */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          {isLoadingDetail ? (
            <p className="text-sm text-slate-500">Memuat detail aspirasi...</p>
          ) : detailError ? (
            <div role="alert" className="text-sm text-red-600">
              {detailError}
            </div>
          ) : !detail ? (
            <p className="text-sm text-slate-500">
              Pilih salah satu aspirasi dari daftar untuk melihat detail dan memperbarui status.
            </p>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-ocean">
                    {detail.item.referenceCode}
                  </span>
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_BADGE_STYLES[detail.item.status]
                    }`}
                  >
                    {detail.item.status}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-semibold text-ink">{detail.item.title}</h3>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span>Kategori: {detail.item.category}</span>
                  <span>
                    Peran (deklarasi mandiri):{' '}
                    {formatRoleLabel(detail.item.submitterRole, detail.item.submitterRoleOther)}
                  </span>
                  <span>Masuk: {new Date(detail.item.createdAt).toLocaleString('id-ID')}</span>
                </div>
              </div>

              {/* Masked Submitter Identity */}
              <div className="rounded-lg border border-slate-200 bg-[#f8faf9] p-3.5 text-xs">
                <div className="flex items-center gap-2 font-semibold text-ink">
                  {detail.item.isAnonymous ? (
                    <>
                      <UserX size={15} className="text-slate-500" aria-hidden="true" />
                      <span>Pengirim Anonim (Identitas &amp; kontak disembunyikan)</span>
                    </>
                  ) : (
                    <>
                      <UserCheck size={15} className="text-ocean" aria-hidden="true" />
                      <span>Pengirim: {detail.item.submitterDisplay}</span>
                    </>
                  )}
                </div>
                {!detail.item.isAnonymous && detail.item.submitterContact && (
                  <p className="mt-1 text-slate-600">Kontak: {detail.item.submitterContact}</p>
                )}
              </div>

              {/* Content Body */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
                  Isi Aspirasi
                </h4>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-ink">
                  {detail.item.details}
                </p>
              </div>

              {/* Status & Notes Form */}
              <form onSubmit={handleSaveUpdate} className="space-y-4 border-t border-slate-100 pt-5">
                {saveMessage && (
                  <div
                    role="status"
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800"
                  >
                    {saveMessage}
                  </div>
                )}

                <div>
                  <label htmlFor="detail-status" className="block text-xs font-semibold text-slate-700">
                    Status Penanganan
                  </label>
                  <select
                    id="detail-status"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as AspirationStatus)}
                    className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
                  >
                    {ASPIRATION_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="detail-internal-notes"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                  >
                    <Shield size={13} className="text-slate-500" aria-hidden="true" />
                    <span>Catatan Internal Admin (Privat · Tidak Terlihat Pengirim)</span>
                  </label>
                  <textarea
                    id="detail-internal-notes"
                    rows={3}
                    value={editInternalNotes}
                    onChange={(e) => setEditInternalNotes(e.target.value)}
                    maxLength={ASPIRATION_LIMITS.notesMax}
                    placeholder="Catat hasil investigasi internal atau koordinasi antar-asisten..."
                    className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-ink focus:border-ocean focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="detail-public-response"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Tanggapan Resmi untuk Pengirim (Terpisah dari Catatan Internal)
                  </label>
                  <textarea
                    id="detail-public-response"
                    rows={3}
                    value={editPublicResponse}
                    onChange={(e) => setEditPublicResponse(e.target.value)}
                    maxLength={ASPIRATION_LIMITS.responseMax}
                    placeholder="Ringkasan tindak lanjut resmi dari laboratorium..."
                    className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20"
                  />
                </div>

                <Button type="submit" size="sm" disabled={isSaving} className="rounded-lg">
                  {isSaving ? 'Menyimpan...' : 'Simpan Pembaruan'}
                </Button>
              </form>

              {/* Status Audit History */}
              <div className="border-t border-slate-100 pt-5">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
                  <Clock size={13} aria-hidden="true" />
                  <span>Riwayat Status</span>
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {detail.history.map((entry) => (
                    <li
                      key={entry.id}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-ink">
                          {entry.previousStatus
                            ? `${entry.previousStatus} → ${entry.newStatus}`
                            : entry.newStatus}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {new Date(entry.createdAt).toLocaleString('id-ID')}
                        </span>
                      </div>
                      {entry.note && <p className="mt-1 text-slate-600">{entry.note}</p>}
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                        Aktor: {entry.actor}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
