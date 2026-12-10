// Uji panel "Survei warga sekolah" di langkah 2 (akun), temuan di langkah 4, dan RKT Word: node rkt/uji/survei-panel.js -> OK.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { buatServerPalsu } = require('./server-palsu');
const { XL, DX } = require('./pustaka');
const ROOT = path.resolve(__dirname, '../..');
const GSI = fs.readFileSync(path.join(__dirname, 'gsi-palsu.js'), 'utf8');
const BASIS = 'http://localhost:8765/rkt/';
const API = 'https://script.google.com/macros/s/UJI/exec';
const KONFIG = `const RKT_API = '${API}'; const GOOGLE_CLIENT_ID = 'uji.apps.googleusercontent.com'; const WAJIB_AKUN = false;`;
const NPSN = '20311111', PEMILIK = 'ks.contoh@guru.sd.belajar.id';
const taIni = (() => { const d = new Date(), y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1; return [y + '-' + (y + 1), y + '/' + (y + 1)]; })();
const gagal = []; const cek = (ok, m) => { if (!ok) gagal.push(m); };
const BUTIR = require('../isi/butir.js').BUTIR;
const jawab = (peran, v) => Object.fromEntries(BUTIR[peran].butir.map((b) => [b.k, v]));

(async () => {
  const srv = buatServerPalsu();
  const panggil = (o) => srv.layani(JSON.stringify(o));
  const m = panggil({ aksi: 'masuk', idToken: 'palsu:' + PEMILIK }); panggil({ aksi: 'setujuPrivasi', sesi: m.sesi });
  panggil({ aksi: 'tambahSekolah', sesi: m.sesi, npsn: NPSN, nama: 'SD NEGERI CONTOH' });

  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage();
  const galat = [];
  p.on('pageerror', (e) => galat.push(e.message));
  p.on('dialog', (d) => d.accept());
  await p.addInitScript(() => { try { localStorage.setItem('rkt-cara', 'tanpa'); } catch (e) { /* abaikan */ } window.__berkas = []; window.RKT_TANGKAP = (blob, nama) => window.__berkas.push([nama, blob]); });
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('**/xlsx.full.min.js', (r) => r.fulfill({ path: XL, contentType: 'application/javascript' }));
  await p.route('**/index.iife.js', (r) => r.fulfill({ path: DX, contentType: 'application/javascript' }));
  await p.route('**/rkt/konfigurasi.js*', (r) => r.fulfill({ body: KONFIG, contentType: 'application/javascript' }));
  await p.route('https://accounts.google.com/gsi/client', (r) => r.fulfill({ body: GSI, contentType: 'application/javascript' }));
  await p.route('**/qrcode.min.js', (r) => r.fulfill({ body: 'window.qrcode=function(){return{addData(){},make(){},createImgTag(){return "<img alt=qr>";}}};', contentType: 'application/javascript' }));
  await p.route(API + '*', (r) => r.fulfill(srv.balas(r.request().postData())));

  // 0. Tanpa akun: panel hanya mengajak masuk akun
  await p.goto(BASIS); await p.waitForSelector('#langkah button');
  await p.evaluate(() => document.getElementById('coba-contoh-2').click());
  await p.waitForSelector('#profil:not([hidden])', { timeout: 15000 });
  await p.evaluate(() => { RKT.S().aktif = 'p2'; RKT.navigasi(); });
  cek(/memakai <b>akun<\/b>|Tidak tersedia pada data contoh/.test(await p.innerHTML('#survei-panel')), 'panel tanpa akun tidak mengajak masuk');

  // 1. Mode akun dengan data (data contoh dijadikan data sekolah)
  await p.evaluate((o) => {
    localStorage.clear(); localStorage.setItem('rkt-cara', 'tanpa');
    localStorage.setItem('rkt-akun-sesi', o.sesi);
    localStorage.setItem('rkt-akun-pengguna', JSON.stringify({ email: o.email, setujuPrivasi: true }));
    localStorage.setItem('rkt-akun:' + o.npsn + ':' + o.ta + ':meta', JSON.stringify({ versi: 0, peran: 'pemilik', kotor: false, diubah: '', npsn: o.npsn, ta: o.ta.replace('-', '/'), nama: 'SD NEGERI CONTOH' }));
  }, { sesi: m.sesi, email: PEMILIK, npsn: NPSN, ta: taIni[0] });
  await p.goto(BASIS + '?sekolah=' + NPSN + '&ta=' + taIni[0] + '&akun=uji');
  await p.waitForSelector('#langkah button');
  await p.evaluate(() => document.getElementById('coba-contoh-2').click());
  await p.waitForSelector('#profil:not([hidden])', { timeout: 15000 });
  await p.evaluate(() => { const S = RKT.S(); S.demo = false; S.aktif = 'p2'; localStorage.setItem(RKT.kunci, JSON.stringify(S)); RKT.muatUlang(); });
  await p.waitForSelector('#survei-panel [data-sv-buat]', { timeout: 10000 });
  await p.click('#survei-panel [data-sv-buat]');
  await p.waitForSelector('.sv-kartu[data-sv="guru"]');
  cek(await p.locator('.sv-kartu').count() === 3, 'tidak ada 3 kartu');
  const kode = srv.baris('SurveiKode')[1][0];
  const kartu = (x) => `.sv-kartu[data-sv="${x}"]`;
  let t = await p.inputValue(kartu('murid') + ' .sv-tautan');
  cek(t.endsWith('/rkt/isi/?k=' + kode + '&u=murid'), 'tautan murid salah: ' + t);
  cek(/HP Bapak\/Ibu/.test(await p.inputValue(kartu('murid') + ' .sv-pesan')), 'pesan murid di rumah salah');
  cek(decodeURIComponent(await p.getAttribute(kartu('murid') + ' .sv-wa', 'href')).includes(t), 'tombol WA murid tidak berisi tautan');
  // pilihan "di sekolah" mengubah tautan, pesan, dan tombol WA
  await p.check(kartu('murid') + ' input[value="sekolah"]');
  await p.selectOption(kartu('murid') + ' [data-sv-kls="murid"]', '5');
  t = await p.inputValue(kartu('murid') + ' .sv-tautan');
  cek(t.endsWith('&u=murid&kls=5&di=sekolah'), 'tautan murid di sekolah salah: ' + t);
  const ps = await p.inputValue(kartu('murid') + ' .sv-pesan');
  cek(/guru kelas 5/.test(ps) && /Giliran teman berikutnya/.test(ps), 'pesan murid di sekolah salah');
  cek(decodeURIComponent(await p.getAttribute(kartu('murid') + ' .sv-wa', 'href')).includes('di=sekolah'), 'tombol WA tidak ikut berubah');
  await p.click(kartu('murid') + ' [data-sv-salin="tautan"]');
  cek(await p.evaluate(() => navigator.clipboard.readText()) === t, 'Salin tautan tidak menyalin tautan');
  await p.click(kartu('guru') + ' [data-sv-salin="pesan"]');
  cek(/refleksi pembelajaran/.test(await p.evaluate(() => navigator.clipboard.readText())), 'Salin pesan guru tidak menyalin pesan');
  await p.click(kartu('ortu') + ' [data-sv-qr]');
  await p.waitForSelector(kartu('ortu') + ' .sv-qr img');
  cek(/&u=ortu/.test(await p.inputValue(kartu('ortu') + ' .sv-tautan')), 'tautan ortu salah');
  cek(/Pengingat/.test(await p.inputValue('.sv-ingat .sv-pesan')), 'pesan pengingat tidak ada');

  if (process.env.SS) await (await p.$('#survei-panel')).screenshot({ path: process.env.SS + '/panel1.png' });   // tangkapan layar opsional
  // 2. Isian masuk; murid 5 orang (semua "Sering": butir diejek dan dihukum menjadi perlu perhatian), guru 5, orang tua 3
  let n = 0; const id = () => 'panel' + String(++n).padStart(10, '0');
  for (let i = 0; i < 5; i++) panggil({ aksi: 'surveiKirim', kode, id: id(), peran: 'murid', kelas: '5', jawab: jawab('murid', 3) });
  for (let i = 0; i < 5; i++) panggil({ aksi: 'surveiKirim', kode, id: id(), peran: 'guru', jawab: jawab('guru', 3), saran: 'Pelatihan media ajar' });
  for (let i = 0; i < 3; i++) panggil({ aksi: 'surveiKirim', kode, id: id(), peran: 'ortu', jawab: jawab('ortu', 4) });
  await p.click('[data-sv-segar]');
  await p.waitForSelector('text=Hasil survei sekolah');
  const html = await p.innerHTML('#survei-panel');
  cek(/Orang tua:<\/b> 3 pengisi/.test(html), 'ambang 5 orang tua tidak berlaku');
  cek(/2 butir perlu perhatian/.test(html), 'butir dibalik murid tidak ditandai');
  cek(/Pelatihan media ajar/.test(html), 'kebutuhan guru tidak tampil');
  cek(await p.isChecked('[data-sumber="murid"]') && await p.isChecked('[data-sumber="refleksi"]') && !(await p.isChecked('[data-sumber="ortu"]')), 'centang Data lain tidak terisi sendiri');
  const sv = await p.evaluate(() => RKT.S().survei);
  cek(sv && sv.rekap.murid.n === 5 && sv.rekap.murid.butir.M2 === 0 && !JSON.stringify(sv).includes('Pelatihan'), 'rekap di dokumen salah atau memuat saran: ' + JSON.stringify(sv));

  if (process.env.SS) { await p.evaluate(() => document.querySelectorAll('#survei-panel details').forEach((d) => { d.open = true; })); await (await p.$('#survei-panel')).screenshot({ path: process.env.SS + '/panel2.png' }); }
  // 3. Langkah 4: tombol Pakai temuan survei menambah bukti
  await p.evaluate(() => { RKT.S().aktif = 'p3'; RKT.navigasi(); });
  await p.locator('#prioritas .kand').nth(0).locator('input[data-pilih]').check();
  for (const c of await p.locator('#prioritas input[data-acc]').all()) await c.check();
  await p.click('#p3 .bawah button[data-ke="p4"]');
  await p.waitForSelector('.rencana-kartu', { state: 'attached' });
  await p.evaluate(() => document.querySelectorAll('.rencana-kartu').forEach((d) => { d.open = true; }));
  const kid = await p.locator('.rencana-kartu').first().getAttribute('data-id');
  await p.locator(`.rencana-kartu[data-id="${kid}"] [data-pakai-survei]`).click();
  const bukti = await p.inputValue(`#${kid}-bukti`);
  cek(/Umpan balik murid \(5 pengisi\)/.test(bukti) && /Jarang \/ tidak pernah/.test(bukti), 'temuan survei tidak masuk bukti: ' + bukti);

  // 4. RKT Word memuat subbagian hasil umpan balik
  await p.evaluate(() => { RKT.S().aktif = 'p5'; RKT.navigasi(); });
  await p.waitForSelector('#unduh-word');
  await p.evaluate(() => { const x = document.getElementById('unduh-word'); x.disabled = false; x.click(); });
  await p.waitForFunction(() => window.__berkas.some(([nm]) => /\.docx$/.test(nm)), null, { timeout: 60000 });
  const b64 = await p.evaluate(async () => { const [, blob] = window.__berkas.find(([nm]) => /\.docx$/.test(nm)); const u = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); });
  const buf = Buffer.from(b64, 'base64');
  const doc = (() => { const i = buf.indexOf('word/document.xml'); const lh = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x03, 0x04]), i); const nn = buf.readUInt16LE(lh + 26), mm = buf.readUInt16LE(lh + 28), cs = buf.readUInt32LE(lh + 18), mt = buf.readUInt16LE(lh + 8); const d = buf.slice(lh + 30 + nn + mm, lh + 30 + nn + mm + cs); return mt === 8 ? zlib.inflateRawSync(d).toString() : d.toString(); })();
  cek(/Hasil umpan balik warga sekolah/.test(doc) && /Perlu perhatian/.test(doc), 'subbagian survei tidak ada di RKT Word');
  cek(/Umpan balik murid/.test(doc) && !/Pelatihan media ajar/.test(doc), 'Word memuat saran tertulis atau kehilangan data lain');

  // 5. Tutup survei
  await p.evaluate(() => { RKT.S().aktif = 'p2'; RKT.navigasi(); });
  await p.click('[data-sv-tutup]');
  await p.waitForSelector('text=Survei sudah ditutup');
  cek(!galat.length, 'galat halaman: ' + galat.join(' | '));
  await b.close();
  if (gagal.length) { console.log('GAGAL:\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK survei-panel');
})().catch((e) => { console.log('GAGAL: ' + e.message); process.exit(1); });
