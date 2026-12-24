// Uji layar akun (Task 6): node rkt/uji/akun.js  -> mencetak OK bila lulus.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { buatServerPalsu } = require('./server-palsu');
const { XL, DX } = require('./pustaka');
const ROOT = path.resolve(__dirname, '../..');
const GSI = fs.readFileSync(path.join(__dirname, 'gsi-palsu.js'), 'utf8');
const BASIS = 'http://localhost:8765/rkt/';
const API = 'https://script.google.com/macros/s/UJI/exec';
const KONFIG = `const RKT_API = '${API}'; const GOOGLE_CLIENT_ID = 'uji.apps.googleusercontent.com'; const WAJIB_AKUN = false;`;
const gagal = [];
const cek = (ok, pesan) => { if (!ok) gagal.push(pesan); };
const server = buatServerPalsu();
const taIni = (() => { const d = new Date(), y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1; return [y + '-' + (y + 1), y + '/' + (y + 1)]; })();

async function halaman(b, opsi) {
  opsi = opsi || {};
  const ctx = opsi.ctx || (await b.newContext({ viewport: { width: 1280, height: 900 } }));
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('rkt-cara', 'tanpa'); } catch (e) { /* abaikan */ } });   // lewati gerbang pilihan cara
  p.galat = []; p.minta = [];
  p.on('pageerror', (e) => p.galat.push('pageerror ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') p.galat.push('console ' + m.text()); });
  p.on('dialog', (d) => { p.galat.push('dialog ' + d.message().slice(0, 80)); d.accept(); });
  p.on('request', (r) => p.minta.push(r.url()));
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('**/xlsx.full.min.js', (r) => r.fulfill({ path: XL, contentType: 'application/javascript' }));
  await p.route('**/index.iife.js', (r) => r.fulfill({ path: DX, contentType: 'application/javascript' }));
  if (opsi.konfigKosong) await p.route('**/rkt/konfigurasi.js*', (r) => r.fulfill({ body: "const RKT_API = ''; const GOOGLE_CLIENT_ID = ''; const WAJIB_AKUN = false;", contentType: 'application/javascript' }));
  else if (!opsi.konfigAsli) await p.route('**/rkt/konfigurasi.js*', (r) => r.fulfill({ body: KONFIG, contentType: 'application/javascript' }));
  await p.route('https://accounts.google.com/gsi/client', (r) => r.fulfill({ body: GSI, contentType: 'application/javascript' }));
  await p.route(API + '*', (r) => r.fulfill(server.balas(r.request().postData())));
  return p;
}
const lihat = (p, s) => p.locator(s).first().isVisible();
async function masuk(p, email) {
  await p.evaluate((e) => { window.__GSI_EMAIL = e; }, email);
  await p.waitForSelector('#gsi-palsu', { timeout: 10000 });
  await p.click('#gsi-palsu');
}
async function setuju(p) {
  await p.waitForSelector('#akun-setuju', { timeout: 10000 });
  cek(await p.locator('#akun-setuju-lanjut').isDisabled(), 'tombol lanjut persetujuan aktif sebelum dicentang');
  cek((await p.locator('#akun-layar a[href*="privasi.html"]').count()) > 0, 'tautan privasi.html tidak ada di layar persetujuan');
  await p.check('#akun-setuju'); await p.click('#akun-setuju-lanjut');
  await p.waitForSelector('#akun-sekolah-saya', { timeout: 10000 });
}
async function tambah(p, npsn, nama) {
  await p.click('#akun-tambah-buka');
  await p.fill('#akun-npsn', npsn); await p.fill('#akun-nama', nama);
  await p.click('#akun-tambah-simpan');
}

