// Uji kait mode akun pada rkt.js: node rkt/uji/kait.js  -> mencetak OK bila lulus.
const { chromium } = require('playwright');
const XL = process.env.XLSX_JS || '/tmp/claude-0/s/521270447850/scratchpad/deck/node_modules/xlsx/dist/xlsx.full.min.js';
const DX = process.env.DOCX_JS || '/tmp/claude-0/s/521270447850/scratchpad/deck/node_modules/docx/dist/index.iife.js';
const ROOT = require('path').resolve(__dirname, '../..');
const KUNCI = 'rkt-akun:12345678:2026-2027';
const gagal = [];
async function kasus(b, PERAN) {
  const acc = PERAN !== 'pembaca', L = '[' + PERAN + '] ';
  const cek = (ok, pesan) => { if (!ok) gagal.push(L + pesan); };
  const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const err = [];
  p.on('pageerror', (e) => err.push('pageerror ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') err.push('console ' + m.text()); });
  p.on('dialog', (d) => { err.push('dialog ' + d.message().slice(0, 80)); d.accept(); });
  let unduhan = 0; p.on('download', () => unduhan++);
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('**/xlsx.full.min.js', (r) => r.fulfill({ path: XL, contentType: 'application/javascript' }));
  await p.route('**/index.iife.js', (r) => r.fulfill({ path: DX, contentType: 'application/javascript' }));
  await p.addInitScript(([k, pr]) => { window.RKT_KUNCI = k; window.RKT_PERAN = pr; window.__tangkap = []; window.__berubah = 0; document.addEventListener('rkt-berubah', () => window.__berubah++); window.__langkah = []; document.addEventListener('rkt-langkah', (e) => window.__langkah.push(e.detail.aktif)); }, [KUNCI, PERAN]);
  await p.goto('http://localhost:8765/rkt/');
  await p.evaluate(() => document.getElementById('coba-contoh').click());
  await p.waitForSelector('#profil:not([hidden])', { timeout: 15000 });
  await p.waitForTimeout(500);
  const kunci = await p.evaluate(() => Object.keys(localStorage));
  cek(kunci.includes(KUNCI), 'kunci akun tidak ada di localStorage: ' + kunci);
  cek(!kunci.includes('rkt-pbd-v3'), 'rkt-pbd-v3 tersentuh: ' + kunci);
  cek(await p.evaluate(() => RKT.kunci) === KUNCI && await p.evaluate(() => RKT.bolehAcc()) === acc, 'RKT.kunci/bolehAcc salah');
  cek(await p.locator('#hapus-data').count() === 0, 'tombol hapus-data masih tampil');
  cek(!/tersimpan hanya di browser/.test(await p.innerText('#unggah-info')), 'kalimat "tersimpan hanya di browser" masih tampil');
  cek((await p.evaluate(() => window.__langkah.length)) > 0, 'rkt-langkah tidak terkirim');
  // isi profil -> rkt-berubah
  const n0 = await p.evaluate(() => window.__berubah);
  await p.fill('#p-murid', '151'); await p.press('#p-murid', 'Tab'); await p.waitForTimeout(500);
  cek(await p.evaluate(() => window.__berubah) > n0, 'rkt-berubah tidak terkirim setelah input');
  // pilih prioritas lewat UI (membuat kartu rencana), lalu ACC dibuat lewat status
  await p.evaluate(() => { RKT.S().aktif = 'p3'; RKT.navigasi(); });
  const pilih = p.locator('input[data-pilih]');
  for (let i = 0; i < 2; i++) {
    const kar = p.locator('#prioritas .kand').nth(i);
    for (const c of ['d', 'u', 's', 'v']) await kar.locator(`select[data-skor="${c}"]`).selectOption('3');
    await pilih.nth(i).check();
  }
  const jumlahAcc = await p.locator('[data-acc]').count();
  cek(jumlahAcc > 0, 'tidak ada [data-acc]');
  cek(await p.locator(acc ? '[data-acc][disabled]' : '[data-acc]:not([disabled])').count() === 0, acc ? '[data-acc] disabled padahal boleh' : 'ada [data-acc] yang tidak disabled');
  if (!acc) {
    cek(await p.locator('[data-naik]:not([disabled]),[data-turun]:not([disabled])').count() === 0, 'tombol urut tidak disabled');
    cek((await p.locator('[data-acc]').first().getAttribute('title')) === 'Hanya bisa dilihat (pembaca)', 'title ACC salah');
    // klik paksa tidak boleh mengubah ACC
    await p.evaluate(() => { const c = document.querySelector('[data-acc]'); c.disabled = false; c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); });
    cek(await p.evaluate(() => RKT.S().kandidat.every((k) => !k.acc)), 'handler ACC tidak mengabaikan peran pembaca');
  } else {
    cek(!(await p.locator('[data-acc]').first().getAttribute('title')), 'title ACC muncul padahal boleh');
    await p.locator('[data-acc]').first().check();
    cek(await p.evaluate(() => RKT.S().kandidat.some((k) => k.acc)), 'penyusun tidak bisa ACC');
  }
  await p.evaluate(() => { const S = RKT.S(); S.kandidat.filter((k) => k.pilih).forEach((k) => { k.acc = true; }); document.querySelector('input[data-pilih]').dispatchEvent(new Event('change', { bubbles: true })); S.aktif = 'p4'; RKT.navigasi(); });
  await p.evaluate(() => document.dispatchEvent(new CustomEvent('rkt-digambar')));
  const racc = p.locator('[data-racc]');
  if (await racc.count()) cek(await p.locator(acc ? '[data-racc][disabled]' : '[data-racc]:not([disabled])').count() === 0, 'status disabled [data-racc] salah');
  else cek(false, 'tidak ada [data-racc] untuk diuji');
  await p.evaluate(() => { RKT.S().kandidat.filter((k) => k.pilih).forEach((k) => { const R = RKT.rencana(k.id); if (R) { R.kegiatan = 'Kegiatan contoh'; R.impl = [{ uraian: 'Rincian contoh', bulan: 'Juli' }]; R.hasil = 'Hasil contoh'; R.acc = true; } }); });
  // muatUlang
  cek(await p.evaluate(() => typeof RKT.muatUlang) === 'function', 'RKT.muatUlang tidak ada');
  // RKT_TANGKAP: semua unduhan
  await p.evaluate(() => { window.RKT_TANGKAP = (blob, nama) => window.__tangkap.push([nama, blob.size]); });
  await p.evaluate(() => { const S = RKT.S(); S.aktif = 'p5'; RKT.navigasi(); RKT.gambarUnduh(); });
  await p.evaluate(() => { document.querySelectorAll('#unduh-word,#unduh-excel').forEach((b) => (b.disabled = false)); });
  await p.click('#unduh-word'); await p.waitForFunction(() => window.__tangkap.length >= 1, null, { timeout: 30000 });
  await p.click('#unduh-excel'); await p.waitForFunction(() => window.__tangkap.length >= 2, null, { timeout: 30000 });
  const t = await p.evaluate(() => window.__tangkap);
  cek(/\.docx$/.test(t[0][0]), 'unduh-word tidak berakhiran .docx: ' + t[0][0]);
  cek(/\.xlsx$/.test((t[1] || [''])[0]) && t[1][1] > 1000, 'unduh-excel tidak tertangkap sebagai .xlsx: ' + JSON.stringify(t[1]));
  await p.waitForTimeout(500);
  cek(unduhan === 0, 'ada download browser padahal RKT_TANGKAP aktif: ' + unduhan);
  cek(err.filter((e) => !/^dialog/.test(e)).length === 0, 'galat halaman: ' + err.join(' | '));
  await p.close(); await ctx.close();
}
(async () => {
  const b = await chromium.launch();
  for (const pr of ['penyusun', 'pembaca']) await kasus(b, pr);
  await b.close();
  if (gagal.length) { console.log('GAGAL\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})().catch((e) => { console.log('GAGAL', e.message); process.exit(1); });
