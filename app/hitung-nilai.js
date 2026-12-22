/* Rumus Nilai Akhir Daftar Nilai Digital, sama dengan server (dibuat otomatis oleh buat_hitung.js; jangan disunting). */
(function () {
/* ===== Referensi.gs ===== */
/**
 * Aplikasi Rapor SD (Kurikulum Merdeka) — data referensi bawaan.
 *
 * Semua nilai di sini hanyalah BAWAAN untuk sekolah yang baru mendaftar.
 * Setelah terdaftar, setiap sekolah mengubah pengaturannya sendiri di spreadsheet sekolah,
 * bukan di kode ini.
 */

var FASE_KELAS = { 1: 'A', 2: 'A', 3: 'B', 4: 'B', 5: 'C', 6: 'C' };

var ROMAWI = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];

var SEMESTER = { 1: 'Ganjil', 2: 'Genap' };

/* Bobot nilai rapor dalam persen. Jumlahnya wajib 100. */
var BOBOT_BAWAAN = { lingkup: 50, akhir: 50 };

/*
 * Kriteria Ketercapaian Tujuan Pembelajaran (KKTP), urut dari batas tertinggi.
 * Nilai >= min masuk ke baris itu. Baris terakhir wajib min 0.
 */
var KKTP_BAWAAN = [
  { min: 88, predikat: 'Sangat baik', kalimat: 'menunjukkan penguasaan yang sangat baik dalam' },
  { min: 74, predikat: 'Baik', kalimat: 'menunjukkan penguasaan yang baik dalam' },
  { min: 60, predikat: 'Cukup', kalimat: 'menunjukkan penguasaan yang cukup dalam' },
  { min: 0, predikat: 'Perlu bimbingan', kalimat: 'perlu bimbingan dalam' }
];

/*
 * Kalimat deskripsi capaian.
 * mode "tetap"    : TP tertinggi selalu memakai kalimatTinggi, TP terendah selalu kalimatRendah
 *                   (sama seperti rapor Excel lama).
 * mode "predikat" : kalimat diambil dari baris KKTP sesuai nilai TP masing-masing.
 */
var DESKRIPSI_BAWAAN = {
  mode: 'tetap',
  kalimatTinggi: 'menunjukkan penguasaan yang sangat baik dalam',
  kalimatRendah: 'perlu pendampingan dalam',
  pakaiPanggilan: true
};

var AGAMA = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Khonghucu', 'Kepercayaan terhadap Tuhan YME'];

/* Ejaan nama agama di NAMA MAPEL, disamakan dengan isian e-Rapor (permintaan pemilik 10 Des 2026).
   Data siswa dan varian TP tetap memakai ejaan baku di AGAMA; hanya nama mapel yang tercetak yang berbeda. */
var EJAAN_AGAMA_ERAPOR = { Katolik: 'Katholik', Khonghucu: 'Konghuchu' };

/* Ejaan lain yang sering dipakai di data siswa, diarahkan ke nama baku di AGAMA. */
var ALIAS_AGAMA = {
  'islam': 'Islam',
  'kristen': 'Kristen', 'kristen protestan': 'Kristen', 'protestan': 'Kristen',
  'katolik': 'Katolik', 'katholik': 'Katolik', 'kristen katolik': 'Katolik',
  'hindu': 'Hindu',
  'buddha': 'Buddha', 'budha': 'Buddha', 'budhha': 'Buddha',
  'khonghucu': 'Khonghucu', 'konghucu': 'Khonghucu', 'kong hu cu': 'Khonghucu', 'konghuchu': 'Khonghucu',
  'kepercayaan': 'Kepercayaan terhadap Tuhan YME', 'aliran kepercayaan': 'Kepercayaan terhadap Tuhan YME',
  'kepercayaan terhadap tuhan yme': 'Kepercayaan terhadap Tuhan YME',
  'kepercayaan terhadap tuhan yang maha esa': 'Kepercayaan terhadap Tuhan YME'
};

/* 38 provinsi di Indonesia, untuk pendaftaran sekolah dan statistik pengguna. */
var PROVINSI = ['Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Kepulauan Riau', 'Jambi', 'Bengkulu', 'Sumatera Selatan',
  'Kepulauan Bangka Belitung', 'Lampung', 'Banten', 'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur',
  'Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur', 'Kalimantan Barat', 'Kalimantan Tengah', 'Kalimantan Selatan',
  'Kalimantan Timur', 'Kalimantan Utara', 'Sulawesi Utara', 'Gorontalo', 'Sulawesi Tengah', 'Sulawesi Barat', 'Sulawesi Selatan',
  'Sulawesi Tenggara', 'Maluku', 'Maluku Utara', 'Papua', 'Papua Barat', 'Papua Barat Daya', 'Papua Tengah', 'Papua Pegunungan',
  'Papua Selatan'];

var PILIHAN_SENI = ['Seni Musik', 'Seni Rupa', 'Seni Tari', 'Seni Teater'];

/*
 * Struktur mata pelajaran SD Kurikulum Merdeka.
 * kelas      : kelas yang memuat mapel ini.
 * jenis      : "umum", "agama" (nilai dari mapel agama siswa), "seni" (nilai dari seni pilihan siswa),
 *              "mulok" (diisi sekolah).
 * aktifBawaan: kelas yang langsung aktif untuk sekolah baru. Mapel yang tidak tercantum bisa
 *              diaktifkan sekolah sendiri.
 * pilihan    : true = boleh diaktifkan/dinonaktifkan sekolah (mis. belum mengajarkan Bahasa Inggris).
 *              Mapel lain wajib dan selalu aktif di kelas yang memuatnya.
 */
var MAPEL_BAWAAN = [
  { kode: 'PAB', nama: 'Pendidikan Agama dan Budi Pekerti', jenis: 'agama', kelas: [1, 2, 3, 4, 5, 6], aktifBawaan: [1, 2, 3, 4, 5, 6] },
  { kode: 'PP', nama: 'Pendidikan Pancasila', jenis: 'umum', kelas: [1, 2, 3, 4, 5, 6], aktifBawaan: [1, 2, 3, 4, 5, 6] },
  { kode: 'BIND', nama: 'Bahasa Indonesia', jenis: 'umum', kelas: [1, 2, 3, 4, 5, 6], aktifBawaan: [1, 2, 3, 4, 5, 6] },
  { kode: 'MTK', nama: 'Matematika', jenis: 'umum', kelas: [1, 2, 3, 4, 5, 6], aktifBawaan: [1, 2, 3, 4, 5, 6] },
  { kode: 'IPAS', nama: 'Ilmu Pengetahuan Alam dan Sosial', jenis: 'umum', kelas: [3, 4, 5, 6], aktifBawaan: [3, 4, 5, 6] },
  { kode: 'SENI', nama: 'Seni dan Budaya', jenis: 'seni', kelas: [1, 2, 3, 4, 5, 6], aktifBawaan: [1, 2, 3, 4, 5, 6] },
  { kode: 'PJOK', nama: 'Pendidikan Jasmani, Olahraga, dan Kesehatan', jenis: 'umum', kelas: [1, 2, 3, 4, 5, 6], aktifBawaan: [1, 2, 3, 4, 5, 6] },
  // Bahasa Inggris sebagai intrakurikuler hanya kelas 3–6 (kelas 1–2 tidak ada mata pelajaran Bahasa Inggris).
  { kode: 'BING', nama: 'Bahasa Inggris', jenis: 'umum', kelas: [3, 4, 5, 6], aktifBawaan: [3, 4, 5, 6], pilihan: true },
  { kode: 'KKA', nama: 'Koding dan Kecerdasan Artifisial', jenis: 'umum', kelas: [5, 6], aktifBawaan: [], pilihan: true },
  // Bahasa Jawa langsung aktif (mulok wajib Jawa Tengah); sekolah di luar Jawa Tengah bisa menonaktifkan atau mengganti namanya.
  { kode: 'MULOK1', nama: 'Bahasa Jawa', jenis: 'mulok', kelas: [1, 2, 3, 4, 5, 6], aktifBawaan: [1, 2, 3, 4, 5, 6], pilihan: true },
  { kode: 'MULOK2', nama: 'Muatan Lokal 2', jenis: 'mulok', kelas: [1, 2, 3, 4, 5, 6], aktifBawaan: [], pilihan: true }
];

/* Rapor Excel lama menyediakan sampai 7 muatan lokal. */
var MAKS_MULOK = 7;

/**
 * Apakah mapel berlaku di kelas itu menurut daftar bawaan. Baris lama di spreadsheet sekolah untuk kelas yang
 * kemudian dihapus dari daftar (misalnya Bahasa Inggris kelas 1–2) diabaikan, tidak muncul di pilihan maupun rapor.
 */
function mapelBerlakuDiKelas_(kode, kelas) {
  var b = mapelBawaan_(kode);
  return !b || b.kelas.indexOf(Number(kelas)) >= 0;
}

/** Mapel bawaan berdasarkan kode; muatan lokal tambahan (MULOK3, MULOK4, …) mengikuti MULOK1. */
function mapelBawaan_(kode) {
  for (var i = 0; i < MAPEL_BAWAAN.length; i++) if (MAPEL_BAWAAN[i].kode === kode) return MAPEL_BAWAAN[i];
  var m = /^MULOK(\d+)$/.exec(kode);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= MAKS_MULOK) {
    return { kode: kode, nama: 'Muatan Lokal ' + m[1], jenis: 'mulok', kelas: [1, 2, 3, 4, 5, 6], aktifBawaan: [], pilihan: true };
  }
  return null;
}

