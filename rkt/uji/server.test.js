const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { muatGas } = require('./muat-gas');
const { buatPalsu } = require('./palsu-gas');
const zlib = require('zlib');
const uraiIsi = (s) => (s.startsWith('GZ1:') ? zlib.gunzipSync(Buffer.from(s.slice(4), 'base64')).toString('utf8') : s);

const KLIEN = 'klien-uji.apps.googleusercontent.com';
const KS = 'ks@guru.sd.belajar.id';
const B = 'bu.b@contoh.id';
const NPSN = '12345678';
const TA = '2026/2027';
const HARI = 24 * 3600 * 1000;

function siap() {
  const p = buatPalsu();
  p.waktu.geser = Date.UTC(2026, 11, 1, 12) - Date.now();  // jam tiruan dipatok ke 1 Des 2026 (TA 2026/2027 tetap berlaku)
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
    // Batas laju simpanDokumen (1 per 3 detik per email) memakai jam tiruan: tes lain memajukan jam
    // 3,1 detik sebelum tiap simpan, kecuali ctx.laju = true (tes yang justru menguji batas itu).
    laju: false,
    panggil(body) {
      if (!ctx.laju && body && typeof body === 'object' && body.aksi === 'simpanDokumen') p.waktu.maju(3100);
      const o = g.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } });
      return JSON.parse(o.getContent());
    },
    token(email, ubah) {
      const t = 'tok-' + Object.keys(tabel).length + '-' + email;
      const detik = Math.floor(p.waktu.sekarang() / 1000);
      tabel[t] = Object.assign({ aud: KLIEN, email, sub: 'sub-' + email.toLowerCase(), email_verified: 'true', name: 'Nama Uji', iss: 'accounts.google.com', iat: String(detik), exp: String(detik + 3600) }, ubah || {});
      return t;
    },
    // Masuk lalu (kecuali tanpaPrivasi) menyetujui pemberitahuan privasi, seperti klien sungguhan.
    masuk(email, opsi) {
      const r = ctx.panggil({ aksi: 'masuk', idToken: ctx.token(email) });
      assert.equal(r.ok, true, JSON.stringify(r));
      if (!(opsi && opsi.tanpaPrivasi)) assert.equal(ctx.panggil({ aksi: 'setujuPrivasi', sesi: r.sesi }).ok, true);
      return r.sesi;
    },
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
    Pengguna: ['email', 'nama', 'belajarId', 'setujuPrivasi', 'dibuat', 'terakhirMasuk', 'status', 'sub'],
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

test('masuk: non-belajar.id diterima dengan belajarId false; email dinormalkan; pengguna tidak ganda', () => {
  const t = siap();
  const r = t.panggil({ aksi: 'masuk', idToken: t.token('Bu.B@Contoh.id') });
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
  t.baris('Pengguna')[1][6] = 'pindah:baru@contoh.id';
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
  assert.deepEqual(t.p.cache.putLog.filter((x) => x.k.startsWith('sesi:')).map((x) => x.detik), [600]);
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
  assert.equal(dua.pemilikSamar, 'ks***@…belajar.id');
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
    t.p.waktu.maju(9 * 3600 * 1000);  // batas 3 sekolah per hari per akun
    assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn, nama }).ok, true);
    const baris = t.baris('Sekolah').find((x) => x[0] === npsn);
    assert.equal(baris[1], "'" + nama);
    const log = t.baris('Log').find((x) => x[2] === 'tambahSekolah' && x[3] === npsn);
    assert.equal(String(log[4]).startsWith('='), false);
  }
  // email berawalan karakter formula juga dilindungi
  const r = t.panggil({ aksi: 'masuk', idToken: t.token('-aneh@contoh.id') });
  assert.equal(r.ok, true);
  assert.equal(t.baris('Pengguna').find((x) => String(x[0]).includes('aneh'))[0], "'-aneh@contoh.id");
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

test('simpanDokumen: riwayat berisi isi lama; setelah 25 simpanan tersisa tepat 5', () => {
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
  assert.equal(hidup.length, 5);
  const nama = hidup.map((f) => f.nama).sort();
  assert.ok(nama.includes(NPSN + '_2026-2027_v24.json'));
  assert.ok(nama.includes(NPSN + '_2026-2027_v20.json'));
  assert.ok(!nama.includes(NPSN + '_2026-2027_v19.json'));
  const v24 = hidup.find((f) => f.nama === NPSN + '_2026-2027_v24.json');
  assert.equal(JSON.parse(uraiIsi(v24.isi)).aktif, 'p23');
});

test('simpanDokumen: isi disimpan padat (GZ1:) dan jauh lebih kecil; berkas lama tanpa padat tetap terbaca', () => {
  const t = siap();
  const a = t.masuk(KS);
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  const isi = isiContoh('p2');
  isi.catatan = Array.from({ length: 2000 }, (_, i) => 'Indikator ' + (i % 40) + ': capaian literasi membaca murid kelas ' + (i % 6 + 1)).join('\n');
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 0, isi }).versi, 1);
  const f = Object.values(t.p.semuaFile).find((x) => x.nama === NPSN + '_2026-2027.json');
  assert.ok(f.isi.startsWith('GZ1:'), 'isi tidak dipadatkan');
  assert.ok(f.isi.length * 4 < JSON.stringify(isi).length, 'pemadatan kurang: ' + f.isi.length + ' vs ' + JSON.stringify(isi).length);
  const b = t.panggil({ aksi: 'bukaDokumen', sesi: a, npsn: NPSN, ta: TA });
  assert.equal(b.isi.catatan, isi.catatan);
  assert.equal(b.isi.aktif, 'p2');
  // berkas lama (JSON biasa) tetap terbaca, dan riwayatnya disalin apa adanya
  f.isi = JSON.stringify(Object.assign(isiContoh('p3'), { catatan: 'lama' }));
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: a, npsn: NPSN, ta: TA }).isi.catatan, 'lama');
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 1, isi: isiContoh('p4') }).versi, 2);
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: a, npsn: NPSN, ta: TA }).isi.aktif, 'p4');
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

test('peran: pembaca ditolak, penyusun boleh ACC dan mengubah urutan, timpa hanya pemilik', () => {
  const t = siap();
  const a = t.masuk(KS), pen = t.masuk(B), pem = t.masuk('c@contoh.id');
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  t.baris('Anggota').push([NPSN, B, 'penyusun', KS, 1], [NPSN, 'c@contoh.id', 'pembaca', KS, 1]);
  const dasar = isiContoh();
  dasar.rencana = { r1: { acc: false } };
  dasar.kandidat = [{ id: 'a', pilih: true }, { id: 'b', pilih: true }];
  dasar.urutPrioritas = ['a', 'b'];
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 0, isi: dasar }).versi, 1);
  const simpan = (sesi, versiDasar, isi, extra) => t.panggil(Object.assign({ aksi: 'simpanDokumen', sesi, npsn: NPSN, ta: TA, versiDasar, isi }, extra));
  assert.equal(simpan(pem, 1, dasar).kode, 'TIDAK_BOLEH');
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: pem, npsn: NPSN, ta: TA }).peran, 'pembaca');
  // putusan 6 Des 2026: penyusun boleh ACC, mengubah urutan, dan mengosongkan urutPrioritas
  const acc = JSON.parse(JSON.stringify(dasar));
  acc.rencana.r1.acc = true;
  acc.kandidat[0].acc = true;
  acc.urutPrioritas = ['b', 'a'];
  assert.equal(simpan(pen, 1, acc).versi, 2);
  const kosong = JSON.parse(JSON.stringify(acc));
  kosong.urutPrioritas = [];
  assert.equal(simpan(pen, 2, kosong).versi, 3);
  assert.equal(simpan(pen, 3, dasar).versi, 4);
  assert.equal(simpan(pen, 3, dasar, { timpa: true }).kode, 'BENTROK', 'timpa hanya pemilik');
  assert.equal(simpan(a, 4, acc).versi, 5);
  assert.equal(simpan(a, 1, dasar, { timpa: true }).versi, 6, 'pemilik boleh timpa');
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
  assert.deepEqual(t.panggil({ aksi: 'daftarSekolah', sesi: b }), { ok: true, sekolah: [], undangan: [], pengajuan: [] });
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

test('langkah hanya dari isi.aktif berbentuk p1..p5', () => {
  const t = siap();
  const a = t.masuk(KS);
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 0, isi: Object.assign(isiContoh(), { aktif: { x: 1 } }) });
  assert.equal(t.baris('Dokumen')[1][6], '');
  t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 1, isi: Object.assign(isiContoh(), { aktif: 3 }) });
  assert.equal(t.baris('Dokumen')[1][6], '', 'angka bukan langkah p1..p5');
  t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 2, isi: Object.assign(isiContoh(), { aktif: 'p4' }) });
  assert.equal(t.baris('Dokumen')[1][6], 'p4');
});

// ---------- Tugas 3: berbagi, serah terima, pindah akun, menu Admin ----------

const A = 'ks.budi@guru.sd.belajar.id';
const OP = 'op@contoh.id';
const C = 'penerus@guru.sd.belajar.id';
const AB = 'a.baru@admin.sd.belajar.id';
const D = 'd@x.id';

// A pemilik NPSN; kembalikan sesi A.
function sekolahA(t) {
  const a = t.masuk(A);
  assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' }).ok, true);
  return a;
}
function bagikanDan(t, a, email, peran) {
  const r = t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email, peran });
  assert.equal(r.ok, true, JSON.stringify(r));
  const s = t.masuk(email);
  const d = t.panggil({ aksi: 'daftarSekolah', sesi: s });
  const u = d.undangan.find((x) => x.id === r.undanganId);
  assert.ok(u, 'undangan muncul');
  const j = t.panggil({ aksi: 'jawabUndangan', sesi: s, id: r.undanganId, terima: true });
  assert.equal(j.ok, true, JSON.stringify(j));
  return s;
}

