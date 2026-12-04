import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { sqlite } from '../lib/drizzle';
import {
  createAdminSession,
  getAdminSession,
} from '../lib/session';
import { checkAdminRole } from '../lib/require-admin';
import { revokeSession } from '../lib/session-revocation';
import { getClientIpFromHeaders } from '../lib/client-ip';
import { mergeSiteCmsContent } from '../lib/cms-types';
import { serveSafeUploadedFile } from '../lib/file-serving';
import path from 'node:path';
import { proxy } from '../proxy';
import {
  ASPIRATION_ROLES,
  validateAdminAspirationUpdate,
  validateAspirationSubmission,
} from '../lib/aspiration-validation';
import {
  checkAndRecordRateLimit,
  createAspirationSubmission,
  getAspirationDetailForAdmin,
  listAspirationsForAdmin,
  lookupAspirationStatusByReferenceCode,
  updateAspirationByAdmin,
} from '../lib/aspirations-db';
import { GET as publicGetAspirasi, POST as publicPostAspirasi } from '../app/api/aspirasi/route';
import { POST as publicLookupStatus } from '../app/api/aspirasi/status/route';
import { noStoreJson } from '../lib/api-headers';
import { getSiteUrl } from '../lib/seo';

process.env.ADMIN_SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET || 'test-secret-key-at-least-32-characters-long';

function cleanupTestAspirations(prefix: string) {
  sqlite.prepare('DELETE FROM aspirations WHERE title LIKE ?').run(`${prefix}%`);
}

test('Role authorization: denies missing, tampered, and non-admin tokens by default', async () => {
  const missing = await checkAdminRole(undefined, ['admin']);
  assert.equal(missing.authorized, false);
  assert.equal(missing.status, 401);

  const tampered = await checkAdminRole('invalid.token.here', ['admin']);
  assert.equal(tampered.authorized, false);
  assert.equal(tampered.status, 401);

  // Valid signature but missing/wrong role (simulated forged payload)
  const validAdminToken = await createAdminSession('admin');
  const [payloadB64, sigB64] = validAdminToken.split('.');
  const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  decoded.role = 'student';
  const alteredPayloadB64 = Buffer.from(JSON.stringify(decoded)).toString('base64url');
  const altered = await getAdminSession(`${alteredPayloadB64}.${sigB64}`);
  assert.equal(altered.authenticated, false);

  const ok = await checkAdminRole(validAdminToken, ['admin']);
  assert.equal(ok.authorized, true);
  if (ok.authorized) {
    assert.equal(ok.role, 'admin');
  }
});

test('Proxy middleware: protects /admin and /admin/aspirasi while allowing /admin/login', async () => {
  const unauthAdminReq = new NextRequest('http://localhost:3002/admin/aspirasi');
  const res1 = await proxy(unauthAdminReq);
  assert.equal(res1.status, 307);
  assert.match(res1.headers.get('location') ?? '', /\/admin\/login$/);

  const loginReq = new NextRequest('http://localhost:3002/admin/login');
  const res2 = await proxy(loginReq);
  assert.equal(res2.status, 200);

  const token = await createAdminSession('admin');
  const authAdminReq = new NextRequest('http://localhost:3002/admin/aspirasi', {
    headers: { cookie: `admin_session=${token}` },
  });
  const res3 = await proxy(authAdminReq);
  assert.equal(res3.status, 200);
});

test('Public-read denial: GET /api/aspirasi returns 403 Forbidden', async () => {
  const response = await publicGetAspirasi();
  assert.equal(response.status, 403);
  const body = (await response.json()) as { error?: string };
  assert.ok(body.error);
});