/*
 * Kode mapel dan judul pada format impor TP e-Rapor Kemendikdasmen (berkas "f_tp (…).xlsx", jenjang SD).
 * Diambil dari template resmi yang dikirim sekolah. Mapel yang belum tercantum tetap bisa diunduh,
 * tetapi kode e-Rapor di sel C2 masih kosong dan harus diisi sendiri.
 */
var KODE_ERAPOR = {
  BIND: { kode: '300110000', nama: 'BAHASA INDONESIA', berkas: 'Bahasa Indonesia' },
  BING: { kode: '300210000', nama: 'BAHASA INGGRIS', berkas: 'Bahasa Inggris' },
  MTK: { kode: '401000000', nama: 'MATEMATIKA (UMUM)', berkas: 'Matematika (Umum)' },
  IPAS: { kode: '401900000', nama: 'ILMU PENGETAHUAN ALAM DAN SOSIAL (IPAS)', berkas: 'Ilmu Pengetahuan Alam dan Sosial (IPAS)' },
  SENI: { kode: '843020100', nama: 'SENI BUDAYA', berkas: 'Seni Budaya' }
};

/* Kode e-Rapor mapel agama (sel C2 berkas "f_tp (Pendidikan Agama … dan Budi Pekerti).xlsx"), per agama. */
var KODE_ERAPOR_AGAMA = {
  Islam: '100011070'
};