test('berbagi: undangan muncul, diterima, masuk daftar anggota', () => {
  const t = siap();
  const a = sekolahA(t);
  const r = t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: 'Op@Contoh.id', peran: 'penyusun' });
  assert.equal(r.ok, true);
  assert.equal(typeof r.undanganId, 'string');
  const tunggu = t.panggil({ aksi: 'anggota', sesi: a, npsn: NPSN });
  assert.deepEqual(tunggu.anggota, [{ email: A, peran: 'pemilik' }]);
  assert.deepEqual(tunggu.tertunda, [{ id: r.undanganId, jenis: 'berbagi', email: OP, peran: 'penyusun' }]);
  const b = t.masuk(OP);
  const d = t.panggil({ aksi: 'daftarSekolah', sesi: b });
  assert.deepEqual(d.undangan, [{ id: r.undanganId, jenis: 'berbagi', npsn: NPSN, nama: 'SD X', peran: 'penyusun', dari: A }]);
  assert.equal(d.sekolah.length, 0);
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: b, id: r.undanganId, terima: true }).ok, true);
  const ang = t.panggil({ aksi: 'anggota', sesi: a, npsn: NPSN });
  assert.deepEqual(ang.anggota, [{ email: A, peran: 'pemilik' }, { email: OP, peran: 'penyusun' }]);
  assert.deepEqual(ang.tertunda, []);
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: b }).sekolah[0].peran, 'penyusun');
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: b, id: r.undanganId, terima: true }).kode, 'TIDAK_ADA');
  assert.equal(t.baris('Log').filter((x) => x[2] === 'bagikan' && x[1] === A).length, 1);
  assert.equal(t.baris('Log').filter((x) => x[2] === 'jawabUndangan' && x[1] === OP).length, 1);
  assert.equal(t.p.kunci.dipegang, 0);
});

test('berbagi: peran penyusun dan pembaca di dokumen', () => {
  const t = siap();
  const a = sekolahA(t);
  const b = bagikanDan(t, a, OP, 'penyusun');
  const c = bagikanDan(t, a, B, 'pembaca');
  assert.equal(t.panggil({ aksi: 'bagikan', sesi: b, npsn: NPSN, email: 'x@y.id', peran: 'pembaca' }).kode, 'TIDAK_BOLEH');
  for (const aksi of ['anggota', 'ubahPeran', 'cabut', 'serahkan']) {
    assert.equal(t.panggil({ aksi, sesi: b, npsn: NPSN, email: B, peran: 'pembaca' }).kode, 'TIDAK_BOLEH', aksi);
  }
  assert.equal(t.panggil({ aksi: 'batalUndangan', sesi: b, id: 'a'.repeat(32) }).kode, 'TIDAK_ADA');
  const isi = isiContoh();
  isi.kandidat = [{ id: 'k1', acc: false }];
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 0, isi }).versi, 1);
  const acc = JSON.parse(JSON.stringify(isi)); acc.kandidat[0].acc = true;
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: b, npsn: NPSN, ta: TA, versiDasar: 1, isi: acc }).versi, 2, 'penyusun boleh ACC');
  const biasa = JSON.parse(JSON.stringify(isi)); biasa.aktif = 'p2';
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: b, npsn: NPSN, ta: TA, versiDasar: 2, isi: biasa }).versi, 3);
  const bentrok = t.panggil({ aksi: 'simpanDokumen', sesi: b, npsn: NPSN, ta: TA, versiDasar: 1, isi: biasa, timpa: true });
  assert.equal(bentrok.kode, 'BENTROK');
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: c, npsn: NPSN, ta: TA, versiDasar: 3, isi: biasa }).kode, 'TIDAK_BOLEH');
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: c, npsn: NPSN, ta: TA }).peran, 'pembaca');
});

test('berbagi: SUDAH_ADA, tolak, batal, undangan milik orang lain, kedaluwarsa', () => {
  const t = siap();
  const a = sekolahA(t);
  const b = t.masuk(B), op = t.masuk(OP);
  assert.equal(t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: A, peran: 'pembaca' }).kode, 'SUDAH_ADA');
  const r = t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: B, peran: 'pembaca' });
  assert.equal(t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: B, peran: 'penyusun' }).kode, 'SUDAH_ADA', 'undangan menunggu');
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: op, id: r.undanganId, terima: true }).kode, 'TIDAK_ADA', 'bukan penerima');
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: b, id: r.undanganId, terima: false }).ok, true);
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: b }).undangan.length, 0);
  assert.equal(t.panggil({ aksi: 'anggota', sesi: a, npsn: NPSN }).anggota.length, 1);
  const r2 = t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: B, peran: 'pembaca' });
  assert.equal(r2.ok, true);
  assert.equal(t.panggil({ aksi: 'batalUndangan', sesi: b, id: r2.undanganId }).kode, 'TIDAK_BOLEH');
  assert.equal(t.panggil({ aksi: 'batalUndangan', sesi: a, id: r2.undanganId }).ok, true);
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: b, id: r2.undanganId, terima: true }).kode, 'TIDAK_ADA');
  const r3 = t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: B, peran: 'pembaca' });
  t.p.waktu.maju(31 * HARI);
  const b2 = t.masuk(B), a2 = t.masuk(A);
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: b2 }).undangan.length, 0);
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: b2, id: r3.undanganId, terima: true }).kode, 'KEDALUWARSA');
  assert.deepEqual(t.panggil({ aksi: 'anggota', sesi: a2, npsn: NPSN }).tertunda, []);
});

test('ubahPeran dan cabut: aturan pemilik', () => {
  const t = siap();
  const a = sekolahA(t);
  const b = bagikanDan(t, a, OP, 'pembaca');
  assert.equal(t.panggil({ aksi: 'ubahPeran', sesi: a, npsn: NPSN, email: OP, peran: 'penyusun' }).ok, true);
  assert.equal(t.panggil({ aksi: 'anggota', sesi: a, npsn: NPSN }).anggota[1].peran, 'penyusun');
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: b, npsn: NPSN, ta: TA, versiDasar: 0, isi: isiContoh() }).versi, 1);
  assert.equal(t.panggil({ aksi: 'ubahPeran', sesi: a, npsn: NPSN, email: OP, peran: 'pemilik' }).kode, 'TIDAK_VALID');
  assert.equal(t.panggil({ aksi: 'ubahPeran', sesi: a, npsn: NPSN, email: A, peran: 'pembaca' }).kode, 'TIDAK_BOLEH');
  assert.equal(t.panggil({ aksi: 'cabut', sesi: a, npsn: NPSN, email: A }).kode, 'TIDAK_BOLEH');
  assert.equal(t.panggil({ aksi: 'ubahPeran', sesi: a, npsn: NPSN, email: B, peran: 'pembaca' }).kode, 'TIDAK_ADA');
  assert.equal(t.panggil({ aksi: 'cabut', sesi: a, npsn: NPSN, email: B }).kode, 'TIDAK_ADA');
  assert.equal(t.panggil({ aksi: 'cabut', sesi: a, npsn: NPSN, email: OP }).ok, true);
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: b, npsn: NPSN, ta: TA }).kode, 'TIDAK_BOLEH');
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: b }).sekolah.length, 0);
  assert.equal(t.baris('Anggota').length, 2);
  for (const x of ['ubahPeran', 'cabut']) assert.ok(t.baris('Log').some((l) => l[2] === x && l[1] === A && l[3] === NPSN), x);
  // pemilik sekolah lain tidak berkuasa di sini
  const k = t.masuk(KS);
  t.panggil({ aksi: 'tambahSekolah', sesi: k, npsn: '87654321', nama: 'SD Y' });
  assert.equal(t.panggil({ aksi: 'cabut', sesi: k, npsn: NPSN, email: A }).kode, 'TIDAK_BOLEH');
  assert.equal(t.panggil({ aksi: 'bagikan', sesi: k, npsn: '11111111', email: B, peran: 'pembaca' }).kode, 'TIDAK_BOLEH');
});

test('tipe bidang diperiksa: npsn, email, peran, id, kode, terima', () => {
  const t = siap();
  const a = sekolahA(t);
  const b = bagikanDan(t, a, OP, 'pembaca');
  const ok = t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: B, peran: 'pembaca' });
  const sampah = [12345678, [NPSN], { toString: () => NPSN }, null, true];
  for (const v of sampah) {
    assert.equal(t.panggil({ aksi: 'anggota', sesi: a, npsn: v }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'bagikan', sesi: a, npsn: v, email: B, peran: 'pembaca' }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: v, peran: 'pembaca' }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: 'z@y.id', peran: v }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'ubahPeran', sesi: a, npsn: NPSN, email: v, peran: 'pembaca' }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'ubahPeran', sesi: a, npsn: NPSN, email: OP, peran: v }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'cabut', sesi: a, npsn: v, email: OP }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'cabut', sesi: a, npsn: NPSN, email: v }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'serahkan', sesi: a, npsn: v, email: C }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'serahkan', sesi: a, npsn: NPSN, email: v }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'batalUndangan', sesi: a, id: v }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: v, idToken: t.token(A) }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: a, kode: v }).kode, 'TIDAK_VALID');
    assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: a, id: v, terima: true }).kode, 'TIDAK_VALID');
  }
  for (const v of ['true', 1, 0, null, undefined, 'ya']) {
    assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: a, id: ok.undanganId, terima: v }).kode, 'TIDAK_VALID');
  }
  for (const e of ['tanpa-at', 'a@b', '@x.id', 'a b@x.id', "'=x@y.id", 'x'.repeat(300) + '@y.id']) {
    assert.equal(t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: e, peran: 'pembaca' }).kode, 'TIDAK_VALID', e);
  }
  for (const p of ['pemilik', 'admin', 'Penyusun', '']) {
    assert.equal(t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: 'z@y.id', peran: p }).kode, 'TIDAK_VALID', p);
  }
  assert.equal(t.panggil({ aksi: 'serahkan', sesi: a, npsn: NPSN, email: A }).kode, 'TIDAK_VALID');
  // rumus di email/nama tidak jadi rumus di lembar
  assert.equal(t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: '+x@y.id', peran: 'pembaca' }).ok, true);
  const sel = t.baris('Undangan').find((x) => String(x[3]).includes('x@y.id'))[3];
  assert.equal(sel, "'+x@y.id");
  assert.equal(t.panggil({ aksi: 'anggota', sesi: a, npsn: NPSN }).tertunda.some((x) => x.email === '+x@y.id'), true);
  assert.ok(b);
});