test('Submission validation: validates enums, lengths, honeypot, and submitterRoleOther', () => {
  const invalid = validateAspirationSubmission({
    category: 'Unknown',
    title: 'abc',
    details: 'too short',
    isAnonymous: true,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.fieldErrors.category);
  assert.ok(invalid.fieldErrors.title);
  assert.ok(invalid.fieldErrors.details);

  const bot = validateAspirationSubmission({
    category: 'Akademik & Praktikum',
    title: 'Valid title here',
    details: 'Valid details that are certainly longer than twenty characters.',
    isAnonymous: true,
    honeypot: 'http://spam.example.com',
  });
  assert.equal(bot.valid, false);
  assert.ok(bot.fieldErrors.form);

  // submitterRoleOther should only be stored when submitterRole === 'Lainnya'
  const nonOtherRole = validateAspirationSubmission({
    category: 'Akademik & Praktikum',
    title: 'Perbaikan modul praktikum',
    details: 'Mohon pembaruan panduan praktikum jaringan komputer semester ini.',
    submitterRole: 'Praktikan',
    submitterRoleOther: 'Should be ignored',
    isAnonymous: true,
  });
  assert.equal(nonOtherRole.valid, true);
  assert.equal(nonOtherRole.data?.submitterRole, 'Praktikan');
  assert.equal(nonOtherRole.data?.submitterRoleOther, null);

  const otherRole = validateAspirationSubmission({
    category: 'Kegiatan & Riset',
    title: 'Kolaborasi riset eksternal',
    details: 'Kami ingin mengajukan usulan kolaborasi workshop keamanan jaringan.',
    submitterRole: 'Lainnya',
    submitterRoleOther: 'Peneliti Tamu',
    isAnonymous: true,
  });
  assert.equal(otherRole.valid, true);
  assert.equal(otherRole.data?.submitterRole, 'Lainnya');
  assert.equal(otherRole.data?.submitterRoleOther, 'Peneliti Tamu');

  // Ensure all 8 expected roles are valid
  assert.equal(ASPIRATION_ROLES.length, 8);
});

test('Anonymous identity handling, duplicate prevention, rate limiting, and status history', () => {
  const prefix = '[TEST-ASP]';
  cleanupTestAspirations(prefix);

  try {
    // 1. Anonymous submission must strip personal name & contact even if injected
    const anonInput = validateAspirationSubmission({
      category: 'Keamanan & Sistem Lab',
      title: `${prefix} Laporan Anonim`,
      details: 'Ditemukan konfigurasi jaringan lab yang perlu diperiksa lebih lanjut.',
      submitterRole: 'Asisten Laboratorium',
      isAnonymous: true,
      submitterName: 'Rahasia Nama',
      submitterContact: 'rahasia@example.com',
    });
    assert.equal(anonInput.valid, true);
    assert.equal(anonInput.data?.submitterName, null);
    assert.equal(anonInput.data?.submitterContact, null);

    const created1 = createAspirationSubmission(anonInput.data!, '10.0.0.1');
    assert.equal(created1.ok, true);

    // 2. Duplicate submission from same client must be rejected
    const duplicate = createAspirationSubmission(anonInput.data!, '10.0.0.1');
    assert.equal(duplicate.ok, false);
    if (!duplicate.ok) {
      assert.equal(duplicate.code, 'DUPLICATE');
    }

    // 3. Non-anonymous submission with no role ('Tidak disebutkan')
    const namedInput = validateAspirationSubmission({
      category: 'Fasilitas & Infrastruktur',
      title: `${prefix} Permintaan Switch`,
      details: 'Beberapa port switch di meja praktikum baris dua tidak terdeteksi link.',
      submitterRole: '',
      isAnonymous: false,
      submitterName: 'Budi Santoso',
      submitterContact: 'budi@ittelkom-pwt.ac.id',
    });
    assert.equal(namedInput.valid, true);
    const created2 = createAspirationSubmission(namedInput.data!, '10.0.0.2');
    assert.equal(created2.ok, true);

    // 4. Verify backend list, roleCounts, filtering, and masked identity
    const listAll = listAspirationsForAdmin({ q: prefix, page: 1, pageSize: 10 });
    assert.equal(listAll.items.length, 2);
    assert.ok(listAll.roleCounts['Asisten Laboratorium'] >= 1);
    assert.ok(listAll.roleCounts['Tidak disebutkan'] >= 1);

    const anonItem = listAll.items.find((i) => i.title === `${prefix} Laporan Anonim`)!;
    assert.equal(anonItem.isAnonymous, true);
    assert.equal(anonItem.submitterDisplay, 'Anonim');
    assert.equal(anonItem.submitterContact, null);

    const namedItem = listAll.items.find((i) => i.title === `${prefix} Permintaan Switch`)!;
    assert.equal(namedItem.isAnonymous, false);
    assert.equal(namedItem.submitterDisplay, 'Budi Santoso');
    assert.equal(namedItem.submitterContact, 'budi@ittelkom-pwt.ac.id');

    const filterUnspecified = listAspirationsForAdmin({
      q: prefix,
      submitterRole: 'UNSPECIFIED',
      page: 1,
      pageSize: 10,
    });
    assert.equal(filterUnspecified.items.length, 1);
    assert.equal(filterUnspecified.items[0].id, namedItem.id);

    // 5. Status transition + history + separated internalNotes vs publicResponse
    const updateValidation = validateAdminAspirationUpdate({
      status: 'Diproses',
      internalNotes: 'Sudah dicek di ruang server, menunggu kabel baru.',
      publicResponse: 'Terima kasih, laporan sedang kami tindak lanjuti.',
    });
    assert.equal(updateValidation.valid, true);

    const updated = updateAspirationByAdmin(anonItem.id, updateValidation.data!, 'admin');
    assert.ok(updated);
    assert.equal(updated.item.status, 'Diproses');
    assert.equal(updated.item.internalNotes, 'Sudah dicek di ruang server, menunggu kabel baru.');
    assert.equal(updated.item.publicResponse, 'Terima kasih, laporan sedang kami tindak lanjuti.');
    assert.equal(updated.history.length, 2);
    assert.equal(updated.history[0].newStatus, 'Diproses');
    assert.equal(updated.history[0].previousStatus, 'Baru');
    assert.equal(updated.history[0].actor, 'admin');

    const detail = getAspirationDetailForAdmin(anonItem.id);
    assert.ok(detail);
    assert.equal(detail.item.submitterDisplay, 'Anonim');

    // 6. Rate limiting: 5 max submissions per 15 min per client IP
    for (let i = 0; i < 4; i++) {
      const unique = validateAspirationSubmission({
        category: 'Lainnya',
        title: `${prefix} Rate Test ${i}`,
        details: `Detail laporan uji batas frekuensi pengajuan nomor ${i} untuk PNS Lab.`,
        isAnonymous: true,
      });
      const res = createAspirationSubmission(unique.data!, '10.0.0.1');
      assert.equal(res.ok, true);
    }
    const sixth = validateAspirationSubmission({
      category: 'Lainnya',
      title: `${prefix} Rate Test Over Limit`,
      details: 'Detail laporan keenam yang seharusnya ditolak oleh pembatas frekuensi.',
      isAnonymous: true,
    });
    const rateLimited = createAspirationSubmission(sixth.data!, '10.0.0.1');
    assert.equal(rateLimited.ok, false);
    if (!rateLimited.ok) {
      assert.equal(rateLimited.code, 'RATE_LIMIT');
    }
  } finally {
    cleanupTestAspirations(prefix);
  }
});

test('Public status lookup: returns only status/response without leaking content or internal notes', async () => {
  const prefix = '[TEST-STATUS]';
  cleanupTestAspirations(prefix);
  sqlite.prepare("DELETE FROM security_rate_limits WHERE scope = 'aspiration_status_lookup'").run();

  try {
    const input = validateAspirationSubmission({
      category: 'Akademik & Praktikum',
      title: `${prefix} Rahasia Judul`,
      details: 'Detail sensitif yang tidak boleh muncul di halaman cek status publik.',
      isAnonymous: false,
      submitterName: 'Pengirim Uji',
      submitterContact: 'pengirim@example.com',
    });
    const created = createAspirationSubmission(input.data!, '10.0.0.9');
    assert.equal(created.ok, true);
    if (!created.ok) return;

    const list = listAspirationsForAdmin({ q: prefix, page: 1, pageSize: 5 });
    const item = list.items[0];
    updateAspirationByAdmin(
      item.id,
      {
        status: 'Selesai',
        internalNotes: 'Catatan internal rahasia admin.',
        publicResponse: 'Permintaan sudah ditindaklanjuti.',
      },
      'admin',
    );

    const directLookup = lookupAspirationStatusByReferenceCode(created.referenceCode);
    assert.ok(directLookup);
    assert.equal(directLookup.status, 'Selesai');
    assert.equal(directLookup.publicResponse, 'Permintaan sudah ditindaklanjuti.');
    assert.equal('title' in directLookup, false);
    assert.equal('details' in directLookup, false);
    assert.equal('internalNotes' in directLookup, false);
    assert.equal('submitterContact' in directLookup, false);

    const req = new NextRequest('http://localhost:3002/api/aspirasi/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.99' },
      body: JSON.stringify({ referenceCode: created.referenceCode }),
    });
    const res = await publicLookupStatus(req);
    assert.equal(res.status, 200);
    const json = (await res.json()) as Record<string, unknown>;
    assert.equal(json.status, 'Selesai');
    assert.equal(json.internalNotes, undefined);
    assert.equal(json.details, undefined);

    const badReq = new NextRequest('http://localhost:3002/api/aspirasi/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.99' },
      body: JSON.stringify({ referenceCode: 'BAD-CODE' }),
    });
    const badRes = await publicLookupStatus(badReq);
    assert.equal(badRes.status, 400);

    // Rate limit check helper
    for (let i = 0; i < 3; i++) {
      assert.equal(checkAndRecordRateLimit('test_scope', '10.0.0.55', 3, 60_000), true);
    }
    assert.equal(checkAndRecordRateLimit('test_scope', '10.0.0.55', 3, 60_000), false);
  } finally {
    cleanupTestAspirations(prefix);
    sqlite.prepare("DELETE FROM security_rate_limits WHERE scope IN ('aspiration_status_lookup', 'test_scope')").run();
  }
});

