const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { muatGas } = require('./muat-gas');
const { buatPalsu } = require('./palsu-gas');

const KLIEN = 'klien-uji.apps.googleusercontent.com';
const KS = 'ks@guru.sd.belajar.id';
const B = 'bu.b@gmail.com';
const NPSN = '12345678';
const TA = '2026/2027';
const HARI = 24 * 3600 * 1000;

function siap() {
  const p = buatPalsu();
  p.props.setProperty('GOOGLE_CLIENT_ID', KLIEN);
  const g = muatGas(['rkt/server/Inti.gs', 'rkt/server/Code.gs'], p.globals);
  g.sekarang_ = p.waktu.sekarang;
  g.siapkan_();
  const tabel = {};
  p.UrlFetchApp.penangan = (url) => {
    const m = /[?&]id_token=([^&]*)/.exec(url);
    const info = m && tabel[decodeURIComponent(m[1])];
    return info ? { code: 200, body: info } : { code: 400, body: { error: 'invalid_token' } };
  };
  const ctx = {
    g, p, tabel,
    panggil(body) {
      const o = g.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } });
      return JSON.parse(o.getContent());
    },
    token(email, ubah) {
      const t = 'tok-' + Object.keys(tabel).length + '-' + email;
      tabel[t] = Object.assign({ aud: KLIEN, email, email_verified: 'true', name: 'Nama Uji', iss: 'accounts.google.com', exp: String(Math.floor(p.waktu.sekarang() / 1000) + 3600) }, ubah || {});
      return t;
    },
    masuk(email) { const r = ctx.panggil({ aksi: 'masuk', idToken: ctx.token(email) }); assert.equal(r.ok, true, JSON.stringify(r)); return r.sesi; },
    baris(nama) { return p.lembar[nama].baris; },
  };
  return ctx;
}

function isiContoh(aktif) { return { aktif: aktif || 'p1', identitas: { npsn: NPSN }, kandidat: [], rencana: {}, urutPrioritas: [] }; }

test('doGet menjawab layanan', () => {
  const { g } = siap();
  assert.deepEqual(JSON.parse(g.doGet({}).getContent()), { ok: true, layanan: 'RKT Berbasis Data' });
});

test('siapkan_ membuat lembar dengan header persis, folder, dan idempoten', () => {
  const t = siap();
  const harap = {
    Pengguna: ['email', 'nama', 'belajarId', 'setujuPrivasi', 'dibuat', 'terakhirMasuk', 'status'],
    Sekolah: ['npsn', 'nama', 'dibuat', 'olehEmail', 'status'],
    Anggota: ['npsn', 'email', 'peran', 'olehEmail', 'tanggal'],
    Undangan: ['id', 'jenis', 'npsn', 'email', 'peran', 'dari', 'dibuat', 'berlakuSampai', 'status'],
    Pindah: ['kode', 'emailLama', 'emailBaru', 'dibuat', 'berlakuSampai', 'status'],
    Sesi: ['hash', 'email', 'dibuat', 'berlakuSampai'],
    Dokumen: ['npsn', 'ta', 'fileId', 'versi', 'diubahOleh', 'diubah', 'langkah'],
    Log: ['waktu', 'email', 'aksi', 'npsn', 'rincian'],
  };
  for (const n in harap) assert.deepEqual(t.baris(n)[0], harap[n], n);
  t.g.siapkan_();
  for (const n in harap) assert.equal(t.baris(n).length, 1, n);
  const folder = t.p.semuaFolder[t.p.props.getProperty('FOLDER_ID')];
  assert.equal(folder.nama, 'RKT Proyek');
  assert.deepEqual(folder.anak.map((x) => x.nama), ['riwayat']);
  assert.equal(t.p.akar.anak.length, 1);
});

