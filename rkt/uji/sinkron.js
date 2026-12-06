// Uji simpan otomatis ke akun (Task 7): node rkt/uji/sinkron.js  -> mencetak OK bila lulus.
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
const taIni = (() => { const d = new Date(), y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1; return [y + '-' + (y + 1), y + '/' + (y + 1)]; })();
const TA = taIni[0], TAS = taIni[1], NPSN = '12345678', NAMA = 'SD NEGERI CONTOH';
const PEMILIK = 'ks.contoh@guru.sd.belajar.id', PENYUSUN = 'tim.contoh@contoh.id', PEMBACA = 'baca.contoh@contoh.id';
const MAKS = 2097152;
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- server tiruan dan data awal ----------
const panggil = (srv, o) => srv.layani(JSON.stringify(o));
function daftar(srv, email) { const m = panggil(srv, { aksi: 'masuk', idToken: 'palsu:' + email }); panggil(srv, { aksi: 'setujuPrivasi', sesi: m.sesi }); return m.sesi; }
function sekolah(srv, npsn) {
  const sesi = daftar(srv, PEMILIK);
  const r = panggil(srv, { aksi: 'tambahSekolah', sesi, npsn, nama: NAMA });
  if (!r.ok) throw new Error('tambahSekolah ' + JSON.stringify(r));
  return sesi;
}
function anggota(srv, sesiPemilik, npsn, email, peran) {
  const sesi = daftar(srv, email);
  const b = panggil(srv, { aksi: 'bagikan', sesi: sesiPemilik, npsn, email, peran });
  if (!b.ok) throw new Error('bagikan ' + JSON.stringify(b));
  const j = panggil(srv, { aksi: 'jawabUndangan', sesi, id: b.undanganId, terima: true });
  if (!j.ok) throw new Error('jawabUndangan ' + JSON.stringify(j));
  return sesi;
}
const versiServer = (srv, npsn) => { const b = srv.baris('Dokumen').filter((r) => String(r[0]) === npsn); return b.length ? Number(b[0][3]) : 0; };
const isiServer = (srv, sesi, npsn) => panggil(srv, { aksi: 'bukaDokumen', sesi, npsn, ta: TAS }).isi;
const ISI = (murid) => ({ aktif: 'p1', profil: { murid } });

