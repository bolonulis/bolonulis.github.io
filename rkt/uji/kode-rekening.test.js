const test = require('node:test');
const assert = require('node:assert');
const K = require('../kode-rekening.js');

test('daftar kode rekening BOS 2026: 112 kode unik, bentuk 5.x.xx.xx.xx.xxxx', () => {
  assert.strictEqual(K.DAFTAR.length, 112);
  assert.strictEqual(new Set(K.DAFTAR.map((d) => d[0])).size, 112);
  K.DAFTAR.forEach(([k, n]) => { assert.match(k, /^5\.[12]\.\d{2}\.\d{2}\.\d{2}\.\d{4}$/); assert.ok(n.length > 3); });
});
test('setiap kode yang disarankan aturan ada di daftar', () => {
  const src = require('fs').readFileSync(require.resolve('../kode-rekening.js'), 'utf8');
  [...src.matchAll(/\], '(5\.[\d.]+)'\]/g)].forEach((m) => assert.ok(K.nama(m[1]), m[1]));
});
test('tebakan kode rekening dari uraian umum', () => {
  const kasus = {
    'Honorarium narasumber lokakarya': '5.1.02.02.01.0003',
    'Konsumsi peserta lokakarya/komunitas belajar': '5.1.02.01.01.0052',
    'Snack rapat komite': '5.1.02.01.01.0052',
    'Penggandaan buku jurnal kebiasaan': '5.1.02.01.01.0024',
    'Media sosialisasi anti-perundungan (poster/spanduk)': '5.1.02.01.01.0024',
    'Buku bacaan berjenjang': '5.2.05.01.01.0001',
    'Paket alat peraga matematika': '5.2.02.08.03.0002',
    'Bahan praktik projek kokurikuler': '5.1.02.01.01.0005',
    'Tempat sampah terpilah': '5.1.02.01.01.0030',
    'Bahan pemeliharaan ringan': '5.1.02.01.01.0001',
    'Transport guru ke KKG': '5.1.02.04.01.0003',
    'Honor guru ekstrakurikuler': '5.1.02.02.01.0013',
  };
  for (const [u, k] of Object.entries(kasus)) assert.strictEqual(K.tebak(u), k, u);
});
test('uraian tak jelas tidak ditebak', () => {
  ['', 'ab', 'Kegiatan lain-lain', 'Catatan perkembangan', 'Pendampingan'].forEach((u) => assert.strictEqual(K.tebak(u), '', u));
});
