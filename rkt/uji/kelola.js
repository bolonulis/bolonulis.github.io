// Uji bagikan, serah terima, pindah akun (Task 8): node rkt/uji/kelola.js  -> mencetak OK bila lulus.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { buatServerPalsu } = require('./server-palsu');
const XL = process.env.XLSX_JS || '/tmp/claude-0/s/521270447850/scratchpad/deck/node_modules/xlsx/dist/xlsx.full.min.js';
const DX = process.env.DOCX_JS || '/tmp/claude-0/s/521270447850/scratchpad/deck/node_modules/docx/dist/index.iife.js';
const ROOT = path.resolve(__dirname, '../..');
const GSI = fs.readFileSync(path.join(__dirname, 'gsi-palsu.js'), 'utf8');
const BASIS = 'http://localhost:8765/rkt/';
const API = 'https://script.google.com/macros/s/UJI/exec';
const KONFIG = `const RKT_API = '${API}'; const GOOGLE_CLIENT_ID = 'uji.apps.googleusercontent.com'; const WAJIB_AKUN = false;`;
const gagal = [];
const cek = (ok, pesan) => { if (!ok) gagal.push(pesan); };
const server = buatServerPalsu();
const NPSN = '12345678', NPSN2 = '22223333', NAMA = 'SD NEGERI CONTOH';
const KS = 'ks.a@belajar.id', PENYUSUN = 'bu.b@gmail.com', PEMBACA = 'pak.p@gmail.com', PENERUS = 'ks.c@belajar.id', BARU = 'a2@x.id';
const PEKERJAAN = { data: { ind: [], rek21: [], rek22: [], proporsi: {}, tahun: 2025, sekolah: 'SDN CONTOH' }, kandidat: [], rencana: {}, profil: { murid: '90' }, identitas: { sekolah: NAMA, npsn: NPSN, ta: '2026/2027' }, aktif: 'p2', selesai: {}, urutPrioritas: [] };

async function halaman(b) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  p.galat = [];
  p.on('pageerror', (e) => p.galat.push('pageerror ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') p.galat.push('console ' + m.text()); });
  p.on('dialog', (d) => d.accept());
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('**/xlsx.full.min.js', (r) => r.fulfill({ path: XL, contentType: 'application/javascript' }));
  await p.route('**/index.iife.js', (r) => r.fulfill({ path: DX, contentType: 'application/javascript' }));
  await p.route('**/rkt/konfigurasi.js*', (r) => r.fulfill({ body: KONFIG, contentType: 'application/javascript' }));
  await p.route('https://accounts.google.com/gsi/client', (r) => r.fulfill({ body: GSI, contentType: 'application/javascript' }));
  await p.route(API + '*', (r) => r.fulfill(server.balas(r.request().postData())));
  return p;
}
async function masuk(p, email, baru) {
  await p.goto(BASIS + '?akun=uji');
  await p.evaluate((e) => { window.__GSI_EMAIL = e; }, email);
  await p.waitForSelector('#gsi-palsu', { timeout: 10000 });
  await p.click('#gsi-palsu');
  if (baru) { await p.waitForSelector('#akun-setuju', { timeout: 10000 }); await p.check('#akun-setuju'); await p.click('#akun-setuju-lanjut'); }
  await p.waitForSelector('#akun-sekolah-saya', { timeout: 10000 });
}
async function buka(p, npsn) {
  await p.click(`[data-kartu="${npsn}"] [data-buka]`);
  await p.waitForURL((u) => u.search.includes('sekolah=' + npsn), { timeout: 15000 });
  await p.waitForSelector('#akun-kepala:not([hidden])', { timeout: 10000 });
  await p.waitForSelector('#langkah button');
}
const teksWa = (href) => decodeURIComponent((href || '').split('?text=')[1] || '');