/* Panjang maksimal satu TP di e-Rapor. */
var MAKS_KARAKTER_TP = 100;

/* Capaian kokurikuler, urut dari tertinggi. */
var LEVEL_KOKURIKULER = ['Mahir', 'Cakap', 'Berkembang'];

/*
 * Delapan dimensi profil lulusan dan subdimensinya (urutan baku), ditulis persis seperti tabel jenjang SD pada
 * Kepka BSKAP Nomor 058/H/KR/2025, termasuk huruf besar-kecilnya. tes/kepka.test.js menjaganya tetap sama.
 */
var DIMENSI_PROFIL = [
  { dimensi: 'Keimanan dan Ketakwaan terhadap Tuhan Yang Maha Esa', sub: ['Hubungan dengan Tuhan Yang Maha Esa', 'Hubungan dengan sesama Manusia', 'Hubungan dengan Lingkungan Alam'] },
  { dimensi: 'Kewargaan', sub: ['Kewargaan Lokal', 'Kewargaan Nasional', 'Kewargaan Global'] },
  { dimensi: 'Penalaran Kritis', sub: ['Penyampaian Argumentasi', 'Pengambilan Keputusan', 'Penyelesaian Masalah'] },
  { dimensi: 'Kreativitas', sub: ['Gagasan baru', 'Fleksibilitas berpikir', 'Karya'] },
  { dimensi: 'Kolaborasi', sub: ['Peduli', 'Berbagi', 'Kerja sama'] },
  { dimensi: 'Kemandirian', sub: ['Bertanggung Jawab', 'Kepemimpinan', 'Pengembangan Diri'] },
  { dimensi: 'Kesehatan', sub: ['Hidup bersih dan sehat', 'Kebugaran, kesehatan fisik, dan kesehatan mental', 'Kesehatan Lingkungan'] },
  { dimensi: 'Komunikasi', sub: ['Menyimak', 'Berbicara', 'Membaca', 'Menulis'] }
];

/* Ejaan lama di Master Narasi dan data tersimpan yang tetap dikenali (huruf besar-kecil sudah diabaikan). */
var ALIAS_SUBDIMENSI = { 'fleksibitas berpikir': 'Fleksibilitas berpikir', 'kerjasama': 'Kerja sama' };

/*
 * Frasa tujuan per subdimensi untuk menyusun "Tujuan Akhir Kegiatan" tanpa AI. Disarikan dari tahap Cakap
 * Kepka 058 (Cakap = standar capaian), dipersingkat agar beberapa frasa muat dalam satu kalimat tujuan.
 */
var FRASA_TUJUAN = {
  'Hubungan dengan Tuhan Yang Maha Esa': 'membiasakan diri melaksanakan ajaran agamanya dalam kehidupan sehari-hari serta mensyukuri ciptaan Tuhan',
  'Hubungan dengan sesama Manusia': 'membiasakan sikap jujur, adil, peduli, dan bertanggung jawab saat berinteraksi dengan orang lain',
  'Hubungan dengan Lingkungan Alam': 'membiasakan diri menjaga kebersihan lingkungan dan kelestarian alam secara konsisten',
  'Kewargaan Lokal': 'berperilaku sesuai aturan, norma, dan nilai sosial budaya yang berlaku di keluarga, sekolah, dan masyarakat',
  'Kewargaan Nasional': 'berperilaku sesuai aturan, norma, dan nilai sosial budaya yang berlaku di lingkup nasional',
  'Kewargaan Global': 'mengenal aturan, norma, dan nilai sosial budaya di lingkup global untuk menguatkan wawasan kebangsaan',
  'Penyampaian Argumentasi': 'menyampaikan argumen sederhana secara runtut disertai alasan',
  'Pengambilan Keputusan': 'mengambil keputusan secara logis berdasarkan informasi yang relevan',
  'Penyelesaian Masalah': 'menyelesaikan masalah sederhana dan menghasilkan solusi yang tepat sesuai konteks',
  'Gagasan baru': 'menyampaikan gagasan sederhana dengan runtut dan jelas',
  'Fleksibilitas berpikir': 'menemukan solusi alternatif dengan mengadaptasi berbagai gagasan',
  'Karya': 'membuat karya sederhana yang kreatif dengan berbagai ide sesuai minatnya',
  'Peduli': 'menunjukkan kepedulian secara konsisten kepada teman sebaya dan anggota keluarga',
  'Berbagi': 'berbagi hal yang penting dan berharga kepada teman atau anggota keluarga',
  'Kerja sama': 'bekerja sama dengan teman sebaya dalam kelompok',
  'Bertanggung Jawab': 'menetapkan tujuan belajar untuk dirinya dan berupaya mencapainya',
  'Kepemimpinan': 'menjalankan peran yang diberikan dalam kegiatan kelompok dengan arahan minimal',
  'Pengembangan Diri': 'mengenal minat dan bakatnya serta mengeksplorasi berbagai kegiatan pengembangan diri',
  'Hidup bersih dan sehat': 'membiasakan perilaku hidup bersih dan sehat dengan menjaga kebersihan diri',
  'Kebugaran, kesehatan fisik, dan kesehatan mental': 'menjaga kebugaran dengan berolahraga teratur, menerapkan pola makan sehat dan bergizi seimbang, serta mengendalikan emosi',
  'Kesehatan Lingkungan': 'berperan aktif meningkatkan kesehatan lingkungan rumah dan sekolah',
  'Menyimak': 'menyimak teks lisan sederhana untuk mendapatkan informasi dan memberikan tanggapan sederhana',
  'Berbicara': 'menyampaikan dan menanggapi informasi secara lisan dengan cukup tepat, lancar, dan efektif',
  'Membaca': 'membaca teks tertulis sederhana untuk mendapatkan informasi dan memberikan tanggapan sederhana',
  'Menulis': 'menyampaikan informasi melalui teks tertulis sederhana dengan cukup tepat, lancar, dan efektif'
};