test('serah terima: penerima jadi pemilik, pemilik lama pembaca; kedaluwarsa 31 hari', () => {
  const t = siap();
  const a = sekolahA(t);
  const r = t.panggil({ aksi: 'serahkan', sesi: a, npsn: NPSN, email: C });
  assert.equal(r.ok, true);
  const c = t.masuk(C);
  const d = t.panggil({ aksi: 'daftarSekolah', sesi: c });
  assert.equal(d.undangan[0].jenis, 'serah');
  assert.deepEqual(t.panggil({ aksi: 'anggota', sesi: a, npsn: NPSN }).tertunda.map((x) => x.jenis), ['serah']);
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: c, id: r.undanganId, terima: true }).ok, true);
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: c }).sekolah[0].peran, 'pemilik');
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: a }).sekolah[0].peran, 'pembaca');
  assert.equal(t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: B, peran: 'pembaca' }).kode, 'TIDAK_BOLEH');
  assert.equal(t.panggil({ aksi: 'cabut', sesi: c, npsn: NPSN, email: A }).ok, true);
  assert.equal(t.baris('Anggota').length, 2);
  assert.equal(t.baris('Log').filter((x) => x[2] === 'serahkan').length, 1);
  assert.ok(t.baris('Log').some((x) => x[2] === 'jawabUndangan' && x[1] === C));
  // kedaluwarsa
  const t2 = siap();
  const a2 = sekolahA(t2);
  const r2 = t2.panggil({ aksi: 'serahkan', sesi: a2, npsn: NPSN, email: C });
  const c2 = t2.masuk(C);
  t2.p.waktu.maju(31 * HARI);
  const c3 = t2.masuk(C);
  assert.equal(t2.panggil({ aksi: 'jawabUndangan', sesi: c3, id: r2.undanganId, terima: true }).kode, 'KEDALUWARSA');
  assert.equal(t2.panggil({ aksi: 'daftarSekolah', sesi: t2.masuk(A) }).sekolah[0].peran, 'pemilik');
  assert.ok(c2);
});

test('serah terima: penerima yang sudah anggota naik tanpa baris ganda; serah baru membatalkan yang lama', () => {
  const t = siap();
  const a = sekolahA(t);
  const op = bagikanDan(t, a, OP, 'penyusun');
  const r1 = t.panggil({ aksi: 'serahkan', sesi: a, npsn: NPSN, email: C });
  const r2 = t.panggil({ aksi: 'serahkan', sesi: a, npsn: NPSN, email: OP });
  const c = t.masuk(C);
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: c, id: r1.undanganId, terima: true }).kode, 'TIDAK_ADA');
  assert.equal(t.panggil({ aksi: 'anggota', sesi: a, npsn: NPSN }).tertunda.length, 1);
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: op, id: r2.undanganId, terima: true }).ok, true);
  const ang = t.panggil({ aksi: 'anggota', sesi: op, npsn: NPSN }).anggota;
  assert.deepEqual(ang.map((x) => x.email + ':' + x.peran).sort(), [A + ':pembaca', OP + ':pemilik']);
  assert.equal(t.baris('Anggota').length, 3);
});

test('serah terima: undangan dari pemilik lama tidak berlaku lagi', () => {
  const t = siap();
  const a = sekolahA(t);
  const r = t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: B, peran: 'penyusun' });
  const s = t.panggil({ aksi: 'serahkan', sesi: a, npsn: NPSN, email: C });
  const c = t.masuk(C), b = t.masuk(B);
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: c, id: s.undanganId, terima: true }).ok, true);
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: b, id: r.undanganId, terima: true }).kode, 'TIDAK_ADA');
  assert.equal(t.panggil({ aksi: 'anggota', sesi: c, npsn: NPSN }).anggota.length, 2);
});

test('pindah akun: kode, pemakaian, sesi lama mati, masuk lama ditolak', () => {
  const t = siap();
  const a = sekolahA(t);
  bagikanDan(t, a, OP, 'penyusun');
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: '87654321', nama: 'SD Y' });
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: a }).ok, true);  // mengisi cache sesi
  const k = t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: 'A.Baru@Admin.sd.belajar.id', idToken: t.token(A) });
  assert.equal(k.ok, true);
  assert.match(k.kode, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  assert.equal(new Date(k.berlakuSampai).getTime() - t.p.waktu.sekarang() > 13.9 * HARI, true);
  assert.equal(t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: A, idToken: t.token(A) }).kode, 'TIDAK_VALID');
  const lain = t.masuk(B), baru = t.masuk(AB);
  assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: lain, kode: k.kode }).kode, 'TIDAK_ADA', 'kode milik orang lain tampak sama dengan kode tak ada');
  assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: a, kode: k.kode }).kode, 'TIDAK_ADA');
  assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: baru, kode: 'AAAAAAAA' }).kode, 'TIDAK_ADA');
  assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: baru, kode: 'abc' }).kode, 'TIDAK_VALID');
  const p = t.panggil({ aksi: 'pakaiKodePindah', sesi: baru, kode: k.kode.toLowerCase() });
  assert.deepEqual(p, { ok: true, jumlahSekolah: 2 });
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: a }).kode, 'SESI_HABIS');
  assert.equal(t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: B, idToken: t.token(A) }).kode, 'SESI_HABIS');
  assert.equal(t.panggil({ aksi: 'masuk', idToken: t.token(A) }).kode, 'TIDAK_BOLEH');
  assert.equal(t.baris('Sesi').some((x) => x[1] === A), false);
  const d = t.panggil({ aksi: 'daftarSekolah', sesi: baru });
  assert.deepEqual(d.sekolah.map((x) => x.npsn + ':' + x.peran), [NPSN + ':pemilik', '87654321:pemilik']);
  assert.equal(t.baris('Anggota').filter((x) => x[1] === A).length, 0);
  assert.equal(t.baris('Pengguna').find((x) => x[0] === A)[6], 'pindah:' + AB);
  assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: baru, kode: k.kode }).kode, 'TIDAK_ADA', 'sekali pakai');
  assert.ok(t.baris('Log').some((x) => x[2] === 'pakaiKodePindah' && x[1] === AB));
  assert.ok(t.baris('Log').some((x) => x[2] === 'buatKodePindah' && x[1] === A));
  assert.equal(t.p.kunci.dipegang, 0);
});

test('pindah akun: kedaluwarsa setelah 15 hari', () => {
  const t = siap();
  const a = sekolahA(t);
  const k = t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: AB, idToken: t.token(A) });
  const baru = t.masuk(AB);
  t.p.waktu.maju(15 * HARI);
  const baru2 = t.masuk(AB);
  assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: baru2, kode: k.kode }).kode, 'KEDALUWARSA');
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: t.masuk(A) }).sekolah.length, 1);
  assert.ok(baru);
});

test('pindah akun: kode baru membatalkan kode lama', () => {
  const t = siap();
  const a = sekolahA(t);
  const k1 = t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: AB, idToken: t.token(A) });
  const k2 = t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: AB, idToken: t.token(A) });
  const baru = t.masuk(AB);
  assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: baru, kode: k1.kode }).kode, 'TIDAK_ADA');
  assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: baru, kode: k2.kode }).ok, true);
});

test('pindah akun: akun baru sudah anggota, peran terkuat dipertahankan, tanpa baris ganda', () => {
  const t = siap();
  const a = sekolahA(t);
  const baru = bagikanDan(t, a, AB, 'pembaca');
  const op = bagikanDan(t, a, OP, 'pembaca');
  // OP juga penyusun di sekolah lain milik KS; AB lebih lemah di NPSN, OP pindah ke AB
  const ks = t.masuk(KS);
  t.panggil({ aksi: 'tambahSekolah', sesi: ks, npsn: '87654321', nama: 'SD Y' });
  bagikanDanDi(t, ks, '87654321', OP, 'penyusun');
  const k = t.panggil({ aksi: 'buatKodePindah', sesi: op, emailBaru: AB, idToken: t.token(OP) });
  const r = t.panggil({ aksi: 'pakaiKodePindah', sesi: baru, kode: k.kode });
  assert.deepEqual(r, { ok: true, jumlahSekolah: 2 });
  const ang = t.baris('Anggota').filter((x) => x[1] === AB).map((x) => x[0] + ':' + x[2]).sort();
  assert.deepEqual(ang, [NPSN + ':pembaca', '87654321:penyusun']);
  assert.equal(t.baris('Anggota').filter((x) => x[0] === NPSN).length, 2);
  // pemilik lebih kuat dari baru: pemilik tidak turun
  const t2 = siap();
  const a2 = sekolahA(t2);
  const ab2 = bagikanDan(t2, a2, AB, 'penyusun');
  const k2 = t2.panggil({ aksi: 'buatKodePindah', sesi: a2, emailBaru: AB, idToken: t2.token(A) });
  assert.deepEqual(t2.panggil({ aksi: 'pakaiKodePindah', sesi: ab2, kode: k2.kode }), { ok: true, jumlahSekolah: 1 });
  assert.deepEqual(t2.baris('Anggota').slice(1).map((x) => x[1] + ':' + x[2]), [AB + ':pemilik']);
});