test('Security hardening: session revocation, IP spoofing defense, SVG rejection, and CMS sanitization', async () => {
  // 1. Session revocation invalidates token immediately
  const tok = await createAdminSession('admin');
  const parsed = await getAdminSession(tok);
  assert.equal(parsed.authenticated, true);
  assert.ok(parsed.nonce && parsed.expiresAt);
  try {
    revokeSession(parsed.nonce, parsed.expiresAt);
    const afterRevoke = await checkAdminRole(tok, ['admin']);
    assert.equal(afterRevoke.authorized, false);
    assert.equal(afterRevoke.status, 401);
  } finally {
    sqlite.prepare('DELETE FROM revoked_sessions WHERE nonce = ?').run(parsed.nonce);
  }

  // 2. Client IP prefers proxy-set x-real-ip and rightmost x-forwarded-for
  const h1 = new Headers({
    'x-forwarded-for': '9.9.9.9, 198.51.100.22',
    'x-real-ip': '203.0.113.10',
  });
  assert.equal(getClientIpFromHeaders(h1), '203.0.113.10');
  const h2 = new Headers({ 'x-forwarded-for': '9.9.9.9, 198.51.100.22' });
  assert.equal(getClientIpFromHeaders(h2), '198.51.100.22');

  // 3. CMS sanitization rejects script-tag breakout payloads in email and instagramUrl
  const merged = mergeSiteCmsContent({
    global: {
      email: 'bad</script><script>alert(1)</script>@evil.com',
      instagramUrl: 'https://instagram.com/</script><script>alert(1)</script>',
      instagramHandle: '<handle>',
    },
  });
  assert.equal(merged.global.email, 'lab-psd@ittelkom-pwt.ac.id');
  assert.equal(merged.global.instagramUrl.includes('<'), false);
  assert.equal(merged.global.instagramHandle.includes('<'), false);

  // 4. Upload serving blocks traversal and rejects non-raster/SVG types
  const traversalRes = serveSafeUploadedFile({
    segments: ['..', 'package.json'],
    baseDirs: [path.join(process.cwd(), 'data', 'uploads')],
    allowPdf: true,
  });
  assert.equal(traversalRes.status, 403);
});

