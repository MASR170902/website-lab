import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getDb, getAllPraktikum, getCmsContent, ORGANIZATION_GROUPS, type OrganizationGroup } from '@/lib/db';
import {
  addOrganizationMember,
  addPublication,
  addNews,
  addResearchArea,
  updatePublication,
  updateNews,
  updateResearchArea,
  deleteResearchArea,
  deleteItem,
  deleteOrganizationMember,
  logout,
  removeOrganizationPhoto,
  updateSiteCms,
  updateOrganizationMember,
  deletePraktikum,
} from '../actions';
import { AdminPraktikumForm } from '@/components/admin-praktikum-form';
import { AdminCmsEditor } from '@/components/admin-cms-editor';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { requireAdmin } from '@/lib/require-admin';

export const metadata: Metadata = {
  title: 'Admin Dashboard — PNS Lab',
  robots: { index: false, follow: false },
};

const organizationGroupOrder: OrganizationGroup[] = [
  'kaur',
  'laboran',
  'coordinator',
  'secretary',
  'treasurer',
  'rnd',
  'hrd',
  'media',
];
const expandableOrganizationGroups: OrganizationGroup[] = [
  'secretary',
  'treasurer',
  'rnd',
  'hrd',
  'media',
];

const RESEARCH_ICON_OPTIONS = ['Network', 'Lock', 'Code', 'Cloud', 'Fingerprint', 'Radio'];

