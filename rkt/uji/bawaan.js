// Uji mode bawaan (konfigurasi.js asli, tanpa ?akun=uji): node rkt/uji/bawaan.js  -> mencetak OK bila lulus.
// Memastikan tanpa akun: tidak ada kepala/layar akun, tidak ada permintaan ke host lain, dan hanya kunci 'rkt-pbd-v3' yang dipakai.
const { chromium } = require('playwright');
const { XL, DX } = require('./pustaka');
const ROOT = require('path').resolve(__dirname, '../..');
const gagal = [];
const cek = (ok, pesan) => { if (!ok) gagal.push(pesan); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const err = [], luar = [];
  p.on('pageerror', (e) => err.push('pageerror ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') err.push('console ' + m.text()); });
  p.on('dialog', (d) => { err.push('dialog ' + d.message().slice(0, 80)); d.accept(); });
  p.on('request', (r) => { const u = new URL(r.url()); if (u.origin !== 'http://localhost:8765' && u.protocol !== 'data:' && u.protocol !== 'blob:') luar.push(r.url()); });
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('**/xlsx.full.min.js', (r) => r.fulfill({ path: XL, contentType: 'application/javascript' }));
  await p.route('**/index.iife.js', (r) => r.fulfill({ path: DX, contentType: 'application/javascript' }));
  // konfigurasi.js sengaja TIDAK dialihkan: yang diuji adalah nilai yang dikomit
  await p.addInitScript(() => {
    window.__kunci = [];
    const asli = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { window.__kunci.push(k); return asli.call(this, k, v); };
  });
  await p.goto('http://localhost:8765/rkt/');
  await p.waitForSelector('#pilih-cara:not([hidden])', { timeout: 15000 });   // gerbang pilihan cara (server akun terisi)
  cek(luar.length === 0, 'permintaan ke host lain di gerbang: ' + luar.join(', '));
  await p.click('#pc-tanpa');
  await p.waitForSelector('#langkah button', { timeout: 15000 });
  cek(await p.evaluate(() => !!window.RKT_AKUN && window.RKT_AKUN.aktif === false), 'RKT_AKUN.aktif bukan false');
  cek(await p.evaluate(() => !!window.RKT_SINKRON && window.RKT_SINKRON.aktif === false), 'RKT_SINKRON.aktif bukan false');
  cek(!(await p.locator('#akun-kepala').isVisible()) && !(await p.locator('#akun-layar').isVisible()), 'kepala/layar akun tampil');
  cek(await p.evaluate(() => !document.body.classList.contains('hanya-baca') && !document.body.classList.contains('akun-layar-aktif')), 'kelas akun terpasang');
  await p.evaluate(() => document.getElementById('coba-contoh-2').click());
  await p.waitForSelector('#profil:not([hidden])', { timeout: 15000 });
  await p.fill('#p-murid', '151'); await p.press('#p-murid', 'Tab'); await p.waitForTimeout(700);
  const kunci = await p.evaluate(() => window.__kunci);
  cek(kunci.length > 0 && kunci.every((k) => k === 'rkt-pbd-v3' || k === 'rkt-cara'), 'kunci localStorage selain rkt-pbd-v3: ' + JSON.stringify([...new Set(kunci)]));
  cek(await p.evaluate(() => Object.keys(localStorage).every((k) => k === 'rkt-pbd-v3' || k === 'rkt-cara')), 'localStorage berisi kunci lain: ' + JSON.stringify(await p.evaluate(() => Object.keys(localStorage))));
  cek(luar.length === 0, 'permintaan ke host lain: ' + luar.join(', '));
  cek(err.length === 0, 'galat halaman: ' + err.join(' | '));
  await b.close();
  if (gagal.length) { console.log('GAGAL\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})().catch((e) => { console.log('GAGAL', e.stack || e.message); process.exit(1); });
