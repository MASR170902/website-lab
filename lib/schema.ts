import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const researchAreas = sqliteTable('research_areas', {
  id: text('id').primaryKey(),
  number: text('number').notNull(),
  icon: text('icon').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  tags: text('tags').notNull(),
});
export const publications = sqliteTable('publications', {
  id: text('id').primaryKey(),
  type: text('type').notNull(),
  year: text('year').notNull(),
  title: text('title').notNull(),
  authors: text('authors').notNull(),
  journal: text('journal').notNull(),
  accent: text('accent').notNull(),
});

export const team = sqliteTable('team', {
  id: text('id').primaryKey(),
  initials: text('initials').notNull(),
  title: text('title').notNull(),
  focus: text('focus').notNull(),
  color: text('color').notNull(),
});

export const organizationMembers = sqliteTable('organization_members', {
  id: text('id').primaryKey(),
  group: text('group').notNull(),
  name: text('name').notNull(),
  isLeader: integer('is_leader', { mode: 'boolean' }).notNull(),
  photo: text('photo'),
  role: text('role'),
  groupTitle: text('group_title'),
});

export const newsItems = sqliteTable('news_items', {
  id: text('id').primaryKey(),
  date: text('date').notNull(),
  month: text('month').notNull(),
  year: text('year').notNull(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  href: text('href').notNull(),
});

export const praktikum = sqliteTable('praktikum', {
  id: text('id').primaryKey(),
  modul: text('modul').notNull(),
  judul: text('judul').notNull(),
  deskripsi: text('deskripsi').notNull(),
  pdfPath: text('pdfPath'),
  gambar: text('gambar').notNull(),
  createdAt: text('createdAt').notNull(),
});

export const aspirations = sqliteTable('aspirations', {
  id: text('id').primaryKey(),
  referenceCode: text('reference_code').notNull(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  details: text('details').notNull(),
  submitterRole: text('submitter_role'),
  submitterRoleOther: text('submitter_role_other'),
  isAnonymous: integer('is_anonymous', { mode: 'boolean' }).notNull(),
  submitterName: text('submitter_name'),
  submitterContact: text('submitter_contact'),
  status: text('status').notNull(),
  internalNotes: text('internal_notes'),
  publicResponse: text('public_response'),
  submissionFingerprint: text('submission_fingerprint').notNull(),
  rateLimitHash: text('rate_limit_hash').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const aspirationHistory = sqliteTable('aspiration_history', {
  id: text('id').primaryKey(),
  aspirationId: text('aspiration_id').notNull(),
  previousStatus: text('previous_status'),
  newStatus: text('new_status').notNull(),
  actor: text('actor').notNull(),
  note: text('note'),
  createdAt: text('created_at').notNull(),
});

export const siteSettings = sqliteTable('site_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: text('updated_at').notNull(),
});