/* Pilihan tema kokurikuler SD beserta contoh nama kegiatan (guru boleh menulis tema dan nama sendiri). */
var TEMA_KOKURIKULER = [
  { tema: 'Hidup Sehat dan Bersih', kegiatan: ['Kelasku Bersih, Tubuhku Sehat', 'Gerakan Cuci Tangan Pakai Sabun', 'Pekan Bekal Sehat'] },
  { tema: 'Peduli Lingkungan', kegiatan: ['Sampahku Tanggung Jawabku', 'Bank Sampah Kelas', 'Sekolahku Hijau'] },
  { tema: 'Pangan Lokal Bergizi', kegiatan: ['Bekal Sehat Pangan Lokal', 'Kebun Sayur Kelas', 'Isi Piringku dari Kampungku'] },
  { tema: 'Kearifan Lokal', kegiatan: ['Mengenal Budaya Daerahku', 'Permainan Tradisional Kita', 'Pentas Seni Daerah'] },
  { tema: 'Bhinneka Tunggal Ika', kegiatan: ['Indahnya Keberagaman', 'Pekan Budaya Nusantara', 'Teman Berbeda, Tetap Bersama'] },
  { tema: 'Tujuh Kebiasaan Anak Indonesia Hebat', kegiatan: ['Jurnal 7 Kebiasaan Anak Hebat', 'Bangun Pagi, Berangkat Bersemangat', 'Tidur Cepat, Bangun Sehat'] },
  { tema: 'Kewirausahaan', kegiatan: ['Bazar Karya Kelas', 'Pasar Jajanan Sehat', 'Kreasi Barang Bekas Bernilai Jual'] },
  { tema: 'Literasi dan Numerasi dalam Kehidupan', kegiatan: ['Pojok Baca Kelas', 'Belanja Cerdas di Pasar Mini', 'Majalah Dinding Kelas'] },
  { tema: 'Hemat Energi', kegiatan: ['Hemat Listrik, Hemat Air', 'Detektif Energi Sekolah'] },
  { tema: 'Siaga Bencana', kegiatan: ['Sekolah Aman Bencana', 'Simulasi Tanggap Gempa'] },
  { tema: 'Teknologi Sederhana', kegiatan: ['Rekayasa Mainan Sederhana', 'Robot dari Barang Bekas'] }
];

/* Batas kegiatan kokurikuler per kelas per semester dan panjang isiannya. */
var MAKS_KEGIATAN = 4;
var PANJANG_KEGIATAN = { tema: 100, nama: 150, tujuan: 500 };

/* Batas subdimensi yang dinilai per kelas per semester. */
var MAKS_SUBDIMENSI = 8;

/* ===== Hitung.gs ===== */
/**
 * Aplikasi Rapor SD (Kurikulum Merdeka) — mesin hitung.
 *
 * Berkas ini hanya berisi perhitungan murni: tidak membaca atau menulis spreadsheet.
 * Semua kasus yang dulu memunculkan #N/A, #VALUE!, atau deskripsi janggal di rapor Excel
 * ditangani di sini dan dilaporkan sebagai peringatan yang bisa dibaca guru.
 * Diuji otomatis lewat rapor/tes/hitung.test.js (jalankan: node --test rapor/tes/*.test.js).
 */

/* ---------- nilai dasar ---------- */

/**
 * Membaca satu isian nilai dari guru.
 * Kosong → { ok: true, nilai: null }. Angka 0 tetap dihitung sebagai nilai 0, bukan kosong.
 * Menerima koma desimal ("85,5"). Di luar 0–100 atau bukan angka → ok: false dengan pesan.
 */
function bacaNilai_(isian) {
  if (isian === null || isian === undefined) return { ok: true, nilai: null };
  if (typeof isian === 'number') {
    if (!isFinite(isian)) return { ok: false, nilai: null, pesan: 'Nilai tidak valid.' };
    return rentangNilai_(isian, String(isian));
  }
  var teks = String(isian).trim();
  if (teks === '' || teks === '-') return { ok: true, nilai: null };
  var baku = teks.replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(baku)) return { ok: false, nilai: null, pesan: '"' + teks + '" bukan angka.' };
  return rentangNilai_(Number(baku), teks);
}

function rentangNilai_(n, teks) {
  if (n < 0 || n > 100) return { ok: false, nilai: null, pesan: 'Nilai ' + teks + ' di luar rentang 0–100.' };
  return { ok: true, nilai: n };
}

/** Rata-rata dari nilai yang terisi saja. Tidak ada yang terisi → null (bukan 0, bukan error). */
function rataRata_(daftar) {
  var jumlah = 0, banyak = 0;
  (daftar || []).forEach(function (n) {
    if (typeof n === 'number' && isFinite(n)) { jumlah += n; banyak++; }
  });
  return banyak ? jumlah / banyak : null;
}

/** Pembulatan setengah ke atas yang kebal galat desimal (84,4999999 → 84, 84,5 → 85). */
function bulatkan_(n, desimal) {
  if (n === null || n === undefined) return null;
  var k = Math.pow(10, desimal || 0);
  return Math.round(n * k + 1e-7) / k;
}

