// Uji survei warga sekolah: server (Inti.gs + Code.gs di palsu-gas) dan kecocokan butir dengan rkt/isi/butir.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { buatServerPalsu } = require('./server-palsu');
const { muatGas } = require('./muat-gas');
const BUTIR = require('../isi/butir.js');

const NPSN = '20311111';
const TA = '2026/2027';

function siap() {
  const s = buatServerPalsu();
  s.palsu.waktu.geser = Date.UTC(2026, 11, 10, 3) - Date.now();
  const panggil = (b) => s.layani(JSON.stringify(b));
  const masuk = (email) => { const r = panggil({ aksi: 'masuk', idToken: 'palsu:' + email }); assert.equal(r.ok, true, JSON.stringify(r)); assert.equal(panggil({ aksi: 'setujuPrivasi', sesi: r.sesi }).ok, true); return r.sesi; };
  const ks = masuk('ks@contoh.sch.id');
  assert.equal(panggil({ aksi: 'tambahSekolah', sesi: ks, npsn: NPSN, nama: 'SD NEGERI CONTOH' }).ok, true);
  return { s, panggil, masuk, ks };
}
const jawabLengkap = (peran, nilai) => Object.fromEntries(BUTIR.BUTIR[peran].butir.map((b) => [b.k, nilai]));
let idke = 0; const idBaru = () => 'uji' + String(++idke).padStart(12, '0');

test('butir di butir.js sama dengan SURVEI di Inti.gs', () => {
  const g = muatGas(['rkt/server/Inti.gs'], {});
  for (const p of ['murid', 'ortu', 'guru']) {
    const d = BUTIR.BUTIR[p], sv = g.SURVEI[p];
    assert.deepEqual(d.butir.map((b) => b.k), Array.from(sv.butir), p);
    assert.equal(d.pilihan.length, sv.skala, p);
    assert.deepEqual(d.butir.filter((b) => b.balik).map((b) => b.k).sort(), Object.keys(sv.balik).sort(), p);
    assert.equal(!!d.saran, sv.saran, p);
    for (const b of d.butir) { assert.ok(b.t && b.c, 'setiap butir punya kalimat dan contoh: ' + b.k); for (const o of d.pilihan) assert.equal(BUTIR.baik(p, b, o.v), g.surveiBaik(p, b.k, o.v), b.k + ' ' + o.v); }
  }
  assert.ok(BUTIR.BUTIR.murid.butir.some((b) => b.k === 'M11' && /mencubit/.test(b.c)), 'M11 hukuman fisik tersedia dengan contoh');
});

