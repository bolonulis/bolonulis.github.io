// Uji pilihan daerah di langkah 1: node rkt/uji/daerah.js -> OK bila lulus.
// Provinsi -> kabupaten/kota dari app/wilayah.js; baris 1 kop terisi bila masih kosong/otomatis; tercatat ke server sekali.
const { chromium } = require('playwright');
const path = require('path');
const { XL, DX } = require('./pustaka');
const ROOT = path.resolve(__dirname, '../..');
const API = 'https://script.google.com/macros/s/UJI/exec';
const gagal = []; const cek = (ok, m) => { if (!ok) gagal.push(m); };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await p.addInitScript(() => { try { localStorage.setItem('rkt-cara', 'tanpa'); } catch (e) { /* abaikan */ } });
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
  // jadikan seperti sekolah sungguhan dengan kop bawaan, lalu gambar ulang langkah 1
  await p.evaluate(() => { const S = RKT.S(); S.demo = false; S.identitas.npsn = '20300001'; S.identitas.pemerintah = 'PEMERINTAH KABUPATEN '; S.aktif = 'p1'; RKT.navigasi(); });
  await p.evaluate(() => RKT.gambarUnggah());
  await p.waitForSelector('#d-prov');
  cek(await p.$eval('#daerah', (e) => e.classList.contains('belum')), 'kotak daerah belum ditandai "belum"');
  cek(await p.$eval('#d-kab', (e) => e.disabled), 'kab/kota harus terkunci sebelum provinsi dipilih');
  cek((await p.$$eval('#d-prov option', (o) => o.length)) === 39, 'provinsi harus 38 + 1');
  await p.selectOption('#d-prov', 'Jawa Tengah');
  cek(!(await p.$eval('#d-kab', (e) => e.disabled)), 'kab/kota tidak terbuka');
  await p.selectOption('#d-kab', 'Kabupaten Kendal'); await p.waitForTimeout(500);
  const I = await p.evaluate(() => RKT.S().identitas);
  cek(I.prov === 'Jawa Tengah' && I.kabkota === 'Kabupaten Kendal', 'pilihan tidak tersimpan: ' + I.prov + ' / ' + I.kabkota);
  cek(I.pemerintah === 'PEMERINTAH KABUPATEN KENDAL', 'kop tidak terisi otomatis: ' + I.pemerintah);
  cek(!(await p.$eval('#daerah', (e) => e.classList.contains('belum'))), 'tanda "belum" masih ada');
  cek(kirim.length === 1, 'kiriman ke server ' + kirim.length + ', harusnya 1');
  if (kirim[0]) { const o = JSON.parse(kirim[0]); cek(o.aksi === 'catatPakai' && o.kab === 'KABUPATEN KENDAL' && o.npsn === '20300001', 'isi kiriman salah: ' + kirim[0]); }
  // ganti kab: kop otomatis ikut berganti; kop ketikan sendiri tidak ditimpa
  await p.selectOption('#d-kab', 'Kota Semarang'); await p.waitForTimeout(300);
  cek((await p.evaluate(() => RKT.S().identitas.pemerintah)) === 'PEMERINTAH KOTA SEMARANG', 'kop otomatis tidak ikut berganti');
  await p.evaluate(() => { RKT.S().identitas.pemerintah = 'PEMERINTAH KOTA SEMARANG DINAS X'; });
  await p.selectOption('#d-kab', 'Kabupaten Demak'); await p.waitForTimeout(300);
  cek((await p.evaluate(() => RKT.S().identitas.pemerintah)) === 'PEMERINTAH KOTA SEMARANG DINAS X', 'kop ketikan sendiri tertimpa');
  // DKI Jakarta: kop provinsi
  await p.evaluate(() => { RKT.S().identitas.pemerintah = ''; });
  await p.selectOption('#d-prov', 'DKI Jakarta'); await p.selectOption('#d-kab', 'Kota Administrasi Jakarta Timur'); await p.waitForTimeout(300);
  cek((await p.evaluate(() => RKT.S().identitas.pemerintah)) === 'PEMERINTAH PROVINSI DKI JAKARTA', 'kop DKI salah');
  // daftar periksa memuat butir daerah, dan unduhan mengirim kab pilihan (bukan kop)
  await p.evaluate(() => { const S = RKT.S(); S.aktif = 'p5'; RKT.navigasi(); });
  await p.waitForSelector('#unduh-word');
  cek((await p.innerText('#unduh ul.periksa')).includes('Provinsi dan kabupaten/kota dipilih'), 'butir daerah tidak ada di daftar periksa');
  await p.evaluate(() => sessionStorage.clear());
  const n = kirim.length;
  await p.evaluate(() => { const t = document.getElementById('unduh-word'); t.disabled = false; t.click(); }); await p.waitForTimeout(2500);
  const akhir = kirim.slice(n).map((x) => JSON.parse(x));
  cek(akhir.length === 1 && akhir[0].kab === 'KOTA ADMINISTRASI JAKARTA TIMUR', 'unduhan mengirim kab salah: ' + JSON.stringify(akhir));
  cek(galat.length === 0, 'galat: ' + galat.join('; '));
  await b.close();
  if (gagal.length) { console.log('GAGAL\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})();