test('masuk: berhasil, sesi 64 hex, belajarId, hash tersimpan bukan token', () => {
  const t = siap();
  const r = t.panggil({ aksi: 'masuk', idToken: t.token(KS) });
  assert.equal(r.ok, true);
  assert.match(r.sesi, /^[0-9a-f]{64}$/);
  assert.deepEqual(r.pengguna, { email: KS, nama: 'Nama Uji', belajarId: true, setujuPrivasi: false });
  const sesi = t.baris('Sesi');
  assert.equal(sesi.length, 2);
  assert.equal(JSON.stringify(t.p.lembar).includes(r.sesi), false, 'token mentah tidak boleh ada di lembar');
  assert.equal(sesi[1][0], crypto.createHash('sha256').update(r.sesi).digest('hex'));
  assert.equal(sesi[1][1], KS);
  assert.equal(sesi[1][3] - sesi[1][2], 30 * HARI);
});

test('masuk: gmail diterima dengan belajarId false; email dinormalkan; pengguna tidak ganda', () => {
  const t = siap();
  const r = t.panggil({ aksi: 'masuk', idToken: t.token('Bu.B@Gmail.com') });
  assert.equal(r.ok, true);
  assert.equal(r.pengguna.belajarId, false);
  assert.equal(r.pengguna.email, B);
  t.masuk(B);
  assert.equal(t.baris('Pengguna').length, 2);
  assert.equal(t.baris('Sesi').length, 3);
});

test('masuk: token ditolak (aud, kedaluwarsa, iss, email_verified, tak dikenal, kosong)', () => {
  const t = siap();
  const kasus = [
    t.token(KS, { aud: 'lain' }),
    t.token(KS, { exp: String(Math.floor(t.p.waktu.sekarang() / 1000) - 10) }),
    t.token(KS, { iss: 'https://evil.example' }),
    t.token(KS, { email_verified: 'false' }),
    'tak-dikenal',
  ];
  for (const k of kasus) assert.equal(t.panggil({ aksi: 'masuk', idToken: k }).kode, 'TIDAK_VALID', k);
  assert.equal(t.panggil({ aksi: 'masuk' }).kode, 'TIDAK_VALID');
  assert.equal(t.panggil({ aksi: 'masuk', idToken: 123 }).kode, 'TIDAK_VALID');
  assert.equal(t.baris('Sesi').length, 1);
  assert.equal(t.panggil({ aksi: 'masuk', idToken: t.token(KS, { iss: 'https://accounts.google.com' }) }).ok, true);
});

test('masuk: meminta tokeninfo dengan muteHttpExceptions', () => {
  const t = siap();
  t.masuk(KS);
  const q = t.p.UrlFetchApp.permintaan[0];
  assert.match(q.url, /^https:\/\/oauth2\.googleapis\.com\/tokeninfo\?id_token=/);
  assert.equal(q.opsi.muteHttpExceptions, true);
});

test('masuk: tanpa GOOGLE_CLIENT_ID dikonfigurasi menjadi GAGAL', () => {
  const t = siap();
  t.p.props.setProperty('GOOGLE_CLIENT_ID', '');
  assert.equal(t.panggil({ aksi: 'masuk', idToken: t.token(KS, { aud: '' }) }).kode, 'GAGAL');
});

test('masuk: pengguna berstatus pindah: ditolak', () => {
  const t = siap();
  t.masuk(KS);
  t.baris('Pengguna')[1][6] = 'pindah:baru@gmail.com';
  const r = t.panggil({ aksi: 'masuk', idToken: t.token(KS) });
  assert.equal(r.ok, false);
  assert.equal(r.kode, 'TIDAK_BOLEH');
});

test('sesi: buruk, kosong, kedaluwarsa, dan cache 600 detik', () => {
  const t = siap();
  const s = t.masuk(KS);
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: 'x'.repeat(64) }).kode, 'SESI_HABIS');
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: 'salah' }).kode, 'SESI_HABIS');
  assert.equal(t.panggil({ aksi: 'daftarSekolah' }).kode, 'SESI_HABIS');
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: s }).ok, true);
  assert.deepEqual(t.p.cache.putLog.map((x) => x.detik), [600]);
  t.p.waktu.maju(31 * HARI);
  const r = t.panggil({ aksi: 'daftarSekolah', sesi: s });
  assert.equal(r.ok, false);
  assert.equal(r.kode, 'SESI_HABIS');
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: s, npsn: NPSN, ta: TA, versiDasar: 0, isi: {} }).kode, 'SESI_HABIS');
});

