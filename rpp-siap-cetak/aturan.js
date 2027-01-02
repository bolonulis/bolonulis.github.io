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
//   hanya: 'agama',                                     // pesanan guru Pendidikan Agama: kisi hanya berisi jam pelajaran agama
//   Guru agama mengajar beberapa kelas (pemilik 25 Des 2026: pilihan semua kelas dan beberapa kelas): kelas: [1, 2, ...],
//   murid: { 1: 28, ... }, kode di kisi: 'agama1'..'agama6'. untukKelas(jk, k) mengubahnya menjadi jadwal satu kelas (kode 'agama').
//   Guru PJOK (kelas I–VI) dan Guru Bahasa Inggris (kelas III–VI), 27 Des 2026: susunannya sama, hanya: 'pjok' / 'bing', kode 'pjok1', 'bing3', dst.
//   kisi: { '1': ['pp','pp','bin',...], ..., '6': [...] } // hari 1=Senin; isi per jam ke-1..10; '' = kosong
// }
'use strict';
module.exports = function (S) {
  var AGAMA = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Khonghucu', 'Kepercayaan'];
  var HARI = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var SENI = ['Seni Musik', 'Seni Rupa', 'Seni Teater', 'Seni Tari'];
  /** Dua seni dalam setahun, satu seni setiap semester (pemilik 23 dan 29 Des 2026). Kunci = awalan kode paketnya; urut = [semester 1, semester 2]. */
  var SENI_GANTIAN = { srm: { nama: 'Semester 1 Seni Rupa, semester 2 Seni Musik', urut: ['Seni Rupa', 'Seni Musik'] },
    smr: { nama: 'Semester 1 Seni Musik, semester 2 Seni Rupa', urut: ['Seni Musik', 'Seni Rupa'] },
    // Setiap semester kedua seni diajarkan, tidak bersamaan (pemilik 31 Des 2026).
    spm: { nama: 'Setiap semester Seni Rupa, lalu Seni Musik', urut: ['Seni Rupa', 'Seni Musik'], paruh: true } };
  function kodeGantian(seni) { return Object.keys(SENI_GANTIAN).filter(function (k) { return SENI_GANTIAN[k].nama === seni; })[0] || ''; }
  /** Nama seni pada semester itu; tanpa smt: "Seni Rupa/Musik" untuk Jadwal yang berlaku setahun. */
  function seniSemester(seni, smt) { var g = SENI_GANTIAN[kodeGantian(seni)]; return !g ? seni : smt && !g.paruh ? g.urut[smt - 1] : g.urut[0] + '/' + g.urut[1].replace('Seni ', ''); }
  var MAKS_MULOK = 2, MAKS_JP_KOK = 10, JAM = 10, MAKS_TAMBAHAN = 10, MAKS_JP_TAMBAHAN = 10;
  // MAKS_TAMBAHAN 10 (pemilik 28 Des 2026): SD swasta dengan 7 mulok atau lebih; mulok selebihnya ditulis sebagai mapel khas sekolah.
  // Keputusan pemilik 20 Des 2026: mapel/kegiatan di luar Permendikdasmen tetap difasilitasi, dengan pemberitahuan bahwa TP-nya diisi manual oleh guru.
  var CATATAN_TAMBAHAN = 'Di luar Permendikdasmen No. 13 Tahun 2025. Tujuan Pembelajaran (TP) mapel/kegiatan ini diisi manual oleh guru.';
  var bulat = function (x) { var n = Number(x); return Number.isInteger(n) ? n : NaN; };

  /** Mapel yang wajib ada di jadwal kelas ini (KKA hanya bila sekolah mengadakannya). */
  function daftarMapel(kelas, kka) {
    return S.mapelKelas(kelas).filter(function (m) { return m.kode !== 'kka' || kka; });
  }

  var ROMAWI = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  /** Guru mata pelajaran: mengajar satu mapel di beberapa kelas (agama 25 Des 2026; PJOK dan Bahasa Inggris 27 Des 2026). Kunci = struktur paketnya. */
  var GURU_MAPEL = {
    agama: { nama: 'Pendidikan Agama', kelas: [1, 2, 3, 4, 5, 6] },
    pjok: { nama: 'PJOK', panjang: 'Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)', jabatan: 'Guru PJOK', kelas: [1, 2, 3, 4, 5, 6] },
    bing: { nama: 'Bahasa Inggris', panjang: 'Bahasa Inggris', jabatan: 'Guru Bahasa Inggris', kelas: [3, 4, 5, 6] }
  };
  function guruMapel(jenis) { return Object.prototype.hasOwnProperty.call(GURU_MAPEL, String(jenis)); }
  function mapelSatu(hanya, k) { return S.mapelKelas(k).filter(function (m) { return m.kode === hanya; })[0]; }
  // Nama mapel sama persis dengan e-Rapor di Daftar Nilai Digital (apps-script/Rapor.gs namaMapelAgama_), pemilik 27 Des 2026.
  var KEPERCAYAAN = 'Pendidikan Kepercayaan terhadap Tuhan YME';
  /** Nama mapel di Jadwal dan Jurnal guru mapel. */
  function namaMapelGuru(jk, k) { return jk.hanya !== 'agama' ? GURU_MAPEL[jk.hanya].panjang : jk.agama ? (jk.agama === 'Kepercayaan' ? KEPERCAYAAN : 'Pendidikan Agama ' + jk.agama) + ' dan Budi Pekerti' : k ? mapelSatu('agama', k).nama : ''; }
  /** Nama pendek untuk nama berkas dan formulir: "Pendidikan Agama Islam", "Pendidikan Kepercayaan" (bukan agama, jadi tanpa kata "Agama"). */
  function namaAgama(agama) { return agama === 'Kepercayaan' ? 'Pendidikan Kepercayaan' : 'Pendidikan Agama ' + agama; }
  /** Jadwal guru mapel untuk beberapa kelas? */
  function banyakKelas(jk) { return !!jk && guruMapel(jk.hanya) && Array.isArray(jk.kelas); }
  /** Jadwal satu kelas dari jadwal mana pun; null bila kelas itu tidak ada di jadwal. */
  function untukKelas(jk, k) {
    k = Number(k);
    if (!banyakKelas(jk)) return jk && Number(jk.kelas) === k ? jk : null;
    if (jk.kelas.map(Number).indexOf(k) < 0) return null;
    var kisi = {};
    Object.keys(jk.kisi || {}).forEach(function (h) { kisi[h] = (jk.kisi[h] || []).map(function (x) { return x === jk.hanya + k ? jk.hanya : ''; }); });
    return { kelas: k, hanya: jk.hanya, kisi: kisi };
  }

  /** Semua isian kisi untuk kelas ini: [{ kode, nama, singkat, jp }] (jp = yang harus terisi seminggu). */
  function isianKisi(jk) {
    var kelas = bulat(jk && jk.kelas), out = [];
    if (banyakKelas(jk)) {
      return jk.kelas.filter(function (k) { return GURU_MAPEL[jk.hanya].kelas.indexOf(k) >= 0; }).map(function (k) {
        return { kode: jk.hanya + k, singkat: 'Kelas ' + ROMAWI[k], nama: (namaMapelGuru(jk) + ' Kelas ' + ROMAWI[k]).trim(), jp: mapelSatu(jk.hanya, k).jpMinggu, jenis: 'mapel' };
      });
    }
    if (!S.KELAS[kelas]) return out;
    // Guru mapel: hanya jam pelajarannya; jk.agama = nama agama untuk Jadwal dan Jurnal.
    if (guruMapel(jk.hanya)) {
      var satu = mapelSatu(jk.hanya, kelas);
      return satu ? [{ kode: jk.hanya, nama: namaMapelGuru(jk, kelas), jp: satu.jpMinggu, jenis: 'mapel' }] : [];
    }
    daftarMapel(kelas, jk.kka === true).forEach(function (m) {
      out.push({ kode: m.kode, nama: m.nama, jp: m.jpMinggu, jenis: 'mapel' });
    });
    (jk.mulok || []).forEach(function (x, i) {
      var nama = String((x && x.nama) || '').trim();
      out.push({ kode: 'mulok' + (i + 1), nama: nama || ('Muatan Lokal ' + (i + 1)), jp: bulat(x && x.jp), jenis: 'mulok' });
    });
    if (jk.kokurikuler) out.push({ kode: 'kok', nama: String(jk.kokurikuler.nama || 'Kokurikuler'), jp: bulat(jk.kokurikuler.jp), jenis: 'kok' });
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
        // Kokurikuler boleh terpisah dalam sehari (pemilik 1 Jan 2027), mis. sesudah PJOK lalu lagi di jam terakhir.
        if (sudah[k] && k !== 'kok') terpisah.push({ kode: k, hari: h });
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
    if (banyakKelas(jk)) {
      var kl = jk.kelas;
      if (!kl.length || kl.length > 6 || kl.some(function (k, i) { return GURU_MAPEL[jk.hanya].kelas.indexOf(k) < 0 || kl.indexOf(k) !== i; })) return ['Pilih kelas yang diajar.'];
      kl.forEach(function (k) { var n = bulat((jk.murid || {})[k]); if (!(n >= 1 && n <= 60)) m.push('Jumlah murid Kelas ' + ROMAWI[k] + ' harus 1–60.'); });
    } else if (!S.KELAS[kelas]) return ['Pilih kelas I sampai VI.'];
    if (hariSekolah !== 5 && hariSekolah !== 6) return ['Pilih 5 atau 6 hari sekolah.'];
    if (jk.hanya != null && !guruMapel(jk.hanya)) return ['Jenis jadwal tidak dikenal.'];
    if (jk.hanya == null) {
    if (kelas >= 5 && jk.kka !== true && jk.kka !== false) m.push('Koding dan Kecerdasan Artifisial: pilih diadakan atau tidak.');
    if (SENI.indexOf(jk.seni) < 0 && !kodeGantian(jk.seni)) m.push('Seni dan Budaya: pilih jenis seni yang diajarkan.');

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

    }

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

  /** Kode kisi Muatan Lokal Bahasa Jawa di sekolah ini: 'mulok1' atau 'mulok2' (paket Bahasa Jawa berstruktur 'jawa'); '' bila tidak ada. */
  function slotJawa(jk) {
    var l = (jk && jk.mulok) || [];
    for (var i = 0; i < l.length; i++) if (/\bjawa\b/i.test(String((l[i] && l[i].nama) || ''))) return 'mulok' + (i + 1);
    return '';
  }

  /** Jadwal satu mapel untuk pencetak paket: [{ hari, jp, jamKe }], urut hari. */
  function jadwalMapel(jk, kode) {
    if (kode === 'jawa') kode = slotJawa(jk);
    return ((pertemuanKisi(jk).per[kode]) || []).map(function (p) { return { hari: p.hari, jp: p.jp, jamKe: p.jamKe }; });
  }

  /** Pola pertemuan paket (pemilik 23 Des 2026: pesanan harus pasti bisa dibuat). Isi paket memuat pertemuan 2 atau 3 JP dengan jumlah hari tetap
   *  (7 JP = 3 hari, 5 JP = 2 hari). Khusus Bahasa Indonesia boleh 2, 3, atau 4 hari (28 Des 2026). */
  function masalahPola(jk, kode, kodePaket) {
    // Paket Seni hanya untuk jenis seni yang diajarkan (23 Des 2026): paket srupa-n menuntut pilihan Seni Rupa.
    if (/^srupa-/.test(kodePaket || '') && jk.seni !== 'Seni Rupa') return ['paket ini berisi Seni Rupa. Pilih "Seni Rupa" pada jenis seni yang diajarkan.'];
    if (/^smusik-/.test(kodePaket || '') && jk.seni !== 'Seni Musik') return ['paket ini berisi Seni Musik. Pilih "Seni Musik" pada jenis seni yang diajarkan.'];
    var gantian = SENI_GANTIAN[String(kodePaket || '').split('-')[0]];
    if (gantian && jk.seni !== gantian.nama) return ['pilih "' + gantian.nama + '" pada jenis seni yang diajarkan.'];
    if (/^kka-/.test(kodePaket || '') && jk.kka !== true) return ['pilih "Diadakan" pada Koding dan Kecerdasan Artifisial, lalu isi jamnya di jadwal, atau batalkan paket ini.'];
    if (kode === 'jawa') {
      var s = slotJawa(jk), x = s && jk.mulok[Number(s.slice(5)) - 1];
      if (!s) return ['isi Muatan Lokal dengan nama "Bahasa Jawa" (2 JP seminggu), atau batalkan paket ini.'];
      if (Number(x.jp) !== 2) return ['paket ini untuk 2 JP seminggu (sekarang ' + (Number(x.jp) || 0) + ' JP).'];
      // Kelas VI hari Sabtu (31 Des 2026, izin pemilik): semester 2 hanya 13 pertemuan, TP 6.2 dan 8.1 dipadu oleh mesin (paduBilaKurang).
    }
    var t = jadwalMapel(jk, kode), jp = t.reduce(function (a, p) { return a + p.jp; }, 0), m = [], perlu = Math.floor(jp / 2);
    // Bahasa Indonesia (28 Des 2026): 2, 3, atau 4 hari; setiap hari 2 sampai 4 JP (inti/mesin.js susunPadat membagi isinya).
    if (kode === 'bin') {
      t.forEach(function (j) { if (j.jp < 2 || j.jp > 4) m.push('untuk paket ini setiap hari harus 2, 3, atau 4 JP (hari ' + HARI[j.hari] + ' ' + j.jp + ' JP).'); });
      return m;
    }
    // Satu pertemuan di dua hari (pemilik 2 Jan 2027: "semua guru terfasilitasi"): Seni 2 JP + 1 JP, Bahasa Inggris 1 JP + 1 JP (inti/mesin.js susunBagi).
    if (t.length === 2 && ((kode === 'seni' && jp === 3) || (kode === 'bing' && jp === 2))) return [];
    if (kode === 'seni' && t.length > 2) return ['Seni 3 JP seminggu dapat diisi 3 JP dalam satu hari, atau 2 JP dan 1 JP di dua hari (sekarang ' + t.length + ' hari).'];
    t.forEach(function (j) { if (j.jp !== 2 && j.jp !== 3) m.push('untuk paket ini setiap pertemuan harus 2 atau 3 JP (hari ' + HARI[j.hari] + ' ' + j.jp + ' JP).'); });
    if (!m.length && t.length && t.length !== perlu) m.push('untuk paket ini ' + jp + ' JP seminggu harus dibagi dalam ' + perlu + ' hari (sekarang ' + t.length + ' hari).');
    return m;
  }

  /** Kecocokan jenis guru dengan paketnya (25 Des 2026). paket = [{ struktur, agama, kelas }].
   *  Guru kelas: jadwal lengkap, tanpa paket agama. Guru mapel (agama, PJOK, Bahasa Inggris): satu mapel, satu paket untuk setiap kelas di jadwalnya. */
  function masalahJenisGuru(jenis, paket, jk) {
    var agama = paket.filter(function (p) { return p.struktur === 'agama'; }).length, hanya = !!(jk && jk.hanya);
    if (guruMapel(jenis)) {
      var g = GURU_MAPEL[jenis].nama;
      if (jenis === 'agama' && (!agama || agama !== paket.length || paket.some(function (p) { return p.agama !== paket[0].agama; }))) return ['Pesanan guru Pendidikan Agama berisi paket satu agama saja.'];
      if (!paket.length || paket.some(function (p) { return p.struktur !== jenis; })) return ['Pesanan guru ' + g + ' berisi paket ' + g + ' saja.'];
      var ada = paket.map(function (p) { return Number(p.kelas); }).sort().join(), minta = hanya ? [].concat(jk.kelas).map(Number).sort().join() : ada;
      if (ada !== minta) return ['Paket dan jadwal guru ' + g + ' harus untuk kelas yang sama, satu paket setiap kelas.'];
      return hanya && jk.hanya === jenis ? [] : ['Jadwal untuk guru ' + g + ' hanya berisi jam pelajaran ' + (jenis === 'agama' ? 'agama' : g) + '.'];
    }
    if (jenis !== 'kelas') return ['Pilih Guru Kelas atau guru mata pelajaran yang tersedia.'];
    if (agama) return ['Paket Pendidikan Agama dipesan lewat pilihan "Guru Pendidikan Agama".'];
    return hanya ? ['Jadwal pelajaran kelas belum lengkap.'] : [];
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

  /** Diskon paket lengkap: PDF Rp25.000 per semester (pemilik 26 Des 2026); Word Rp50.000 untuk 1 semester, Rp200.000 untuk setahun (pemilik 30 Des 2026). Lengkap = guru kelas memesan semua mapelnya tanpa PJOK dan agama
   *  (Seni Rupa atau Seni Musik, cukup satu; Bahasa Jawa hanya bila ada di jadwal sekolahnya; Koding dan KA hanya pilihan sekolah, jadi tidak diwajibkan); guru agama dan PJOK = keenam kelas; guru Bahasa Inggris = kelas III–VI. */
  const DISKON_LENGKAP = { pdf: [0, 25000, 50000], word: [0, 50000, 200000] };
  /** Diskon bila paketnya lengkap, menurut bentuk berkas ('word'; selain itu PDF) dan jumlah semester. */
  function diskonBentuk(bentuk, jumlahSemester) { return DISKON_LENGKAP[bentuk === 'word' ? 'word' : 'pdf'][jumlahSemester] || 0; }
  /** Nama mapel (atau kelas) yang masih kurang supaya pesanan disebut lengkap. [] = lengkap. kode = ['pp-2', ...]. jk = jadwal kelas; tanpa jk (jadwal belum diisi) Bahasa Jawa dianggap diajarkan. */
  function kurangLengkap(jenisGuru, kelas, kode, jk) {
    const ada = {}; (kode || []).forEach(function (k) { const x = String(k).split('-'); ada[x[0]] = true; ada['kelas' + x[1]] = true; });
    if (guruMapel(jenisGuru)) return GURU_MAPEL[jenisGuru].kelas.filter(function (k) { return !ada['kelas' + k]; }).map(function (k) { return 'Kelas ' + ROMAWI[k]; });
    const wajib = [['Pendidikan Pancasila', 'pp'], ['Bahasa Indonesia', 'bin'], ['Matematika', 'mtk']]
      .concat(Number(kelas) >= 3 ? [['IPAS', 'ipas'], ['Bahasa Inggris', 'bing']] : [], [['Seni Rupa atau Seni Musik', 'srupa', 'smusik', 'srm', 'smr', 'spm']], !jk || slotJawa(jk) ? [['Bahasa Jawa (bila diajarkan di sekolah)', 'jawa']] : []);
    return wajib.filter(function (w) { return !w.slice(1).some(function (a) { return ada[a]; }); }).map(function (w) { return w[0]; });
  }
  /** Isi paket (pemilik 2 Jan 2027): lengkap Rp25.000, hanya RPP Rp20.000, hanya perangkat tanpa RPP Rp15.000 per semester. Disimpan sebagai bagian dari harga lengkap,
   *  jadi harga normal dan harga Word ikut dengan perbandingan yang sama. Diskon paket lengkap dan Excel hanya untuk isi lengkap. Kosong (pesanan lama) = lengkap. */
  const ISI_PAKET = { lengkap: { nama: 'Paket lengkap', bagian: 1 }, rpp: { nama: 'Hanya RPP', bagian: 0.8 }, perangkat: { nama: 'Hanya perangkat, tanpa RPP', bagian: 0.6 } };
  function isiPaket(x) { return x === 'rpp' || x === 'perangkat' ? x : 'lengkap'; }
  function hargaIsi(harga, isi) { return Math.round((Number(harga) || 0) * ISI_PAKET[isiPaket(isi)].bagian); }
  /** Dua isi paket yang memuat dokumen yang sama? Hanya RPP dan hanya perangkat saling melengkapi. */
  function isiBertindih(a, b) { a = isiPaket(a); b = isiPaket(b); return a === b || a === 'lengkap' || b === 'lengkap'; }
  function diskonLengkap(jenisGuru, kelas, kode, jumlahSemester, jk, bentuk) { return kurangLengkap(jenisGuru, kelas, kode, jk).length ? 0 : diskonBentuk(bentuk, jumlahSemester); }
  return { ISI_PAKET: ISI_PAKET, isiPaket: isiPaket, hargaIsi: hargaIsi, isiBertindih: isiBertindih, diskonBentuk: diskonBentuk, namaAgama: namaAgama, kurangLengkap: kurangLengkap, diskonLengkap: diskonLengkap, AGAMA: AGAMA, GURU_MAPEL: GURU_MAPEL, guruMapel: guruMapel, banyakKelas: banyakKelas, untukKelas: untukKelas, masalahJenisGuru: masalahJenisGuru, HARI: HARI, SENI: SENI, SENI_GANTIAN: SENI_GANTIAN, kodeGantian: kodeGantian, seniSemester: seniSemester, MAKS_MULOK: MAKS_MULOK, MAKS_TAMBAHAN: MAKS_TAMBAHAN, MAKS_JP_TAMBAHAN: MAKS_JP_TAMBAHAN, CATATAN_TAMBAHAN: CATATAN_TAMBAHAN, MAKS_JP_KOK: MAKS_JP_KOK, JAM: JAM, struktur: S,
    daftarMapel: daftarMapel, isianKisi: isianKisi, pertemuanKisi: pertemuanKisi, periksa: periksa, jadwalMapel: jadwalMapel, masalahPola: masalahPola, slotJawa: slotJawa, rekapHari: rekapHari };
};

});
def("identitas", function (module) {
// Data guru dan kepala sekolah di pesanan (pemilik 29 Des 2026: "Di pesanan kita perlu ada validasi, Negeri atau Swasta, Ditulis NIP NIY atau tidak di ks dan guru. Agar semua rapi").
// Kode yang sama untuk formulir, server, dan pencetak.
'use strict';

// Gelar yang dikenal. Kuncinya huruf saja ("spdsd"), jadi "S. Pd. SD", "S.Pd.SD", dan "SPd SD" sama. Gelar di luar daftar TIDAK diubah.
var GELAR = {};
('S.Pd. S.Pd.SD. S.Pd.AUD. S.Pd.I. S.Pd.K. S.Pd.H. S.Pd.B. S.Pd.Si. S.Pd.Jas. S.Pd.Kor. S.Ag. S.E. S.E.I. S.H. S.H.I. S.Si. S.Sos. S.Sos.I. S.Kom. S.Kom.I. S.S. S.Hum. S.T. S.Th. S.Th.I. S.Fil. S.Psi. S.Sn. S.Or. S.P. S.Pt. S.IP. S.Kep. S.Tr.Pd. '
  + 'M.Pd. M.Pd.I. M.Pd.K. M.Pd.H. M.Pd.B. M.Pd.Si. M.M. M.M.Pd. M.Ag. M.H. M.H.I. M.Si. M.Kom. M.Hum. M.T. M.Th. M.Psi. M.Sn. M.Or. M.E. M.A. A.Ma. A.Ma.Pd. A.Md. A.Md.Pd. B.A. Lc. Gr.')
  .split(' ').forEach(function (g) { GELAR[g.replace(/\./g, '').toLowerCase()] = g; });

/** Potongan "S. Pd. SD. M.Pd" -> ['S.Pd.SD.', 'M.Pd.']; null bila ada bagian yang tidak dikenal. */
function urai(teks) {
  var kata = teks.split(/[.\s]+/).filter(Boolean), out = [], i = 0;
  while (i < kata.length) {
    var ada = 0;
    for (var n = Math.min(4, kata.length - i); n > 0 && !ada; n--) {
      var g = GELAR[kata.slice(i, i + n).join('').toLowerCase()];
      if (g) { out.push(g); ada = n; }
    }
    if (!ada) return null;
    i += ada;
  }
  return out.length ? out : null;
}

/** Merapikan spasi dan penulisan gelar. Nama orangnya tidak diubah. */
function rapiNama(nama) {
  var t = String(nama == null ? '' : nama).replace(/\s+/g, ' ').trim(), bagian = t.split(',').map(function (x) { return x.trim(); }), depan = bagian.shift(), gelar = [];
  depan = depan.replace(/^(drs|dra|hj)\.?\s+(?=\S)/i, function (x, g) { return g.charAt(0).toUpperCase() + g.slice(1).toLowerCase() + '. '; });
  if (!bagian.length) {
    // Koma lupa ditulis: "Budi Santoso S.Pd". Hanya gelar S.Pd./M.Pd. dan turunannya, supaya singkatan nama ("Siti M.A") tidak disangka gelar.
    var k = depan.match(/^(\S.*?\S)\s+((?:[SM]\.?\s?Pd\b).*)$/i), u = k && urai(k[2]);
    if (u) { depan = k[1]; gelar = u; }
  }
  bagian.forEach(function (x) { if (!x) return; var u = urai(x); if (u) gelar = gelar.concat(u); else gelar.push(x); });
  return [depan].concat(gelar).join(', ');
}

/** Apa yang ditulis di bawah nama: 'NIP', 'NIY', atau 'tidak'. Pesanan sebelum 29 Des 2026 belum punya pilihan: mengikuti status sekolah. */
function jenisNomor(status, pilihan, nomor) {
  if (pilihan === 'NIP' || pilihan === 'NIY' || pilihan === 'tidak') return pilihan;
  return status === 'swasta' ? (String(nomor == null ? '' : nomor).trim() ? 'NIY' : 'tidak') : 'NIP';
}
function bersihNomor(x) { return String(x == null ? '' : x).replace(/\s/g, ''); }

/** Kesalahan yang menahan pesanan. siapa: 'guru' / 'kepala sekolah'. */
function masalahNomor(status, pilihan, nomor, siapa) {
  var j = jenisNomor(status, pilihan, nomor), n = bersihNomor(nomor);
  if (j === 'NIY' && status !== 'swasta') return ['NIY hanya untuk sekolah swasta. Untuk ' + siapa + ' pilih NIP atau "Tidak ditulis".'];
  if (j === 'NIP' && !/^\d{18}$/.test(n)) return ['NIP ' + siapa + ' harus 18 angka' + (n ? ' (sekarang ' + n.length + ' huruf/angka)' : '') + '. Bila belum punya NIP, pilih "Tidak ditulis".'];
  if (j === 'NIY' && !/^[0-9A-Za-z.\/\-]{3,30}$/.test(n)) return ['NIY ' + siapa + ' belum benar atau belum diisi. Bila tidak punya, pilih "Tidak ditulis".'];
  return [];
}

/** NIP 18 angka yang susunannya janggal (tahun-bulan-tanggal lahir, tahun-bulan pengangkatan, 1/2, nomor urut). Hanya peringatan, tidak menahan. */
function janggalNIP(nomor, siapa, tahunIni) {
  var n = bersihNomor(nomor), m = [], kini = tahunIni || new Date().getFullYear();
  if (!/^\d{18}$/.test(n)) return m;
  var th = Number(n.slice(0, 4)), bl = Number(n.slice(4, 6)), tg = Number(n.slice(6, 8)), angkat = Number(n.slice(8, 12)), bAngkat = Number(n.slice(12, 14)), awal = 'NIP ' + siapa + ': ';
  if (th < kini - 75 || th > kini - 17) m.push(awal + 'tahun lahir tertulis ' + n.slice(0, 4) + ' (angka ke-1 sampai 4).');
  if (bl < 1 || bl > 12) m.push(awal + 'bulan lahir tertulis ' + n.slice(4, 6) + ' (angka ke-5 dan 6).');
  else if (tg < 1 || tg > new Date(Date.UTC(2000, bl, 0)).getUTCDate()) m.push(awal + 'tanggal lahir tertulis ' + n.slice(6, 8) + ' (angka ke-7 dan 8).');
  if (angkat < th + 16 || angkat > kini + 1) m.push(awal + 'tahun pengangkatan tertulis ' + n.slice(8, 12) + ' (angka ke-9 sampai 12).');
  if (bAngkat < 1 || (bAngkat > 12 && bAngkat < 21)) m.push(awal + 'angka ke-13 dan 14 tertulis ' + n.slice(12, 14) + '.'); // 21 ke atas dipakai NIP PPPK
  if (!/[12]/.test(n.charAt(14))) m.push(awal + 'angka ke-15 tertulis ' + n.charAt(14) + ', biasanya 1 atau 2.');
  return m;
}

/** Daftar nama murid dari isian guru (pemilik 31 Des 2026): satu nama per baris, atau tempelan Excel beberapa kolom (dipisah tab).
 *  Kolom nama dicari dari judul "Nama …"; tanpa judul, kolom pertama yang sebagian besar berisi kata (bukan nomor, NISN, atau L/P).
 *  Nomor urut di depan nama, baris judul, dan baris kosong dibuang; urutan dan huruf besar/kecil dibiarkan seperti tulisan guru. */
function bacaMurid(teks) {
  var rapi = function (x) { return String(x).replace(/[\u0000-\u001f\u007f\u00a0\u200b-\u200f\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^"(.*)"$/, '$1').trim(); };
  var kata = function (x) { return /[A-Za-z\u00c0-\u024f]{2}/.test(x); };
  var judul = function (x) { return /^nama(\s*\/?\s*(lengkap|murid|siswa|peserta didik|anak))*$/i.test(x.replace(/[*:.]/g, '').trim()); };
  var baris = (Array.isArray(teks) ? teks.map(rapi).join('\n') : String(teks == null ? '' : teks)).split(/\r\n|\r|\n/).map(function (b) { return b.split('\t').map(rapi); }).filter(function (b) { return b.some(Boolean); });
  var kolom = 0, lebar = baris.reduce(function (a, b) { return Math.max(a, b.length); }, 0), ketemu = -1, i, k;
  if (lebar > 1) {
    for (i = 0; i < baris.length && ketemu < 0; i++) for (k = 0; k < baris[i].length; k++) if (judul(baris[i][k])) { ketemu = i; kolom = k; break; }
    if (ketemu >= 0) baris = baris.slice(ketemu + 1);
    else for (k = 0; k < lebar; k++) if (baris.filter(function (b) { return kata(b[k] || ''); }).length >= baris.length * 0.6) { kolom = k; break; }
  }
  return baris.map(function (b) { return (b[kolom] || '').replace(/^\d+\s*[.)\-:]?\s*/, '').replace(/^[=+@\-\s]+/, '').replace(/[<>{}\[\]|]/g, '').trim().slice(0, 60).trim(); })
    .filter(function (x) { return x && /[A-Za-z\u00c0-\u024f]/.test(x) && !judul(x); });
}
/** Kesalahan daftar nama yang menahan pesanan. daftar kosong = dilewati. */
function masalahMurid(daftar, jumlah, kelas) {
  var n = (daftar || []).length, di = kelas ? ' Kelas ' + kelas : '';
  if (!n) return [];
  if (n > 60) return ['Nama murid' + di + ' paling banyak 60 (sekarang ' + n + ').'];
  return n === Number(jumlah) ? [] : ['Jumlah murid' + di + ' tertulis ' + (Number(jumlah) || 0) + ', tetapi nama yang terbaca ' + n + '. Samakan dulu, atau pilih "Lewati".'];
}

module.exports = { bacaMurid: bacaMurid, masalahMurid: masalahMurid, rapiNama: rapiNama, jenisNomor: jenisNomor, bersihNomor: bersihNomor, masalahNomor: masalahNomor, janggalNIP: janggalNIP };

});
var A = mods["jadwal-kelas"](mods["struktur-sd"]);
A.identitas = mods.identitas;
return A;
})();