function bagikanDanDi(t, a, npsn, email, peran) {
  const r = t.panggil({ aksi: 'bagikan', sesi: a, npsn, email, peran });
  assert.equal(r.ok, true, JSON.stringify(r));
  const s = t.masuk(email);
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: s, id: r.undanganId, terima: true }).ok, true);
}

test('pindah akun: undangan tertunda ikut pindah', () => {
  const t = siap();
  const a = sekolahA(t);
  const ks = t.masuk(KS);
  t.panggil({ aksi: 'tambahSekolah', sesi: ks, npsn: '87654321', nama: 'SD Y' });
  const r = t.panggil({ aksi: 'bagikan', sesi: ks, npsn: '87654321', email: A, peran: 'pembaca' });  // ke A
  const r2 = t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: B, peran: 'pembaca' });       // dari A
  const k = t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: AB, idToken: t.token(A) });
  const baru = t.masuk(AB);
  t.panggil({ aksi: 'pakaiKodePindah', sesi: baru, kode: k.kode });
  assert.deepEqual(t.panggil({ aksi: 'daftarSekolah', sesi: baru }).undangan.map((x) => x.id), [r.undanganId]);
  assert.equal(t.baris('Undangan').find((x) => x[0] === r2.undanganId)[5], AB);
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: t.masuk(B), id: r2.undanganId, terima: true }).ok, true);
});

test('pindah akun: sesi lama dihapus dari cache walau cache terisi', () => {
  const t = siap();
  const a = sekolahA(t), a2 = t.masuk(A);
  t.panggil({ aksi: 'daftarSekolah', sesi: a }); t.panggil({ aksi: 'daftarSekolah', sesi: a2 });
  const k = t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: AB, idToken: t.token(A) });
  t.panggil({ aksi: 'pakaiKodePindah', sesi: t.masuk(AB), kode: k.kode });
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: a }).kode, 'SESI_HABIS');
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: a2 }).kode, 'SESI_HABIS');
});

test('onOpen membuat menu RKT dengan lima butir', () => {
  const t = siap();
  t.g.onOpen();
  assert.equal(t.p.menu.daftar.length, 1);
  assert.equal(t.p.menu.daftar[0].nama, 'RKT');
  assert.deepEqual(t.p.menu.daftar[0].item.map((x) => x.label),
    ['Cari sekolah…', 'Pindahkan pemilik…', 'Pindahkan akun…', 'Hapus sekolah…', 'Siapkan']);
  for (const x of t.p.menu.daftar[0].item) assert.equal(typeof t.g[x.fn], 'function', x.fn);
  for (const x of t.p.menu.daftar[0].item) assert.equal(/_$/.test(x.fn), false, 'butir menu memakai pembungkus tanpa _');
});

test('admin: pindahkan pemilik, dicatat ADMIN', () => {
  const t = siap();
  sekolahA(t);
  t.g.adminPindahPemilik_(NPSN, 'D@X.id');
  const ang = t.baris('Anggota').slice(1).map((x) => x[1] + ':' + x[2]);
  assert.deepEqual(ang, [A + ':pembaca', D + ':pemilik']);
  const log = t.baris('Log').filter((x) => x[1] === 'ADMIN');
  assert.equal(log.length, 1);
  assert.equal(log[0][3], NPSN);
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: t.masuk(D) }).sekolah[0].peran, 'pemilik');
  assert.equal(t.p.kunci.dipegang, 0);
  assert.ok(t.p.kunci.jumlahWait >= 1);
  // anggota yang sudah ada dinaikkan tanpa baris ganda
  t.g.adminPindahPemilik_(NPSN, A);
  assert.deepEqual(t.baris('Anggota').slice(1).map((x) => x[1] + ':' + x[2]), [A + ':pemilik', D + ':pembaca']);
  assert.throws(() => t.g.adminPindahPemilik_('99999999', D), /tidak/i);
  assert.throws(() => t.g.adminPindahPemilik_(NPSN, 'bukan-email'), /email/i);
  assert.throws(() => t.g.adminPindahPemilik_(12345678, D));
  assert.equal(t.p.kunci.dipegang, 0);
});

test('admin: pindahkan akun dan cari sekolah', () => {
  const t = siap();
  const a = sekolahA(t);
  t.panggil({ aksi: 'daftarSekolah', sesi: a });
  assert.equal(t.g.adminPindahAkun_(A, AB), 1);
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: a }).kode, 'SESI_HABIS');
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: t.masuk(AB) }).sekolah[0].peran, 'pemilik');
  assert.equal(t.baris('Pengguna').find((x) => x[0] === A)[6], 'pindah:' + AB);
  assert.ok(t.baris('Log').some((x) => x[1] === 'ADMIN' && x[2] === 'pindahAkun'));
  assert.throws(() => t.g.adminPindahAkun_(A, A));
  const hasil = t.g.adminCari_('contoh');
  assert.equal(Array.isArray(hasil), true);
  const h2 = t.g.adminCari_('12345678');
  assert.deepEqual(JSON.parse(JSON.stringify(h2.map((x) => [x.npsn, x.nama, x.pemilik]))), [[NPSN, 'SD X', AB]]);
  assert.equal(t.g.adminCari_('tidak-ada').length, 0);
  assert.equal(t.baris('Log').filter((x) => x[1] === 'ADMIN' && x[2] === 'cari').length, 3);
});

test('admin: hapus sekolah membuang semuanya untuk NPSN itu saja', () => {
  const t = siap();
  const a = sekolahA(t);
  const b = bagikanDan(t, a, OP, 'penyusun');
  t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: B, peran: 'pembaca' });
  t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 0, isi: isiContoh() });
  t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 1, isi: isiContoh('p2') });
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: '87654321', nama: 'SD Y' });
  t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: '87654321', ta: TA, versiDasar: 0, isi: isiContoh() });
  const hidup = () => Object.values(t.p.semuaFile).filter((f) => !f.sampah).map((f) => f.nama).sort();
  assert.equal(hidup().length, 3);
  t.g.adminHapusSekolah_(NPSN);
  assert.deepEqual(hidup(), ['87654321_2026-2027.json']);
  for (const n of ['Sekolah', 'Anggota', 'Dokumen', 'Undangan']) {
    assert.equal(t.baris(n).slice(1).some((x) => String(x[n === 'Undangan' ? 2 : 0]) === NPSN), false, n);
    assert.equal(t.baris(n).length, n === 'Undangan' ? 1 : 2, n);
  }
  assert.equal(t.panggil({ aksi: 'bukaDokumen', sesi: b, npsn: NPSN, ta: TA }).kode, 'TIDAK_BOLEH');
  const log = t.baris('Log').filter((x) => x[1] === 'ADMIN');
  assert.equal(log.length, 1);
  assert.equal(log[0][2], 'hapusSekolah');
  assert.throws(() => t.g.adminHapusSekolah_('99999999'));
  assert.equal(t.p.kunci.dipegang, 0);
  // NPSN bisa didaftarkan lagi
  assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: t.masuk(B), npsn: NPSN, nama: 'SD X' }).ok, true);
});

test('pembungkus menu: inputBox lalu fungsi admin; batal tidak melakukan apa-apa', () => {
  const t = siap();
  sekolahA(t);
  t.p.browser.jawaban.push(NPSN, D);
  t.g.adminPindahPemilik();
  assert.equal(t.baris('Anggota')[2][1] === D || t.baris('Anggota')[1][1] === D, true);
  t.p.browser.jawaban.push('cancel');
  t.g.adminHapusSekolah();
  assert.equal(t.baris('Sekolah').length, 2);
  t.p.browser.jawaban.push(NPSN);
  t.g.adminHapusSekolah();
  assert.equal(t.baris('Sekolah').length, 2);
  t.p.browser.jawaban.push(NPSN, 'HAPUS');
  t.g.adminHapusSekolah();
  assert.equal(t.baris('Sekolah').length, 1);
  t.p.browser.jawaban.push('bukan');
  t.g.adminPindahAkun();  // masukan tidak sah: pesan, tanpa lempar
  assert.ok(t.p.browser.pesan.length >= 1);
});

// ---------- Tinjauan keamanan: M6, M7 ----------

test('M7: awalan rumus mencakup TAB dan CR, di tulis_ dan bersih_', () => {
  const t = siap();
  for (const v of ['\t=1+1', '\r=1', '=1', '+1', '-1', '@x']) {
    assert.equal(t.g.tulis_(v), "'" + v, JSON.stringify(v));
    assert.equal(t.g.bersih_("'" + v), v, JSON.stringify(v));
  }
  assert.equal(t.g.tulis_('biasa'), 'biasa');
  assert.equal(t.g.bersih_("'biasa"), "'biasa");
  // nama profil Google (tidak dipangkas) yang diawali TAB tersimpan dengan apostrof
  const r = t.panggil({ aksi: 'masuk', idToken: t.token('tab@contoh.id', { name: '\t=cmd' }) });
  assert.equal(r.ok, true);
  assert.equal(t.baris('Pengguna').find((x) => x[0] === 'tab@contoh.id')[1], "'\t=cmd");
});

// ---------- Tinjauan keamanan: I3, M1–M5, M8, M9 ----------