/* ---------- aturan sekolah ---------- */

/** Memeriksa bobot nilai rapor. Mengembalikan daftar pesan kesalahan (kosong = benar). */
function cekBobot_(bobot) {
  var salah = [];
  if (!bobot) return ['Bobot nilai belum diatur.'];
  ['lingkup', 'akhir'].forEach(function (k) {
    var v = bobot[k];
    if (typeof v !== 'number' || !isFinite(v) || v < 0 || v > 100) salah.push('Bobot ' + k + ' harus angka 0–100.');
  });
  if (!salah.length && bobot.lingkup + bobot.akhir !== 100) {
    salah.push('Jumlah bobot harus 100%, sekarang ' + (bobot.lingkup + bobot.akhir) + '%.');
  }
  return salah;
}

/** Memeriksa tabel KKTP: urut menurun, tanpa batas ganda, baris terakhir min 0. */
function cekKktp_(kktp) {
  var salah = [];
  if (!kktp || !kktp.length) return ['Tabel KKTP masih kosong.'];
  for (var i = 0; i < kktp.length; i++) {
    var b = kktp[i];
    if (typeof b.min !== 'number' || b.min < 0 || b.min > 100) salah.push('Batas KKTP baris ' + (i + 1) + ' harus angka 0–100.');
    if (!String(b.predikat || '').trim()) salah.push('Predikat KKTP baris ' + (i + 1) + ' masih kosong.');
    if (i > 0 && !(b.min < kktp[i - 1].min)) salah.push('Batas KKTP harus urut menurun dan tidak boleh sama (baris ' + (i + 1) + ').');
  }
  if (kktp[kktp.length - 1].min !== 0) salah.push('Batas KKTP baris terakhir harus 0 agar semua nilai punya predikat.');
  return salah;
}

/** KKTP satu TP: angka 0–100 (koma boleh) atau null bila kosong/tidak sah. */
function angkaKktp_(v) {
  var t = String(v === null || v === undefined ? '' : v).trim().replace(',', '.');
  if (t === '' || isNaN(Number(t))) return null;
  var n = Number(t);
  return n >= 0 && n <= 100 ? n : null;
}

/** Baris KKTP untuk sebuah nilai. Nilai kosong → null. */
function barisKktp_(nilai, kktp) {
  if (nilai === null || nilai === undefined) return null;
  for (var i = 0; i < kktp.length; i++) if (nilai >= kktp[i].min) return kktp[i];
  return kktp[kktp.length - 1];
}

/* ---------- nilai satu mapel ---------- */

/**
 * Menghitung nilai rapor satu siswa untuk satu mapel.
 *
 * isian = {
 *   tp:  [{ kode: 'TP1', materi: 'Keliling dan Luas Bangun Datar', nilai: 85 }, ...]  // sumatif lingkup materi
 *   akhir: [80, 90]                                                                 // sumatif akhir semester (mis. teori, praktik)
 * }
 * aturan = { bobot, kktp, deskripsi, panggilan }
 *
 * Hasil selalu berbentuk sama, tidak pernah melempar error karena isian kosong:
 * { nilai, nilaiLingkup, nilaiAkhir, predikat, lengkap, peringatan[], tertinggi, terendah,
 *   deskripsiTinggi, deskripsiRendah, salah[] }
 * "salah" berisi isian yang ditolak (bukan angka / di luar 0–100); isian itu tidak ikut dihitung.
 */