test('buat survei: kode 6 huruf, masa bawaan 7 hari, dipakai ulang sampai dibuat baru', () => {
  const { panggil, ks } = siap();
  const r = panggil({ aksi: 'surveiBuat', sesi: ks, npsn: NPSN, ta: TA });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.match(r.survei.kode, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.equal(r.survei.status, 'buka');
  assert.ok(Math.abs(Date.parse(r.survei.sampai) - Date.UTC(2026, 11, 10, 3) - 7 * 24 * 3600 * 1000) < 5000);
  assert.equal(panggil({ aksi: 'surveiBuat', sesi: ks, npsn: NPSN, ta: TA }).survei.kode, r.survei.kode);
  const baru = panggil({ aksi: 'surveiBuat', sesi: ks, npsn: NPSN, ta: TA, baru: true });
  assert.notEqual(baru.survei.kode, r.survei.kode);
  const lama = panggil({ aksi: 'surveiInfo', kode: r.survei.kode });
  assert.equal(lama.buka, false, 'tautan lama mati setelah tautan baru dibuat');
  const info = panggil({ aksi: 'surveiInfo', kode: baru.survei.kode });
  assert.equal(info.ok, true); assert.equal(info.nama, 'SD NEGERI CONTOH'); assert.equal(info.buka, true);
});

test('hanya pemilik/penyusun yang boleh membuat; pembaca dan orang luar ditolak', () => {
  const { panggil, masuk } = siap();
  const luar = masuk('luar@contoh.id');
  assert.equal(panggil({ aksi: 'surveiBuat', sesi: luar, npsn: NPSN, ta: TA }).kode, 'TIDAK_BOLEH');
  assert.equal(panggil({ aksi: 'surveiRekap', sesi: luar, npsn: NPSN, ta: TA }).kode, 'TIDAK_BOLEH');
  assert.equal(panggil({ aksi: 'surveiBuat', npsn: NPSN, ta: TA }).ok, false, 'tanpa sesi ditolak');
});

test('kirim: tautan tak dikenal, isian tidak sah, dan survei tertutup ditolak', () => {
  const { panggil, ks } = siap();
  const kode = panggil({ aksi: 'surveiBuat', sesi: ks, npsn: NPSN, ta: TA }).survei.kode;
  assert.equal(panggil({ aksi: 'surveiInfo', kode: 'ZZZZZ9' }).kode, 'TIDAK_ADA');
  assert.equal(panggil({ aksi: 'surveiInfo', kode: '12345678' }).kode, 'TIDAK_ADA');
  assert.equal(panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'kepala', jawab: {} }).kode, 'TIDAK_VALID');
  assert.equal(panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'murid', jawab: { M1: 3 } }).kode, 'TIDAK_VALID', 'belum lengkap');
  assert.equal(panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'murid', jawab: Object.assign(jawabLengkap('murid', 3), { M1: 4 }) }).kode, 'TIDAK_VALID', 'di luar skala');
  assert.equal(panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'murid', jawab: Object.assign(jawabLengkap('murid', 3), { X9: 1 }) }).kode, 'TIDAK_VALID', 'butir asing');
  assert.equal(panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'murid', kelas: '2', jawab: jawabLengkap('murid', 3) }).kode, 'TIDAK_VALID', 'murid kelas 2');
  assert.equal(panggil({ aksi: 'surveiKirim', kode, peran: 'murid', jawab: jawabLengkap('murid', 3) }).kode, 'TIDAK_VALID', 'tanpa id');
  assert.equal(panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'murid', kelas: '5', jawab: jawabLengkap('murid', 3) }).ok, true);
  assert.equal(panggil({ aksi: 'surveiTutup', sesi: ks, npsn: NPSN, ta: TA }).survei.status, 'tutup');
  assert.equal(panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'murid', jawab: jawabLengkap('murid', 3) }).kode, 'DITUTUP');
});

test('kirim ulang dengan id yang sama tidak tercatat dua kali; masa habis menutup survei', () => {
  const { s, panggil, ks } = siap();
  const kode = panggil({ aksi: 'surveiBuat', sesi: ks, npsn: NPSN, ta: TA, hari: 1 }).survei.kode;
  const id = idBaru();
  assert.equal(panggil({ aksi: 'surveiKirim', kode, id, peran: 'guru', jawab: jawabLengkap('guru', 2) }).ok, true);
  assert.equal(panggil({ aksi: 'surveiKirim', kode, id, peran: 'guru', jawab: jawabLengkap('guru', 2) }).sudah, true);
  assert.equal(s.baris('Survei').length, 2, 'judul + 1 isian');
  s.maju(25 * 3600 * 1000);
  assert.equal(panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'guru', jawab: jawabLengkap('guru', 2) }).kode, 'DITUTUP');
});

test('tidak ada data pribadi yang tersimpan; saran murid diabaikan, saran orang tua dipotong 300 huruf', () => {
  const { s, panggil, ks } = siap();
  const kode = panggil({ aksi: 'surveiBuat', sesi: ks, npsn: NPSN, ta: TA }).survei.kode;
  panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'murid', jawab: jawabLengkap('murid', 2), saran: 'nama saya Budi', nama: 'Budi', nisn: '0123456789' });
  panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'ortu', jawab: jawabLengkap('ortu', 4), saran: 'x'.repeat(500), hp: '0812' });
  const isi = JSON.stringify(s.baris('Survei'));
  assert.doesNotMatch(isi, /Budi|0123456789|0812/);
  const ortu = s.baris('Survei')[2];
  assert.equal(ortu[7].length, 300);
  assert.deepEqual(s.baris('Survei')[0], ['waktu', 'kode', 'npsn', 'ta', 'peran', 'kelas', 'jawab', 'saran']);
});

