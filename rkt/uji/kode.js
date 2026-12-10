// Uji kode kegiatan ARKAS di aplikasi (data contoh): node rkt/uji/kode.js -> OK bila lulus.
const { chromium } = require('playwright');
const path = require('path');
const { XL, DX } = require('./pustaka');
const ROOT = path.resolve(__dirname, '../..');
const gagal = []; const cek = (ok, m) => { if (!ok) gagal.push(m); };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await p.addInitScript(() => { try { localStorage.setItem('rkt-cara', 'tanpa'); } catch (e) { /* abaikan */ } });
  const galat = [];
  p.on('pageerror', (e) => galat.push(e.message));
  p.on('dialog', (d) => d.accept());
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('**/xlsx.full.min.js', (r) => r.fulfill({ path: XL, contentType: 'application/javascript' }));
  await p.route('**/index.iife.js', (r) => r.fulfill({ path: DX, contentType: 'application/javascript' }));
  await p.addInitScript(() => { window.__berkas = []; window.RKT_TANGKAP = (blob, nama) => window.__berkas.push([nama, blob]); });
  await p.goto('http://localhost:8765/rkt/'); await p.waitForSelector('#langkah button');
  await p.evaluate(() => document.getElementById('coba-contoh-2').click());
  await p.waitForSelector('#profil:not([hidden])', { timeout: 15000 });
  await p.evaluate(() => { RKT.S().aktif = 'p3'; RKT.navigasi(); });
  const kand = p.locator('#prioritas .kand');
  for (const i of [0, 1]) await kand.nth(i).locator('input[data-pilih]').check();
  for (const c of await p.locator('#prioritas input[data-acc]').all()) await c.check();
  await p.click('#p3 .bawah button[data-ke="p4"]');
  await p.waitForSelector('.rencana-kartu', { state: 'attached' });
  for (const i of [0, 1]) {
    const k = p.locator('.rencana-kartu').nth(i);
    if (!(await k.evaluate((e) => e.open))) await k.locator('summary').first().click();
    const pi = () => k.locator('[data-pakai-impl]');
    await pi().first().evaluate((e) => { e.closest('details').open = true; }); await pi().nth(0).click();
  }
  await p.evaluate(() => document.querySelectorAll('.rencana-kartu').forEach((d) => { d.open = true; }));
  const kode = await p.$$eval('[data-kode-arkas]', (L) => L.map((e) => e.textContent));
  cek(kode.length > 0, 'tidak ada kolom kode ARKAS di tabel anggaran');
  cek(kode.some((t) => /Kode ARKAS: \d\d\.\d\d\.\d\d\./.test(t)), 'tidak ada kode yang tertulis: ' + kode.join(' | '));
  // ganti padanan: kode ikut berubah
  const inp = p.locator('input[data-a="padanan"]').first();
  await inp.fill('Pengembangan kegiatan literasi dan numerasi');
  cek(/03\.03\.02\./.test(await p.locator('[data-kode-arkas]').first().textContent()), 'kode tidak ikut berubah saat padanan diganti');
  await inp.fill('Kegiatan buatan sendiri');
  cek(/cari di aplikasi ARKAS/.test(await p.locator('[data-kode-arkas]').first().textContent()), 'padanan tak dikenal tidak diberi catatan');
  await inp.fill('Pengembangan kegiatan literasi dan numerasi');
  // Excel
  await p.evaluate(() => { RKT.S().aktif = 'p5'; RKT.navigasi(); });
  await p.waitForSelector('#unduh-excel');
  await p.evaluate(() => { const t = document.getElementById('unduh-excel'); t.disabled = false; t.click(); });
  await p.waitForFunction(() => window.__berkas.some(([n]) => /\.xlsx$/.test(n)), null, { timeout: 30000 });
  const lembar = await p.evaluate(async () => { const [, blob] = window.__berkas.find(([n]) => /\.xlsx$/.test(n)); const wb = XLSX.read(await blob.arrayBuffer(), { type: 'array' }); return XLSX.utils.sheet_to_json(wb.Sheets['4. LEMBAR KERJA ARKAS'], { header: 1, defval: '' }); });
  const kepala = lembar[6] || [];
  cek(kepala[10] === 'Kode Kegiatan ARKAS' && kepala[3] === 'Kegiatan ARKAS' && kepala[9] === 'Total', 'kepala kolom Excel berubah: ' + JSON.stringify(kepala));
  cek(/Kolom K/.test(String((lembar[2] || [])[0])), 'catatan kolom K tidak ada');
  const isi = lembar.slice(7).filter((r) => r[0] !== '' && r[3]);
  cek(isi.length > 0 && isi[0][10] === '03.03.02.', 'kode di Excel salah: ' + JSON.stringify(isi[0]));
  // Word: kode di depan nama kegiatan ARKAS
  await p.evaluate(() => { const t = document.getElementById('unduh-word'); t.disabled = false; t.click(); });
  await p.waitForFunction(() => window.__berkas.some(([n]) => /\.docx$/.test(n)), null, { timeout: 60000 });
  const b64 = await p.evaluate(async () => { const [, blob] = window.__berkas.find(([n]) => /\.docx$/.test(n)); const u = new Uint8Array(await blob.arrayBuffer()); let t = ''; for (const x of u) t += String.fromCharCode(x); return btoa(t); });
  const zip = require('zlib'), buf = Buffer.from(b64, 'base64');
  const isiDoc = (() => { const i = buf.indexOf('word/document.xml'); if (i < 0) return ''; const lh = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x03, 0x04]), i); const n = buf.readUInt16LE(lh + 26), m = buf.readUInt16LE(lh + 28), cs = buf.readUInt32LE(lh + 18), mt = buf.readUInt16LE(lh + 8); const d = buf.slice(lh + 30 + n + m, lh + 30 + n + m + cs); return mt === 8 ? zip.inflateRawSync(d).toString() : d.toString(); })();
  cek(/03\.03\.02\. Pengembangan kegiatan literasi dan numerasi/.test(isiDoc), 'kode tidak ada di tabel anggaran RKT Word');
  cek(/referensi ARKAS BOS Reguler 2026/.test(isiDoc), 'kalimat referensi kode tidak ada di RKT Word');
  cek(galat.length === 0, 'galat: ' + galat.join('; '));
  await b.close();
  if (gagal.length) { console.log('GAGAL\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})();
