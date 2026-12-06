// Uji akun pilihan (WAJIB_AKUN=false, tanpa ?akun=uji): node rkt/uji/pilihan.js -> OK bila lulus.
// Tombol "Simpan di akun" tampil hanya bila server dikonfigurasi; sebelum diklik tidak ada jaringan akun;
// setelah diklik muncul layar masuk; "Kembali pakai tanpa akun" dan Keluar mengembalikan pemakaian lokal, pekerjaan lokal utuh.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { buatServerPalsu } = require('./server-palsu');
const { XL, DX } = require('./pustaka');
const ROOT = path.resolve(__dirname, '../..');
const GSI = fs.readFileSync(path.join(__dirname, 'gsi-palsu.js'), 'utf8');
const BASIS = 'http://localhost:8765/rkt/';
const API = 'https://script.google.com/macros/s/UJI/exec';
const KONFIG = (api) => `const RKT_API = '${api}'; const GOOGLE_CLIENT_ID = '${api ? 'uji.apps.googleusercontent.com' : ''}'; const WAJIB_AKUN = false;`;
const gagal = []; const cek = (ok, m) => { if (!ok) gagal.push(m); };
const server = buatServerPalsu();
async function halaman(b, lebar, api) {
  const ctx = await b.newContext({ viewport: { width: lebar, height: 900 } });
  const p = await ctx.newPage(); p.galat = []; p.minta = [];
  p.on('pageerror', (e) => p.galat.push(e.message));
  p.on('dialog', (d) => d.accept());
  p.on('request', (r) => p.minta.push(r.url()));
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('**/xlsx.full.min.js', (r) => r.fulfill({ path: XL, contentType: 'application/javascript' }));
  await p.route('**/index.iife.js', (r) => r.fulfill({ path: DX, contentType: 'application/javascript' }));
  await p.route('**/rkt/konfigurasi.js*', (r) => r.fulfill({ body: KONFIG(api), contentType: 'application/javascript' }));
  await p.route('https://accounts.google.com/gsi/client', (r) => r.fulfill({ body: GSI, contentType: 'application/javascript' }));
  await p.route(API + '*', (r) => r.fulfill(server.balas(r.request().postData())));
  return p;
}
const jaringanAkun = (p) => p.minta.filter((u) => /accounts\.google\.com|script\.google\.com/.test(u));
(async () => {
  const b = await chromium.launch();
  // 1. Server belum dikonfigurasi: tombol tidak tampil
  {
    const p = await halaman(b, 1280, '');
    await p.goto(BASIS); await p.waitForSelector('#langkah button');
    cek((await p.locator('[data-akun-pilih]:visible').count()) === 0, 'tombol akun tampil padahal server kosong');
    cek(!(await p.locator('#pilih-cara').isVisible()), 'kotak pilihan cara tampil padahal server kosong');
    await p.context().close();
  }
  // 2. Laptop: tombol di menu kiri; HP: tombol di kepala
  for (const [lebar, sel] of [[1280, '#menu-lain [data-akun-pilih]'], [390, 'header [data-akun-pilih]']]) {
    const p = await halaman(b, lebar, API);
    await p.goto(BASIS); await p.waitForSelector('#langkah button');
    cek(await p.locator(sel).isVisible(), lebar + ': tombol Simpan di akun tidak tampil');
    cek((await p.locator('[data-akun-pilih]:visible').count()) === 1, lebar + ': tombol akun dobel');
    cek(jaringanAkun(p).length === 0, lebar + ': ada jaringan akun sebelum memilih');
    cek(await p.locator('#pilih-cara').isVisible(), lebar + ': kotak pilihan cara tidak tampil');
    cek(await p.evaluate(() => window.RKT_AKUN.aktif === false), lebar + ': mode akun aktif sebelum memilih');
    if (lebar === 1280) {
      // pekerjaan lokal, lalu pilih akun
      await p.evaluate(() => document.getElementById('coba-contoh-2').click());
      await p.waitForTimeout(800);
      await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('rkt-pbd-v3')); s.__tanda = 'lokal-utuh'; delete s.demo; localStorage.setItem('rkt-pbd-v3', JSON.stringify(s)); });
      const lokal = await p.evaluate(() => localStorage.getItem('rkt-pbd-v3'));
      await p.click(sel);
      await p.waitForSelector('#akun-masuk', { timeout: 10000 });
      cek(await p.evaluate(() => window.RKT_AKUN.aktif === true), 'mode akun tidak aktif setelah memilih');
      cek(new URL(p.url()).search === '', 'alamat berubah: ' + p.url());
      // kembali tanpa akun
      await p.click('#akun-tanpa');
      await p.waitForSelector('#langkah button');
      await p.waitForFunction(() => window.RKT_AKUN && window.RKT_AKUN.aktif === false);
      cek(await p.evaluate(() => localStorage.getItem('rkt-akun-pilih') === null), 'tanda pilih belum terhapus');
      cek((await p.evaluate(() => localStorage.getItem('rkt-pbd-v3'))) === lokal, 'pekerjaan lokal berubah setelah kembali');
      // pilih lagi, masuk, ada kotak pindahkan pekerjaan lama, lalu keluar -> lokal
      await p.click(sel);
      await p.waitForSelector('#gsi-palsu', { timeout: 10000 });
      await p.evaluate(() => { window.__GSI_EMAIL = 'pilih@contoh.id'; }); await p.click('#gsi-palsu');
      await p.waitForSelector('#akun-setuju'); await p.check('#akun-setuju'); await p.click('#akun-setuju-lanjut');
      await p.waitForSelector('#akun-sekolah-saya', { timeout: 10000 });
      cek(await p.locator('#akun-pindah').isVisible(), 'kotak pindahkan pekerjaan lama tidak tampil');
      await p.reload(); await p.waitForSelector('#akun-sekolah-saya', { timeout: 10000 });   // pilihan bertahan setelah muat ulang
      await p.click('#akun-sekolah-saya button:has-text("Keluar")');
      await p.waitForSelector('#langkah button'); await p.waitForFunction(() => window.RKT_AKUN && window.RKT_AKUN.aktif === false);
      cek(await p.evaluate(() => localStorage.getItem('rkt-akun-pilih') === null && !localStorage.getItem('rkt-akun-sesi')), 'keluar belum kembali ke mode lokal');
      cek((await p.evaluate(() => localStorage.getItem('rkt-pbd-v3'))) === lokal, 'pekerjaan lokal berubah setelah keluar');
    }
    cek(p.galat.length === 0, lebar + ': galat ' + p.galat.join('; '));
    await p.context().close();
  }
  // 3. Kotak pilihan cara: "Lanjut tanpa akun" menyembunyikan dan diingat; "Masuk / buat akun" masuk mode akun
  {
    const p = await halaman(b, 1280, API);
    await p.goto(BASIS); await p.waitForSelector('#langkah button');
    await p.click('#pc-tanpa');
    cek(!(await p.locator('#pilih-cara').isVisible()), 'kotak pilihan masih tampil setelah tanpa akun');
    await p.reload(); await p.waitForSelector('#langkah button');
    cek(!(await p.locator('#pilih-cara').isVisible()), 'kotak pilihan tampil lagi setelah muat ulang');
    cek(await p.locator('#menu-lain [data-akun-pilih]').isVisible(), 'tombol akun di menu hilang setelah tanpa akun');
    cek(jaringanAkun(p).length === 0, 'ada jaringan akun setelah pilih tanpa akun');
    await p.evaluate(() => localStorage.removeItem('rkt-cara'));
    await p.reload(); await p.waitForSelector('#langkah button');
    await p.click('#pilih-cara [data-akun-buat]');
    await p.waitForSelector('#akun-masuk', { timeout: 10000 });
    cek(await p.evaluate(() => window.RKT_AKUN.aktif === true), 'kotak buat akun tidak masuk mode akun');
    cek(p.galat.length === 0, 'kotak: galat ' + p.galat.join('; '));
    await p.context().close();
  }
  await b.close();
  if (gagal.length) { console.log('GAGAL:\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})().catch((e) => { console.log('GAGAL', e.message.split('\n')[0]); process.exit(1); });
