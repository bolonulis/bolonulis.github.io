// Uji tab RKT di halaman Kendali (kendali/index.html) dengan server RKT tiruan: node rkt/uji/kendali.js -> OK bila lulus.
// Server DND dan aplikasi lain dijawab tiruan; server RKT menjalankan Code.gs asli lewat server-palsu.
const { chromium } = require('playwright');
const { buatServerPalsu } = require('./server-palsu');
const ROOT = require('path').resolve(__dirname, '../..');
const RKT = 'https://script.google.com/macros/s/AKfycbzkaHY_k7gE-KWDzX4kGj8Z9Fo9cqfX4nBQ-cksqhWrP_kyAzFFqDD-Ca0f7-U5aIqW/exec';
const PIN = '24680';
const gagal = []; const cek = (ok, m) => { if (!ok) gagal.push(m); };
(async () => {
  const s = buatServerPalsu();
  s.palsu.props.setProperty('PIN_KENDALI', PIN);
  // satu sekolah dengan dokumen, dibuat lewat aksi biasa
  const m = s.layani(JSON.stringify({ aksi: 'masuk', idToken: 'palsu:ks@guru.sd.belajar.id' }));
  s.layani(JSON.stringify({ aksi: 'setujuPrivasi', sesi: m.sesi }));
  s.layani(JSON.stringify({ aksi: 'tambahSekolah', sesi: m.sesi, npsn: '01234567', nama: 'SD NEGERI CONTOH' }));
  s.layani(JSON.stringify({ aksi: 'catatPakai', npsn: '20300001', nama: 'SD NEGERI PEMAKAI <b>', kab: 'PEMERINTAH KABUPATEN CONTOH', akun: false }));
  s.layani(JSON.stringify({ aksi: 'catatPakai', npsn: '20300002', nama: 'SD SWASTA LAIN', kab: 'KOTA CONTOH', akun: false }));
  s.layani(JSON.stringify({ aksi: 'simpanDokumen', sesi: m.sesi, npsn: '01234567', ta: '2026/2027', versiDasar: 0, isi: { aktif: 'p2', identitas: { npsn: '01234567' }, kandidat: [], rencana: {}, urutPrioritas: [] } }));
  // dua pengajuan serah terima untuk sekolah itu (pemilik lama tidak bisa dihubungi)
  for (const em of ['bu.c@contoh.id', 'bu.d@contoh.id']) {
    const q = s.layani(JSON.stringify({ aksi: 'masuk', idToken: 'palsu:' + em }));
    s.layani(JSON.stringify({ aksi: 'setujuPrivasi', sesi: q.sesi }));
    s.layani(JSON.stringify({ aksi: 'ajukanSerah', sesi: q.sesi, npsn: '01234567' }));
  }
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: Number(process.env.LEBAR || 1200), height: 900 } })).newPage();
  const galat = [], catatLuar = [];
  p.on('pageerror', (e) => galat.push(e.message));
  p.on('dialog', (d) => { if (d.type() === 'prompt') d.accept(/Tolak/.test(d.message()) ? 'SK belum dikirim.' : 'HAPUS'); else d.accept(); });
  await p.route('https://*/**', (r) => r.fulfill({ status: 200, body: '' }));   // didaftarkan dulu: rute terakhir yang menang
  await p.route('http://localhost:8765/**', (r) => { const u = new URL(r.request().url()); let fp = ROOT + decodeURIComponent(u.pathname); if (fp.endsWith('/')) fp += 'index.html'; r.fulfill({ path: fp }); });
  await p.route('https://script.google.com/**', (r) => {
    const url = r.request().url(), badan = r.request().postData();
    if (url.startsWith(RKT)) return r.fulfill(badan ? s.balas(badan) : { status: 200, contentType: 'application/json', body: '{"ok":true,"layanan":"RKT Berbasis Data"}' });
    let o = {}; try { o = JSON.parse(badan || '{}'); } catch (e) { /* */ }
    if (o.op === 'catatLuar') catatLuar.push(o);
    const ok = o.pin === PIN || !o.pin;
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ok ? { ok: true, hitung: {}, terbaru: [], isi: [], daftar: [] } : { ok: false, pinSalah: true, pesan: 'PIN salah' }) });
  });
  await p.goto('http://localhost:8765/kendali/');
  await p.fill('#pin', PIN); await p.click('#b-masuk');
  await p.waitForSelector('#isi:not(.sembunyi)');
  await p.waitForFunction(() => /RKT Berbasis Data/.test(document.getElementById('st-server').innerText) && !/RKT Berbasis Data — server akun\s*memeriksa/.test(document.getElementById('st-server').innerText));
  cek(/RKT Berbasis Data — server akun\s*Aktif/.test(await p.innerText('#st-server')), 'lampu status RKT tidak Aktif');
  // lencana pengajuan muncul di tab RKT tanpa membuka tab
  await p.waitForFunction(() => document.getElementById('tab-rk').textContent === '🔴2');
  await p.click('#tab [data-t="rkt"]');
  await p.waitForFunction(() => /SD NEGERI CONTOH/.test(document.getElementById('rk-baru').innerText));
  // pengajuan serah terima: tolak satu, ACC satu (ACC baru aktif setelah SK dicentang)
  const pj = await p.innerText('#rk-serah');
  cek(/bu\.c@contoh\.id/.test(pj) && /bu\.d@contoh\.id/.test(pj) && /Pemilik sekarang: ks@guru\.sd\.belajar\.id/.test(pj) && /1 dokumen tersimpan/.test(pj), 'daftar pengajuan: ' + pj.slice(0, 300));
  const kd = p.locator('#rk-serah [data-email="bu.d@contoh.id"]'), kc = p.locator('#rk-serah [data-email="bu.c@contoh.id"]');
  await kd.locator('[data-pjop="tolak"]').click();
  await kd.locator('[data-pj-balas] textarea').waitFor();
  cek(/Alasan: SK belum dikirim\./.test(await kd.locator('[data-pj-balas] textarea').inputValue()), 'balasan tolak tanpa alasan');
  cek(await kc.locator('[data-pjop="acc"]').isDisabled(), 'ACC aktif sebelum SK dicentang');
  await kc.locator('[data-pj-cek]').check(); await kc.locator('[data-pjop="acc"]').click();
  await kc.locator('[data-pj-balas] textarea').waitFor();
  cek(/Disetujui\. Pemilik kini bu\.c@contoh\.id/.test(await kc.locator('[data-pj-msg]').innerText()), 'pesan ACC salah');
  cek(/bu\.c@contoh\.id menjadi pemilik/.test(await kc.locator('[data-pj-balas] textarea').inputValue()), 'balasan ACC salah');
  if (process.env.FOTO_PJ) await p.locator('#rk-serah-kartu').screenshot({ path: process.env.FOTO_PJ });
  const st = s.baris('Pengajuan').slice(1).map((x) => x[2] + ':' + x[4]).sort().join(',');
  cek(st === 'bu.c@contoh.id:acc,bu.d@contoh.id:tolak', 'status pengajuan di server: ' + st);
  await p.click('#rk-muat');
  await p.waitForFunction(() => /Tidak ada pengajuan/.test(document.getElementById('rk-serah').innerText));
  cek(await p.locator('#tab-rk.sembunyi').count() === 1, 'lencana tab RKT tidak hilang');
  const angka = await p.innerText('#rk-angka');
  const pakai = await p.innerText('#rk-pakai');
  cek(/SD NEGERI PEMAKAI <b>/.test(pakai) && /20300001/.test(pakai) && /KABUPATEN CONTOH/.test(pakai) && /2 sekolah/.test(pakai), 'daftar sekolah pembuat RKT salah: ' + pakai.slice(0, 200));
  await p.fill('#rk-pakai-saring', 'swasta');
  cek(/1 sekolah/.test(await p.innerText('#rk-pakai')) && !/20300001/.test(await p.innerText('#rk-pakai')), 'saring daftar pemakai tidak jalan');
  await p.fill('#rk-pakai-saring', '');
  cek(/1\s*Sekolah/.test(angka) && /1\s*Dokumen/.test(angka), 'angka ringkas: ' + angka.replace(/\n/g, ' '));
  cek(/tambahSekolah/.test(await p.innerText('#rk-log')), 'catatan terbaru kosong');
  // cari lalu rincian
  await p.fill('#rk-q', '0123'); await p.click('#rk-cari');
  await p.waitForSelector('#rk-hasil [data-rkop="pemilik"]');
  const rinci = await p.innerText('#rk-hasil');
  cek(/ks@guru\.sd\.belajar\.id/.test(rinci) && /pemilik/.test(rinci) && /TA 2026\/2027/.test(rinci) && /NPSN 01234567/.test(rinci), 'rincian kurang: ' + rinci.slice(0, 200));
  if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO, fullPage: true });
  // pindah pemilik
  await p.fill('#rk-hasil [data-rk-email]', 'bu.b@contoh.id'); await p.click('#rk-hasil [data-rkop="pemilik"]');
  await p.waitForFunction(() => /Pemilik kini bu\.b@contoh\.id/.test(document.getElementById('rk-hasil').innerText) || /bu\.b@contoh\.id\s*pemilik/.test(document.getElementById('rk-hasil').innerText));
  await p.waitForTimeout(900);
  cek(/bu\.b@contoh\.id/.test(await p.innerText('#rk-baru')), 'daftar terbaru belum menampilkan pemilik baru');
  // pindah akun
  await p.fill('#rk-lama', 'bu.b@contoh.id'); await p.fill('#rk-baru-email', 'bu.b.baru@contoh.id'); await p.click('#rk-pindah');
  await p.waitForFunction(() => /1 sekolah dipindahkan/.test(document.getElementById('rk-pindah-msg').innerText));
  // hapus (prompt dijawab HAPUS)
  await p.fill('#rk-q', '01234567'); await p.click('#rk-cari');
  await p.waitForSelector('#rk-hasil [data-rkop="hapus"]');
  await p.click('#rk-hasil [data-rkop="hapus"]');
  await p.waitForFunction(() => /Sekolah dihapus \(1 dokumen\)/.test(document.getElementById('rk-hasil').innerText));
  await p.waitForTimeout(900);
  cek(/Belum ada sekolah/.test(await p.innerText('#rk-baru')), 'sekolah masih di daftar');
  cek(s.baris('Sekolah').length === 1, 'sheet Sekolah belum kosong');
  cek(catatLuar.length === 5 && catatLuar.every((c) => c.aplikasi === 'RKT Berbasis Data'), 'catatLuar: ' + catatLuar.length);
  // PIN server RKT beda: pesan jelas, tidak keluar dari Kendali
  s.palsu.props.setProperty('PIN_KENDALI', '99999');
  await p.click('#rk-muat');
  await p.waitForFunction(() => /PIN_KENDALI/.test(document.getElementById('rk-msg').innerText));
  cek(await p.isVisible('#isi'), 'keluar dari Kendali karena PIN RKT beda');
  cek(galat.length === 0, 'galat halaman: ' + galat.join('; '));
  await b.close();
  if (gagal.length) { console.log('GAGAL:\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('OK');
})().catch((e) => { console.log('GAGAL', e.message.split('\n')[0]); process.exit(1); });
