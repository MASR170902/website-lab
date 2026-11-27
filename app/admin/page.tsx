import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Admin Dashboard — PNS Lab',
  robots: { index: false, follow: false },
};
import { getDb, getAllPraktikum, getLabProfileSettings } from '@/lib/db';
import {
  addOrganizationMember,
  addPublication,
  addNews,
  deleteItem,
  deleteOrganizationMember,
  logout,
  removeOrganizationPhoto,
  updateLabProfile,
  updateOrganizationMember,
  deletePraktikum,
} from '../actions';
import { AdminPraktikumForm } from '@/components/admin-praktikum-form';
import { ThemeToggle } from '@/components/theme-toggle';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { requireAdmin } from '@/lib/require-admin';
import { ORGANIZATION_GROUPS, type OrganizationGroup } from '@/lib/db';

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

export default async function AdminPage() {
  await requireAdmin();
  const db = getDb();
  const praktikumList = getAllPraktikum();
  const labProfile = getLabProfileSettings();

  return (
    <div className="container-wide py-16">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <h1 className="text-3xl font-semibold">Admin Dashboard</h1>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/aspirasi"
            className="rounded-lg border border-ocean bg-white px-4 py-2 text-sm font-semibold text-ocean transition-colors hover:bg-[#edf5f7]"
          >
            Aspiration Space Dashboard
          </Link>
          <ThemeToggle />
          <form action={logout}>
            <Button type="submit" variant="outline">Logout</Button>
          </form>
        </div>
      </div>
      
      <section className="mb-10 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <div className="mb-5">
          <h2 className="text-xl font-semibold">Profil, Visi &amp; Misi Laboratorium</h2>
          <p className="mt-1 text-sm text-slate-600">
            Kelola deskripsi profil resmi, Visi, dan Misi laboratorium yang ditampilkan di halaman beranda.
          </p>
        </div>
        <form action={updateLabProfile} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5">
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
            Profil Laboratorium (Ringkasan)
            <textarea
              name="profileSummary"
              rows={3}
              maxLength={2000}
              defaultValue={labProfile.profileSummary}
              placeholder="Kosongkan jika ingin menampilkan ringkasan bawaan laboratorium."
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal text-ink focus:border-ocean focus:outline-none"
            />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
              Visi Laboratorium
              <textarea
                name="vision"
                rows={4}
                maxLength={1500}
                defaultValue={labProfile.vision}
                placeholder="Masukkan pernyataan resmi Visi PNS Lab..."
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal text-ink focus:border-ocean focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
              Misi Laboratorium (Pisahkan tiap poin per baris)
              <textarea
                name="mission"
                rows={4}
                maxLength={2500}
                defaultValue={labProfile.mission}
                placeholder="Masukkan poin-poin resmi Misi PNS Lab (satu poin per baris)..."
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal text-ink focus:border-ocean focus:outline-none"
              />
            </label>
          </div>
          <div>
            <Button type="submit" size="sm">Simpan Profil, Visi &amp; Misi</Button>
          </div>
        </form>
      </section>

      <section className="mb-10 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <div className="mb-5">
          <h2 className="text-xl font-semibold">Lab Organization</h2>
          <p className="mt-1 text-sm text-slate-600">
            Kelola nama, jabatan/role, dan foto setiap pengurus. Anda dapat menyesuaikan sebutan jabatan (misal: Lab Head, Lab Assistant, Kepala Divisi, dll.) secara fleksibel serta menambah anggota divisi.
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
                    <h3 className="font-semibold text-ink text-base">{sectionTitle}</h3>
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
                          <div>
                            <p className="text-xs font-semibold text-ocean">
                              {displayRole}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-ink">{member.name || 'Nama belum diisi'}</p>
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
                                defaultValue={member.role ?? ""}
                                maxLength={100}
                                placeholder={`Default: ${defaultRole}`}
                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal text-ink outline-none focus:border-ocean"
                              />
                              <span className="font-normal text-[11px] text-slate-400">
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
                                  defaultValue={member.groupTitle ?? ""}
                                  maxLength={100}
                                  placeholder={`Default: ${ORGANIZATION_GROUPS[group]}`}
                                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal text-ink outline-none focus:border-ocean"
                                />
                                <span className="font-normal text-[11px] text-slate-400">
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
                            <Button type="submit" size="sm" className="self-start mt-1">Simpan perubahan</Button>
                          </form>
                          <div className="flex flex-wrap gap-4 mt-1">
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

      <div className="grid md:grid-cols-2 gap-10">
        <section className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h2 className="text-xl font-semibold mb-4">Add Publication</h2>
          <form action={addPublication} className="flex flex-col gap-3">
            <input name="title" placeholder="Publication Title" required className="border p-2 rounded" />
            <input name="authors" placeholder="Authors (e.g. PNS Lab)" required className="border p-2 rounded" />
            <input name="journal" placeholder="Journal / Conference Name" required className="border p-2 rounded" />
            <div className="flex gap-3">
              <input name="year" placeholder="Year" className="border p-2 rounded w-1/2" />
              <input name="type" placeholder="Type (e.g. JOURNAL)" className="border p-2 rounded w-1/2" />
            </div>
            <Button type="submit" className="mt-2">Save Publication</Button>
          </form>

          <div className="mt-8 space-y-4">
            <h3 className="font-medium text-slate-600">Existing Publications</h3>
            {db.publications.map((p) => (
              <div key={p.id} className="flex justify-between items-center bg-white p-3 rounded shadow-sm">
                <div>
                  <p className="text-sm font-semibold">{p.title}</p>
                  <p className="text-xs text-slate-500">{p.year} - {p.journal}</p>
                </div>
                <form action={async () => {
                  'use server';
                  await deleteItem('publications', p.id);
                }}>
                  <button type="submit" className="text-red-500 text-sm font-semibold hover:underline">Delete</button>
                </form>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h2 className="text-xl font-semibold mb-4">Add News</h2>
          <form action={addNews} className="flex flex-col gap-3">
            <input name="title" placeholder="News Headline" required className="border p-2 rounded" />
            <input name="category" placeholder="Category (e.g. SEMINAR)" className="border p-2 rounded" />
            <input name="date" type="date" required className="border p-2 rounded" />
            <Button type="submit" className="mt-2">Save News</Button>
          </form>

          <div className="mt-8 space-y-4">
            <h3 className="font-medium text-slate-600">Existing News</h3>
            {db.newsItems.map((n) => (
              <div key={n.id} className="flex justify-between items-center bg-white p-3 rounded shadow-sm">
                <div>
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="text-xs text-slate-500">{n.date} {n.month} {n.year}</p>
                </div>
                <form action={async () => {
                  'use server';
                  await deleteItem('newsItems', n.id);
                }}>
                  <button type="submit" className="text-red-500 text-sm font-semibold hover:underline">Delete</button>
                </form>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-ink">Dokumentasi Praktikum</h2>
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
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#e8f1f5] px-2.5 py-0.5 text-xs font-semibold text-[#176b87]">
                        {item.modul}
                      </span>
                      <h4 className="text-sm font-semibold text-ink">{item.judul}</h4>
                    </div>
                    <p className="line-clamp-2 text-xs text-slate-500">{item.deskripsi}</p>
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px]">
                      <span className="font-medium text-slate-700">
                        📷 {item.gambar.length} foto dokumentasi
                      </span>
                      <span>•</span>
                      {item.pdfPath ? (
                        <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 border border-emerald-200">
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