(async () => {
  const b = await chromium.launch();
  const semua = [];
  const A = await halaman(b); semua.push(A);

  // A: pemilik dua sekolah, satu berisi pekerjaan tersimpan
  await masuk(A, KS, true);
  await A.click('#akun-tambah-buka'); await A.fill('#akun-npsn', NPSN2); await A.fill('#akun-nama', 'SD X'); await A.click('#akun-tambah-simpan');
  await A.waitForSelector(`[data-kartu="${NPSN2}"]`, { timeout: 10000 });
  await A.click('#akun-tambah-buka'); await A.fill('#akun-npsn', NPSN); await A.fill('#akun-nama', NAMA); await A.click('#akun-tambah-simpan');
  await A.waitForSelector(`[data-kartu="${NPSN}"]`, { timeout: 10000 });
  await buka(A, NPSN);
  const sv = await A.evaluate(async (isi) => RKT_AKUN.api('simpanDokumen', { npsn: '12345678', ta: RKT_AKUN.dok.ta, versiDasar: 0, isi }), PEKERJAAN);
  cek(sv.ok, 'simpan awal gagal: ' + JSON.stringify(sv));

  // 1. A membagikan ke B (penyusun) dan P (pembaca); WA; daftar tertunda; batal
  await A.click('#akun-bagikan');
  await A.waitForSelector('#akun-dialog #akun-bagikan-form', { timeout: 10000 });
  let d = await A.innerText('#akun-dialog');
  cek(/Tim sekolah/.test(d) && d.includes(KS) && /Bagikan ke/.test(d) && /Serahkan ke KS penerus/.test(d), 'dialog bagikan kurang bagian: ' + d);
  cek(!/\b(beli|bayar|langganan|jual)\b/i.test(d), 'dialog bagikan: kata terlarang');
  await A.fill('#akun-bagi-email', PENYUSUN); await A.selectOption('#akun-bagi-peran', 'penyusun'); await A.click('#akun-bagi-kirim');
  await A.waitForSelector('#akun-wa-bagi', { timeout: 10000 });
  const wa = await A.getAttribute('#akun-wa-bagi', 'href');
  cek(wa.startsWith('https://wa.me/?text=') && teksWa(wa) === `Bapak/Ibu diundang ke RKT ${NAMA} di bolonulis.github.io/rkt. Masuk dengan akun ${PENYUSUN}.`, 'teks WA bagikan salah: ' + teksWa(wa));
  cek((await A.locator('[data-tertunda]').count()) === 1 && (await A.innerText('#akun-dialog')).includes(PENYUSUN), 'undangan tertunda tidak tampil');
  await A.fill('#akun-bagi-email', PEMBACA); await A.selectOption('#akun-bagi-peran', 'pembaca'); await A.click('#akun-bagi-kirim');
  await A.waitForFunction(() => document.querySelectorAll('#akun-dialog [data-tertunda]').length === 2);
  await A.fill('#akun-bagi-email', 'salah@gmail.com'); await A.click('#akun-bagi-kirim');
  await A.waitForFunction(() => document.querySelectorAll('#akun-dialog [data-tertunda]').length === 3);
  await A.locator('[data-tertunda]', { hasText: 'salah@gmail.com' }).locator('[data-batal-undangan]').click();
  await A.waitForFunction(() => document.querySelectorAll('#akun-dialog [data-tertunda]').length === 2);
  cek(!(await A.innerText('#akun-dialog')).includes('salah@gmail.com'), 'Batal undangan tidak menghapus');
  await A.fill('#akun-bagi-email', 'bukan-email'); await A.click('#akun-bagi-kirim');
  cek((await A.innerText('#akun-bagi-pesan')).includes('email Google yang benar'), 'email salah tidak ditolak di klien');
  await A.click('#akun-dialog-tutup');
  cek((await A.locator('#akun-dialog').count()) === 0, 'dialog tidak tertutup');

  // B (penyusun): kotak ACC aktif; P (pembaca): kotak ACC nonaktif
  const kotakAcc = async (p) => {
    await p.evaluate(() => { const S = RKT.S(); S.kandidat = [{ id: 'k1', pilih: true, acc: false, kodeI: 'A1', namaI: 'Indikator', kodeA: '', namaA: '', skor: [1, 1, 1, 1] }]; RKT.gambarPrioritas(); });
    return p.evaluate(() => { const e = document.querySelector('[data-acc]'); return e ? !e.disabled : null; });
  };
  const B = await halaman(b); semua.push(B);
  await masuk(B, PENYUSUN, true);
  cek((await B.innerText('[data-undangan]')).includes(NAMA), 'undangan B tidak tampil');
  await B.click('[data-jawab="terima"]');
  await B.waitForSelector(`[data-kartu="${NPSN}"]`, { timeout: 10000 });
  await buka(B, NPSN);
  cek(/penyusun/.test(await B.innerText('#akun-kepala')), 'kepala B bukan penyusun');
  cek((await B.locator('#akun-bagikan').count()) === 0, 'B punya tombol Bagikan');
  cek(await B.evaluate(() => RKT.bolehAcc()) === true, 'B tidak boleh ACC');
  cek(await kotakAcc(B) === true, 'kotak ACC penyusun tidak aktif');
  const P = await halaman(b); semua.push(P);
  await masuk(P, PEMBACA, true);
  await P.click('[data-jawab="terima"]');
  await P.waitForSelector(`[data-kartu="${NPSN}"]`, { timeout: 10000 });
  await buka(P, NPSN);
  cek(await P.evaluate(() => RKT.bolehAcc()) === false, 'pembaca boleh ACC');
  cek(await kotakAcc(P) === false, 'kotak ACC pembaca tidak nonaktif');

  // 2. Ubah peran dan cabut
  await A.click('#akun-bagikan');
  await A.waitForSelector('[data-anggota]', { timeout: 10000 });
  cek((await A.locator('[data-anggota]').count()) === 3, 'daftar anggota bukan 3: ' + await A.locator('[data-anggota]').count());
  await A.locator('[data-anggota]', { hasText: PEMBACA }).locator('[data-ubah-peran]').selectOption('penyusun');
  await A.waitForSelector('#akun-bagi-pesan .pesan:not(.buruk)', { timeout: 10000 });
  cek(server.baris('Anggota').some((r) => String(r[1]) === PEMBACA && String(r[2]) === 'penyusun'), 'ubahPeran tidak sampai server');
  await A.locator('[data-anggota]', { hasText: PEMBACA }).locator('[data-cabut]').click();
  await A.waitForFunction(() => document.querySelectorAll('#akun-dialog [data-anggota]').length === 2);
  cek(!(await A.locator('[data-anggota]', { hasText: PEMBACA }).count()), 'Cabut tidak menghapus anggota');
  await A.click('#akun-dialog-tutup');

  // 3. Serah terima ke C
  await A.click('#akun-bagikan');
  await A.waitForSelector('#akun-serah-form');
  await A.fill('#akun-serah-email', PENERUS); await A.click('#akun-serah-lanjut');
  await A.waitForSelector('#akun-serah-konfirmasi');
  const kon = await A.innerText('#akun-serah-konfirmasi');
  cek(/pembaca/.test(kon) && /pemilik/.test(kon) && kon.includes(PENERUS), 'konfirmasi serah tidak menjelaskan pembaca: ' + kon);
  await A.click('#akun-serah-tidak');
  await A.waitForSelector('#akun-serah-form');
  cek(!(await A.innerText('#akun-dialog')).includes('Serah terima (calon pemilik)'), 'Tidak jadi tetap membuat serah terima');
  await A.fill('#akun-serah-email', PENERUS); await A.click('#akun-serah-lanjut');
  await A.click('#akun-serah-ya');
  await A.waitForSelector('#akun-wa-bagi', { timeout: 10000 });
  cek(teksWa(await A.getAttribute('#akun-wa-bagi', 'href')).includes('Masuk dengan akun ' + PENERUS), 'WA serah salah');
  cek((await A.innerText('#akun-dialog')).includes('Serah terima (calon pemilik)'), 'serah tertunda tidak tampil');
  await A.click('#akun-dialog-tutup');
  const C = await halaman(b); semua.push(C);
  await masuk(C, PENERUS, true);
  cek(/menyerahkan/.test(await C.innerText('[data-undangan]')), 'undangan serah tidak tampil di C');
  await C.click('[data-jawab="terima"]');
  await C.waitForSelector(`[data-kartu="${NPSN}"]`, { timeout: 10000 });
  await buka(C, NPSN);
  cek(/Peran: pemilik/.test(await C.innerText('#akun-kepala')) && (await C.locator('#akun-bagikan').count()) === 1, 'kepala C bukan pemilik/tanpa Bagikan');
  await A.click('#akun-ganti'); await A.waitForSelector('#akun-sekolah-saya');
  cek(/pembaca/i.test(await A.innerText(`[data-kartu="${NPSN}"]`)) && (await A.locator(`[data-kartu="${NPSN}"] [data-bagikan]`).count()) === 0, 'kartu A bukan pembaca');
  await buka(A, NPSN);
  cek(/Peran: pembaca/.test(await A.innerText('#akun-kepala')) && (await A.locator('#akun-bagikan').count()) === 0, 'kepala A bukan pembaca atau masih ada Bagikan');
  await A.click('#akun-ganti'); await A.waitForSelector('#akun-sekolah-saya');

  // 4. Tautan Admin untuk pemilik lama, dengan NPSN
  const pl = await A.getAttribute('#akun-pemilik-lama', 'href');
  cek(pl.startsWith('https://wa.me/6281196939694?text='), 'tautan pemilik lama bukan ke Admin: ' + pl);
  await A.fill('#akun-pl-npsn', '99887766');
  cek(teksWa(await A.getAttribute('#akun-pemilik-lama', 'href')).includes('99887766'), 'tautan pemilik lama tanpa NPSN');

  // 5. Pindah akun: A -> a2@x.id, dengan konfirmasi Google baru
  await A.click('#akun-akun-daftar');
  await A.waitForSelector('#akun-dialog #akun-ganti-form');
  const dk = await A.innerText('#akun-dialog');
  cek(dk.includes(KS) && /belajar\.id/.test(await A.innerText('#akun-lencana')) && /Keluar/.test(dk) && /Pindah ke akun lain/.test(dk), 'dialog Akun kurang: ' + dk);
  await A.fill('#akun-email-baru', BARU); await A.click('#akun-ganti-lanjut');
  await A.waitForSelector('#akun-gsi-konfirmasi #gsi-palsu', { timeout: 10000 });
  cek((await A.locator('#akun-kode-pindah').count()) === 0, 'kode dibuat tanpa konfirmasi Google');
  await A.evaluate(() => { window.__GSI_EMAIL = 'orang.lain@gmail.com'; });   // akun Google berbeda ditolak server
  await A.click('#gsi-palsu');
  await A.waitForSelector('#akun-ganti-langkah .pesan.buruk', { timeout: 10000 });
  cek((await A.locator('#akun-kode-pindah').count()) === 0, 'kode dibuat dengan akun Google lain');
  await A.evaluate(() => { window.__GSI_EMAIL = 'ks.a@belajar.id'; });
  await A.waitForSelector('#akun-gsi-konfirmasi #gsi-palsu'); await A.click('#gsi-palsu');
  await A.waitForSelector('#akun-kode-pindah', { timeout: 10000 });
  const kode = (await A.innerText('#akun-kode-pindah')).trim();
  cek(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/.test(kode), 'kode pindah salah: ' + kode);
  cek(/Berlaku sampai/.test(await A.innerText('#akun-kode-hasil')), 'masa berlaku kode tidak tampil');
  const wk = await A.getAttribute('#akun-wa-kode', 'href');
  cek(wk.startsWith('https://wa.me/?text=') && teksWa(wk).includes(kode), 'tautan WA kode salah');
  // pakaiGsi: tujuan kredensial dikembalikan setelah dialog ditutup (masuk biasa tetap bekerja)
  await A.click('#akun-dialog-tutup');
  cek(await A.evaluate(() => typeof RKT_AKUN.pakaiGsi === 'function'), 'RKT_AKUN.pakaiGsi tidak ada');
  cek(await A.evaluate(async () => { let n = 0; const pulih = await RKT_AKUN.pakaiGsi(() => { n++; }); const g = window.__gsi.init; pulih(); return g === 1; }), 'initialize dipanggil lebih dari sekali');

  // A2 memakai kode
  const A2 = await halaman(b); semua.push(A2);
  await masuk(A2, BARU, true);
  cek((await A2.locator('[data-kartu]').count()) === 0, 'A2 sudah punya sekolah sebelum kode');
  await A2.click('#akun-kode-buka');
  await A2.fill('#akun-kode', 'AAAA'); await A2.click('#akun-kode-pakai');
  cek((await A2.innerText('#akun-kode-pesan')).includes('8 huruf'), 'kode pendek tidak ditolak di klien');
  await A2.fill('#akun-kode', 'ZZZZZZZZ'); await A2.click('#akun-kode-pakai');
  await A2.waitForSelector('#akun-kode-pesan .pesan.buruk', { timeout: 10000 });
  await A2.fill('#akun-kode', kode.toLowerCase()); await A2.click('#akun-kode-pakai');
  await A2.waitForSelector('#akun-kode-ok', { timeout: 10000 });
  cek(/2 sekolah dipindahkan/.test(await A2.innerText('#akun-kode-ok')), 'teks N sekolah dipindahkan salah: ' + await A2.innerText('#akun-kode-ok'));
  await A2.click('#akun-kode-selesai');
  await A2.waitForSelector(`[data-kartu="${NPSN2}"]`, { timeout: 10000 });
  cek((await A2.locator('[data-kartu]').count()) === 2 && (await A2.locator(`[data-kartu="${NPSN}"]`).count()) === 1, 'A2 tidak melihat semua sekolah A');

  // Akun lama tidak bisa dipakai lagi
  const lama = await halaman(b); semua.push(lama);
  await lama.goto(BASIS + '?akun=uji');
  await lama.evaluate((e) => { window.__GSI_EMAIL = e; }, KS);
  await lama.waitForSelector('#gsi-palsu'); await lama.click('#gsi-palsu');
  await lama.waitForSelector('#akun-gagal', { timeout: 10000 });

  // Isian pengguna di dialog tidak menjadi HTML
  await A2.click('#akun-akun-daftar');
  await A2.fill('#akun-email-baru', '<img/src=x/onerror=window.__xss=1>@x.id'); await A2.click('#akun-ganti-lanjut');
  await A2.waitForSelector('#akun-konfirmasi-google', { timeout: 10000 });
  cek(await A2.evaluate(() => !window.__xss && !document.querySelector('#akun-dialog img')), 'XSS lewat email di dialog');

  for (const p of semua) cek(p.galat.length === 0, 'galat halaman: ' + p.galat.join(' | '));
  await b.close();
  if (gagal.length) { console.log('GAGAL\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})().catch((e) => { console.log('GAGAL', e.stack || e.message); process.exit(1); });