test('masuk membuang sesi kedaluwarsa dari lembar', () => {
  const t = siap();
  t.masuk(KS);
  t.p.waktu.maju(31 * HARI);
  t.masuk(B);
  assert.equal(t.baris('Sesi').length, 2);
  assert.equal(t.baris('Sesi')[1][1], B);
});

test('setujuPrivasi tercatat dan terlihat saat masuk lagi', () => {
  const t = siap();
  const s = t.masuk(KS);
  assert.deepEqual(t.panggil({ aksi: 'setujuPrivasi', sesi: s }), { ok: true });
  const r = t.panggil({ aksi: 'masuk', idToken: t.token(KS) });
  assert.equal(r.pengguna.setujuPrivasi, true);
});

test('keluar menghapus sesi, termasuk dari cache', () => {
  const t = siap();
  const s = t.masuk(KS);
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: s }).ok, true);
  assert.deepEqual(t.panggil({ aksi: 'keluar', sesi: s }), { ok: true });
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: s }).kode, 'SESI_HABIS');
  assert.equal(t.baris('Sesi').length, 1);
  const s2 = t.masuk(KS);
  assert.notEqual(s2, s);
});

test('tambahSekolah: pemilik pertama, SUDAH_ADA bagi yang lain, NPSN/nama tidak sah', () => {
  const t = siap();
  // Catatan: samarkanEmail (Inti.gs) menyisakan 1 huruf bila bagian lokal <= 2 huruf, jadi pemilik diberi lokal lebih panjang.
  const KS2 = 'ks.budi@guru.sd.belajar.id';
  const a = t.masuk(KS2), b = t.masuk(B);
  const r = t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: '  SD NEGERI CONTOH ' });
  assert.deepEqual(r, { ok: true, sekolah: { npsn: NPSN, nama: 'SD NEGERI CONTOH', peran: 'pemilik' } });
  assert.deepEqual(t.baris('Anggota')[1].slice(0, 4), [NPSN, KS2, 'pemilik', KS2]);
  assert.equal(t.baris('Sekolah')[1][3], KS2);
  const log = t.baris('Log').find((x) => x[2] === 'tambahSekolah');
  assert.equal(log[1], KS2);
  assert.equal(log[3], NPSN);
  const dua = t.panggil({ aksi: 'tambahSekolah', sesi: b, npsn: NPSN, nama: 'SD X' });
  assert.equal(dua.ok, false);
  assert.equal(dua.kode, 'SUDAH_ADA');
  assert.equal(dua.pemilikSamar, 'ks***@guru.sd.belajar.id');
  assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' }).kode, 'SUDAH_ADA');
  assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: b, npsn: '1234', nama: 'SD X' }).kode, 'TIDAK_VALID');
  assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: b, npsn: '87654321', nama: '   ' }).kode, 'TIDAK_VALID');
  assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: b, npsn: '87654321', nama: 'x'.repeat(300) }).kode, 'TIDAK_VALID');
  assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: b, npsn: '87654321', nama: { a: 1 } }).kode, 'TIDAK_VALID');
  assert.equal(t.p.kunci.dipegang, 0);
  assert.ok(t.p.kunci.jumlahWait >= 1);
});

test('sel dari masukan pengguna yang diawali = + - @ diberi awalan apostrof', () => {
  const t = siap();
  const a = t.masuk(KS);
  for (const [i, nama] of ['=HYPERLINK("x")', '+1', '-1', '@SUM(A1)'].entries()) {
    const npsn = String(10000000 + i);
    assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn, nama }).ok, true);
    const baris = t.baris('Sekolah').find((x) => x[0] === npsn);
    assert.equal(baris[1], "'" + nama);
    const log = t.baris('Log').find((x) => x[2] === 'tambahSekolah' && x[3] === npsn);
    assert.equal(String(log[4]).startsWith('='), false);
  }
  // email berawalan karakter formula juga dilindungi
  const r = t.panggil({ aksi: 'masuk', idToken: t.token('-aneh@gmail.com') });
  assert.equal(r.ok, true);
  assert.equal(t.baris('Pengguna').find((x) => String(x[0]).includes('aneh'))[0], "'-aneh@gmail.com");
});