function hitungNilaiMapel_(isian, aturan) {
  aturan = aturan || {};
  var bobot = aturan.bobot || BOBOT_BAWAAN;
  var kktp = aturan.kktp || KKTP_BAWAAN;
  var gaya = aturan.deskripsi || DESKRIPSI_BAWAAN;
  var hasil = {
    nilai: null, nilaiLingkup: null, nilaiAkhir: null, predikat: '', lengkap: false,
    peringatan: [], salah: [], tertinggi: null, terendah: null, deskripsiTinggi: '', deskripsiRendah: ''
  };

  var tp = [];
  ((isian && isian.tp) || []).forEach(function (t, i) {
    var b = bacaNilai_(t && t.nilai);
    var kode = (t && t.kode) || ('TP' + (i + 1));
    if (!b.ok) { hasil.salah.push(kode + ': ' + b.pesan); return; }
    if (b.nilai === null) return;
    var materi = String((t && t.materi) || '').trim();
    if (!materi) hasil.peringatan.push(kode + ' belum punya lingkup materi, sehingga tidak bisa masuk deskripsi.');
    tp.push({ kode: kode, materi: materi, nilai: b.nilai, kktp: angkaKktp_(t && t.kktp) });
  });

  var akhir = [];
  ((isian && isian.akhir) || []).forEach(function (n, i) {
    var b = bacaNilai_(n);
    if (!b.ok) { hasil.salah.push('Sumatif akhir ' + (i + 1) + ': ' + b.pesan); return; }
    if (b.nilai !== null) akhir.push(b.nilai);
  });

  hasil.nilaiLingkup = bulatkan_(rataRata_(tp.map(function (t) { return t.nilai; })), 2);
  hasil.nilaiAkhir = bulatkan_(rataRata_(akhir), 2);

  var adaL = hasil.nilaiLingkup !== null, adaA = hasil.nilaiAkhir !== null;
  if (adaL && adaA) {
    hasil.nilai = bulatkan_((rataRata_(tp.map(function (t) { return t.nilai; })) * bobot.lingkup +
      rataRata_(akhir) * bobot.akhir) / 100, 0);
    hasil.lengkap = true;
  } else if (adaL || adaA) {
    // Nilai sementara agar guru bisa melihat perkembangan; rapor tidak boleh dicetak sebelum lengkap.
    hasil.nilai = bulatkan_(adaL ? rataRata_(tp.map(function (t) { return t.nilai; })) : rataRata_(akhir), 0);
    hasil.peringatan.push(adaL ? 'Nilai sumatif akhir semester belum diisi (nilai masih sementara).'
      : 'Nilai sumatif lingkup materi belum diisi (nilai masih sementara).');
  } else {
    hasil.peringatan.push('Belum ada nilai yang diisi.');
  }
  if (hasil.salah.length) hasil.lengkap = false;

  var baris = barisKktp_(hasil.nilai, kktp);
  hasil.predikat = baris ? baris.predikat : '';

  var bermateri = tp.filter(function (t) { return t.materi; });
  if (bermateri.length) {
    /* KKTP per TP (17 Des 2026, keputusan pemilik). TP tanpa KKTP dianggap tercapai, jadi tanpa KKTP hasilnya sama
       persis seperti sebelumnya (tertinggi/terendah pertama).
       - Tertinggi (T, "Mencapai kompetensi …"): nilai tertinggi di antara TP yang mencapai KKTP; bila tidak ada yang
         mencapai, tetap nilai tertinggi (e-Rapor wajib ada satu T).
       - Terendah (R, "Perlu peningkatan …"): nilai terendah di antara TP yang belum mencapai KKTP; bila semua sudah
         mencapai KKTP, tetap TP bernilai terendah (pemilik: "perlu peningkatan" tetap muncul untuk nilai terendah). */
    var capai = function (t) { return t.kktp === null || t.nilai >= t.kktp; };
    var pilihT = bermateri.filter(capai);
    if (!pilihT.length) pilihT = bermateri;
    var tinggi = pilihT[0];
    pilihT.forEach(function (t) { if (t.nilai > tinggi.nilai) tinggi = t; });
    var belum = bermateri.filter(function (t) { return !capai(t) && t !== tinggi; });
    var calonR = belum.length ? belum : bermateri;
    var rendah = calonR[0];
    calonR.forEach(function (t) { if (t.nilai < rendah.nilai) rendah = t; });
    hasil.tertinggi = tinggi;
    hasil.deskripsiTinggi = kalimatCapaian_(gaya, kktp, aturan.panggilan, [tinggi], 'tinggi');
    // Satu TP saja, atau semua TP bernilai sama (dan tidak ada yang di bawah KKTP): tidak ada "terendah" yang bermakna.
    if (rendah !== tinggi && (belum.length || rendah.nilai < tinggi.nilai)) {
      hasil.terendah = rendah;
      hasil.deskripsiRendah = kalimatCapaian_(gaya, kktp, aturan.panggilan, [rendah], 'rendah');
    }
  }
  return hasil;
}

/**
 * Satu kalimat deskripsi untuk satu TP atau beberapa TP sekaligus (mis. dari beberapa seni).
 * TP dengan kalimat pembuka yang sama digabung: "… sangat baik dalam A dan B".
 * Pada mode predikat, kalimat pembuka yang berbeda menjadi anak kalimat: "… sangat baik dalam A dan … baik dalam B".
 */
function kalimatCapaian_(gaya, kktp, panggilan, daftarTp, arah) {
  var kelompok = [];
  daftarTp.forEach(function (tp) {
    var kalimat = String((gaya.mode === 'predikat'
      ? barisKktp_(tp.nilai, kktp).kalimat
      : (arah === 'tinggi' ? gaya.kalimatTinggi : gaya.kalimatRendah)) || '').trim();
    var materi = tp.materi.replace(/[.\s]+$/, '');
    var ada = kelompok.filter(function (k) { return k.kalimat === kalimat; })[0];
    if (ada) { if (ada.materi.indexOf(materi) < 0) ada.materi.push(materi); }
    else kelompok.push({ kalimat: kalimat, materi: [materi] });
  });
  var isi = gabungDaftar_(kelompok.map(function (k, i) {
    return (i === 0 ? k.kalimat : hurufKecilAwal_(k.kalimat)) + ' ' + gabungDaftar_(k.materi);
  }));
  var nama = String(panggilan || '').trim();
  var awal = gaya.pakaiPanggilan && nama ? 'Ananda ' + nama + ' ' + hurufKecilAwal_(isi) : hurufBesarAwal_(isi);
  return awal + '.';
}

/** ['a'] → 'a'; ['a','b'] → 'a dan b'; ['a','b','c'] → 'a, b, dan c'. */
function gabungDaftar_(daftar) {
  if (daftar.length <= 1) return daftar.join('');
  return daftar.slice(0, -1).join(', ') + (daftar.length > 2 ? ',' : '') + ' dan ' + daftar[daftar.length - 1];
}

/**
 * Nilai satu baris rapor yang terdiri dari beberapa bagian, mis. Seni dan Budaya untuk siswa yang
 * mengikuti Seni Musik dan Seni Rupa. Setiap bagian dihitung seperti mapel biasa (bobot, KKTP), lalu:
 * - nilai rapor = rata-rata nilai tiap bagian (sama seperti rapor Excel lama);
 * - deskripsi tertinggi/terendah = TP tertinggi/terendah tiap bagian, digabung dalam satu kalimat.
 *
 * bagian = [{ nama: 'Seni Musik', isian: { tp: [...], akhir: [...] } }, ...]
 * Hasil berbentuk sama dengan hitungNilaiMapel_, ditambah rincian[] per bagian.
 */
