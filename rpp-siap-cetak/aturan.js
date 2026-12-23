// DIBANGUN OTOMATIS oleh bangun.js dari inti/struktur-sd.js + inti/jadwal-kelas.js. Jangan diubah langsung.
var AturanJP = (function () {
var mods = {};
function def(n, f) { var m = { exports: {} }; f(m); mods[n] = m.exports; }
def("struktur-sd", function (module) {
// Struktur Kurikulum SD menurut Permendikdasmen No. 13 Tahun 2025
// (perubahan atas Permendikbudristek No. 12 Tahun 2024), Lampiran B, Tabel 1-5.
// PEGANGAN UTAMA (keputusan pemilik 20 Des 2026). Salinan PDF: ../sumber/Permendikdasmen-13-2025.pdf
// Angka "tahun" disalin dari tabel dan dicocokkan dengan gambar halaman aslinya (hlm. -9- s.d. -15-).
// Angka "minggu" = tahun / jumlah minggu asumsi tabel (hitungan, semuanya bulat).
// Mulok dan KKA ditulis per minggu di keterangan tabel itu sendiri.
'use strict';

var KELAS = {
  1: { minggu: 36, tabel: 'Tabel 1', kokTahun: 216 },
  2: { minggu: 36, tabel: 'Tabel 2', kokTahun: 216 },
  3: { minggu: 36, tabel: 'Tabel 3 (III-IV)', kokTahun: 252 },
  4: { minggu: 36, tabel: 'Tabel 3 (III-IV)', kokTahun: 252 },
  5: { minggu: 36, tabel: 'Tabel 4', kokTahun: 252 },
  6: { minggu: 32, tabel: 'Tabel 5', kokTahun: 224 }
};

// JP intrakurikuler per TAHUN, persis tabel. null = tidak ada di kelas itu.
var MAPEL = [
  { kode: 'agama', nama: 'Pendidikan Agama dan Budi Pekerti', jenis: 'wajib', catatan: 'sesuai agama murid',
    tahun: { 1: 108, 2: 108, 3: 108, 4: 108, 5: 108, 6: 96 } },
  { kode: 'pp', nama: 'Pendidikan Pancasila', jenis: 'wajib',
    tahun: { 1: 144, 2: 144, 3: 144, 4: 144, 5: 144, 6: 128 } },
  { kode: 'bin', nama: 'Bahasa Indonesia', jenis: 'wajib',
    tahun: { 1: 252, 2: 288, 3: 216, 4: 216, 5: 216, 6: 192 } },
  { kode: 'mtk', nama: 'Matematika', jenis: 'wajib',
    tahun: { 1: 144, 2: 180, 3: 180, 4: 180, 5: 180, 6: 160 } },
  { kode: 'ipas', nama: 'Ilmu Pengetahuan Alam dan Sosial', jenis: 'wajib',
    tahun: { 1: null, 2: null, 3: 180, 4: 180, 5: 180, 6: 160 } },
  { kode: 'pjok', nama: 'Pendidikan Jasmani Olahraga dan Kesehatan', jenis: 'wajib',
    tahun: { 1: 108, 2: 108, 3: 108, 4: 108, 5: 108, 6: 96 } },
  { kode: 'seni', nama: 'Seni dan Budaya', jenis: 'wajib', catatan: 'pilih 1: Seni Musik, Seni Rupa, Seni Teater, atau Seni Tari',
    tahun: { 1: 108, 2: 108, 3: 108, 4: 108, 5: 108, 6: 96 } },
  { kode: 'bing', nama: 'Bahasa Inggris', jenis: 'wajib', tanpaKokurikuler: true,
    tahun: { 1: null, 2: null, 3: 72, 4: 72, 5: 72, 6: 64 } },
  { kode: 'kka', nama: 'Koding dan Kecerdasan Artifisial', jenis: 'pilihan', tanpaKokurikuler: true,
    catatan: 'mata pelajaran pilihan; dialokasikan 2 JP per minggu',
    tahun: { 1: null, 2: null, 3: null, 4: null, 5: 72, 6: 64 } }
];

// Muatan Lokal: "Paling banyak 2 (dua) JP per minggu" (keterangan tabel), per tahun 72 (kelas VI: 64).
var MULOK = { maksPerMinggu: 2,
  bentuk: ['seni budaya', 'prakarya', 'pendidikan jasmani, olahraga, dan kesehatan', 'bahasa', 'teknologi'],
  pelaksanaan: ['diintegrasikan ke mata pelajaran lain', 'diintegrasikan ke Kokurikuler', 'mata pelajaran yang berdiri sendiri'] };

// Pasal 16 ayat (2) dan Pasal 19.
var KOKURIKULER = {
  bentuk: ['Pembelajaran kolaboratif lintas disiplin ilmu', 'Gerakan 7 Kebiasaan Anak Indonesia Hebat', 'Cara lainnya'],
  bebanBelajar: 'dirumuskan dalam bentuk alokasi waktu 1 (satu) tahun ajaran (Pasal 19)'
};

function perMinggu(kelas, jpTahun) { return jpTahun == null ? null : jpTahun / KELAS[kelas].minggu; }

// Daftar mapel untuk satu kelas: [{kode,nama,jenis,jpTahun,jpMinggu,catatan}]
function mapelKelas(kelas) {
  kelas = Number(kelas);
  if (!KELAS[kelas]) throw new Error('Kelas harus 1 sampai 6');
  return MAPEL.filter(function (m) { return m.tahun[kelas] != null; }).map(function (m) {
    return { kode: m.kode, nama: m.nama, jenis: m.jenis, catatan: m.catatan || '',
      jpTahun: m.tahun[kelas], jpMinggu: perMinggu(kelas, m.tahun[kelas]) };
  });
}

function kokurikulerKelas(kelas) {
  var k = KELAS[Number(kelas)];
  return { jpTahun: k.kokTahun, jpMingguSetara: k.kokTahun / k.minggu };
}

module.exports = { KELAS: KELAS, MAPEL: MAPEL, MULOK: MULOK, KOKURIKULER: KOKURIKULER,
  mapelKelas: mapelKelas, kokurikulerKelas: kokurikulerKelas, perMinggu: perMinggu,
  sumber: 'Permendikdasmen No. 13 Tahun 2025, Lampiran B, Tabel 1-5' };

});
def("jadwal-kelas", function (module) {
// Pemeriksaan jadwal satu kelas menurut Permendikdasmen 13/2025 (lihat ATURAN-JP-PERMEN13.md).
// Dipakai di tiga tempat dengan kode yang sama: formulir (peramban), server Apps Script, dan uji Node.
// Keputusan pemilik 20 Des 2026:
//  - jadwal yang JP-nya tidak sama dengan aturan DITOLAK (bukan sekadar peringatan);
//  - jadwal diisi sebagai KISI: Senin-Sabtu ke samping, jam ke-1 s.d. ke-10 ke bawah (tanpa baris istirahat),
//    supaya jam ke- setiap pelajaran tercatat (dipakai Jurnal Mengajar Harian dari jam pertama sampai terakhir).
//
// jk (jadwal kelas) = {
//   kelas: 1..6, seni: 'Seni Rupa', kka: true|false,
//   mulok: [{ nama: 'Bahasa Jawa', jp: 1|2 }],          // kode di kisi: 'mulok1', 'mulok2'
//   kokurikuler: { bentuk: ['...'], jp },                // kode di kisi: 'kok'
//   tambahan: [{ nama: 'Tahfiz', jp: 2 }],               // di luar Permendikdasmen; kode di kisi: 'tambah1'..; TP diisi guru
//   kisi: { '1': ['pp','pp','bin',...], ..., '6': [...] } // hari 1=Senin; isi per jam ke-1..10; '' = kosong
// }
'use strict';
module.exports = function (S) {
  var HARI = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var SENI = ['Seni Musik', 'Seni Rupa', 'Seni Teater', 'Seni Tari'];
  var MAKS_MULOK = 2, MAKS_JP_KOK = 10, JAM = 10, MAKS_TAMBAHAN = 5, MAKS_JP_TAMBAHAN = 10;
  // Keputusan pemilik 20 Des 2026: mapel/kegiatan di luar Permendikdasmen tetap difasilitasi, dengan pemberitahuan bahwa TP-nya diisi manual oleh guru.
  var CATATAN_TAMBAHAN = 'Di luar Permendikdasmen No. 13 Tahun 2025. Tujuan Pembelajaran (TP) mapel/kegiatan ini diisi manual oleh guru.';
  var bulat = function (x) { var n = Number(x); return Number.isInteger(n) ? n : NaN; };

  /** Mapel yang wajib ada di jadwal kelas ini (KKA hanya bila sekolah mengadakannya). */
  function daftarMapel(kelas, kka) {
    return S.mapelKelas(kelas).filter(function (m) { return m.kode !== 'kka' || kka; });
  }

  /** Semua isian kisi untuk kelas ini: [{ kode, nama, singkat, jp }] (jp = yang harus terisi seminggu). */
  function isianKisi(jk) {
    var kelas = bulat(jk && jk.kelas), out = [];
    if (!S.KELAS[kelas]) return out;
    daftarMapel(kelas, jk.kka === true).forEach(function (m) {
      out.push({ kode: m.kode, nama: m.nama, jp: m.jpMinggu, jenis: 'mapel' });
    });
    (jk.mulok || []).forEach(function (x, i) {
      var nama = String((x && x.nama) || '').trim();
      out.push({ kode: 'mulok' + (i + 1), nama: nama || ('Muatan Lokal ' + (i + 1)), jp: bulat(x && x.jp), jenis: 'mulok' });
    });
    if (jk.kokurikuler) out.push({ kode: 'kok', nama: 'Kokurikuler', jp: bulat(jk.kokurikuler.jp), jenis: 'kok' });
    (jk.tambahan || []).forEach(function (x, i) {
      var nama = String((x && x.nama) || '').trim();
      out.push({ kode: 'tambah' + (i + 1), nama: nama || ('Mapel/kegiatan lain ' + (i + 1)), jp: bulat(x && x.jp), jenis: 'tambahan' });
    });
    return out;
  }

  function rentang(a, b) { return a === b ? String(a) : a + '–' + b; }

  /** Pertemuan dari kisi: { kode: [{ hari, jp, jamKe: '3–5', mulai, akhir }] } dan daftar jam terpisah. */
  function pertemuanKisi(jk) {
    var per = {}, terpisah = [];
    var kisi = (jk && jk.kisi) || {};
    for (var h = 1; h <= 6; h++) {
      var kol = kisi[h] || kisi[String(h)] || [], j = 0;
      var sudah = {};
      while (j < kol.length) {
        var k = kol[j];
        if (!k) { j++; continue; }
        var a = j;
        while (j + 1 < kol.length && kol[j + 1] === k) j++;
        if (sudah[k]) terpisah.push({ kode: k, hari: h });
        sudah[k] = true;
        (per[k] = per[k] || []).push({ hari: h, jp: j - a + 1, mulai: a + 1, akhir: j + 1, jamKe: rentang(a + 1, j + 1) });
        j++;
      }
    }
    return { per: per, terpisah: terpisah };
  }

  /** Daftar masalah (kosong = jadwal sesuai aturan). */
  function periksa(jk, hariSekolah) {
    var m = [];
    jk = jk || {};
    var kelas = bulat(jk.kelas);
    hariSekolah = bulat(hariSekolah);
    if (!S.KELAS[kelas]) return ['Pilih kelas I sampai VI.'];
    if (hariSekolah !== 5 && hariSekolah !== 6) return ['Pilih 5 atau 6 hari sekolah.'];
    if (kelas >= 5 && jk.kka !== true && jk.kka !== false) m.push('Koding dan Kecerdasan Artifisial: pilih diadakan atau tidak.');
    if (SENI.indexOf(jk.seni) < 0) m.push('Seni dan Budaya: pilih jenis seni yang diajarkan.');

    var mulok = jk.mulok || [], totalMulok = 0;
    if (!Array.isArray(mulok) || mulok.length > MAKS_MULOK) { m.push('Muatan Lokal paling banyak ' + MAKS_MULOK + '.'); mulok = []; }
    mulok.forEach(function (x, i) {
      var nama = String((x && x.nama) || '').trim(), jp = bulat(x && x.jp);
      if (!nama) m.push('Muatan Lokal ' + (i + 1) + ': nama mulok belum diisi.');
      if (!(jp >= 1)) m.push('Muatan Lokal ' + (i + 1) + ': JP seminggu belum dipilih.'); else totalMulok += jp;
    });
    if (totalMulok > S.MULOK.maksPerMinggu) m.push('Muatan Lokal: jumlahnya ' + totalMulok + ' JP seminggu. Menurut Permendikdasmen 13/2025 paling banyak ' + S.MULOK.maksPerMinggu + ' JP seminggu.');

    var kok = jk.kokurikuler || {};
    var bentuk = (kok.bentuk || []).filter(function (b) { return S.KOKURIKULER.bentuk.indexOf(b) >= 0; });
    if (!bentuk.length) m.push('Kokurikuler: pilih bentuk pelaksanaannya.');
    var jpKok = bulat(kok.jp);
    if (!(jpKok >= 1 && jpKok <= MAKS_JP_KOK)) m.push('Kokurikuler: pilih jumlah JP seminggu.');

    var tambahan = jk.tambahan || [];
    if (!Array.isArray(tambahan) || tambahan.length > MAKS_TAMBAHAN) { m.push('Mapel/kegiatan lain paling banyak ' + MAKS_TAMBAHAN + '.'); }
    else tambahan.forEach(function (x, i) {
      var nama = String((x && x.nama) || '').trim(), jp = bulat(x && x.jp);
      if (!nama) m.push('Mapel/kegiatan lain ' + (i + 1) + ': nama belum diisi.');
      if (!(jp >= 1 && jp <= MAKS_JP_TAMBAHAN)) m.push('Mapel/kegiatan lain ' + (i + 1) + (nama ? ' (' + nama + ')' : '') + ': JP seminggu belum dipilih.');
    });

    // Kisi: bentuk, hari, dan isian yang sah.
    var kisi = jk.kisi;
    if (!kisi || typeof kisi !== 'object') { m.push('Jadwal pelajaran (kotak jam) belum diisi.'); return m; }
    var isian = isianKisi(jk), sah = {};
    isian.forEach(function (x) { sah[x.kode] = x; });
    var adaSabtu = false, asing = false;
    Object.keys(kisi).forEach(function (h) {
      var kol = kisi[h];
      if (!/^[1-6]$/.test(h) || !Array.isArray(kol) || kol.length > JAM) { asing = true; return; }
      kol.forEach(function (k) {
        if (!k) return;
        if (!sah[k]) asing = true;
        if (Number(h) > hariSekolah) adaSabtu = true;
      });
    });
    if (asing) m.push('Ada kotak jadwal yang isinya tidak dikenal. Pilih ulang mata pelajarannya.');
    if (adaSabtu) m.push('Ada pelajaran di hari Sabtu, padahal sekolah 5 hari.');

    var pk = pertemuanKisi(jk);
    pk.terpisah.forEach(function (t) {
      m.push((sah[t.kode] ? sah[t.kode].nama : t.kode) + ': hari ' + HARI[t.hari] + ' terpisah di dua tempat. Jadikan jam yang berurutan.');
    });
    isian.forEach(function (x) {
      if (!(x.jp >= 1)) return; // sudah dilaporkan di atas
      var t = (pk.per[x.kode] || []).reduce(function (a, p) { return a + p.jp; }, 0);
      if (!t) m.push(x.nama + ': belum ada di jadwal (seharusnya ' + x.jp + ' JP seminggu).');
      else if (t !== x.jp) m.push(x.nama + ': jadwal berisi ' + t + ' JP seminggu, seharusnya ' + x.jp + ' JP.');
    });
    return m;
  }

  /** Jadwal satu mapel untuk pencetak paket: [{ hari, jp, jamKe }], urut hari. */
  function jadwalMapel(jk, kode) {
    return ((pertemuanKisi(jk).per[kode]) || []).map(function (p) { return { hari: p.hari, jp: p.jp, jamKe: p.jamKe }; });
  }

  /** Pola pertemuan paket (pemilik 23 Des 2026: pesanan harus pasti bisa dibuat). Isi paket memuat pertemuan 2 atau 3 JP dengan jumlah hari tetap
   *  (6 JP = 3 hari, 7 JP = 3 hari, 8 JP = 4 hari). Jadwal 3 + 3 JP kurang hari, jadi ditolak sejak formulir. */
  function masalahPola(jk, kode) {
    var t = jadwalMapel(jk, kode), jp = t.reduce(function (a, p) { return a + p.jp; }, 0), m = [], perlu = Math.floor(jp / 2);
    t.forEach(function (j) { if (j.jp !== 2 && j.jp !== 3) m.push('untuk paket ini setiap pertemuan harus 2 atau 3 JP (hari ' + HARI[j.hari] + ' ' + j.jp + ' JP).'); });
    if (!m.length && t.length && t.length !== perlu) m.push('untuk paket ini ' + jp + ' JP seminggu harus dibagi dalam ' + perlu + ' hari (sekarang ' + t.length + ' hari).');
    return m;
  }

  /** Rekap per hari: [{ hari, nama, jp }] untuk hari 1..hariSekolah. */
  function rekapHari(jk, hariSekolah) {
    var out = [], kisi = (jk && jk.kisi) || {};
    for (var h = 1; h <= hariSekolah; h++) {
      var kol = kisi[h] || kisi[String(h)] || [];
      out.push({ hari: h, nama: HARI[h], jp: kol.filter(Boolean).length });
    }
    return out;
  }

  return { HARI: HARI, SENI: SENI, MAKS_MULOK: MAKS_MULOK, MAKS_TAMBAHAN: MAKS_TAMBAHAN, MAKS_JP_TAMBAHAN: MAKS_JP_TAMBAHAN, CATATAN_TAMBAHAN: CATATAN_TAMBAHAN, MAKS_JP_KOK: MAKS_JP_KOK, JAM: JAM, struktur: S,
    daftarMapel: daftarMapel, isianKisi: isianKisi, pertemuanKisi: pertemuanKisi, periksa: periksa, jadwalMapel: jadwalMapel, masalahPola: masalahPola, rekapHari: rekapHari };
};

});
return mods["jadwal-kelas"](mods["struktur-sd"]);
})();