test('bukaDokumen: dokumen baru versi 0; bukan anggota TIDAK_BOLEH; masukan tak sah', () => {
  const t = siap();
  const a = t.masuk(KS), b = t.masuk(B);
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  const r = t.panggil({ aksi: 'bukaDokumen', sesi: a, npsn: NPSN, ta: TA });
  assert.equal(r.ok, true);
  assert.equal(r.versi, 0);
  assert.equal(r.isi, null);
  assert.equal(r.peran, 'pemilik');
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: b, npsn: NPSN, ta: TA }).kode, 'TIDAK_BOLEH');
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: b, npsn: '99999999', ta: TA }).kode, 'TIDAK_BOLEH');
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: a, npsn: 'abc', ta: TA }).kode, 'TIDAK_VALID');
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: a, npsn: NPSN, ta: '2026/2028' }).kode, 'TIDAK_VALID');
});

test('simpanDokumen: versi naik, BENTROK, timpa pemilik, buka kembali', () => {
  const t = siap();
  const a = t.masuk(KS);
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  const simpan = (versiDasar, isi, extra) => t.panggil(Object.assign({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar, isi }, extra));
  assert.deepEqual(simpan(0, isiContoh('p1')), { ok: true, versi: 1 });
  assert.deepEqual(simpan(1, isiContoh('p2')), { ok: true, versi: 2 });
  const bentrok = simpan(1, isiContoh('p3'));
  assert.equal(bentrok.ok, false);
  assert.equal(bentrok.kode, 'BENTROK');
  assert.equal(bentrok.versi, 2);
  assert.equal(bentrok.diubahOleh, KS);
  assert.ok(bentrok.diubah);
  assert.deepEqual(simpan(1, isiContoh('p4'), { timpa: true }), { ok: true, versi: 3 });
  const buka = t.panggil({ aksi: 'bukaDokumen', sesi: a, npsn: NPSN, ta: TA });
  assert.equal(buka.versi, 3);
  assert.equal(buka.isi.aktif, 'p4');
  assert.equal(buka.diubahOleh, KS);
  assert.equal(t.baris('Dokumen').length, 2);
  assert.equal(t.baris('Dokumen')[1][6], 'p4');
  assert.equal(t.p.kunci.dipegang, 0);
  // versiDasar tidak sah
  assert.equal(simpan(-1, isiContoh()).kode, 'TIDAK_VALID');
  assert.equal(simpan('3', isiContoh()).kode, 'TIDAK_VALID');
  assert.equal(simpan(1.5, isiContoh()).kode, 'TIDAK_VALID');
  // berkas bernama sesuai aturan
  const f = Object.values(t.p.semuaFile).find((x) => x.nama === NPSN + '_2026-2027.json');
  assert.ok(f);
});

test('simpanDokumen: riwayat berisi isi lama; setelah 25 simpanan tersisa tepat 20', () => {
  const t = siap();
  const a = t.masuk(KS);
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  for (let i = 0; i < 25; i++) {
    const r = t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: i, isi: isiContoh('p' + i) });
    assert.equal(r.versi, i + 1);
  }
  const folder = t.p.semuaFolder[t.p.props.getProperty('FOLDER_ID')];
  const riwayat = folder.anak.find((x) => x.nama === 'riwayat');
  const hidup = riwayat.berkas.filter((f) => !f.sampah);
  assert.equal(hidup.length, 20);
  const nama = hidup.map((f) => f.nama).sort();
  assert.ok(nama.includes(NPSN + '_2026-2027_v24.json'));
  assert.ok(nama.includes(NPSN + '_2026-2027_v5.json'));
  assert.ok(!nama.includes(NPSN + '_2026-2027_v4.json'));
  const v24 = hidup.find((f) => f.nama === NPSN + '_2026-2027_v24.json');
  assert.equal(JSON.parse(v24.isi).aktif, 'p23');
});