test('I3: buatKodePindah wajib idToken segar milik sendiri', () => {
  const t = siap();
  const a = sekolahA(t);
  const buat = (extra) => t.panggil(Object.assign({ aksi: 'buatKodePindah', sesi: a, emailBaru: AB }, extra));
  assert.equal(buat({}).kode, 'TIDAK_VALID', 'tanpa idToken');
  assert.equal(buat({ idToken: 123 }).kode, 'TIDAK_VALID');
  assert.equal(buat({ idToken: 'tak-dikenal' }).kode, 'TIDAK_VALID');
  assert.equal(buat({ idToken: t.token(OP) }).kode, 'TIDAK_BOLEH', 'token milik email lain');
  const basi = t.token(A);
  t.p.waktu.maju(301 * 1000);
  assert.equal(buat({ idToken: basi }).kode, 'SESI_HABIS', 'iat lebih dari 300 detik');
  assert.equal(buat({ idToken: t.token(A, { iat: undefined }) }).kode, 'SESI_HABIS', 'tanpa iat dianggap basi');
  assert.equal(t.baris('Pindah').length, 1, 'tidak ada kode yang dibuat');
  const segar = t.token(A);
  t.p.waktu.maju(299 * 1000);
  const r = buat({ idToken: segar });
  assert.equal(r.ok, true);
  assert.match(r.kode, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
});

test('M4: sub disimpan di kolom terakhir Pengguna; sub berbeda untuk email sama ditolak', () => {
  const t = siap();
  assert.deepEqual(t.baris('Pengguna')[0], ['email', 'nama', 'belajarId', 'setujuPrivasi', 'dibuat', 'terakhirMasuk', 'status', 'sub']);
  t.masuk(KS);
  assert.equal(t.baris('Pengguna')[1][7], 'sub-' + KS);
  assert.equal(t.panggil({ aksi: 'masuk', idToken: t.token(KS) }).ok, true, 'sub sama diterima');
  const r = t.panggil({ aksi: 'masuk', idToken: t.token(KS, { sub: 'orang-lain' }) });
  assert.equal(r.ok, false);
  assert.equal(r.kode, 'TIDAK_BOLEH');
  assert.match(r.pesan, /Admin, WA 0811-9693-9694/);
  assert.equal(t.baris('Pengguna')[1][7], 'sub-' + KS, 'sub lama tidak tertimpa');
  const sesiAwal = t.baris('Sesi').length;
  assert.equal(t.panggil({ aksi: 'masuk', idToken: t.token(KS, { sub: 'orang-lain' }) }).kode, 'TIDAK_BOLEH');
  assert.equal(t.baris('Sesi').length, sesiAwal, 'tidak ada sesi baru');
  // sub tidak ada di tokeninfo
  for (const sub of [undefined, '', 123]) assert.equal(t.panggil({ aksi: 'masuk', idToken: t.token(B, { sub }) }).kode, 'TIDAK_VALID', String(sub));
  assert.equal(t.baris('Pengguna').some((x) => x[0] === B), false);
  // baris lama tanpa sub diisi pada masuk berikutnya
  t.baris('Pengguna')[1][7] = '';
  assert.equal(t.panggil({ aksi: 'masuk', idToken: t.token(KS) }).ok, true);
  assert.equal(t.baris('Pengguna')[1][7], 'sub-' + KS);
});

test('M5: kode pindah tidak memakai Math.random; kode tak ada dan milik orang lain sama', () => {
  const t = siap();
  require('vm').runInContext("Math.random = function () { throw new Error('Math.random dilarang'); }", t.g);
  const a = sekolahA(t);
  const k = t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: AB, idToken: t.token(A) });
  assert.equal(k.ok, true, JSON.stringify(k));
  assert.match(k.kode, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  const k2 = t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: AB, idToken: t.token(A) });
  assert.notEqual(k2.kode, k.kode);
  const lain = t.masuk(B);
  const tidakAda = t.panggil({ aksi: 'pakaiKodePindah', sesi: lain, kode: 'AAAAAAAA' });
  const milikOrang = t.panggil({ aksi: 'pakaiKodePindah', sesi: lain, kode: k2.kode });
  assert.deepEqual(milikOrang, tidakAda);
  assert.equal(tidakAda.kode, 'TIDAK_ADA');
});

test('M2: sesi yang dicabut di tengah sesiOleh_ tidak hidup lagi lewat cache', () => {
  const t = siap();
  const s = t.masuk(KS);
  t.p.cache.remove('sesi:' + crypto.createHash('sha256').update(s).digest('hex'));  // paksa pembacaan lembar
  const asli = t.g.penggunaDi_;
  let sekali = true;
  // kait: tepat setelah sesiOleh_ membaca lembar Sesi, sesi dicabut (keluar/pindah di tab lain)
  t.g.penggunaDi_ = (email) => { const u = asli(email); if (sekali) { sekali = false; t.g.hapusSesiEmail_(email); } return u; };
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: s }).kode, 'SESI_HABIS');
  t.g.penggunaDi_ = asli;
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: s }).kode, 'SESI_HABIS', 'cache tidak menghidupkan kembali');
  // keluar juga menaruh nisan (tahan terhadap put yang terlambat)
  const s2 = t.masuk(KS);
  const hash = crypto.createHash('sha256').update(s2).digest('hex');
  t.panggil({ aksi: 'keluar', sesi: s2 });
  assert.ok(t.p.cache.get('mati:' + hash), 'nisan setelah keluar');
  t.p.cache.put('sesi:' + hash, KS, 600);  // put terlambat yang menghidupkan sesi
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: s2 }).kode, 'SESI_HABIS');
  const puts = t.p.cache.putLog.filter((x) => x.k === 'mati:' + hash);
  assert.equal(puts[0].detik, 600);
});

test('M3: peran dibaca ulang di dalam kunci saat simpanDokumen', () => {
  const t = siap();
  const a = sekolahA(t);
  const b = bagikanDan(t, a, OP, 'penyusun');
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 0, isi: isiContoh() }).versi, 1);
  const asli = t.g.denganKunci_;
  const turunkan = (peranBaru) => { t.g.denganKunci_ = (fn) => { t.baris('Anggota').find((x) => x[1] === OP)[2] = peranBaru; t.g.denganKunci_ = asli; return asli(fn); }; };
  turunkan('pembaca');
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: b, npsn: NPSN, ta: TA, versiDasar: 1, isi: isiContoh('p2') }).kode, 'TIDAK_BOLEH');
  // pemilik yang diturunkan menjadi penyusun tidak bisa timpa
  t.baris('Anggota').find((x) => x[1] === OP)[2] = 'penyusun';
  t.baris('Anggota').find((x) => x[1] === A)[2] = 'pemilik';
  t.g.denganKunci_ = (fn) => { t.baris('Anggota').find((x) => x[1] === A)[2] = 'penyusun'; t.g.denganKunci_ = asli; return asli(fn); };
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: 0, isi: isiContoh('p3'), timpa: true }).kode, 'BENTROK');
  assert.equal(t.baris('Dokumen')[1][3], 1, 'versi tidak berubah');
});

test('M9: aksi tulis butuh persetujuan privasi; sekolah non-aktif ditolak', () => {
  const t = siap();
  const a = t.masuk(KS, { tanpaPrivasi: true });
  const buat = () => t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD X' });
  assert.equal(buat().kode, 'TIDAK_BOLEH');
  assert.equal(t.baris('Sekolah').length, 1);
  assert.equal(t.panggil({ aksi: 'setujuPrivasi', sesi: a }).ok, true);
  assert.equal(buat().ok, true);
  // pemilik yang (kemudian) belum menyetujui: simpan, bagikan, serahkan ditolak
  const kosong = (sesi, aksi, extra) => t.panggil(Object.assign({ aksi, sesi, npsn: NPSN }, extra));
  t.baris('Pengguna').find((x) => x[0] === KS)[3] = '';
  assert.equal(kosong(a, 'simpanDokumen', { ta: TA, versiDasar: 0, isi: isiContoh() }).kode, 'TIDAK_BOLEH');
  assert.equal(kosong(a, 'bagikan', { email: B, peran: 'pembaca' }).kode, 'TIDAK_BOLEH');
  assert.equal(kosong(a, 'serahkan', { email: B }).kode, 'TIDAK_BOLEH');
  assert.equal(t.baris('Dokumen').length, 1);
  assert.equal(t.baris('Undangan').length, 1);
  assert.equal(kosong(a, 'bukaDokumen', { ta: TA }).ok, true, 'membaca tetap boleh');
  t.panggil({ aksi: 'setujuPrivasi', sesi: a });
  assert.equal(kosong(a, 'simpanDokumen', { ta: TA, versiDasar: 0, isi: isiContoh() }).versi, 1);
  // status arsip
  t.baris('Sekolah').find((x) => x[0] === NPSN)[4] = 'arsip';
  t.p.waktu.maju(5000);
  assert.equal(kosong(a, 'simpanDokumen', { ta: TA, versiDasar: 1, isi: isiContoh('p2') }).kode, 'TIDAK_BOLEH');
  assert.equal(kosong(a, 'bukaDokumen', { ta: TA }).kode, 'TIDAK_BOLEH');
});

test('M1: langkah hanya p1..p5, selain itu kosong; pembaruan baris satu setValues', () => {
  const t = siap();
  const a = sekolahA(t);
  const simpan = (versiDasar, aktif) => t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar, isi: Object.assign(isiContoh(), { aktif }) });
  assert.equal(simpan(0, 'x'.repeat(60000)).ok, true);
  assert.equal(t.baris('Dokumen')[1][6], '');
  for (const [i, c] of [['p5', 'p5'], ['p6', ''], ['p0', ''], ['P1', ''], ['p12', ''], [3, ''], [{ x: 1 }, '']].entries()) {
    assert.equal(simpan(i + 1, c[0]).ok, true);
    assert.equal(t.baris('Dokumen')[1][6], c[1], JSON.stringify(c[0]));
  }
  // satu setValues untuk keempat kolom yang berubah
  const lembar = t.p.lembar.Dokumen;
  let n = 0;
  const asliGetRange = lembar.getRange;
  lembar.getRange = (...args) => { const r = asliGetRange(...args); const sv = r.setValues, s1 = r.setValue; r.setValues = (m) => { n++; return sv.call(r, m); }; r.setValue = (v) => { n++; return s1.call(r, v); }; return r; };
  assert.equal(simpan(8, 'p2').ok, true);
  assert.equal(n, 1);
});