// ---------- halaman ----------
async function halaman(b, srv, ctx, opsi) {
  opsi = opsi || {};
  ctx = ctx || (await b.newContext({ viewport: { width: 1280, height: 900 } }));
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('rkt-cara', 'tanpa'); } catch (e) { /* abaikan */ } });   // lewati gerbang pilihan cara
  p.galat = []; p.simpan = []; p.api = []; p.jawab = null;
  p.on('pageerror', (e) => p.galat.push('pageerror ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) p.galat.push('console ' + m.text()); });
  p.on('dialog', (d) => { p.galat.push('dialog ' + d.message().slice(0, 80)); d.accept(); });
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('**/xlsx.full.min.js', (r) => r.fulfill({ path: XL, contentType: 'application/javascript' }));
  await p.route('**/index.iife.js', (r) => r.fulfill({ path: DX, contentType: 'application/javascript' }));
  if (!opsi.konfigAsli) await p.route('**/rkt/konfigurasi.js*', (r) => r.fulfill({ body: KONFIG, contentType: 'application/javascript' }));
  await p.route('https://accounts.google.com/gsi/client', (r) => r.fulfill({ body: GSI, contentType: 'application/javascript' }));
  await p.route(API + '*', (r) => {
    const badan = r.request().postData(); let b2 = null; try { b2 = JSON.parse(badan); } catch (e) { /* abaikan */ }
    if (b2) { p.api.push(b2); if (b2.aksi === 'simpanDokumen') p.simpan.push(b2); }
    const j = p.jawab ? p.jawab(b2) : null;
    if (j === 'putus') return r.abort('failed');
    if (j) return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(j) });
    return r.fulfill(srv.balas(badan));
  });
  await p.addInitScript(() => { window.__beacon = []; navigator.sendBeacon = (u, b) => { window.__beacon.push({ u, b }); return true; }; });
  if (!opsi.tanpaJam) await p.clock.install();
  return p;
}
async function pasang(p, o) {   // o: {sesi, email, peran, versi, isi, kotor}
  await p.goto(BASIS + 'demo.js');
  await p.evaluate((o2) => {
    localStorage.setItem('rkt-akun-sesi', o2.sesi);
    localStorage.setItem('rkt-akun-pengguna', JSON.stringify({ email: o2.email, setujuPrivasi: true }));
    const k = 'rkt-akun:' + o2.npsn + ':' + o2.ta;
    if (o2.isi) localStorage.setItem(k, JSON.stringify(o2.isi));
    localStorage.setItem(k + ':meta', JSON.stringify({ versi: o2.versi || 0, peran: o2.peran, kotor: !!o2.kotor, diubah: '', npsn: o2.npsn, ta: o2.ta.replace('-', '/'), nama: 'SD NEGERI CONTOH' }));
  }, Object.assign({ npsn: NPSN, ta: TA }, o));
}
async function buka(p, npsn) {
  await p.goto(BASIS + '?sekolah=' + (npsn || NPSN) + '&ta=' + TA + '&akun=uji');
  await p.waitForSelector('#akun-kepala:not([hidden])', { timeout: 10000 });
  await p.waitForSelector('#langkah button', { timeout: 10000 });
}
const status = (p) => p.evaluate(() => Array.from(document.querySelector('#akun-kepala .status').childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim());
const sinkStatus = (p) => p.evaluate(() => window.RKT_SINKRON.status());
const meta = (p, npsn) => p.evaluate((n) => JSON.parse(localStorage.getItem('rkt-akun:' + (n || '12345678') + ':' + location.search.match(/ta=([^&]*)/)[1] + ':meta') || 'null'), npsn);
const cache = (p) => p.evaluate(() => JSON.parse(localStorage.getItem(RKT.kunci) || 'null'));
async function ubah(p, v) { await p.evaluate((x) => { RKT.S().profil.murid = x; RKT.simpan(); }, v); await p.clock.runFor(400); }
async function sampai(kond, ket, ms) {
  const t = Date.now();
  while (Date.now() - t < (ms || 15000)) { if (await kond()) return true; await tidur(60); }
  cek(false, 'tidak tercapai: ' + ket); return false;
}
const pagehide = async (p) => { await p.evaluate(() => { window.__beacon.length = 0; window.dispatchEvent(new Event('pagehide')); }); return p.evaluate(async () => Promise.all(window.__beacon.map(async (x) => ({ u: x.u, t: await x.b.text(), tipe: x.b.type })))); };
const lihat = (p, s) => p.locator(s).first().isVisible();
async function masukUlang(p, email, wadah) {
  await p.evaluate((e) => { window.__GSI_EMAIL = e; }, email);
  await p.waitForSelector(wadah + ' #gsi-palsu', { timeout: 10000 });
  await p.click(wadah + ' #gsi-palsu');
}

(async () => {
  const b = await chromium.launch();
  const semua = [];

  // 0. Mode mati: RKT_SINKRON tidak aktif dan tidak ada jaringan
  {
    const srv = buatServerPalsu();
    const p = await halaman(b, srv, null, { konfigAsli: true, tanpaJam: true }); semua.push(p);
    await p.goto(BASIS);
    await p.waitForSelector('#langkah button');
    cek(await p.evaluate(() => !!window.RKT_SINKRON && window.RKT_SINKRON.aktif === false && typeof window.RKT_SINKRON.simpanSekarang === 'function'), 'mode mati: RKT_SINKRON salah');
    await p.evaluate(() => { RKT.S().profil.murid = '5'; RKT.simpan(); });
    await tidur(600);
    cek(p.api.length === 0, 'mode mati: ada permintaan jaringan');
    cek(await p.evaluate(() => !document.body.classList.contains('hanya-baca')), 'mode mati: hanya-baca');
  }

  // 1. Ubah lalu 10 detik: versi server +1, status Tersimpan; langkah berganti: simpan segera; sebelum 10 detik tidak ada
  {
    const srv = buatServerPalsu(); const sesi = sekolah(srv, NPSN);
    const p = await halaman(b, srv); semua.push(p);
    await pasang(p, { sesi, email: PEMILIK, peran: 'pemilik', versi: 0 });
    await buka(p);
    cek(await p.evaluate(() => typeof RKT_SINKRON.simpanSekarang === 'function' && ['tersimpan', 'menyimpan', 'belum', 'bentrok'].includes(RKT_SINKRON.status())), 'RKT_SINKRON antarmuka salah');
    await ubah(p, '120');
    cek((await meta(p)).kotor === true, 'meta tidak kotor setelah ubah');
    { const bk = await pagehide(p); const j = bk[0] && JSON.parse(bk[0].t);
      cek(bk.length === 1 && bk[0].u === API && /^text\/plain/.test(bk[0].tipe) && j.aksi === 'simpanDokumen' && j.versiDasar === 0 && j.npsn === NPSN && j.ta === TAS && j.isi.profil.murid === '120' && typeof j.sesi === 'string' && j.sesi.length > 10, 'beacon pagehide kotor salah ' + JSON.stringify(bk).slice(0, 200)); }
    await p.clock.runFor(5000); await tidur(300);
    cek(p.simpan.length === 0, 'simpan sebelum 10 detik');
    cek(await sinkStatus(p) === 'belum', 'status sebelum simpan bukan belum: ' + await sinkStatus(p));
    await p.clock.runFor(5500);
    await sampai(() => versiServer(srv, NPSN) === 1, 'versi server 1');
    await sampai(async () => /^Tersimpan di akun · \d\d\.\d\d$/.test(await status(p)), 'status Tersimpan: ' + await status(p));
    cek(await sinkStatus(p) === 'tersimpan', 'status() bukan tersimpan');
    const m = await meta(p);
    cek(m.versi === 1 && m.kotor === false, 'meta setelah simpan salah ' + JSON.stringify(m));
    cek(isiServer(srv, sesi, NPSN).profil.murid === '120', 'isi server salah');
    cek((await pagehide(p)).length === 0, 'beacon dikirim saat bersih');
    cek(p.simpan.length === 1 && p.simpan[0].versiDasar === 0 && p.simpan[0].npsn === NPSN && p.simpan[0].ta === TAS && !('timpa' in p.simpan[0]), 'badan simpan salah ' + JSON.stringify(Object.keys(p.simpan[0] || {})));
    // pindah langkah: segera, tanpa menunggu 10 detik
    await p.evaluate(() => { RKT.S().aktif = 'p2'; RKT.navigasi(); });
    await sampai(() => versiServer(srv, NPSN) === 2, 'simpan segera saat pindah langkah');
    cek(isiServer(srv, sesi, NPSN).aktif === 'p2', 'langkah p2 tidak tersimpan');
    // navigasi() lagi tanpa pindah langkah: tidak menyimpan
    const n0 = p.simpan.length;
    await p.evaluate(() => { RKT.navigasi(); RKT.navigasi(); });
    await p.clock.runFor(400); await tidur(300);
    cek(p.simpan.length === n0, 'navigasi tanpa pindah langkah menyimpan');
    // buka lagi: versi sama, tidak ada simpan baru
    await buka(p);
    await tidur(500);
    cek(p.simpan.length === n0 && versiServer(srv, NPSN) === 2, 'buka ulang menyimpan padahal bersih');
    cek(/Tersimpan di akun/.test(await status(p)) || await status(p) === '', 'status buka ulang: ' + await status(p));
    // pageshow dari bfcache: cek ulang ke server
    { const b0 = p.api.filter((x) => x.aksi === 'bukaDokumen').length;
      await p.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
      await sampai(() => p.api.filter((x) => x.aksi === 'bukaDokumen').length === b0 + 1, 'pageshow persisted memeriksa ulang');
      await p.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false }))); await tidur(200);
      cek(p.api.filter((x) => x.aksi === 'bukaDokumen').length === b0 + 1, 'pageshow biasa tidak boleh memeriksa ulang'); }
    // muatUlang dengan simpan tertunda rkt.js: tidak ada simpan palsu
    await p.evaluate(() => { RKT.S().profil.murid = 'zzz'; RKT.simpan(); RKT.muatUlang(); });
    await p.clock.runFor(12000); await tidur(400);
    cek(p.simpan.length === n0 && (await meta(p)).kotor === false, 'muatUlang memicu simpan palsu');
    // Ganti sekolah menjalankan sinkron terakhir (RKT_AKUN.sebelumPergi)
    await ubah(p, '777');
    await p.click('#akun-ganti');
    await p.waitForSelector('#akun-sekolah-saya', { timeout: 15000 });
    cek(versiServer(srv, NPSN) === 3 && isiServer(srv, sesi, NPSN).profil.murid === '777', 'Ganti sekolah tidak menyimpan dulu');
  }

  // 2. Data contoh: tidak pernah dikirim, tidak dikotori
  {
    const srv = buatServerPalsu(); const sesi = sekolah(srv, NPSN);
    const p = await halaman(b, srv); semua.push(p);
    await pasang(p, { sesi, email: PEMILIK, peran: 'pemilik', versi: 0 });
    await buka(p);
    await p.evaluate(() => document.getElementById('coba-contoh').click());
    await p.waitForFunction(() => RKT.S().demo === true, null, { timeout: 15000 });
    await p.evaluate(() => { RKT.S().profil.murid = '9'; RKT.simpan(); });
    await p.clock.runFor(400);
    await p.clock.runFor(12000); await tidur(400);
    await p.evaluate(() => RKT_SINKRON.simpanSekarang());
    await tidur(300);
    cek(p.simpan.length === 0, 'data contoh dikirim');
    cek((await pagehide(p)).length === 0, 'beacon data contoh dikirim');
    cek((await meta(p)).kotor === false, 'data contoh menandai kotor');
    cek(versiServer(srv, NPSN) === 0, 'server menerima data contoh');
  }

  // 3. Pembaca: kolom dikunci, tidak pernah mengirim
  {
    const srv = buatServerPalsu(); const sesiP = sekolah(srv, NPSN); const sesi = anggota(srv, sesiP, NPSN, PEMBACA, 'pembaca');
    const p = await halaman(b, srv); semua.push(p);
    await pasang(p, { sesi, email: PEMBACA, peran: 'pembaca', versi: 0 });
    await buka(p);
    cek(await p.evaluate(() => document.body.classList.contains('hanya-baca')), 'pembaca: tanpa kelas hanya-baca');
    cek(await p.evaluate(() => { const l = Array.from(document.querySelectorAll('main input, main textarea, main select')).filter((e) => !e.closest('#p5')); return l.length > 0 && l.every((e) => e.disabled); }), 'pembaca: ada kolom di luar langkah 5 yang aktif');
    await p.evaluate(() => {
      const kop = document.createElement('input'); kop.id = 'uji-kop'; document.querySelector('#unduh').appendChild(kop);
      const bi = document.createElement('input'); bi.id = 'uji-di-p5'; document.querySelector('#p5').appendChild(bi);
      const pd = document.createElement('input'); pd.id = 'uji-pd'; pd.type = 'checkbox'; pd.setAttribute('data-pd', 'x'); document.querySelector('#penyerta').appendChild(pd);
      const tb = document.createElement('div'); tb.className = 'unduh-tombol'; tb.innerHTML = '<button type="button" id="uji-unduh">x</button><input id="uji-dlinput">'; document.querySelector('#unduh').appendChild(tb);
      const m = document.querySelector('main');
      const a = document.createElement('input'); a.id = 'uji-luar'; m.appendChild(a);
      const t = document.createElement('textarea'); t.id = 'uji-area'; document.querySelector('#p2').appendChild(t);
      const c = document.createElement('input'); c.id = 'uji-p5'; document.querySelector('#p5').appendChild(c);
    });
    await sampai(() => p.evaluate(() => document.getElementById('uji-luar').disabled && document.getElementById('uji-area').disabled), 'kolom baru dikunci oleh MutationObserver');
    await sampai(() => p.evaluate(() => document.getElementById('uji-kop').disabled && document.getElementById('uji-di-p5').disabled), 'pembaca: kop/identitas di langkah 5 dikunci');
    cek(await p.evaluate(() => !document.getElementById('uji-pd').disabled && !document.getElementById('uji-unduh').disabled && !document.getElementById('uji-dlinput').disabled), 'pembaca: area unduhan ikut dikunci');
    // tombol pengubah isi dikunci; unduhan, Kembali/Lanjut tetap
    await p.evaluate(() => {
      const m = document.querySelector('main');
      const mk = (id, atr, kelas) => { const t = document.createElement('button'); t.type = 'button'; t.id = id; if (atr) t.setAttribute(atr, ''); if (kelas) t.className = kelas; m.appendChild(t); };
      mk('uji-tb-contoh', 'data-isi-profil'); mk('uji-tb-tambah', 'data-tambah-t'); mk('uji-tb-coba', null); mk('uji-tb-ke', 'data-ke');
      const w = document.createElement('div'); w.className = 'unduh-tombol'; w.innerHTML = '<button type="button" id="uji-tb-unduh">x</button>'; m.appendChild(w);
    });
    await sampai(() => p.evaluate(() => document.getElementById('uji-tb-contoh').disabled && document.getElementById('uji-tb-tambah').disabled && document.getElementById('uji-tb-coba').disabled), 'pembaca: tombol pengubah tidak dikunci');
    cek(await p.evaluate(() => !document.getElementById('uji-tb-ke').disabled && !document.getElementById('uji-tb-unduh').disabled && Array.from(document.querySelectorAll('#langkah button')).some((x) => !x.disabled)), 'pembaca: tombol unduhan/navigasi ikut dikunci');
    await p.evaluate(() => { RKT.S().profil.murid = '5'; RKT.simpan(); });
    await p.clock.runFor(400); await p.clock.runFor(12000);
    await p.evaluate(() => RKT_SINKRON.simpanSekarang());
    await tidur(400);
    cek(p.simpan.length === 0 && versiServer(srv, NPSN) === 0, 'pembaca mengirim simpanan');
    cek((await pagehide(p)).length === 0, 'beacon pembaca dikirim');
    cek((await meta(p)).kotor === false, 'pembaca: meta kotor');
  }

  // 4. Fokus 1: sesi habis di tengah kerja
  {
    const srv = buatServerPalsu(); const sesi = sekolah(srv, NPSN);
    const p = await halaman(b, srv); semua.push(p);
    await pasang(p, { sesi, email: PEMILIK, peran: 'pemilik', versi: 0 });
    await buka(p);
    await ubah(p, 'KERJA');
    srv.maju(31 * srv.hari);
    await p.clock.runFor(10100);
    await p.waitForSelector('#sinkron-masuk', { state: 'visible', timeout: 10000 });
    cek(await status(p) === 'Sesi habis: masuk lagi untuk menyimpan', 'status sesi habis: ' + await status(p));
    cek(await lihat(p, '#akun-kepala .status button'), 'tombol masuk di status tidak ada');
    cek((await cache(p)).profil.murid === 'KERJA' && (await meta(p)).kotor === true, 'cache lokal hilang atau tidak kotor saat sesi habis');
    cek(await p.evaluate(() => localStorage.getItem('rkt-akun-sesi')) === null, 'sesi lama tidak dibuang');
    cek(await p.evaluate(() => !document.body.classList.contains('akun-layar-aktif')) && !(await lihat(p, '#akun-layar')), 'layar akun menutupi dokumen');
    await p.keyboard.press('Escape');
    cek(!(await lihat(p, '#sinkron-masuk')) && await sinkStatus(p) === 'belum' && await status(p) === 'Sesi habis: masuk lagi untuk menyimpan', 'Escape tidak menutup overlay masuk / status berubah');
    await p.click('#akun-kepala .status button');
    await p.waitForSelector('#sinkron-masuk', { state: 'visible', timeout: 5000 });
    // masuk ulang gagal sekali: overlay tampil lagi dengan pesan, dan percobaan berikutnya tetap ke sinkron
    let gagalSekali = 0;
    p.jawab = (x) => (x && x.aksi === 'masuk' && gagalSekali++ === 0 ? { ok: false, kode: 'GAGAL', pesan: 'Masuk gagal (uji).' } : null);
    await masukUlang(p, PEMILIK, '#sinkron-masuk');
    await sampai(async () => /Masuk gagal \(uji\)/.test(await p.evaluate(() => (document.getElementById('sinkron-masuk') || {}).textContent || '')), 'pesan gagal masuk ulang');
    p.jawab = null;
    await masukUlang(p, PEMILIK, '#sinkron-masuk');
    await sampai(() => p.evaluate(() => !!localStorage.getItem('rkt-akun-sesi')), 'sesi baru tersimpan');
    await p.clock.runFor(3600);
    await sampai(() => versiServer(srv, NPSN) === 1, 'simpan ulang setelah masuk');
    await sampai(async () => /^Tersimpan di akun/.test(await status(p)), 'status setelah masuk ulang: ' + await status(p));
    cek(!(await lihat(p, '#sinkron-masuk')), 'dialog masuk masih tampil');
    cek((await meta(p)).kotor === false && (await meta(p)).versi === 1, 'meta setelah masuk ulang');
    const sesi2 = await p.evaluate(() => localStorage.getItem('rkt-akun-sesi'));
    cek(isiServer(srv, sesi2, NPSN).profil.murid === 'KERJA', 'isi tidak sampai ke server setelah masuk ulang');
    // masuk ulang lewat sinkron tidak boleh merusak tujuan kredensial layar masuk akun.js
    await p.click('#akun-keluar');
    await p.waitForSelector('#akun-masuk #gsi-palsu', { timeout: 15000 });
    await masukUlang(p, PEMILIK, '#akun-masuk');
    await p.waitForSelector('#akun-sekolah-saya', { timeout: 15000 });
    cek(await p.evaluate(() => !!localStorage.getItem('rkt-akun-sesi')), 'masuk lewat layar akun setelah masuk ulang sinkron gagal');
  }

  // 5. Fokus 2: dua tab pengguna yang sama; timpa oleh pemilik
  {
    const srv = buatServerPalsu(); const sesi = sekolah(srv, NPSN);
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    const p1 = await halaman(b, srv, ctx); semua.push(p1);
    const p2 = await halaman(b, srv, ctx); semua.push(p2);
    await pasang(p1, { sesi, email: PEMILIK, peran: 'pemilik', versi: 0 });
    await buka(p1); await buka(p2);
    await ubah(p1, 'TAB1'); await p1.clock.runFor(10100);
    await sampai(() => versiServer(srv, NPSN) === 1, 'tab 1 menyimpan');
    await ubah(p2, 'TAB2'); await p2.clock.runFor(10100);
    await p2.waitForSelector('#sinkron-dialog', { state: 'visible', timeout: 10000 });
    const t = await p2.innerText('#sinkron-dialog');
    cek(t.includes(PEMILIK) && /20\d\d/.test(t), 'dialog bentrok tidak menyebut penyimpan/waktu: ' + t);
    cek(await sinkStatus(p2) === 'bentrok', 'status() bukan bentrok');
    cek(versiServer(srv, NPSN) === 1 && isiServer(srv, sesi, NPSN).profil.murid === 'TAB1', 'tab 2 menimpa diam-diam');
    cek(await lihat(p2, '#sinkron-muat') && await lihat(p2, '#sinkron-timpa'), 'tombol dialog bentrok kurang');
    cek((await pagehide(p2)).length === 0, 'beacon dikirim saat bentrok');
    await p2.keyboard.press('Escape');
    cek(await lihat(p2, '#sinkron-dialog'), 'Escape menutup dialog bentrok tanpa pilihan');
    await p2.click('#sinkron-timpa');
    await p2.keyboard.press('Escape');
    cek(await lihat(p2, '#sinkron-timpa') && await lihat(p2, '#sinkron-dialog'), 'Escape pada langkah konfirmasi tidak kembali ke pilihan');
    await p2.click('#sinkron-timpa');
    cek(versiServer(srv, NPSN) === 1, 'timpa terkirim tanpa konfirmasi');
    cek(/riwayat/i.test(await p2.innerText('#sinkron-dialog')) && await lihat(p2, '#sinkron-timpa-ya'), 'konfirmasi timpa kurang');
    await p2.click('#sinkron-timpa-ya');
    await p2.clock.runFor(3600);
    await sampai(() => versiServer(srv, NPSN) === 2, 'timpa menghasilkan versi +1');
    cek(isiServer(srv, sesi, NPSN).profil.murid === 'TAB2', 'isi timpa salah');
    const tim = p2.simpan[p2.simpan.length - 1];
    cek(tim && tim.timpa === true && tim.versiDasar === 1, 'badan timpa salah ' + JSON.stringify(tim && { t: tim.timpa, v: tim.versiDasar }));
    await sampai(async () => !(await lihat(p2, '#sinkron-dialog')), 'dialog tertutup setelah timpa');
    await sampai(async () => /^Tersimpan di akun/.test(await status(p2)), 'status setelah timpa');
    cek(await sinkStatus(p2) === 'tersimpan' && (await meta(p2)).versi === 2, 'meta setelah timpa');
  }

  // 5b. Bentrok: Muat versi terbaru, setelah menawarkan Unduh isian saya
  {
    const srv = buatServerPalsu(); const sesi = sekolah(srv, NPSN);
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
    const p1 = await halaman(b, srv, ctx); semua.push(p1);
    const p2 = await halaman(b, srv, ctx); semua.push(p2);
    await pasang(p1, { sesi, email: PEMILIK, peran: 'pemilik', versi: 0 });
    await buka(p1); await buka(p2);
    await ubah(p1, 'TERBARU'); await p1.clock.runFor(10100);
    await sampai(() => versiServer(srv, NPSN) === 1, 'tab 1 menyimpan');
    await ubah(p2, 'MILIKKU'); await p2.clock.runFor(10100);
    await p2.waitForSelector('#sinkron-dialog', { state: 'visible', timeout: 10000 });
    await p2.click('#sinkron-muat');
    await p2.waitForSelector('#sinkron-unduh', { state: 'visible', timeout: 5000 });
    const [dl] = await Promise.all([p2.waitForEvent('download'), p2.click('#sinkron-unduh')]);
    cek(dl.suggestedFilename() === 'RKT-berkas-kerja-' + NPSN + '-' + TA + '.json', 'nama berkas unduhan salah: ' + dl.suggestedFilename());
    const isiUnduh = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
    cek(isiUnduh.profil && isiUnduh.profil.murid === 'MILIKKU', 'isi unduhan bukan isian saya');
    await p2.click('#sinkron-muat-ya');
    await sampai(async () => !(await lihat(p2, '#sinkron-dialog')), 'dialog tertutup setelah muat');
    await sampai(() => p2.evaluate(() => RKT.S().profil.murid === 'TERBARU'), 'versi terbaru termuat');
    const m = await meta(p2);
    cek(m.versi === 1 && m.kotor === false && (await cache(p2)).profil.murid === 'TERBARU', 'cache/meta setelah muat salah ' + JSON.stringify(m));
    await p2.clock.runFor(12000); await tidur(400);
    cek(p2.simpan.length === 1 && versiServer(srv, NPSN) === 1, 'simpan tak perlu setelah muat versi terbaru');
    cek(await sinkStatus(p2) === 'tersimpan', 'status setelah muat');
  }

  // 5b2. Penyimpanan browser penuh saat memuat versi terbaru: versi/meta tidak maju, tidak ada simpanan basi ke server
  {
    const srv = buatServerPalsu(); const sesi = sekolah(srv, NPSN);
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    const p1 = await halaman(b, srv, ctx); semua.push(p1);
    const p2 = await halaman(b, srv, ctx); semua.push(p2);
    await pasang(p1, { sesi, email: PEMILIK, peran: 'pemilik', versi: 0 });
    await buka(p1); await buka(p2);
    await ubah(p1, 'TERBARU'); await p1.clock.runFor(10100);
    await sampai(() => versiServer(srv, NPSN) === 1, 'penuh: tab 1 menyimpan');
    await ubah(p2, 'MILIKKU'); await p2.clock.runFor(10100);
    await p2.waitForSelector('#sinkron-dialog', { state: 'visible', timeout: 10000 });
    await p2.click('#sinkron-muat');
    await p2.waitForSelector('#sinkron-muat-ya', { state: 'visible', timeout: 5000 });
    await p2.evaluate(() => { const asli = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === RKT.kunci) throw new Error('QuotaExceededError'); return asli.call(this, k, v); }; });
    const n0 = p2.simpan.length;
    await p2.click('#sinkron-muat-ya');
    await sampai(async () => /Penyimpanan browser penuh/.test(await status(p2)), 'penuh: status tidak muncul: ' + await status(p2));
    const mp = await meta(p2);
    cek(mp.kotor === true, 'penuh: meta bersih ' + JSON.stringify(mp));
    cek(await p2.evaluate(() => RKT.S().profil.murid === 'MILIKKU'), 'penuh: isi dimuat ulang basi');
    await ubah(p2, 'LAGI'); await p2.clock.runFor(15000); await tidur(300);
    await p2.evaluate(() => RKT_SINKRON.simpanSekarang());
    cek(p2.simpan.length === n0 && versiServer(srv, NPSN) === 1, 'penuh: ada simpanan terkirim');
  }

  // 5b3. Sesi habis di dialog Bagikan/Akun (peristiwa rkt-sesi-habis): overlay masuk ulang tampil
  {
    const srv = buatServerPalsu(); const sesi = sekolah(srv, NPSN);
    const p = await halaman(b, srv); semua.push(p);
    await pasang(p, { sesi, email: PEMILIK, peran: 'pemilik', versi: 0 });
    await buka(p);
    await p.evaluate(() => document.dispatchEvent(new CustomEvent('rkt-sesi-habis', { detail: { aksi: 'bagikan' } })));
    await p.waitForSelector('#sinkron-masuk', { state: 'visible', timeout: 5000 });
    cek(await status(p) === 'Sesi habis: masuk lagi untuk menyimpan', 'rkt-sesi-habis: status ' + await status(p));
  }

  // 5c. Penyusun yang bentrok: tidak ditawari "Simpan versi saya di atasnya"
  {
    const srv = buatServerPalsu(); const sesiP = sekolah(srv, NPSN); const sesi = anggota(srv, sesiP, NPSN, PENYUSUN, 'penyusun');
    const p = await halaman(b, srv); semua.push(p);
    await pasang(p, { sesi, email: PENYUSUN, peran: 'penyusun', versi: 0 });
    await buka(p);
    panggil(srv, { aksi: 'simpanDokumen', sesi: sesiP, npsn: NPSN, ta: TAS, versiDasar: 0, isi: ISI('PEMILIK') });
    await ubah(p, 'PENYUSUN'); await p.clock.runFor(10100);
    await p.waitForSelector('#sinkron-dialog', { state: 'visible', timeout: 10000 });
    const t = await p.innerText('#sinkron-dialog');
    cek(t.includes(PEMILIK), 'dialog tidak menyebut pemilik');
    cek((await p.locator('#sinkron-timpa').count()) === 0 && !/di atasnya/.test(t), 'penyusun ditawari timpa');
    cek(await lihat(p, '#sinkron-muat'), 'penyusun tanpa Muat versi terbaru');
    cek(versiServer(srv, NPSN) === 1, 'penyusun mengubah server');
  }

  // 6. Fokus 4: logo besar; TERLALU_BESAR dari server diperlakukan sama
  {
    const srv = buatServerPalsu(); const sesi = sekolah(srv, NPSN);
    const p = await halaman(b, srv); semua.push(p);
    await pasang(p, { sesi, email: PEMILIK, peran: 'pemilik', versi: 0 });
    await buka(p);
    await p.evaluate((n) => { RKT.S().identitas.logoSek = 'data:image/png;base64,' + 'A'.repeat(n); RKT.simpan(); }, 3 * 1024 * 1024);
    await p.clock.runFor(400); await p.clock.runFor(10100);
    await sampai(async () => await status(p) === 'Perkecil logo: data melebihi 2 MB', 'pesan logo: ' + await status(p));
    await tidur(300);
    cek(p.simpan.length === 0, 'logo 3 MB dikirim');
    await ubah(p, 'MASIH BESAR'); await tidur(200);
    cek(await status(p) === 'Perkecil logo: data melebihi 2 MB', 'pesan logo tertimpa oleh perubahan berikutnya: ' + await status(p));
    cek((await meta(p)).kotor === true && await p.evaluate(() => RKT.S().identitas.logoSek.length) > MAKS, 'kerja lokal tidak dipertahankan');
    // dikecilkan: tersimpan lagi
    await p.evaluate(() => { RKT.S().identitas.logoSek = ''; RKT.S().profil.murid = 'KECIL'; RKT.simpan(); });
    await p.clock.runFor(400); await p.clock.runFor(10100);
    await sampai(() => versiServer(srv, NPSN) === 1, 'simpan setelah logo dikecilkan');
    // TERLALU_BESAR dari server
    p.jawab = (x) => (x && x.aksi === 'simpanDokumen' ? { ok: false, kode: 'TERLALU_BESAR', pesan: 'Dokumen terlalu besar.' } : null);
    await ubah(p, 'BESAR'); await p.clock.runFor(10100);
    await sampai(async () => await status(p) === 'Perkecil logo: data melebihi 2 MB', 'pesan logo dari server: ' + await status(p));
    cek((await meta(p)).kotor === true && (await cache(p)).profil.murid === 'BESAR', 'kerja lokal hilang pada TERLALU_BESAR');
  }

  // 7. Fokus 5: ditutup saat luring, dibuka lagi
  {
    // 7a. server maju oleh orang lain -> dialog bentrok
    const srv = buatServerPalsu(); const sesiP = sekolah(srv, NPSN); const sesiT = anggota(srv, sesiP, NPSN, PENYUSUN, 'penyusun');
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    const p = await halaman(b, srv, ctx);
    await pasang(p, { sesi: sesiP, email: PEMILIK, peran: 'pemilik', versi: 0 });
    await buka(p);
    p.jawab = () => 'putus';
    await ubah(p, 'LURING'); await p.clock.runFor(10100);
    await sampai(async () => await status(p) === 'Belum tersimpan (tidak ada internet), dicoba lagi', 'status luring: ' + await status(p));
    cek(await sinkStatus(p) === 'belum' && (await meta(p)).kotor === true, 'luring: status()/meta salah');
    await p.close();
    panggil(srv, { aksi: 'simpanDokumen', sesi: sesiT, npsn: NPSN, ta: TAS, versiDasar: 0, isi: ISI('ORANG LAIN') });
    const p2 = await halaman(b, srv, ctx); semua.push(p2);
    await buka(p2);
    await p2.waitForSelector('#sinkron-dialog', { state: 'visible', timeout: 10000 });
    cek((await p2.innerText('#sinkron-dialog')).includes(PENYUSUN), 'dialog buka ulang tidak menyebut penyimpan');
    cek(await sinkStatus(p2) === 'bentrok', 'buka ulang: status bukan bentrok');
    cek((await cache(p2)).profil.murid === 'LURING' && (await meta(p2)).kotor === true, 'buka ulang: cache kotor ditimpa');
    cek(versiServer(srv, NPSN) === 1 && isiServer(srv, sesiP, NPSN).profil.murid === 'ORANG LAIN', 'buka ulang: server berubah');
    cek(!p2.simpan.length, 'buka ulang bentrok: ada simpanan terkirim');
    // "Nanti saja" menutup dialog; status tetap bentrok dengan tombol untuk membukanya lagi
    await p2.click('#sinkron-nanti');
    cek(!(await lihat(p2, '#sinkron-dialog')) && await lihat(p2, '#akun-kepala .status button'), 'Nanti saja: dialog/tombol salah');
    await p2.click('#akun-kepala .status button');
    cek(await lihat(p2, '#sinkron-dialog'), 'dialog tidak muncul lagi dari status');
  }
  {
    // 7b. server tidak maju -> terdorong otomatis
    const srv = buatServerPalsu(); const sesi = sekolah(srv, NPSN);
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    const p = await halaman(b, srv, ctx);
    await pasang(p, { sesi, email: PEMILIK, peran: 'pemilik', versi: 0 });
    await buka(p);
    p.jawab = () => 'putus';
    await ubah(p, 'LURING2'); await p.clock.runFor(10100);
    await sampai(async () => /tidak ada internet/.test(await status(p)), 'status luring 2');
    await p.close();
    const p2 = await halaman(b, srv, ctx); semua.push(p2);
    await buka(p2);
    await sampai(() => versiServer(srv, NPSN) === 1, 'dorong otomatis saat dibuka lagi');
    cek(isiServer(srv, sesi, NPSN).profil.murid === 'LURING2', 'isi dorongan salah');
    cek(!(await lihat(p2, '#sinkron-dialog')), 'dialog bentrok padahal server tidak maju');
    await sampai(async () => (await meta(p2)).kotor === false && (await meta(p2)).versi === 1, 'meta setelah dorong');
    await sampai(async () => /^Tersimpan di akun/.test(await status(p2)), 'status setelah dorong');
  }

  // 8. Galat sementara: terlalu sering (coba lagi ~4 detik) dan jaringan (30 detik)
  {
    const srv = buatServerPalsu(); const sesi = sekolah(srv, NPSN);
    const p = await halaman(b, srv); semua.push(p);
    await pasang(p, { sesi, email: PEMILIK, peran: 'pemilik', versi: 0 });
    await buka(p);
    let n = 0;
    p.jawab = (x) => (x && x.aksi === 'simpanDokumen' && n++ === 0 ? { ok: false, kode: 'GAGAL', pesan: 'Terlalu sering. Coba lagi sebentar.' } : null);
    await ubah(p, 'LAJU'); await p.clock.runFor(10100);
    await sampai(() => p.simpan.length === 1, 'percobaan pertama');
    await tidur(300);
    cek((await meta(p)).kotor === true && versiServer(srv, NPSN) === 0 && await sinkStatus(p) !== 'bentrok', 'terlalu sering: tidak dianggap sementara');
    await p.clock.runFor(4200);
    await sampai(() => versiServer(srv, NPSN) === 1, 'coba lagi setelah terlalu sering');
    cek(p.simpan.length === 2, 'jumlah percobaan salah ' + p.simpan.length);
    // jaringan
    p.jawab = () => 'putus';
    await ubah(p, 'NET'); await p.clock.runFor(10100);
    await sampai(async () => await status(p) === 'Belum tersimpan (tidak ada internet), dicoba lagi', 'status jaringan: ' + await status(p));
    p.jawab = null;
    await p.clock.runFor(30100);
    await sampai(() => versiServer(srv, NPSN) === 2, 'coba lagi 30 detik setelah jaringan putus');
    await sampai(async () => /^Tersimpan di akun/.test(await status(p)), 'status setelah pulih');
  }

  for (const p of semua) cek(p.galat.filter((e) => !/^dialog/.test(e)).length === 0, 'galat halaman: ' + p.galat.join(' | '));
  await b.close();
  if (gagal.length) { console.log('GAGAL\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})().catch((e) => { console.log('GAGAL', e.stack || e.message); process.exit(1); });