(async () => {
  const b = await chromium.launch();
  const semua = [];

  // 1. Mode mati (berkas konfigurasi asli, tanpa ?akun=uji): tidak ada perubahan, tidak ada jaringan akun
  {
    const p = await halaman(b, { konfigAsli: true }); semua.push(p);
    await p.goto(BASIS);
    await p.waitForSelector('#langkah button', { timeout: 10000 });
    cek(!(await lihat(p, '#akun-layar')), 'mode mati: #akun-layar tampil');
    cek(!(await lihat(p, '#akun-kepala')), 'mode mati: #akun-kepala tampil');
    cek(await lihat(p, '#p1'), 'mode mati: langkah 1 tidak tampil');
    cek(await p.evaluate(() => !document.body.className.includes('akun')), 'mode mati: body diberi kelas akun');
    cek(await p.evaluate(() => window.RKT_AKUN && window.RKT_AKUN.aktif === false && window.RKT_KUNCI === undefined), 'mode mati: RKT_AKUN.aktif/RKT_KUNCI salah');
    cek(await p.evaluate(() => RKT.kunci) === 'rkt-pbd-v3', 'mode mati: kunci bukan rkt-pbd-v3');
    cek(!p.minta.some((u) => /accounts\.google\.com|script\.google\.com/.test(u)), 'mode mati: ada permintaan ke Google: ' + p.minta.filter((u) => /google/.test(u)));
    cek(!(await p.locator('text=Server akun belum dipasang').count()), 'mode mati: pesan server belum dipasang tampil');
  }

  // 1b. ?akun=uji dengan konfigurasi kosong: pesan, aplikasi tetap seperti biasa
  {
    const p = await halaman(b, { konfigKosong: true }); semua.push(p);
    await p.goto(BASIS + '?akun=uji');
    await p.waitForSelector('#langkah button', { timeout: 10000 });
    cek((await p.locator('text=Server akun belum dipasang').count()) > 0, 'akun=uji tanpa konfigurasi: pesan tidak tampil');
    cek(await lihat(p, '#p1'), 'akun=uji tanpa konfigurasi: langkah 1 tidak tampil');
    cek(await p.evaluate(() => RKT.kunci) === 'rkt-pbd-v3', 'akun=uji tanpa konfigurasi: kunci berubah');
    cek(!p.minta.some((u) => /accounts\.google\.com|script\.google\.com/.test(u)), 'akun=uji tanpa konfigurasi: ada permintaan ke Google');
  }

  // 2. Pemilik: masuk, persetujuan, tambah sekolah, buka dokumen, header, panduan, ganti, keluar
  const ctxKs = await b.newContext({ viewport: { width: 1280, height: 900 } });
  {
    const p = await halaman(b, { ctx: ctxKs }); semua.push(p);
    await p.goto(BASIS + '?akun=uji');
    await p.waitForSelector('#akun-layar:not([hidden])', { timeout: 10000 });
    cek(!(await lihat(p, '#p1')), 'masuk: langkah 1 masih tampil di layar masuk');
    cek(!(await lihat(p, '#langkah')), 'masuk: #langkah masih tampil di layar masuk');
    cek(await p.evaluate(() => RKT.kunci) === 'rkt-akun:kosong', 'masuk: kunci bukan rkt-akun:kosong');
    cek((await p.locator('#akun-layar a[href*="privasi.html"]').count()) > 0, 'masuk: tautan privasi.html tidak ada');
    cek(/gratis/i.test(await p.innerText('#akun-layar')) && /belajar\.id/.test(await p.innerText('#akun-layar')), 'masuk: teks gratis/belajar.id tidak ada');
    cek(!/\b(beli|bayar|langganan|jual)\b/i.test(await p.innerText('#akun-layar')), 'masuk: kata terlarang');
    await masuk(p, 'ks.contoh@guru.sd.belajar.id');
    await setuju(p);
    cek(/belum punya sekolah|Belum ada sekolah/i.test(await p.innerText('#akun-sekolah-saya')), 'sekolah saya: tidak ada keterangan kosong');
    await tambah(p, '12345678', 'SD NEGERI CONTOH');
    await p.waitForSelector('[data-kartu="12345678"]', { timeout: 10000 });
    const kartu = await p.innerText('[data-kartu="12345678"]');
    cek(/SD NEGERI CONTOH/.test(kartu) && /12345678/.test(kartu) && /pemilik/i.test(kartu), 'kartu sekolah kurang isi: ' + kartu);
    const opsiTa = await p.locator('[data-kartu="12345678"] select option').allInnerTexts();
    cek(opsiTa.length === 1 && /Buat /.test(opsiTa[0]) && opsiTa[0].includes(taIni[1]), 'pilihan TA salah: ' + opsiTa);
    await p.click('[data-kartu="12345678"] [data-buka]');
    await p.waitForURL((u) => /sekolah=12345678/.test(u.search), { timeout: 15000 });
    const url = new URL(p.url());
    cek(url.searchParams.get('sekolah') === '12345678' && url.searchParams.get('ta') === taIni[0] && url.searchParams.get('akun') === 'uji', 'URL dokumen salah: ' + p.url());
    await p.waitForSelector('#akun-kepala:not([hidden])', { timeout: 10000 });
    await p.waitForSelector('#langkah button');
    cek(await lihat(p, '#p1'), 'dokumen: langkah 1 tidak tampil');
    cek(!(await lihat(p, '#akun-layar')), 'dokumen: #akun-layar masih tampil');
    const kepala = await p.innerText('#akun-kepala');
    cek(/SD NEGERI CONTOH/.test(kepala) && /pemilik/.test(kepala), 'kepala dokumen salah: ' + kepala);
    cek(await lihat(p, '#akun-bagikan') && await lihat(p, '#akun-ganti') && await lihat(p, '#akun-keluar'), 'tombol kepala kurang');
    cek((await p.locator('#akun-kepala .status').count()) === 1 && (await p.innerText('#akun-kepala .status')).trim() === '', 'elemen .status tidak ada/tidak kosong');
    cek(await p.evaluate(() => RKT.kunci) === 'rkt-akun:12345678:' + taIni[0] && await p.evaluate(() => RKT.bolehAcc()) === true, 'RKT.kunci/bolehAcc salah');
    const meta = await p.evaluate(() => JSON.parse(localStorage.getItem('rkt-akun:12345678:' + location.search.match(/ta=([^&]*)/)[1] + ':meta') || 'null'));
    cek(meta && meta.versi === 0 && meta.peran === 'pemilik' && meta.kotor === false && meta.npsn === '12345678' && meta.ta === taIni[1], 'meta salah: ' + JSON.stringify(meta));
    cek(await p.evaluate(() => RKT_AKUN.aktif && RKT_AKUN.dok && RKT_AKUN.dok.npsn === '12345678' && RKT_AKUN.dok.peran === 'pemilik' && typeof RKT_AKUN.api === 'function' && typeof RKT_AKUN.sesi() === 'string' && RKT_AKUN.sesi().length > 10), 'RKT_AKUN salah');
    // panduan "Sebelum mulai": sekali per sekolah
    cek(await lihat(p, '#akun-panduan') && /Sebelum mulai/.test(await p.innerText('#akun-panduan')), 'panduan Sebelum mulai tidak tampil');
    await p.reload(); await p.waitForSelector('#akun-kepala:not([hidden])'); await p.waitForTimeout(300);
    cek((await p.locator('#akun-panduan').count()) === 0 || !(await lihat(p, '#akun-panduan')), 'panduan tampil lagi pada pembukaan kedua');
    // banner NPSN
    cek(!(await lihat(p, '#akun-npsn-awas')), 'banner NPSN tampil padahal NPSN kosong');
    await p.evaluate(() => { RKT.S().identitas.npsn = '87654321'; RKT.simpan(); });
    await p.waitForSelector('#akun-npsn-awas', { state: 'visible', timeout: 5000 });
    cek((await p.innerText('#akun-npsn-awas')).includes('NPSN berkas (87654321) berbeda dengan sekolah yang dibuka (12345678). Periksa kembali.'), 'teks banner NPSN salah: ' + await p.innerText('#akun-npsn-awas'));
    cek(await p.evaluate(() => !document.querySelector('#unggah-area').closest('[hidden]')), 'banner NPSN memblokir kerja');
    await p.evaluate(() => { RKT.S().identitas.npsn = '12345678'; RKT.simpan(); });
    await p.waitForSelector('#akun-npsn-awas', { state: 'hidden', timeout: 5000 });
    // banner nama sekolah di berkas Rapor
    await p.evaluate(() => { const S = RKT.S(); S.data = S.data || {}; S.data.sekolah = 'SD NEGERI LAIN'; RKT.simpan(); });
    await p.waitForSelector('#akun-nama-awas', { state: 'visible', timeout: 5000 });
    cek((await p.innerText('#akun-nama-awas')).includes('Nama sekolah di berkas Rapor (SD NEGERI LAIN) berbeda dengan sekolah yang dibuka (SD NEGERI CONTOH). Periksa kembali.'), 'teks banner nama salah');
    await p.evaluate(() => { RKT.S().data.sekolah = 'SDN CONTOH'; RKT.simpan(); });
    await p.waitForSelector('#akun-nama-awas', { state: 'hidden', timeout: 5000 });
    await p.evaluate(() => { RKT.S().data = null; RKT.simpan(); });
    // ganti sekolah
    await p.click('#akun-ganti');
    await p.waitForSelector('#akun-sekolah-saya', { timeout: 10000 });
    cek(!/sekolah=|ta=/.test(p.url()) && /akun=uji/.test(p.url()), 'Ganti sekolah: URL salah ' + p.url());
    cek(/Terakhir|diubah|Tahun ajaran/i.test(await p.innerText('[data-kartu="12345678"]')), 'kartu tanpa tahun ajaran/waktu');
    const opsi2 = await p.locator('[data-kartu="12345678"] select option').allInnerTexts();
    cek(opsi2.length === 1, 'TA tanpa simpanan harus tetap hanya "Buat": ' + opsi2);
    // keluar dari layar Sekolah saya
    await p.waitForSelector('#akun-keluar-daftar', { timeout: 10000 });
    await p.click('#akun-keluar-daftar');
    await p.waitForSelector('#gsi-palsu', { timeout: 10000 });
    cek(await p.evaluate(() => localStorage.getItem('rkt-akun-sesi')) === null, 'sesi tidak dihapus saat keluar');
    cek(await p.evaluate(() => Object.keys(localStorage).filter((k) => /^rkt-akun:\d/.test(k)).length) === 0, 'cache bersih tidak dihapus saat keluar');
  }

  // 3. Pengguna kedua menambahkan NPSN yang sama -> SUDAH_ADA dengan pemilikSamar dan tautan WA
  {
    const p = await halaman(b); semua.push(p);
    await p.goto(BASIS + '?akun=uji');
    await masuk(p, 'bu.b@contoh.id');
    await setuju(p);
    await tambah(p, '12345678', 'SD NEGERI CONTOH');
    await p.waitForSelector('#akun-sudah-ada', { timeout: 10000 });
    const t = await p.innerText('#akun-sudah-ada');
    cek(t.includes('ks***@…belajar.id'), 'pemilikSamar tidak tampil: ' + t);
    cek(/Ajukan serah terima ke Admin/.test(t), 'tombol Ajukan serah terima ke Admin tidak ada');
    await p.click('#akun-ajukan'); await p.waitForSelector('#akun-ajukan-ok', { timeout: 10000 });
    const wa = await p.locator('#akun-ajukan-ok a[href*="wa.me/6281196939694"]').getAttribute('href');
    const teks = wa ? decodeURIComponent(wa.split('?text=')[1] || '') : '';
    cek(wa && wa.startsWith('https://wa.me/6281196939694?text=') && teks.includes('12345678') && teks.includes('SD NEGERI CONTOH') && teks.includes('bu.b@contoh.id') && /SK/.test(teks), 'tautan WA bukti SK salah: ' + wa);
    cek(/Pengajuan terkirim/.test(await p.innerText('#akun-ajukan-ok')), 'pengajuan tidak terkirim');
    await p.reload(); await p.waitForSelector('[data-pengajuan]', { timeout: 10000 });
    cek(/menunggu pemeriksaan Admin/.test(await p.innerText('[data-pengajuan]')), 'kartu pengajuan menunggu tidak tampil');
    cek(!(await p.locator('[data-kartu="12345678"]').count()), 'pengguna kedua dapat kartu sekolah milik orang lain');
  }

  // 4. Migrasi pekerjaan lama (rkt-pbd-v3) ke sekolah baru
  {
    const p = await halaman(b); semua.push(p);
    await p.goto(BASIS + '?akun=uji');
    await p.waitForSelector('#gsi-palsu');
    const lama = JSON.stringify({ data: { ind: [], rek21: [], rek22: [], proporsi: {}, tahun: 2025, sekolah: 'SD X' }, kandidat: [], rencana: {}, profil: { murid: '90' }, identitas: { sekolah: 'SD X', npsn: '22223333', ta: '2026/2027' }, aktif: 'p2', selesai: {}, urutPrioritas: [] });
    await p.evaluate((l) => localStorage.setItem('rkt-pbd-v3', l), lama);
    await masuk(p, 'guru.c@contoh.id');
    await setuju(p);
    await p.waitForSelector('#akun-pindah', { timeout: 10000 });
    const t = await p.innerText('#akun-pindah');
    cek(/Pindahkan pekerjaan di perangkat ini ke akun/.test(t) && t.includes('22223333'), 'tawaran migrasi salah: ' + t);
    await p.click('#akun-pindah-ya');
    await p.waitForURL((u) => /sekolah=22223333/.test(u.search), { timeout: 20000 });
    await p.waitForSelector('#akun-kepala:not([hidden])');
    const baris = server.baris('Dokumen').filter((r) => String(r[0]) === '22223333');
    cek(baris.length === 1 && Number(baris[0][3]) === 1, 'server tidak memegang versi 1 untuk sekolah tujuan: ' + JSON.stringify(baris));
    cek(await p.evaluate((l) => localStorage.getItem('rkt-pbd-v3') === l, lama), 'rkt-pbd-v3 berubah');
    cek(await p.evaluate(() => !!localStorage.getItem('rkt-akun-pindah-lokal')), 'rkt-akun-pindah-lokal tidak diisi');
    cek(await p.evaluate(() => RKT.S().identitas.sekolah === 'SD X' && RKT.S().profil.murid === '90'), 'isi dokumen akun bukan pekerjaan lama');
    cek(await p.evaluate(() => JSON.parse(localStorage.getItem(RKT.kunci + ':meta')).versi) === 1, 'meta versi bukan 1');
    // tidak ditawarkan lagi
    await p.click('#akun-ganti'); await p.waitForSelector('#akun-sekolah-saya');
    cek((await p.locator('#akun-pindah').count()) === 0, 'tawaran migrasi muncul lagi');
  }

  // 4b. Tolak migrasi: ditandai, tidak ditawarkan lagi
  {
    const p = await halaman(b); semua.push(p);
    await p.goto(BASIS + '?akun=uji');
    await p.waitForSelector('#gsi-palsu');
    await p.evaluate(() => localStorage.setItem('rkt-pbd-v3', JSON.stringify({ data: { ind: [] }, identitas: { sekolah: 'SD X', npsn: '33334444' } })));
    await masuk(p, 'guru.d@contoh.id'); await setuju(p);
    await p.waitForSelector('#akun-pindah');
    await p.click('#akun-pindah-tidak');
    await p.waitForSelector('#akun-pindah', { state: 'detached', timeout: 5000 });
    cek(await p.evaluate(() => !!localStorage.getItem('rkt-akun-pindah-lokal')), 'tolak migrasi tidak diingat');
    // data contoh tidak pernah ditawarkan
    await p.evaluate(() => { localStorage.removeItem('rkt-akun-pindah-lokal'); localStorage.setItem('rkt-pbd-v3', JSON.stringify({ data: { ind: [] }, demo: true, identitas: { npsn: '00000000' } })); });
    await p.reload(); await p.waitForSelector('#akun-sekolah-saya');
    cek((await p.locator('#akun-pindah').count()) === 0, 'data contoh ditawarkan untuk dipindah');
  }

  // 5. Gagal masuk: pesan jelas + WA
  {
    const p = await halaman(b); semua.push(p);
    await p.goto(BASIS + '?akun=uji');
    await masuk(p, 'tolak@x.id');
    await p.waitForSelector('#akun-gagal', { timeout: 10000 });
    const t = await p.innerText('#akun-gagal');
    cek(/akun Google lain/i.test(t) && /Gmail/.test(t), 'pesan gagal masuk kurang jelas: ' + t);
    cek((await p.locator('#akun-gagal a[href^="https://wa.me/6281196939694"]').count()) === 1, 'tautan WA gagal masuk tidak ada');
    cek(/0811-9693-9694/.test(t), 'kontak Admin tidak tertulis');
  }

  // 6. Sesi habis: kembali ke layar masuk, sesi dihapus
  {
    const p = await halaman(b, { ctx: ctxKs }); semua.push(p);
    await p.goto(BASIS + '?akun=uji');
    await masuk(p, 'ks.contoh@guru.sd.belajar.id');
    await p.waitForSelector('#akun-sekolah-saya', { timeout: 10000 });   // persetujuan sudah ada, langsung daftar
    cek(await p.evaluate(() => !!localStorage.getItem('rkt-akun-sesi')), 'sesi tidak disimpan');
    await p.reload(); await p.waitForSelector('#akun-sekolah-saya', { timeout: 10000 });
    server.maju(31 * server.hari);
    await p.reload();
    await p.waitForSelector('#gsi-palsu', { timeout: 10000 });
    cek(await p.evaluate(() => localStorage.getItem('rkt-akun-sesi')) === null, 'sesi kedaluwarsa tidak dihapus');
  }

  for (const p of semua) cek(p.galat.filter((e) => !/^dialog/.test(e)).length === 0, 'galat halaman: ' + p.galat.join(' | '));
  await b.close();
  if (gagal.length) { console.log('GAGAL\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})().catch((e) => { console.log('GAGAL', e.stack || e.message); process.exit(1); });