test('M8: baris yang ditambahkan diberi format teks polos ("@")', () => {
  const t = siap();
  // abaikan format awal dari siapkan_: yang diuji adalah format pada baris yang baru ditambahkan
  for (const nama in t.p.lembar) t.p.lembar[nama].formatBaris = {};
  sekolahA(t);
  for (const nama of ['Sekolah', 'Anggota', 'Log', 'Sesi', 'Pengguna']) {
    const l = t.p.lembar[nama];
    for (let r = 2; r <= l.baris.length; r++) assert.equal(l.formatBaris[r], '@', nama + ' baris ' + r);
  }
});

// ---------- Tinjauan keamanan: I4, I5, M5 ----------

const JAM = 3600 * 1000;
const PESAN_LAJU = 'Terlalu sering. Coba lagi sebentar.';

test('I4: simpanDokumen paling sering 1 per 3 detik per email, ditolak sebelum mengambil kunci', () => {
  const t = siap();
  t.laju = true;
  const a = sekolahA(t);
  const simpan = (versiDasar, sesi) => t.panggil({ aksi: 'simpanDokumen', sesi: sesi || a, npsn: NPSN, ta: TA, versiDasar, isi: isiContoh() });
  assert.equal(simpan(0).versi, 1);
  const tunggu = t.p.kunci.jumlahWait, drive = Object.keys(t.p.semuaFile).length;
  const r = simpan(1);
  assert.deepEqual(r, { ok: false, kode: 'GAGAL', pesan: PESAN_LAJU });
  assert.equal(t.p.kunci.jumlahWait, tunggu, 'LockService tidak dipanggil');
  assert.equal(Object.keys(t.p.semuaFile).length, drive, 'Drive tidak disentuh');
  t.p.waktu.maju(2900);
  assert.equal(simpan(1).kode, 'GAGAL');
  t.p.waktu.maju(200);
  assert.equal(simpan(1).versi, 2);
  // email lain tidak terkena; simpanan yang gagal validasi tidak memakai jatah
  const op = bagikanDan(t, a, OP, 'penyusun');
  assert.equal(simpan(2, op).versi, 3);
  t.p.waktu.maju(3100);
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, versiDasar: -1, isi: isiContoh() }).kode, 'TIDAK_VALID');
  assert.equal(simpan(3).versi, 4);
});

test('I4: masuk paling banyak 10 per jam per email', () => {
  const t = siap();
  for (let i = 0; i < 10; i++) t.masuk(KS);
  const tunggu = t.p.kunci.jumlahWait;
  const r = t.panggil({ aksi: 'masuk', idToken: t.token(KS) });
  assert.deepEqual(r, { ok: false, kode: 'GAGAL', pesan: PESAN_LAJU });
  assert.equal(t.p.kunci.jumlahWait, tunggu, 'ditolak sebelum kunci');
  assert.equal(t.panggil({ aksi: 'masuk', idToken: t.token(B) }).ok, true, 'email lain tidak terkena');
  t.p.waktu.maju(JAM + 1000);
  assert.equal(t.panggil({ aksi: 'masuk', idToken: t.token(KS) }).ok, true);
});

test('M5: pakaiKodePindah paling banyak 10 percobaan per jam per email', () => {
  const t = siap();
  const a = sekolahA(t);
  const k2 = t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: AB, idToken: t.token(A) });
  const lain = t.masuk(B);
  const tidakAda = t.panggil({ aksi: 'pakaiKodePindah', sesi: lain, kode: 'AAAAAAAA' });
  assert.equal(tidakAda.kode, 'TIDAK_ADA');
  // percobaan ke-2 .. ke-10 lolos, ke-11 ditolak
  for (let i = 0; i < 9; i++) assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: lain, kode: 'AAAAAAAA' }).kode, 'TIDAK_ADA', 'percobaan ' + (i + 2));
  const ke11 = t.panggil({ aksi: 'pakaiKodePindah', sesi: lain, kode: 'AAAAAAAA' });
  assert.equal(ke11.kode, 'GAGAL');
  assert.equal(ke11.pesan, 'Terlalu sering. Coba lagi sebentar.');
  assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: lain, kode: k2.kode }).kode, 'GAGAL', 'kode benar pun ditolak saat melewati batas');
  t.p.waktu.maju(3601 * 1000);
  const lain2 = t.masuk(B);
  assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: lain2, kode: 'AAAAAAAA' }).kode, 'TIDAK_ADA');
  // kode salah format tidak memakai jatah
  assert.equal(t.panggil({ aksi: 'pakaiKodePindah', sesi: lain2, kode: 'abc' }).kode, 'TIDAK_VALID');
});


test('I5: Sesi paling banyak 10 per email; yang tertua dibuang', () => {
  const t = siap();
  const daftar = [];
  for (let i = 0; i < 12; i++) {
    daftar.push(t.masuk(KS));
    t.p.waktu.maju(JAM + 1000);  // batas masuk 10 per jam
  }
  assert.equal(t.baris('Sesi').filter((x) => x[1] === KS).length, 10);
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: daftar[0] }).kode, 'SESI_HABIS');
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: daftar[1] }).kode, 'SESI_HABIS');
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: daftar[2] }).ok, true);
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: daftar[11] }).ok, true);
  // sesi email lain tidak ikut terbuang
  const b = t.masuk(B);
  for (let i = 0; i < 11; i++) { t.masuk(KS); t.p.waktu.maju(JAM + 1000); }
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: b }).ok, true);
});

test('I5: buatKodePindah paling banyak 5 per 24 jam per email', () => {
  const t = siap();
  const a = sekolahA(t);
  const buat = () => t.panggil({ aksi: 'buatKodePindah', sesi: a, emailBaru: AB, idToken: t.token(A) });
  for (let i = 0; i < 5; i++) assert.equal(buat().ok, true, 'kode ' + (i + 1));
  const r = buat();
  assert.equal(r.kode, 'TIDAK_BOLEH');
  assert.match(r.pesan, /Admin, WA 0811-9693-9694/);
  assert.equal(t.baris('Pindah').length, 6);
  t.p.waktu.maju(25 * JAM);
  const a2 = t.masuk(A);
  assert.equal(t.panggil({ aksi: 'buatKodePindah', sesi: a2, emailBaru: AB, idToken: t.token(A) }).ok, true);
});

test('I5: undangan menunggu paling banyak 50 per sekolah', () => {
  const t = siap();
  const a = sekolahA(t);
  for (let i = 0; i < 50; i++) assert.equal(t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: 'u' + i + '@contoh.id', peran: 'pembaca' }).ok, true, 'undangan ' + i);
  const r = t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: 'u50@contoh.id', peran: 'pembaca' });
  assert.equal(r.kode, 'TIDAK_BOLEH');
  assert.equal(t.baris('Undangan').length, 51);
  // undangan yang dibatalkan membebaskan satu tempat
  const id = t.baris('Undangan')[1][0];
  assert.equal(t.panggil({ aksi: 'batalUndangan', sesi: a, id }).ok, true);
  assert.equal(t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: 'u50@contoh.id', peran: 'pembaca' }).ok, true);
});

test('I5: tambahSekolah paling banyak 3 per hari dan 20 per akun', () => {
  const t = siap();
  const a = t.masuk(KS);
  const tambah = (i) => t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: String(20000000 + i), nama: 'SD X' + i });
  for (let i = 0; i < 3; i++) assert.equal(tambah(i).ok, true);
  const r = tambah(3);
  assert.equal(r.kode, 'TIDAK_BOLEH');
  assert.match(r.pesan, /Admin, WA 0811-9693-9694/);
  assert.equal(t.baris('Sekolah').length, 4);
  assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: t.masuk(B), npsn: '20000099', nama: 'SD Z' }).ok, true, 'akun lain tidak terkena');
  t.p.waktu.maju(25 * JAM);
  for (let i = 3; i < 20; i++) {
    assert.equal(tambah(i).ok, true, 'sekolah ' + (i + 1));
    if (i % 3 === 2) t.p.waktu.maju(25 * JAM);
  }
  t.p.waktu.maju(25 * JAM);
  const r21 = tambah(20);
  assert.equal(r21.kode, 'TIDAK_BOLEH');
  assert.match(r21.pesan, /Admin, WA 0811-9693-9694/);
  assert.equal(t.baris('Sekolah').filter((x) => x[3] === KS).length, 20);
});

test('I5: ta hanya dalam jendela tahun berjalan -2 .. +1', () => {
  const t = siap();
  let a = sekolahA(t);
  const tahun = new Date(t.p.waktu.sekarang()).getUTCFullYear();
  assert.equal(tahun, 2026);
  const ta = (y) => y + '/' + (y + 1);
  const buka = (y) => t.panggil({ aksi: 'bukaDokumen', sesi: a, npsn: NPSN, ta: ta(y) });
  for (const y of [tahun - 2, tahun - 1, tahun, tahun + 1]) assert.equal(buka(y).ok, true, ta(y));
  for (const y of [tahun - 3, tahun + 2, 1990, 9998]) assert.equal(buka(y).kode, 'TIDAK_VALID', ta(y));
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: '1990/1991', versiDasar: 0, isi: isiContoh() }).kode, 'TIDAK_VALID');
  assert.equal(t.baris('Dokumen').length, 1);
  // jendela mengikuti jam
  t.p.waktu.maju(400 * 24 * JAM);
  a = t.masuk(A);  // sesi lama sudah habis
  assert.equal(buka(tahun + 2).ok, true);
  assert.equal(buka(tahun - 2).kode, 'TIDAK_VALID');
});

