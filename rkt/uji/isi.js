// Uji halaman isian survei (rkt/isi/) dengan server tiruan: node rkt/uji/isi.js -> OK bila lulus.
const { chromium } = require('playwright');
const path = require('path');
const { buatServerPalsu } = require('./server-palsu');
const ROOT = path.resolve(__dirname, '../..');
const API = 'https://rkt-uji.example/exec';
const gagal = []; const cek = (ok, m) => { if (!ok) gagal.push(m); };
(async () => {
  const s = buatServerPalsu();
  const panggil = (b) => s.layani(JSON.stringify(b));
  const ks = panggil({ aksi: 'masuk', idToken: 'palsu:ks@contoh.sch.id' }).sesi;
  panggil({ aksi: 'setujuPrivasi', sesi: ks });
  panggil({ aksi: 'tambahSekolah', sesi: ks, npsn: '20311111', nama: 'SD NEGERI CONTOH' });
  const ta = (() => { const d = new Date(s.palsu.waktu.sekarang()), y = d.getUTCMonth() >= 6 ? d.getUTCFullYear() : d.getUTCFullYear() - 1; return y + '/' + (y + 1); })();
  const kode = panggil({ aksi: 'surveiBuat', sesi: ks, npsn: '20311111', ta }).survei.kode;
  const isian = () => s.baris('Survei').slice(1);

  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 } });
  const p = await ctx.newPage();
  const galat = []; p.on('pageerror', (e) => galat.push(e.message));
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('**/rkt/konfigurasi.js*', (r) => r.fulfill({ body: `const RKT_API = '${API}';`, contentType: 'application/javascript' }));
  let putus = false;
  await p.route(API + '*', (r) => { if (putus) return r.abort(); r.fulfill(s.balas(r.request().postData())); });
  const jawabSemua = async (n) => { for (let i = 0; i < n; i++) { await p.waitForSelector(`text=Pertanyaan ${i + 1} dari ${n}`); await p.locator('.pilih button').first().click(); } };

  // 1. Murid di rumah: nama sekolah tampil, pilih kelas, 11 pertanyaan dengan contoh, lalu terima kasih
  await p.goto(`http://localhost:8765/rkt/isi/?k=${kode}&u=murid`);
  await p.waitForSelector('#mulai');
  cek(/SD NEGERI CONTOH/.test(await p.textContent('.sekolah')), 'nama sekolah tidak tampil');
  await p.click('#mulai'); await p.click('[data-kelas="5"]');
  await p.waitForSelector('.contoh');
  cek(/Contohnya/.test(await p.textContent('.contoh')), 'contoh butir tidak tampil');
  await jawabSemua(11);
  await p.waitForSelector('text=Terima kasih');
  cek(isian().length === 1 && isian()[0][4] === 'murid' && isian()[0][5] === '5', 'isian murid tidak tersimpan benar: ' + JSON.stringify(isian()));
  const m11 = JSON.parse(isian()[0][6]); cek(m11.M11 === 3 && Object.keys(m11).length === 11, 'M11 tidak ikut terkirim');
  await p.reload(); await p.waitForSelector('text=sudah mengisi survei ini');
  // 2. Murid di sekolah: tidak dikunci, ada tombol giliran berikutnya
  await p.goto(`http://localhost:8765/rkt/isi/?k=${kode}&u=murid&di=sekolah&kls=6`);
  for (let k = 0; k < 2; k++) {
    await p.click('#mulai'); await jawabSemua(11);
    await p.waitForSelector('#lagi'); cek(/Giliran teman berikutnya/.test(await p.textContent('#lagi')), 'tombol giliran tidak ada');
    await p.click('#lagi');
  }
  cek(isian().length === 3 && isian()[2][5] === '6', 'mode di sekolah tidak menyimpan dua isian kelas 6');
  // 3. Orang tua dengan saran
  await p.goto(`http://localhost:8765/rkt/isi/?k=${kode}&u=ortu`);
  await p.click('#mulai'); await p.click('[data-kelas=""]'); await jawabSemua(10);
  await p.fill('#saran', 'Mohon toilet diperbaiki.'); await p.click('#kirim');
  await p.waitForSelector('text=Terima kasih');
  cek(isian()[3][7] === 'Mohon toilet diperbaiki.' && isian()[3][5] === '', 'saran orang tua tidak tersimpan');
  // 4. Guru, internet putus saat kirim: tersimpan di perangkat, terkirim otomatis setelah tersambung
  await p.goto(`http://localhost:8765/rkt/isi/?k=${kode}&u=guru`);
  await p.click('#mulai'); await jawabSemua(10);
  putus = true; await p.click('#kirim');
  await p.waitForSelector('#tunda');
  cek(isian().length === 4, 'isian guru terkirim padahal putus');
  putus = false; await p.evaluate(() => window.dispatchEvent(new Event('online')));
  await p.waitForSelector('text=sudah terkirim', { timeout: 15000 }).catch(() => cek(false, 'antrean tidak terkirim ulang'));
  cek(isian().length === 5 && isian()[4][4] === 'guru', 'isian guru tidak masuk setelah tersambung');
  // 5. Tautan salah dan survei ditutup
  await p.goto('http://localhost:8765/rkt/isi/?k=ZZZZZ9&u=guru'); await p.waitForSelector('text=Tautan survei tidak dikenal');
  await p.goto(`http://localhost:8765/rkt/isi/?k=${kode}&u=kepala`); await p.waitForSelector('text=Tautan tidak lengkap');
  panggil({ aksi: 'surveiTutup', sesi: ks, npsn: '20311111', ta });
  await p.goto(`http://localhost:8765/rkt/isi/?k=${kode}&u=ortu`); await p.waitForSelector('text=Survei sudah ditutup');
  // tidak ada data pribadi
  cek(!/@|ks@/.test(JSON.stringify(isian())), 'ada email di isian');
  cek(!galat.length, 'galat halaman: ' + galat.join(' | '));
  await p.screenshot({ path: '/tmp/isi-akhir.png' }).catch(() => {});
  await b.close();
  if (gagal.length) { console.log('GAGAL:\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK isi');
})();