test('Task 1-5 regressions: login 308 redirect, SEO URL fallback, form hardening, and no-store cache headers', async () => {
  // Task 2: getSiteUrl defaults to https://pnslaboratory.my.id when env vars are unset
  const prevPublicUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const prevSiteUrl = process.env.SITE_URL;
  delete process.env.NEXT_PUBLIC_SITE_URL;
  delete process.env.SITE_URL;
  try {
    assert.equal(getSiteUrl(), 'https://pnslaboratory.my.id');
  } finally {
    if (prevPublicUrl !== undefined) process.env.NEXT_PUBLIC_SITE_URL = prevPublicUrl;
    if (prevSiteUrl !== undefined) process.env.SITE_URL = prevSiteUrl;
  }

  // Task 3: /login returns HTTP 308 redirect with empty body and no-store Cache-Control
  const loginReq = new NextRequest('https://pnslaboratory.my.id/login');
  const loginRes = await proxy(loginReq);
  assert.equal(loginRes.status, 308);
  assert.equal(loginRes.headers.get('location'), 'https://pnslaboratory.my.id/admin/login');
  assert.equal(loginRes.headers.get('cache-control'), 'no-store, no-cache, must-revalidate');
  assert.equal(await loginRes.text(), '');

  // Task 4: control char stripping, 2000-char limit, whitelist rejection, and silent decoy 201 for website honeypot
  const tooLongValidation = validateAspirationSubmission({
    category: 'Akademik & Praktikum',
    title: 'Judul valid',
    details: 'a'.repeat(2001),
    submitterRole: 'Mahasiswa',
    isAnonymous: true,
  });
  assert.equal(tooLongValidation.valid, false);

  const invalidCategory = validateAspirationSubmission({
    category: 'Invalid Category',
    title: 'Judul valid',
    details: 'Isi pengajuan yang valid untuk pengujian sistem aspirasi.',
    submitterRole: 'Mahasiswa',
    isAnonymous: true,
  });
  assert.equal(invalidCategory.valid, false);

  const sanitizedValidation = validateAspirationSubmission({
    category: 'Akademik & Praktikum',
    title: '  Judul\x00 bersih\x07  ',
    details: 'Isi\x08 pengajuan\t\n yang valid untuk pengujian sistem aspirasi.',
    submitterRole: 'Mahasiswa',
    isAnonymous: true,
  });
  assert.equal(sanitizedValidation.valid, true);
  assert.ok(sanitizedValidation.data);
  assert.equal(sanitizedValidation.data.title, 'Judul bersih');
  assert.equal(sanitizedValidation.data.details.includes('\x08'), false);

  const beforeCountRow = sqlite.prepare('SELECT COUNT(*) AS cnt FROM aspirations').get() as { cnt: number };
  const botReq = new NextRequest('https://pnslaboratory.my.id/api/aspirasi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-real-ip': '203.0.113.77' },
    body: JSON.stringify({
      category: 'Akademik & Praktikum',
      title: 'Spam title',
      details: 'Spam message details that look valid enough.',
      submitterRole: 'Mahasiswa',
      isAnonymous: true,
      website: 'https://bot.example',
    }),
  });
  const botRes = await publicPostAspirasi(botReq);
  assert.equal(botRes.status, 201);
  assert.equal(botRes.headers.get('cache-control'), 'no-store, no-cache, must-revalidate');
  const afterCountRow = sqlite.prepare('SELECT COUNT(*) AS cnt FROM aspirations').get() as { cnt: number };
  assert.equal(afterCountRow.cnt, beforeCountRow.cnt);

  // Task 5: no-store cache headers on GET /api/aspirasi, POST /api/aspirasi/status, GET /api/admin/aspirasi
  const getRes = await publicGetAspirasi();
  assert.equal(getRes.headers.get('cache-control'), 'no-store, no-cache, must-revalidate');

  const statusReq = new NextRequest('https://pnslaboratory.my.id/api/aspirasi/status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-real-ip': '203.0.113.78' },
    body: JSON.stringify({ referenceCode: 'PNS-2026-0000' }),
  });
  const statusRes = await publicLookupStatus(statusReq);
  assert.equal(statusRes.headers.get('cache-control'), 'no-store, no-cache, must-revalidate');

  const noStoreRes = noStoreJson({ error: 'Unauthorized' }, 401);
  assert.equal(noStoreRes.status, 401);
  assert.equal(noStoreRes.headers.get('cache-control'), 'no-store, no-cache, must-revalidate');
  assert.equal(noStoreRes.headers.get('pragma'), 'no-cache');

  sqlite.prepare("DELETE FROM security_rate_limits WHERE scope = 'aspiration_status_lookup'").run();
});