test('baris di atas 1000: tambahBaris_ memperluas lembar, tidak melempar', () => {
  const t = siap();
  const l = t.p.lembar.Log;
  for (let i = 0; i < 1005; i++) t.g.tambahBaris_('Log', [i, 'x@y.id', 'uji', '', '']);
  assert.equal(l.baris.length, 1006);
  assert.ok(l.getMaxRows() >= 1006);
  assert.equal(l.formatBaris[1006], '@');
  assert.throws(() => l.getRange(l.getMaxRows() + 1, 1, 1, 1), /luar lembar/, 'fake menolak menulis di luar getMaxRows');
});

test('laju simpanDokumen per dokumen, bukan per email', () => {
  const t = siap();
  t.laju = true;
  const a = sekolahA(t);
  assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: '87654321', nama: 'SD Y' }).ok, true);
  const simpan = (npsn, ta, v) => t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn, ta, versiDasar: v, isi: isiContoh() });
  assert.equal(simpan(NPSN, TA, 0).versi, 1);
  assert.equal(simpan('87654321', TA, 0).versi, 1, 'sekolah lain tidak terhalang');
  assert.equal(simpan(NPSN, '2027/2028', 0).versi, 1, 'TA lain tidak terhalang');
  assert.equal(simpan(NPSN, TA, 1).kode, 'GAGAL', 'dokumen yang sama dibatasi');
});

test('jawabUndangan (terima) butuh setujuPrivasi; tolak tidak', () => {
  const t = siap();
  const a = sekolahA(t);
  const r = t.panggil({ aksi: 'bagikan', sesi: a, npsn: NPSN, email: B, peran: 'pembaca' });
  const b = t.masuk(B, { tanpaPrivasi: true });
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: b, id: r.undanganId, terima: true }).kode, 'TIDAK_BOLEH');
  assert.equal(t.baris('Anggota').length, 2);
  t.panggil({ aksi: 'setujuPrivasi', sesi: b });
  assert.equal(t.panggil({ aksi: 'jawabUndangan', sesi: b, id: r.undanganId, terima: true }).ok, true);
  const t2 = siap();
  const a2 = sekolahA(t2);
  const r2 = t2.panggil({ aksi: 'bagikan', sesi: a2, npsn: NPSN, email: B, peran: 'pembaca' });
  const b2 = t2.masuk(B, { tanpaPrivasi: true });
  assert.equal(t2.panggil({ aksi: 'jawabUndangan', sesi: b2, id: r2.undanganId, terima: false }).ok, true);
});

test('siapkan_ melengkapi judul kolom sub pada lembar Pengguna lama, idempoten', () => {
  const t = siap();
  t.baris('Pengguna')[0].pop();
  assert.equal(t.baris('Pengguna')[0].length, 7);
  t.g.siapkan_();
  assert.deepEqual(t.baris('Pengguna')[0], ['email', 'nama', 'belajarId', 'setujuPrivasi', 'dibuat', 'terakhirMasuk', 'status', 'sub']);
  t.g.siapkan_();
  assert.equal(t.baris('Pengguna').length, 1);
  assert.equal(t.panggil({ aksi: 'masuk', idToken: t.token(KS) }).ok, true);
});

test('Kendali: PIN belum diisi, PIN salah, terkunci 15 menit setelah 5 kali salah', () => {
  const t = siap();
  let r = t.panggil({ aksi: 'kendali', pin: '1234', op: 'masuk' });
  assert.equal(r.ok, false); assert.equal(r.kode, 'BELUM_DIATUR');
  t.p.props.setProperty('PIN_KENDALI', '24680');
  r = t.panggil({ aksi: 'kendali', pin: '24680', op: 'masuk' });
  assert.equal(r.ok, true, JSON.stringify(r));
  for (let i = 0; i < 4; i++) { r = t.panggil({ aksi: 'kendali', pin: 'salah', op: 'masuk' }); assert.equal(r.pinSalah, true); }
  r = t.panggil({ aksi: 'kendali', pin: '24680', op: 'masuk' });
  assert.equal(r.ok, true, 'PIN benar menghapus hitungan salah');
  for (let i = 0; i < 5; i++) t.panggil({ aksi: 'kendali', pin: 'salah', op: 'masuk' });
  r = t.panggil({ aksi: 'kendali', pin: '24680', op: 'ringkas' });
  assert.equal(r.terkunci, true, 'terkunci walau PIN benar');
  t.p.waktu.maju(901 * 1000);
  r = t.panggil({ aksi: 'kendali', pin: '24680', op: 'ringkas' });
  assert.equal(r.ok, true, 'terbuka lagi setelah 15 menit');
  r = t.panggil({ aksi: 'kendali', pin: 24680, op: 'masuk' });
  assert.equal(r.pinSalah, true, 'PIN bukan teks ditolak');
  r = t.panggil({ aksi: 'kendali', pin: '24680', op: 'ngawur' });
  assert.equal(r.kode, 'TIDAK_VALID');
});

test('Kendali: ringkas, cari dengan rincian, pindah pemilik, pindah akun, hapus wajib HAPUS', () => {
  const t = siap();
  t.p.props.setProperty('PIN_KENDALI', '24680');
  const K = (op, x) => t.panggil(Object.assign({ aksi: 'kendali', pin: '24680', op }, x || {}));
  const a = t.masuk(KS);
  assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD NEGERI CONTOH' }).ok, true);
  assert.equal(t.panggil({ aksi: 'simpanDokumen', sesi: a, npsn: NPSN, ta: TA, isi: isiContoh('p2'), versiDasar: 0 }).ok, true);
  let r = K('ringkas');
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.hitung.sekolah, 1); assert.equal(r.hitung.akun, 1); assert.equal(r.hitung.dokumen, 1);
  assert.equal(r.hitung.sekolahBaru, 1); assert.equal(r.hitung.aktif7, 1);
  assert.equal(r.terbaru[0].npsn, NPSN); assert.equal(r.terbaru[0].pemilik, KS);
  assert.ok(r.log.length >= 1 && r.log[0].waktu && r.log[0].aksi === 'tambahSekolah', 'log terbaru');
  r = K('cari', { kata: 'contoh' });
  assert.equal(r.hasil.length, 1);
  assert.deepEqual(r.hasil[0].anggota, [{ email: KS, peran: 'pemilik' }]);
  assert.equal(r.hasil[0].dokumen[0].ta, TA);
  r = K('cari', { kata: '' });
  assert.equal(r.ok, false); assert.match(r.pesan, /kosong/i);
  r = K('pindahPemilik', { npsn: NPSN, email: B });
  assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(r.baru, B);
  r = K('pindahPemilik', { npsn: '1', email: B });
  assert.equal(r.ok, false); assert.match(r.pesan, /NPSN/);
  r = K('pindahAkun', { lama: B, baru: 'baru@contoh.id' });
  assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(r.jumlah, 1);
  r = K('hapusSekolah', { npsn: NPSN });
  assert.equal(r.ok, false); assert.match(r.pesan, /HAPUS/);
  assert.equal(t.baris('Sekolah').length, 2, 'belum terhapus');
  r = K('hapusSekolah', { npsn: NPSN, konfirmasi: 'HAPUS' });
  assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(r.dokumen, 1);
  assert.equal(t.baris('Sekolah').length, 1, 'hanya judul');
  assert.ok(t.baris('Log').some((x) => x[1] === 'ADMIN' && x[2] === 'hapusSekolah'));
});

