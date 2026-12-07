// Uji hitungan pemakai: node rkt/uji/hitung.js -> OK bila lulus.
// Data contoh tidak mengirim apa pun; unduhan RKT sungguhan mengirim catatPakai sekali (NPSN + kab/kota saja).
const { chromium } = require('playwright');
const path = require('path');
const { XL, DX } = require('./pustaka');
const ROOT = path.resolve(__dirname, '../..');
const API = 'https://script.google.com/macros/s/UJI/exec';
const gagal = []; const cek = (ok, m) => { if (!ok) gagal.push(m); };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await p.addInitScript(() => { try { localStorage.setItem('rkt-cara', 'tanpa'); } catch (e) { /* abaikan */ } });   // lewati gerbang pilihan cara
  const galat = [], kirim = [];
  p.on('pageerror', (e) => galat.push(e.message));
  p.on('dialog', (d) => d.accept());
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('**/xlsx.full.min.js', (r) => r.fulfill({ path: XL, contentType: 'application/javascript' }));
  await p.route('**/index.iife.js', (r) => r.fulfill({ path: DX, contentType: 'application/javascript' }));
  await p.route('**/rkt/konfigurasi.js*', (r) => r.fulfill({ body: `const RKT_API = '${API}'; const GOOGLE_CLIENT_ID = 'uji.apps.googleusercontent.com'; const WAJIB_AKUN = false;`, contentType: 'application/javascript' }));
  await p.route(API + '*', (r) => { kirim.push(r.request().postData()); r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
  await p.addInitScript(() => { window.RKT_TANGKAP = () => {}; });
  await p.goto('http://localhost:8765/rkt/'); await p.waitForSelector('#langkah button');
  await p.evaluate(() => document.getElementById('coba-contoh-2').click());
  await p.waitForSelector('#profil:not([hidden])', { timeout: 15000 });
  await p.evaluate(() => { RKT.S().aktif = 'p5'; RKT.navigasi(); });
  await p.waitForSelector('#unduh-word');
  await p.evaluate(() => { const t = document.getElementById('unduh-word'); t.disabled = false; t.click(); }); await p.waitForTimeout(2500);
  cek(kirim.length === 0, 'data contoh mengirim hitungan: ' + kirim.join(' | '));
  await p.evaluate(() => { const S = RKT.S(); S.demo = false; S.identitas.npsn = '20300001'; S.identitas.pemerintah = 'PEMERINTAH KABUPATEN CONTOH'; });
  await p.evaluate(() => { const t = document.getElementById('unduh-word'); t.disabled = false; t.click(); }); await p.waitForTimeout(2500);
  await p.evaluate(() => { const t = document.getElementById('unduh-word'); t.disabled = false; t.click(); }); await p.waitForTimeout(2500);
  cek(kirim.length === 1, 'hitungan terkirim ' + kirim.length + ' kali, harusnya 1');
  if (kirim[0]) {
    const o = JSON.parse(kirim[0]);
    cek(JSON.stringify(Object.keys(o).sort()) === '["aksi","akun","kab","nama","npsn"]', 'isi kiriman berlebih: ' + kirim[0]);
    cek(o.nama === 'SD NEGERI CONTOH' && o.akun === false && o.aksi === 'catatPakai' && o.npsn === '20300001' && o.kab === 'PEMERINTAH KABUPATEN CONTOH', 'isi kiriman salah: ' + kirim[0]);
  }
  cek(galat.length === 0, 'galat: ' + galat.join('; '));
  await b.close();
  if (gagal.length) { console.log('GAGAL\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})();