function hitungNilaiGabungan_(bagian, aturan) {
  aturan = aturan || {};
  var kktp = aturan.kktp || KKTP_BAWAAN;
  var gaya = aturan.deskripsi || DESKRIPSI_BAWAAN;
  var hasil = {
    nilai: null, nilaiLingkup: null, nilaiAkhir: null, predikat: '', lengkap: false,
    peringatan: [], salah: [], tertinggi: null, terendah: null, deskripsiTinggi: '', deskripsiRendah: '', rincian: []
  };
  if (!bagian || !bagian.length) {
    hasil.peringatan.push('Belum ada pilihan (mis. seni) untuk siswa ini.');
    return hasil;
  }
  var lengkap = true, tinggi = [], rendah = [], nilai = [];
  bagian.forEach(function (b) {
    var h = hitungNilaiMapel_(b.isian, aturan);
    hasil.rincian.push({ nama: b.nama, hasil: h });
    h.peringatan.forEach(function (x) { hasil.peringatan.push(b.nama + ': ' + x); });
    h.salah.forEach(function (x) { hasil.salah.push(b.nama + ': ' + x); });
    if (!h.lengkap) lengkap = false;
    if (h.nilai !== null) nilai.push(h.nilai);
    if (h.tertinggi) tinggi.push(h.tertinggi);
    if (h.terendah) rendah.push(h.terendah);
  });
  hasil.nilai = bulatkan_(rataRata_(nilai), 0);
  hasil.lengkap = lengkap && nilai.length === bagian.length;
  var baris = barisKktp_(hasil.nilai, kktp);
  hasil.predikat = baris ? baris.predikat : '';
  if (tinggi.length) hasil.deskripsiTinggi = kalimatCapaian_(gaya, kktp, aturan.panggilan, tinggi, 'tinggi');
  if (rendah.length) hasil.deskripsiRendah = kalimatCapaian_(gaya, kktp, aturan.panggilan, rendah, 'rendah');
  return hasil;
}

/** "Seni Musik, Seni Rupa" → ['Seni Musik', 'Seni Rupa']. */
function pecahSeni_(seni) {
  return String(seni || '').split(',').map(function (x) { return x.trim(); }).filter(String);
}