test('simpanDokumen: DATA_CONTOH, TERLALU_BESAR, tipe tidak sah', () => {
  const t = siap();
  const a = t.masuk(KS);
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  const simpan = (isi) => t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 0, isi });
  assert.equal(simpan(Object.assign(isiContoh(), { demo: true })).kode, 'DATA_CONTOH');
  assert.equal(simpan({ x: 'a'.repeat(2097152) }).kode, 'TERLALU_BESAR');
  assert.equal(simpan([]).kode, 'TIDAK_VALID');
  assert.equal(simpan(null).kode, 'TIDAK_VALID');
  assert.equal(simpan('teks').kode, 'TIDAK_VALID');
  assert.equal(simpan(Object.assign(isiContoh(), { kandidat: 'x' })).kode, 'TIDAK_VALID');
  assert.equal(simpan(Object.assign(isiContoh(), { urutPrioritas: {} })).kode, 'TIDAK_VALID');
  assert.equal(simpan(Object.assign(isiContoh(), { rencana: [] })).kode, 'TIDAK_VALID');
  assert.equal(simpan(Object.assign(isiContoh(), { rencana: 'x' })).kode, 'TIDAK_VALID');
  assert.equal(t.baris('Dokumen').length, 1);
  assert.equal(t.p.kunci.dipegang, 0);
});

test('peran: pembaca ditolak, penyusun diperiksa, timpa hanya pemilik', () => {
  const t = siap();
  const a = t.masuk(KS), pen = t.masuk(B), pem = t.masuk('c@gmail.com');
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  t.baris('Anggota').push([NPSN, B, 'penyusun', KS, 1], [NPSN, 'c@gmail.com', 'pembaca', KS, 1]);
  const dasar = isiContoh();
  dasar.rencana = { r1: { acc: false } };
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 0, isi: dasar }).versi, 1);
  const simpan = (sesi, versiDasar, isi, extra) => t.panggil(Object.assign({ aksi: 'simpanDokumen', sesi, npsn: NPSN, ta: TA, versiDasar, isi }, extra));
  assert.equal(simpan(pem, 1, dasar).kode, 'TIDAK_BOLEH');
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: pem, npsn: NPSN, ta: TA }).peran, 'pembaca');
  const acc = JSON.parse(JSON.stringify(dasar));
  acc.rencana.r1.acc = true;
  assert.equal(simpan(pen, 1, acc).kode, 'DITOLAK_PERAN');
  assert.equal(simpan(pen, 1, dasar).versi, 2);
  assert.equal(simpan(pen, 1, dasar, { timpa: true }).kode, 'BENTROK');
  assert.equal(simpan(a, 2, acc).versi, 3);
});

test('daftarSekolah: peran, ta, taTerakhir, langkah; hanya sekolah milik sendiri', () => {
  const t = siap();
  const a = t.masuk(KS), b = t.masuk(B);
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 0, isi: isiContoh('p3') });
  const r = t.panggil({ aksi: 'daftarSekolah', sesi: a });
  assert.equal(r.ok, true);
  assert.equal(r.sekolah.length, 1);
  const s = r.sekolah[0];
  assert.equal(s.npsn, NPSN);
  assert.equal(s.nama, 'SD X');
  assert.equal(s.peran, 'pemilik');
  assert.deepEqual(s.ta, ['2026/2027']);
  assert.equal(s.taTerakhir, '2026/2027');
  assert.equal(s.langkah, 'p3');
  assert.ok(s.diubah);
  assert.deepEqual(r.undangan, []);
  assert.deepEqual(t.panggil({ aksi: 'daftarSekolah', sesi: b }), { ok: true, sekolah: [], undangan: [] });
});

