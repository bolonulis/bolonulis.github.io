// Uji pencocokan kode kegiatan ARKAS: node --test rkt/uji/kode-arkas.test.js
const test = require('node:test');
const assert = require('node:assert');
const K = require('../kode-arkas.js');

test('daftar kode 2026 lengkap dan unik', () => {
  assert.strictEqual(K.DAFTAR.length, 143);
  assert.strictEqual(new Set(K.DAFTAR.map((d) => d[0])).size, 143);
  K.DAFTAR.forEach(([k]) => assert.match(k, /^\d\d\.\d\d\.\d\d\.$/));
});

test('nama padanan Rapor yang sama persis atau beda istilah mendapat kode', () => {
  const kasus = {
    'Pengembangan kegiatan literasi dan numerasi': '03.03.02.',
    'Program pembinaan kemuridan dan kepemimpinan murid': '03.03.08.',
    'Kegiatan pemberdayaan perpustakaan terutama untuk pengembangan minat baca murid': '02.02.01.',
    'Peningkatan kompetensi pendidik untuk memperkuat literasi': '04.06.14.',
    'Peningkatan Kompetensi Pendidik untuk pembelajaran berorientasi pada murid': '04.06.25.',
    'Peningkatan Kompetensi Guru untuk memahami konten pembelajaran dan cara mengajarkannyakannya': '04.06.22.',
    'Peningkatan kompetensi pendidik untuk memahami sikap inklusif, toleran, dan kesetaraan gender (termasuk pendidikan inklusif/disabilitas)': '04.06.46.',
  };
  for (const [nama, kode] of Object.entries(kasus)) assert.strictEqual((K.cari(nama) || {}).kode, kode, nama);
});

test('nama tanpa padanan jelas tidak ditebak', () => {
  for (const nama of ['Pelaksanaan refleksi pembelajaran', 'Penyediaan buku nonteks', 'Peningkatan kompetensi pendidik untuk memahami karakteristik dan cara belajar murid', 'Pelaksanaan kegiatan kelompok belajar di satuan pendidikan', '', 'buku'])
    assert.strictEqual(K.cari(nama), null, nama);
  // judul umum "Peningkatan Kompetensi Guru" tidak boleh menyerap judul yang lebih rinci
  assert.notStrictEqual((K.cari('Peningkatan kompetensi pendidik untuk memahami karakteristik dan cara belajar murid') || {}).kode, '04.06.05.');
});