export default async function AdminPage() {
  await requireAdmin();
  const db = getDb();
  const praktikumList = getAllPraktikum();
  const cmsContent = getCmsContent();

  return (
    <div className="container-wide py-10 sm:py-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink sm:text-3xl">Admin Dashboard</h1>
          <p className="mt-1 text-xs text-slate-500">
            Kelola seluruh konten halaman web, tim organisasi, riset, publikasi, berita, dan praktikum secara langsung.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <Link
            href="/"
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-ocean hover:text-ocean sm:text-sm"
          >
            Lihat Website
          </Link>
          <Link
            href="/admin/aspirasi"
            className="rounded-lg border border-ocean bg-white px-3.5 py-2 text-xs font-semibold text-ocean transition-colors hover:bg-[#edf5f7] sm:text-sm"
          >
            Aspiration Space Dashboard
          </Link>
          <ThemeToggle />
          <form action={logout}>
            <Button type="submit" variant="outline" size="sm">Logout</Button>
          </form>
        </div>
      </div>

      {/* 1. Full-Site CMS Editor */}
      <AdminCmsEditor initialCms={cmsContent} action={updateSiteCms} />

      {/* 2. Research Areas CRUD (/research) */}
      <section className="mb-10 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-ink">Bidang Riset (Research Areas)</h2>
          <p className="mt-1 text-sm text-slate-600">
            Kelola kartu bidang riset yang ditampilkan di halaman <Link href="/research" className="font-semibold text-ocean underline">/research</Link>.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {db.researchAreas.map((area: any) => {
            const tagsText = Array.isArray(area.tags) ? area.tags.join(', ') : '';
            return (
              <div key={area.id || area.title} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <form action={updateResearchArea} className="flex flex-col gap-3">
                  <input type="hidden" name="id" value={String(area.id ?? '')} />
                  <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
                    <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                      Judul Bidang Riset
                      <input
                        name="title"
                        defaultValue={String(area.title ?? '')}
                        required
                        maxLength={120}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                      Ikon
                      <select
                        name="icon"
                        defaultValue={String(area.icon ?? 'Network')}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none"
                      >
                        {RESEARCH_ICON_OPTIONS.map((ic) => (
                          <option key={ic} value={ic}>{ic}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                    Deskripsi
                    <textarea
                      name="description"
                      rows={2}
                      required
                      maxLength={600}
                      defaultValue={String(area.description ?? '')}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                    Tag (pisahkan dengan koma)
                    <input
                      name="tags"
                      defaultValue={tagsText}
                      maxLength={300}
                      placeholder="Network Protocols, Threat Detection"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none"
                    />
                  </label>
                  <div className="flex items-center justify-between pt-1">
                    <Button type="submit" size="sm">Simpan Bidang</Button>
                  </div>
                </form>
                <form action={deleteResearchArea} className="mt-2">
                  <input type="hidden" name="id" value={String(area.id ?? '')} />
                  <button type="submit" className="text-xs font-semibold text-red-600 hover:underline">
                    Hapus bidang riset
                  </button>
                </form>
              </div>
            );
          })}
        </div>

        <form action={addResearchArea} className="mt-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <h3 className="mb-3 text-sm font-semibold text-ink">Tambah Bidang Riset Baru</h3>
          <div className="grid gap-3 md:grid-cols-3">
            <input
              name="title"
              placeholder="Judul Bidang Riset"
              required
              maxLength={120}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none"
            />
            <select
              name="icon"
              defaultValue="Network"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none"
            >
              {RESEARCH_ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>Ikon: {ic}</option>
              ))}
            </select>
            <input
              name="tags"
              placeholder="Tag (mis. AI Security, Forensics)"
              maxLength={300}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none"
            />
          </div>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              name="description"
              placeholder="Deskripsi singkat bidang riset..."
              required
              maxLength={600}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none"
            />
            <Button type="submit" size="sm" variant="outline">Tambah Bidang</Button>
          </div>
        </form>
      </section>

      {/* 3. Lab Organization (/team) */}
      <section className="mb-10 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-ink">Lab Organization</h2>
          <p className="mt-1 text-sm text-slate-600">
            Kelola nama, jabatan/role, dan foto setiap pengurus pada halaman <Link href="/team" className="font-semibold text-ocean underline">/team</Link>.
          </p>
        </div>
        <div className="space-y-6">
          {organizationGroupOrder.map((group) => {
            const members = db.organizationMembers.filter((member) => member.group === group);
            const canAddMembers = expandableOrganizationGroups.includes(group);
            const groupTitle = members.find((m) => m.groupTitle)?.groupTitle || ORGANIZATION_GROUPS[group];
            const sectionTitle = canAddMembers ? groupTitle : (members[0]?.role || ORGANIZATION_GROUPS[group]);

            return (
              <section key={group} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-ink">{sectionTitle}</h3>
                    {canAddMembers && (
                      <p className="mt-1 text-xs text-slate-500">
                        {members.length} orang · satu kepala/koordinator, anggota lainnya dapat ditambahkan
                      </p>
                    )}
                  </div>
                  {canAddMembers && (
                    <form action={addOrganizationMember}>
                      <input type="hidden" name="group" value={group} />
                      <Button type="submit" size="sm" variant="outline">Tambah anggota</Button>
                    </form>
                  )}
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {members.map((member) => {
                    const defaultRole = canAddMembers
                      ? (member.isLeader ? (group === 'secretary' ? 'Lab Secretary' : group === 'treasurer' ? 'Lab Treasurer' : 'Division Lead') : 'Staff')
                      : ORGANIZATION_GROUPS[group];
                    const displayRole = member.role || defaultRole;

                    return (
                      <article key={member.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <div className="mb-4 flex items-center gap-3">
                          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-slate-100 shadow-[0_0_0_1px_#d8e2e6,0_0_0_4px_#f1f6f3]">
                            {member.photo ? (
                              <Image src={member.photo} alt="" width={56} height={56} className="h-full w-full object-cover" unoptimized />
                            ) : (
                              <span className="text-xs font-semibold text-slate-400">Foto</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-ocean">{displayRole}</p>
                            <p className="mt-1 truncate text-sm font-semibold text-ink">{member.name || 'Nama belum diisi'}</p>
                          </div>
                        </div>
                        <div className="flex flex-col gap-3">
                          <form action={updateOrganizationMember} className="flex flex-col gap-3">
                            <input type="hidden" name="id" value={member.id} />
                            <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                              Nama pengurus
                              <input
                                name="name"
                                defaultValue={member.name}
                                maxLength={120}
                                placeholder="Masukkan nama"
                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal text-ink outline-none focus:border-ocean"
                              />
                            </label>
                            <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                              Jabatan / Posisi (Label pada kartu)
                              <input
                                name="role"
                                defaultValue={member.role ?? ''}
                                maxLength={100}
                                placeholder={`Default: ${defaultRole}`}
                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal text-ink outline-none focus:border-ocean"
                              />
                              <span className="text-[11px] font-normal text-slate-400">
                                Kosongkan jika ingin memakai default ({defaultRole})
                              </span>
                            </label>
                            {canAddMembers ? (
                              <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                                Posisi pada bagan
                                <select
                                  name="isLeader"
                                  defaultValue={member.isLeader ? 'true' : 'false'}
                                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-ink outline-none focus:border-ocean"
                                >
                                  <option value="true">Kepala / Koordinator Divisi (Posisi Utama)</option>
                                  <option value="false">Anggota Divisi / Staff</option>
                                </select>
                              </label>
                            ) : (
                              <input type="hidden" name="isLeader" value="true" />
                            )}
                            {canAddMembers && member.isLeader && (
                              <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                                Nama Divisi / Grup (Judul kotak bagan)
                                <input
                                  name="groupTitle"
                                  defaultValue={member.groupTitle ?? ''}
                                  maxLength={100}
                                  placeholder={`Default: ${ORGANIZATION_GROUPS[group]}`}
                                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal text-ink outline-none focus:border-ocean"
                                />
                                <span className="text-[11px] font-normal text-slate-400">
                                  Judul kotak divisi di bagan (saat ini: {groupTitle})
                                </span>
                              </label>
                            )}
                            <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                              Foto profil
                              <input
                                name="photo"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-[#edf5f0] file:px-3 file:py-2 file:font-semibold file:text-ocean"
                              />
                              <span className="font-normal text-slate-400">JPEG, PNG, atau WebP · maks. 3 MB</span>
                            </label>
                            <Button type="submit" size="sm" className="mt-1 self-start">Simpan perubahan</Button>
                          </form>
                          <div className="mt-1 flex flex-wrap gap-4">
                            {member.photo && (
                              <form action={removeOrganizationPhoto}>
                                <input type="hidden" name="id" value={member.id} />
                                <button type="submit" className="text-xs font-semibold text-slate-600 hover:underline">
                                  Hapus foto
                                </button>
                              </form>
                            )}
                            {canAddMembers && (
                              <form action={deleteOrganizationMember}>
                                <input type="hidden" name="id" value={member.id} />
                                <button type="submit" className="text-xs font-semibold text-red-600 hover:underline">
                                  Hapus anggota
                                </button>
                              </form>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </section>

      {/* 4. Publications & News CRUD */}
      <div className="grid gap-6 md:grid-cols-2 lg:gap-10">
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
          <h2 className="mb-4 text-xl font-semibold text-ink">Publikasi (/research)</h2>
          <form action={addPublication} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <input name="title" placeholder="Judul Publikasi" required className="rounded-lg border border-slate-200 p-2.5 text-sm" />
            <input name="authors" placeholder="Penulis (mis. PNS Lab)" required className="rounded-lg border border-slate-200 p-2.5 text-sm" />
            <input name="journal" placeholder="Nama Jurnal / Konferensi" required className="rounded-lg border border-slate-200 p-2.5 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input name="year" placeholder="Tahun (2026)" className="rounded-lg border border-slate-200 p-2.5 text-sm" />
              <input name="type" placeholder="Tipe (JOURNAL / PROCEEDING)" className="rounded-lg border border-slate-200 p-2.5 text-sm" />
            </div>
            <Button type="submit" className="mt-1">Simpan Publikasi</Button>
          </form>

          <div className="mt-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-600">Daftar Publikasi ({db.publications.length})</h3>
            {db.publications.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-ink">{p.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{p.year} · {p.authors} · {p.journal}</p>
                  </div>
                  <form action={async () => {
                    'use server';
                    await deleteItem('publications', p.id);
                  }}>
                    <button type="submit" className="shrink-0 text-xs font-semibold text-red-600 hover:underline">Hapus</button>
                  </form>
                </div>
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs font-semibold text-ocean hover:underline">
                    Edit publikasi
                  </summary>
                  <form action={updatePublication} className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
                    <input type="hidden" name="id" value={p.id} />
                    <input name="title" defaultValue={p.title} required className="rounded border border-slate-200 px-2.5 py-1.5 text-xs" />
                    <input name="authors" defaultValue={p.authors} required className="rounded border border-slate-200 px-2.5 py-1.5 text-xs" />
                    <input name="journal" defaultValue={p.journal} required className="rounded border border-slate-200 px-2.5 py-1.5 text-xs" />
                    <div className="grid grid-cols-2 gap-2">
                      <input name="year" defaultValue={p.year} className="rounded border border-slate-200 px-2.5 py-1.5 text-xs" />
                      <input name="type" defaultValue={p.type} className="rounded border border-slate-200 px-2.5 py-1.5 text-xs" />
                    </div>
                    <Button type="submit" size="sm" className="self-start">Perbarui</Button>
                  </form>
                </details>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
          <h2 className="mb-4 text-xl font-semibold text-ink">Berita &amp; Acara (/news)</h2>
          <form action={addNews} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <input name="title" placeholder="Judul Berita / Acara" required className="rounded-lg border border-slate-200 p-2.5 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input name="category" placeholder="Kategori (mis. SEMINAR)" className="rounded-lg border border-slate-200 p-2.5 text-sm" />
              <input name="date" type="date" required className="rounded-lg border border-slate-200 p-2.5 text-sm" />
            </div>
            <input name="href" placeholder="Tautan detail / pendaftaran (opsional, https://...)" className="rounded-lg border border-slate-200 p-2.5 text-sm" />
            <Button type="submit" className="mt-1">Simpan Berita &amp; Acara</Button>
          </form>

          <div className="mt-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-600">Daftar Berita &amp; Acara ({db.newsItems.length})</h3>
            {db.newsItems.map((n) => (
              <div key={n.id} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-ink">{n.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {n.date} {n.month} {n.year} · {n.category}
                    </p>
                  </div>
                  <form action={async () => {
                    'use server';
                    await deleteItem('newsItems', n.id);
                  }}>
                    <button type="submit" className="shrink-0 text-xs font-semibold text-red-600 hover:underline">Hapus</button>
                  </form>
                </div>
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs font-semibold text-ocean hover:underline">
                    Edit berita / acara
                  </summary>
                  <form action={updateNews} className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
                    <input type="hidden" name="id" value={n.id} />
                    <input name="title" defaultValue={n.title} required className="rounded border border-slate-200 px-2.5 py-1.5 text-xs" />
                    <div className="grid grid-cols-2 gap-2">
                      <input name="category" defaultValue={n.category} className="rounded border border-slate-200 px-2.5 py-1.5 text-xs" />
                      <input name="date" type="date" className="rounded border border-slate-200 px-2.5 py-1.5 text-xs" />
                    </div>
                    <input name="href" defaultValue={n.href === '#' ? '' : n.href} placeholder="Tautan opsional (kosongkan jika tidak ada)" className="rounded border border-slate-200 px-2.5 py-1.5 text-xs" />
                    <Button type="submit" size="sm" className="self-start">Perbarui</Button>
                  </form>
                </details>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 5. Dokumentasi Praktikum */}
      <section className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-ink">Dokumentasi Praktikum (/praktikum)</h2>
          <p className="mt-1 text-sm text-slate-600">
            Unggah dokumentasi kegiatan praktikum laboratorium dengan foto kegiatan (utama) dan modul PDF (opsional).
          </p>
        </div>

        <AdminPraktikumForm />

        <div className="mt-10 space-y-4">
          <h3 className="font-semibold text-slate-800">Daftar Dokumentasi Praktikum Terdaftar</h3>
          {praktikumList.length === 0 ? (
            <p className="text-sm text-slate-400">Belum ada dokumentasi praktikum yang ditambahkan.</p>
          ) : (
            praktikumList.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  {item.gambar.length > 0 && (
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      <img
                        src={item.gambar[0]}
                        alt={item.judul}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#e8f1f5] px-2.5 py-0.5 text-xs font-semibold text-[#176b87]">
                        {item.modul}
                      </span>
                      <h4 className="text-sm font-semibold text-ink">{item.judul}</h4>
                    </div>
                    <p className="line-clamp-2 text-xs text-slate-500">{item.deskripsi}</p>
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px]">
                      <span className="font-medium text-slate-700">
                        {item.gambar.length} foto dokumentasi
                      </span>
                      <span>•</span>
                      {item.pdfPath ? (
                        <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                          PDF: Ada
                        </span>
                      ) : (
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-500">
                          PDF: Tidak ada
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <form action={deletePraktikum}>
                  <input type="hidden" name="id" value={item.id} />
                  <button
                    type="submit"
                    className="text-sm font-semibold text-red-500 transition-colors hover:text-red-700 hover:underline"
                  >
                    Hapus
                  </button>
                </form>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