test('daftarSekolah: ta lebih dari satu terurut; undangan menunggu muncul', () => {
  const t = siap();
  const a = t.masuk(KS), b = t.masuk(B);
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: '2027/2028', versiDasar: 0, isi: isiContoh('p2') });
  t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: '2026/2027', versiDasar: 0, isi: isiContoh('p5') });
  const s = t.panggil({ aksi: 'daftarSekolah', sesi: a }).sekolah[0];
  assert.deepEqual(s.ta, ['2026/2027', '2027/2028']);
  assert.equal(s.taTerakhir, '2027/2028');
  assert.equal(s.langkah, 'p2');
  const now = t.p.waktu.sekarang();
  t.baris('Undangan').push(['u1', 'berbagi', NPSN, B, 'pembaca', KS, now, now + HARI, 'menunggu'],
    ['u2', 'berbagi', NPSN, B, 'pembaca', KS, now, now - 1, 'menunggu'],
    ['u3', 'serah', NPSN, B, 'pemilik', KS, now, now + HARI, 'selesai']);
  const r = t.panggil({ aksi: 'daftarSekolah', sesi: b });
  assert.deepEqual(r.undangan, [{ id: 'u1', jenis: 'berbagi', npsn: NPSN, nama: 'SD X', peran: 'pembaca', dari: KS }]);
});

test('galat: aksi tak dikenal, badan rusak, pengecualian tak terduga', () => {
  const t = siap();
  const a = t.masuk(KS);
  for (const k of ['__proto__', 'toString', 'constructor', 'tidakAda']) {
    const r = t.panggil({ aksi: k, sesi: a });
    assert.equal(r.kode, 'TIDAK_VALID', k);
    assert.equal(r.ok, false);
    assert.ok(r.pesan);
  }
  assert.equal(t.panggil('{rusak').kode, 'TIDAK_VALID');
  assert.equal(t.panggil('[1]').kode, 'TIDAK_VALID');
  assert.equal(t.panggil('null').kode, 'TIDAK_VALID');
  assert.equal(t.g.doPost({}).getContent().includes('TIDAK_VALID'), true);
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 0, isi: isiContoh() });
  t.p.DriveApp.getFileById = () => { throw new Error('rahasia /usr/lib stack'); };
  const r = t.panggil({ aksi: 'bukaDokumen', sesi: a, npsn: NPSN, ta: TA });
  assert.equal(r.kode, 'GAGAL');
  assert.equal(r.ok, false);
  assert.equal(JSON.stringify(r).includes('rahasia'), false);
  const s = t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 1, isi: isiContoh() });
  assert.equal(s.kode, 'GAGAL');
  assert.equal(t.p.kunci.dipegang, 0, 'kunci dilepas walau galat');
});

test('npsn/ta bukan teks ditolak (tanpa pemaksaan tipe)', () => {
  const t = siap();
  const a = t.masuk(KS), b = t.masuk(B);
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  for (const npsn of [12345678, [NPSN], { toString: () => NPSN }]) {
    assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: b, npsn, nama: 'SD X' }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: b, npsn, ta: TA }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: b, npsn, ta: TA, versiDasar: 0, isi: isiContoh() }).kode, 'TIDAK_VALID');
  }
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: a, npsn: NPSN, ta: 20262027 }).kode, 'TIDAK_VALID');
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: a, npsn: NPSN, ta: [TA] }).kode, 'TIDAK_VALID');
  assert.equal(t.baris('Sekolah').length, 2);
  assert.equal(t.baris('Anggota').length, 2);
});

test('langkah hanya dari isi.aktif bertipe teks atau angka', () => {
  const t = siap();
  const a = t.masuk(KS);
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 0, isi: Object.assign(isiContoh(), { aktif: { x: 1 } }) });
  assert.equal(t.baris('Dokumen')[1][6], '');
  t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 1, isi: Object.assign(isiContoh(), { aktif: 3 }) });
  assert.equal(t.baris('Dokumen')[1][6], '3');
});