test('rekap: ambang 5 pengisi, persentase baik dengan butir dibalik', () => {
  const { panggil, ks } = siap();
  const kode = panggil({ aksi: 'surveiBuat', sesi: ks, npsn: NPSN, ta: TA }).survei.kode;
  for (let i = 0; i < 4; i++) panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'murid', kelas: '5', jawab: jawabLengkap('murid', 3) });
  let r = panggil({ aksi: 'surveiRekap', sesi: ks, npsn: NPSN, ta: TA });
  assert.equal(r.rekap.murid.n, 4); assert.equal(r.rekap.murid.tampil, false); assert.deepEqual(r.rekap.murid.butir, {});
  // murid ke-5 menjawab "Jarang" semua: M2 dan M11 (dibalik) menjadi baik untuk murid ini saja
  panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'murid', kelas: '6', jawab: jawabLengkap('murid', 1) });
  r = panggil({ aksi: 'surveiRekap', sesi: ks, npsn: NPSN, ta: TA });
  assert.equal(r.rekap.murid.tampil, true);
  assert.equal(r.rekap.murid.butir.M1.persen, 80);
  assert.equal(r.rekap.murid.butir.M2.persen, 20, 'dibalik: hanya yang menjawab Jarang yang baik');
  assert.deepEqual(r.rekap.murid.butir.M1.sebaran, [1, 0, 4]);
  assert.deepEqual(r.rekap.murid.kelas, { 5: 4, 6: 1 });
  assert.equal(r.rekap.ortu.n, 0); assert.equal(r.survei.kode, kode);
});

test('rekap orang tua: Setuju dan Sangat setuju dihitung baik; saran tampil hanya bila >= 5', () => {
  const { panggil, ks } = siap();
  const kode = panggil({ aksi: 'surveiBuat', sesi: ks, npsn: NPSN, ta: TA }).survei.kode;
  [4, 3, 2, 1].forEach((v, i) => panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'ortu', jawab: jawabLengkap('ortu', v), saran: 'saran ' + i }));
  assert.deepEqual(panggil({ aksi: 'surveiRekap', sesi: ks, npsn: NPSN, ta: TA }).rekap.ortu.saran, []);
  panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'ortu', jawab: jawabLengkap('ortu', 3) });
  const r = panggil({ aksi: 'surveiRekap', sesi: ks, npsn: NPSN, ta: TA }).rekap.ortu;
  assert.equal(r.butir.O1.persen, 60);
  assert.equal(r.saran.length, 4);
});

test('jawaban mentah dihapus 24 bulan setelah survei berakhir', () => {
  const { s, panggil, masuk, ks: ks0 } = siap();
  const kode = panggil({ aksi: 'surveiBuat', sesi: ks0, npsn: NPSN, ta: TA }).survei.kode;
  panggil({ aksi: 'surveiKirim', kode, id: idBaru(), peran: 'guru', jawab: jawabLengkap('guru', 3) });
  s.maju(740 * 24 * 3600 * 1000);
  const ks = masuk('ks@contoh.sch.id');
  s.g.periksaNpsnTa_ = () => {};   // TA lama di luar rentang tahun berjalan: lewati agar bisa menguji pembersihan
  const rb = panggil({ aksi: 'surveiBuat', sesi: ks, npsn: NPSN, ta: TA, baru: true }); assert.equal(rb.ok, true, JSON.stringify(rb));
  assert.equal(s.baris('Survei').length, 1, 'hanya baris judul yang tersisa');
});

test('server lama (sudah punya FOLDER_ID, belum ada lembar survei) menyiapkan lembar baru sendiri', () => {
  const s = buatServerPalsu();
  const p = s.palsu;
  // tiruan server lama: lembar survei belum ada, SKEMA_VERSI belum tercatat
  delete p.lembar.SurveiKode; delete p.lembar.Survei; delete p.lembar.Pengajuan;
  p.props.deleteProperty ? p.props.deleteProperty('SKEMA_VERSI') : p.props.setProperty('SKEMA_VERSI', '');
  assert.ok(p.props.getProperty('FOLDER_ID'));
  const r = s.layani(JSON.stringify({ aksi: 'surveiInfo', kode: 'ABCDEF' }));
  assert.equal(r.kode, 'TIDAK_ADA', JSON.stringify(r));
  assert.ok(p.lembar.SurveiKode && p.lembar.Survei, 'lembar survei dibuat');
  assert.ok(p.lembar.Pengajuan, 'lembar Pengajuan dibuat');
  assert.equal(p.props.getProperty('SKEMA_VERSI'), '3');
});