function hurufBesarAwal_(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
function hurufKecilAwal_(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : s; }

/* ---------- kokurikuler ---------- */

/**
 * Deskripsi kokurikuler satu siswa.
 * capaian = [{ dimensi: 'Kolaborasi', subdimensi: 'Kerja sama', level: 'Cakap' }, ...]
 * narasi  = { 'Kerja sama': { 'Mahir': '...', 'Cakap': '...', 'Berkembang': '...' }, ... }
 * Hasil: { teks, peringatan[] }. Tidak pernah menghasilkan error, berapa pun dimensi yang terisi.
 *
 * Narasi adalah teks tahapan Kepka 058 apa adanya, jadi kalimatnya disusun agar teks itu tidak perlu diubah:
 *   "Ananda X sudah baik dalam dimensi profil A, yaitu {narasi tahap yang dicapai},
 *    dan masih perlu bimbingan dalam dimensi profil B agar dapat {narasi satu tahap di atasnya}."
 * Bila capaian tertingginya pun masih Berkembang, kalimat awalnya "mulai berkembang dalam dimensi profil A".
 */
function deskripsiKokurikuler_(panggilan, capaian, narasi) {
  var peringatan = [];
  var nama = String(panggilan || '').trim();
  var awal = nama ? 'Ananda ' + nama : 'Ananda';
  var terisi = [];
  var narasiDari = function (sub, level) {
    return String((narasi && narasi[sub] && narasi[sub][level]) || '').trim().replace(/[.\s]+$/, '');
  };
  (capaian || []).forEach(function (c) {
    if (!c || !String(c.level || '').trim()) return;
    var level = String(c.level).trim();
    var urut = LEVEL_KOKURIKULER.indexOf(level);
    if (urut < 0) { peringatan.push('Capaian "' + level + '" pada ' + c.dimensi + ' tidak dikenal.'); return; }
    var teks = narasiDari(c.subdimensi, level);
    if (!teks) peringatan.push('Narasi untuk ' + c.subdimensi + ' (' + level + ') belum ada di Master Narasi.');
    terisi.push({
      dimensi: c.dimensi, narasi: teks, skor: LEVEL_KOKURIKULER.length - urut,
      // tahap berikutnya sebagai arah bimbingan; kosong bila sudah Mahir
      target: urut > 0 ? narasiDari(c.subdimensi, LEVEL_KOKURIKULER[urut - 1]) : ''
    });
  });

  if (!terisi.length) {
    peringatan.push('Capaian kokurikuler belum diisi.');
    return { teks: '', peringatan: peringatan };
  }

  var tinggi = terisi[0], rendah = terisi[0];
  terisi.forEach(function (t) {
    if (t.skor > tinggi.skor) tinggi = t;
    if (t.skor < rendah.skor) rendah = t;
  });

  var masihBerkembang = tinggi.skor === 1;
  var teks = awal + (masihBerkembang ? ' mulai berkembang' : ' sudah baik') + ' dalam dimensi profil ' + tinggi.dimensi +
    (tinggi.narasi ? ', yaitu ' + tinggi.narasi : '');
  if (rendah !== tinggi && rendah.skor < tinggi.skor) {
    teks += ', dan masih perlu bimbingan dalam dimensi profil ' + rendah.dimensi +
      (rendah.target ? ' agar dapat ' + rendah.target : '');
  } else if (masihBerkembang && tinggi.target) {
    teks += ', dan masih perlu bimbingan agar dapat ' + tinggi.target;
  }
  return { teks: teks + '.', peringatan: peringatan };
}

/* ---------- rekap kelas ---------- */

/**
 * Peringkat kelas. daftar = [{ id, jumlah }]. Jumlah sama → peringkat sama (1, 2, 2, 4).
 * Siswa yang jumlahnya kosong tidak diberi peringkat. Hasil: { id: peringkat }.
 */
function peringkat_(daftar) {
  var ada = (daftar || []).filter(function (d) { return typeof d.jumlah === 'number' && isFinite(d.jumlah); });
  ada.sort(function (a, b) { return b.jumlah - a.jumlah; });
  var hasil = {};
  ada.forEach(function (d, i) {
    hasil[d.id] = (i > 0 && Math.abs(d.jumlah - ada[i - 1].jumlah) < 1e-9) ? hasil[ada[i - 1].id] : i + 1;
  });
  return hasil;
}

/* ---------- kelas, fase, kenaikan ---------- */

function cekKelas_(kelas) {
  var k = Number(kelas);
  if (!(k >= 1 && k <= 6 && Math.floor(k) === k)) throw new Error('Kelas harus 1 sampai 6, bukan "' + kelas + '".');
  return k;
}

function faseKelas_(kelas) { return FASE_KELAS[cekKelas_(kelas)]; }

/**
 * Keterangan kenaikan/kelulusan di rapor.
 * Semester 1: tidak ada keterangan (tampil = false).
 * Semester 2: kelas 1–5 → naik/tinggal kelas, kelas 6 → lulus/tidak lulus.
 * status: 'naik' | 'tinggal' (untuk kelas 6: 'naik' berarti lulus).
 */
function keteranganKenaikan_(kelas, semester, status) {
  var k = cekKelas_(kelas);
  var s = Number(semester);
  if (s !== 1 && s !== 2) throw new Error('Semester harus 1 atau 2, bukan "' + semester + '".');
  if (s === 1) return { tampil: false, teks: '', peringatan: [] };
  var st = String(status || '').trim().toLowerCase();
  if (st !== 'naik' && st !== 'tinggal') {
    return { tampil: true, teks: '', peringatan: ['Keputusan ' + (k === 6 ? 'kelulusan' : 'kenaikan kelas') + ' belum diisi.'] };
  }
  var teks;
  if (k === 6) teks = st === 'naik' ? 'LULUS' : 'TIDAK LULUS';
  else teks = st === 'naik' ? 'Naik ke kelas ' + ROMAWI[k + 1] + ' (' + angkaKata_(k + 1) + ')'
    : 'Tinggal di kelas ' + ROMAWI[k] + ' (' + angkaKata_(k) + ')';
  return { tampil: true, teks: teks, peringatan: [] };
}

function angkaKata_(n) { return ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam'][n]; }

/* ---------- data siswa ---------- */

function normalisasiAgama_(isian) {
  var kunci = String(isian || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return ALIAS_AGAMA[kunci] || null;
}

/**
 * Memeriksa daftar siswa sebelum disimpan.
 * siswa = [{ nama, nisn, nis, jk, agama, seni }]; aturan = { seniDitawarkan: [...] }
 * Hasil: daftar pesan kesalahan berisi nomor baris (mulai 1). Kosong = semua benar.
 */
function cekDaftarSiswa_(siswa, aturan) {
  var salah = [];
  var nisnDipakai = {}, nisDipakai = {};
  var seni = (aturan && aturan.seniDitawarkan) || PILIHAN_SENI;
  (siswa || []).forEach(function (s, i) {
    var baris = 'Baris ' + (i + 1) + (s && s.nama ? ' (' + String(s.nama).trim() + ')' : '') + ': ';
    if (!s || !String(s.nama || '').trim()) { salah.push(baris + 'nama siswa kosong.'); return; }
    var nisn = String(s.nisn || '').trim();
    if (nisn) {
      if (!/^\d{10}$/.test(nisn)) salah.push(baris + 'NISN harus 10 digit angka.');
      else if (nisnDipakai[nisn]) salah.push(baris + 'NISN sama dengan baris ' + nisnDipakai[nisn] + '.');
      else nisnDipakai[nisn] = i + 1;
    }
    var nis = String(s.nis || '').trim();
    if (nis) {
      if (nisDipakai[nis]) salah.push(baris + 'NIS sama dengan baris ' + nisDipakai[nis] + '.');
      else nisDipakai[nis] = i + 1;
    }
    var jk = String(s.jk || '').trim().toUpperCase();
    if (jk !== 'L' && jk !== 'P') salah.push(baris + 'jenis kelamin harus L atau P.');
    if (!normalisasiAgama_(s.agama)) salah.push(baris + 'agama "' + (s.agama || '') + '" tidak dikenal.');
    pecahSeni_(s.seni).forEach(function (x) {
      if (seni.indexOf(x) < 0) salah.push(baris + 'seni pilihan "' + x + '" tidak ditawarkan sekolah.');
    });
  });
  return salah;
}

window.HITUNG_NILAI = { mapel: hitungNilaiMapel_ };
})();