test('Hitungan pemakai: catatPakai tanpa sesi, NPSN teracak, sekali per 6 jam, statistik dan Kendali', () => {
  const t = siap();
  assert.equal(t.panggil({ aksi: 'statistik' }).sekolah, 0);
  assert.equal(t.panggil({ aksi: 'catatPakai', npsn: '20300001', kab: 'PEMERINTAH KABUPATEN CONTOH', nama: 'SD NEGERI CONTOH 1', akun: false }).ok, true);
  assert.equal(t.panggil({ aksi: 'catatPakai', npsn: '20300001', kab: 'PEMERINTAH KABUPATEN CONTOH', nama: 'SD NEGERI CONTOH 1' }).ok, true);
  assert.equal(t.panggil({ aksi: 'catatPakai', npsn: '20300002', kab: 'Pemerintah Kota Contoh', nama: '=HYPERLINK("x")\n SD   DUA', akun: true }).ok, true);
  assert.equal(t.panggil({ aksi: 'catatPakai', npsn: '00000000', kab: 'KABUPATEN CONTOH' }).ok, true);   // contoh: diabaikan
  assert.equal(t.panggil({ aksi: 'catatPakai', npsn: '123', kab: '=SUM(A1)' }).ok, true);
  const b = t.baris('Pakai');
  assert.deepEqual(b[0], ['waktu', 'sekolah', 'kabupaten', 'npsn', 'nama', 'akun']);
  assert.equal(b.length, 3, 'satu baris per sekolah dalam 6 jam');
  assert.ok(b.slice(1).every((r) => /^[0-9a-f]{32}$/.test(r[1])), 'kolom sekolah = NPSN teracak');
  assert.deepEqual(b.slice(1).map((r) => [r[3], r[4], r[5]]), [['20300001', 'SD NEGERI CONTOH 1', ''], ['20300002', "'=HYPERLINK(\"x\") SD DUA", 'ya']]);
  assert.deepEqual(b.slice(1).map((r) => r[2]), ['KABUPATEN CONTOH', 'KOTA CONTOH']);
  t.p.waktu.maju(7 * 3600 * 1000);
  t.panggil({ aksi: 'catatPakai', npsn: '20300001', kab: 'X' });
  assert.equal(t.baris('Pakai').length, 4, 'tercatat lagi setelah 6 jam; kab tidak sah dikosongkan');
  assert.equal(t.baris('Pakai')[3][2], '');
  t.panggil({ aksi: 'catatPakai', npsn: '20300001', kab: 'KABUPATEN KENDAL' });
  t.panggil({ aksi: 'catatPakai', npsn: '20300001', kab: 'KABUPATEN KENDAL' });
  assert.equal(t.baris('Pakai').length, 5, 'kab yang baru dipilih tetap tercatat walau belum 6 jam, sekali saja');
  assert.equal(t.baris('Pakai')[4][2], 'KABUPATEN KENDAL');
  t.p.waktu.maju(11 * 60 * 1000);   // lewat cache statistik
  let s = t.panggil({ aksi: 'statistik' });
  assert.deepEqual([s.sekolah, s.kabupaten], [2, 3]);
  assert.deepEqual(s.sebaran, [{ kab: 'KABUPATEN KENDAL', sekolah: 1 }, { kab: 'KOTA CONTOH', sekolah: 1 }], 'sebaran per kab/kota, tanpa NPSN atau nama');
  assert.equal(JSON.stringify(s).includes('20300001') || JSON.stringify(s).includes('SD '), false);
  // sekolah berakun ikut terhitung, tanpa dobel bila juga mengunduh
  const a = t.masuk(KS);
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: '20300001', nama: 'SD NEGERI CONTOH' });
  t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD NEGERI CONTOH DUA' });
  t.p.waktu.maju(11 * 60 * 1000);
  s = t.panggil({ aksi: 'statistik' });
  assert.equal(s.sekolah, 3);
  t.p.props.setProperty('PIN_KENDALI', '24680');
  const r = t.panggil({ aksi: 'kendali', pin: '24680', op: 'ringkas' });
  assert.equal(r.hitung.pemakai, 3); assert.equal(r.hitung.pemakaiKab, 3); assert.equal(r.hitung.pemakai7, 2);
  assert.equal(r.pemakaiDaftar.length, 2);
  const d1 = r.pemakaiDaftar.find((x) => x.npsn === '20300001');
  assert.equal(d1.nama, 'SD NEGERI CONTOH 1'); assert.equal(d1.kali, 3); assert.equal(d1.akun, true, 'berakun karena ada di lembar Sekolah');
  assert.equal(d1.kabupaten, 'KABUPATEN KENDAL', 'kab terakhir yang tidak kosong');
  assert.equal(r.pemakaiDaftar[0].npsn, '20300001', 'terbaru dulu');
  assert.equal(r.pemakaiDaftar.find((x) => x.npsn === '20300002').nama, '=HYPERLINK("x") SD DUA');
});

test('Pemakai: lembar Pakai lama (3 kolom) dilengkapi kolom baru tanpa menghapus baris lama', () => {
  const t = siap();
  t.g.siapkan_();
  const l = t.p.lembar.Pakai;
  l.baris.splice(0, l.baris.length, ['waktu', 'sekolah', 'kabupaten'], [1, 'abc', 'KABUPATEN LAMA']);
  assert.equal(t.panggil({ aksi: 'catatPakai', npsn: '20300009', kab: 'KOTA CONTOH', nama: 'SD BARU' }).ok, true);
  assert.deepEqual(t.baris('Pakai')[0], ['waktu', 'sekolah', 'kabupaten', 'npsn', 'nama', 'akun']);
  assert.equal(t.baris('Pakai').length, 3);
  assert.equal(t.baris('Pakai')[1][2], 'KABUPATEN LAMA');
  t.p.props.setProperty('PIN_KENDALI', '24680');
  const r = t.panggil({ aksi: 'kendali', pin: '24680', op: 'ringkas' });
  assert.deepEqual(r.pemakaiDaftar.map((x) => x.npsn), ['20300009'], 'baris lama tanpa NPSN tidak masuk daftar');
  assert.equal(r.hitung.pemakai, 2, 'baris lama tetap terhitung');
});

test('Pengajuan serah terima: diajukan pemohon, muncul di Kendali, ACC menjadikan pemilik, tolak terlihat pemohon', () => {
  const t = siap();
  t.p.props.setProperty('PIN_KENDALI', '24680');
  const K = (op, x) => t.panggil(Object.assign({ aksi: 'kendali', pin: '24680', op }, x || {}));
  const a = t.masuk(KS), c = t.masuk(B), d = t.masuk('ks.lain@contoh.id');
  assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: NPSN, nama: 'SD NEGERI CONTOH' }).ok, true);
  // NPSN belum terdaftar: tidak perlu pengajuan
  let r = t.panggil({ aksi: 'ajukanSerah', sesi: c, npsn: '87654321' });
  assert.equal(r.kode, 'TIDAK_ADA');
  // pemilik sendiri tidak bisa mengajukan
  assert.equal(t.panggil({ aksi: 'ajukanSerah', sesi: a, npsn: NPSN }).kode, 'TIDAK_VALID');
  assert.equal(t.panggil({ aksi: 'ajukanSerah', sesi: c, npsn: 'abc' }).kode, 'TIDAK_VALID');
  r = t.panggil({ aksi: 'ajukanSerah', sesi: c, npsn: NPSN });
  assert.equal(r.ok, true, JSON.stringify(r)); assert.match(r.id, /^[0-9a-f]{32}$/);
  const id = r.id;
  r = t.panggil({ aksi: 'ajukanSerah', sesi: c, npsn: NPSN });
  assert.equal(r.id, id); assert.equal(r.sudah, true);
  assert.equal(t.panggil({ aksi: 'ajukanSerah', sesi: d, npsn: NPSN }).ok, true);
  // pemohon melihat pengajuannya
  r = t.panggil({ aksi: 'daftarSekolah', sesi: c });
  assert.deepEqual(r.pengajuan.map((x) => [x.npsn, x.nama, x.status]), [[NPSN, 'SD NEGERI CONTOH', 'menunggu']]);
  assert.equal(r.sekolah.length, 0);
  // Kendali: ringkas memuat pengajuan menunggu beserta rincian
  r = K('ringkas');
  assert.equal(r.pengajuan.length, 2);
  assert.equal(r.pengajuan[0].email, B); assert.equal(r.pengajuan[0].pemilik, KS); assert.equal(r.pengajuan[0].nama, 'SD NEGERI CONTOH');
  assert.deepEqual(r.pengajuan[0].anggota, [{ email: KS, peran: 'pemilik' }]);
  // ACC
  r = K('accPengajuan', { id });
  assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(r.baru, B); assert.equal(r.lama, KS);
  r = t.panggil({ aksi: 'daftarSekolah', sesi: c });
  assert.deepEqual(r.sekolah.map((x) => [x.npsn, x.peran]), [[NPSN, 'pemilik']]);
  assert.equal(r.pengajuan.length, 0);
  assert.deepEqual(t.panggil({ aksi: 'daftarSekolah', sesi: a }).sekolah.map((x) => x.peran), ['pembaca']);
  // pengajuan lain untuk sekolah yang sama ikut dibatalkan; ACC ulang ditolak
  assert.equal(K('ringkas').pengajuan.length, 0);
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: d }).pengajuan.length, 0);
  r = K('accPengajuan', { id }); assert.equal(r.ok, false); assert.match(r.pesan, /sudah diputus/);
  assert.equal(K('accPengajuan', { id: 'x' }).ok, false);
  // tolak dengan alasan: terlihat pemohon
  const e = t.panggil({ aksi: 'ajukanSerah', sesi: a, npsn: NPSN }).id;
  r = K('tolakPengajuan', { id: e, alasan: 'SK belum dikirim.' });
  assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(r.email, KS);
  r = t.panggil({ aksi: 'daftarSekolah', sesi: a });
  assert.deepEqual(r.pengajuan.map((x) => [x.status, x.catatan]), [['tolak', 'SK belum dikirim.']]);
  t.p.waktu.maju(15 * HARI);
  assert.equal(t.panggil({ aksi: 'daftarSekolah', sesi: a }).pengajuan.length, 0, 'tolakan lama tidak tampil lagi');
  assert.ok(t.baris('Log').some((x) => x[1] === 'ADMIN' && x[2] === 'accPengajuan'));
  assert.ok(t.baris('Log').some((x) => x[1] === 'ADMIN' && x[2] === 'tolakPengajuan'));
});

test('Pengajuan serah terima: paling banyak 3 menunggu per email; hapus sekolah ikut menghapus pengajuannya', () => {
  const t = siap();
  t.p.props.setProperty('PIN_KENDALI', '24680');
  const a = t.masuk(KS), c = t.masuk(B);
  const N = ['11111111', '22222222', '33333333', '44444444'];
  N.forEach((n, i) => { if (i) t.p.waktu.maju(HARI); assert.equal(t.panggil({ aksi: 'tambahSekolah', sesi: a, npsn: n, nama: 'SD ' + n }).ok, true); });
  for (const n of N.slice(0, 3)) assert.equal(t.panggil({ aksi: 'ajukanSerah', sesi: c, npsn: n }).ok, true);
  const r = t.panggil({ aksi: 'ajukanSerah', sesi: c, npsn: N[3] });
  assert.equal(r.kode, 'TIDAK_BOLEH'); assert.match(r.pesan, /3 pengajuan/);
  assert.equal(t.panggil({ aksi: 'kendali', pin: '24680', op: 'hapusSekolah', npsn: N[0], konfirmasi: 'HAPUS' }).ok, true);
  assert.equal(t.baris('Pengajuan').length, 3, 'judul + 2 pengajuan');
});
