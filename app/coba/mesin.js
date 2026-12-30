/* 🧪 Mode Coba Daftar Nilai Digital: mesin hitung di perangkat (dibuat otomatis oleh buat_coba.js; jangan disunting). */
window.COBA_MESIN = function () {
/* ===== Mesin Berkas Offline Daftar Nilai Digital: tiruan layanan Google di perangkat guru =====
 * Isi berkas ini + kode server (.gs) + mesin-ekor.js digabung oleh `node gabung.js` menjadi dist/MesinOffline.html.
 * Dijalankan halaman sebagai badan fungsi: new Function(isi)() → { pasang, layani, ekspor }.
 * Berbeda dengan tes/tiruan-gas.js: tanpa Node (murni peramban), tanpa email/Drive/Pusat.
 */
var TANPA_ONLINE_ = function () { throw galatPengguna_('Bagian ini hanya bisa dipakai saat tersambung internet, di aplikasi online.'); };

/* SHA-256 / HMAC-SHA256 sinkron (byte bertanda seperti Utilities milik Google). */
function sha256Bytes_(bytes) {
  var K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  var m = bytes.slice(), l = m.length * 8;
  m.push(0x80);
  while (m.length % 64 !== 56) m.push(0);
  for (var s = 56; s >= 0; s -= 8) m.push(s >= 32 ? Math.floor(l / Math.pow(2, s)) & 255 : (l >>> s) & 255);
  var w = new Array(64);
  for (var i = 0; i < m.length; i += 64) {
    for (var t = 0; t < 16; t++) w[t] = (m[i + t * 4] << 24) | (m[i + t * 4 + 1] << 16) | (m[i + t * 4 + 2] << 8) | m[i + t * 4 + 3];
    for (t = 16; t < 64; t++) {
      var a0 = w[t - 15], a1 = w[t - 2];
      var s0 = ((a0 >>> 7) | (a0 << 25)) ^ ((a0 >>> 18) | (a0 << 14)) ^ (a0 >>> 3);
      var s1 = ((a1 >>> 17) | (a1 << 15)) ^ ((a1 >>> 19) | (a1 << 13)) ^ (a1 >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
    }
    var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (t = 0; t < 64; t++) {
      var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      var t1 = (h + S1 + ((e & f) ^ (~e & g)) + K[t] + w[t]) | 0;
      var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      var t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  var out = [];
  H.forEach(function (x) { out.push((x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255); });
  return out;
}
function utf8Bytes_(teks) {
  var s = unescape(encodeURIComponent(String(teks))), b = [];
  for (var i = 0; i < s.length; i++) b.push(s.charCodeAt(i));
  return b;
}
function bertanda_(bytes) { return bytes.map(function (x) { return x > 127 ? x - 256 : x; }); }
function hmac256_(teks, kunci) {
  var k = utf8Bytes_(kunci);
  if (k.length > 64) k = sha256Bytes_(k);
  while (k.length < 64) k.push(0);
  var ip = k.map(function (x) { return x ^ 0x36; }), op = k.map(function (x) { return x ^ 0x5c; });
  return sha256Bytes_(op.concat(sha256Bytes_(ip.concat(utf8Bytes_(teks)))));
}

function tanpaEfek_(target) {
  var p = new Proxy(target, { get: function (t, k) { return k in t ? t[k] : function () { return p; }; } });
  return p;
}

function Sheet_(nama) { this.nama = nama; this.data = []; this.teks = {}; this.maks = 1000; }
Sheet_.prototype.getName = function () { return this.nama; };
Sheet_.prototype.getLastRow = function () {
  for (var i = this.data.length; i > 0; i--) {
    var r = this.data[i - 1] || [];
    for (var j = 0; j < r.length; j++) if (r[j] !== '' && r[j] !== undefined) return i;
  }
  return 0;
};
Sheet_.prototype.getMaxRows = function () { return Math.max(this.maks, this.data.length); };
Sheet_.prototype.insertRowsAfter = function (_, banyak) { this.maks = this.getMaxRows() + banyak; };
Sheet_.prototype.appendRow = function (r) { this.data[this.getLastRow()] = r.slice(); return this; };
Sheet_.prototype.deleteRow = function (n) { this.data.splice(n - 1, 1); };
Sheet_.prototype.setFrozenRows = function () { return this; };
Sheet_.prototype.getDataRange = function () {
  var akhir = this.getLastRow(), lebar = 1;
  for (var i = 0; i < akhir; i++) lebar = Math.max(lebar, (this.data[i] || []).length);
  return this.getRange(1, 1, Math.max(akhir, 1), lebar);
};
Sheet_.prototype.getRange = function (baris, kolom, banyak, lebar) {
  banyak = banyak || 1; lebar = lebar || 1;
  var sh = this, r = {};
  r.getValues = function () {
    var hasil = [];
    for (var i = 0; i < banyak; i++) {
      var row = sh.data[baris - 1 + i] || [], isi = [];
      for (var j = 0; j < lebar; j++) { var v = row[kolom - 1 + j]; isi.push(v === undefined ? '' : (v instanceof Date ? new Date(v.getTime()) : v)); }
      hasil.push(isi);
    }
    return hasil;
  };
  r.getDisplayValues = function () { return r.getValues().map(function (row) { return row.map(function (x) { return String(x); }); }); };
  r._tulis = function (i, j, x) {
    var b = baris - 1 + i, k = kolom - 1 + j;
    while (sh.data.length <= b) sh.data.push([]);
    // Seperti Google Sheets: teks berupa angka menjadi angka, kecuali kolom berformat teks (STRUKTUR_SEKOLAH.teks).
    if (typeof x === 'string' && /^\d+(\.\d+)?$/.test(x) && !sh.teks[k]) x = Number(x);
    sh.data[b][k] = x;
  };
  r.setValues = function (v) {
    if (v.length !== banyak || v.some(function (x) { return x.length !== lebar; })) throw new Error('Ukuran data tidak cocok dengan rentang.');
    v.forEach(function (row, i) { row.forEach(function (x, j) { r._tulis(i, j, x); }); });
    return r.__diri;
  };
  r.setValue = function (x) { r._tulis(0, 0, x); return r.__diri; };
  r.clearContent = function () { for (var i = 0; i < banyak; i++) for (var j = 0; j < lebar; j++) r._tulis(i, j, ''); return r.__diri; };
  r.__diri = tanpaEfek_(r);
  return r.__diri;
};

function Spreadsheet_(id) { this.id = id; this.sheets = []; }
Spreadsheet_.prototype.getId = function () { return this.id; };
Spreadsheet_.prototype.getName = function () { return 'Berkas offline'; };
Spreadsheet_.prototype.getSpreadsheetTimeZone = function () { return 'Asia/Jakarta'; };
Spreadsheet_.prototype.getSheets = function () { return this.sheets.slice(); };
Spreadsheet_.prototype.getSheetByName = function (n) { for (var i = 0; i < this.sheets.length; i++) if (this.sheets[i].nama === n) return this.sheets[i]; return null; };
Spreadsheet_.prototype.insertSheet = function (n) { var s = new Sheet_(n); this.sheets.push(s); return s; };

var CACHE_OFFLINE_ = {};
var CacheService = { getScriptCache: function () {
  return {
    get: function (k) { var v = CACHE_OFFLINE_[k]; return v && v.sampai > Date.now() ? v.isi : null; },
    put: function (k, isi, detik) { CACHE_OFFLINE_[k] = { isi: String(isi), sampai: Date.now() + (detik || 600) * 1000 }; },
    remove: function (k) { delete CACHE_OFFLINE_[k]; },
    removeAll: function (ks) { ks.forEach(function (k) { delete CACHE_OFFLINE_[k]; }); }
  };
} };
var LockService = { getScriptLock: function () { return { tryLock: function () { return true; }, waitLock: function () {}, releaseLock: function () {} }; } };
var MailApp = { getRemainingDailyQuota: function () { return 0; }, sendEmail: TANPA_ONLINE_ };
var DriveApp = { createFolder: TANPA_ONLINE_, getFileById: TANPA_ONLINE_, getFolderById: TANPA_ONLINE_, getRootFolder: TANPA_ONLINE_ };
var UrlFetchApp = { fetch: TANPA_ONLINE_ };
var ScriptApp = { getOAuthToken: function () { return ''; } };
var SpreadsheetApp = { getActive: TANPA_ONLINE_, openById: TANPA_ONLINE_, create: TANPA_ONLINE_ };
var HtmlService = { createHtmlOutput: TANPA_ONLINE_, createHtmlOutputFromFile: TANPA_ONLINE_ };
var ContentService = { MimeType: { JSON: 'json' }, createTextOutput: TANPA_ONLINE_ };
var Logger = { log: function () {} };
var Sheets; // layanan lanjutan tidak ada: pembacaan memakai cara biasa
var BULAN_FMT_ = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var Utilities = {
  DigestAlgorithm: { SHA_256: 'sha256' },
  computeDigest: function (alg, teks) { return bertanda_(sha256Bytes_(utf8Bytes_(teks))); },
  computeHmacSha256Signature: function (teks, kunci) { return bertanda_(hmac256_(teks, kunci)); },
  base64Encode: function (bytes) { return btoa(String.fromCharCode.apply(null, bytes.map(function (b) { return b < 0 ? b + 256 : b; }))); },
  getUuid: function () {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  },
  sleep: function () {},
  /* Zona Asia/Jakarta (WIB, +0700 tetap). Pola: yyyy MMMM MM M dd d HH mm ss Z. */
  formatDate: function (d, zona, pola) {
    var w = new Date(d.getTime() + 7 * 3600000), dua = function (n) { return (n < 10 ? '0' : '') + n; };
    var isi = { yyyy: String(w.getUTCFullYear()), MMMM: BULAN_FMT_[w.getUTCMonth()], MM: dua(w.getUTCMonth() + 1), M: String(w.getUTCMonth() + 1),
      dd: dua(w.getUTCDate()), d: String(w.getUTCDate()), HH: dua(w.getUTCHours()), mm: dua(w.getUTCMinutes()), ss: dua(w.getUTCSeconds()), Z: '+0700' };
    return String(pola).replace(/yyyy|MMMM|MM|M|dd|d|HH|mm|ss|Z/g, function (k) { return isi[k]; });
  }
};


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


/* ===== Narasi.gs ===== */
/**
 * Aplikasi Rapor SD — Master Narasi kokurikuler bawaan.
 * NARASI_BAWAAN adalah rubrik tahapan capaian jenjang SD dari Kepka BSKAP Nomor 058/H/KR/2025, disalin huruf demi huruf
 * (termasuk ejaan aslinya). JANGAN diubah agar kalimatnya "enak": tes/kepka.test.js membandingkannya dengan teks resmi.
 * Disalin ke sheet "Master Narasi" setiap sekolah baru; sekolah boleh mengubahnya di sana, dan aplikasi menandai
 * narasi sekolah yang berbeda dari teks resmi.
 * Kolom: subdimensi, level (Mahir / Cakap / Berkembang), narasi.
 */

var NARASI_BAWAAN = [
  ['Hubungan dengan Tuhan Yang Maha Esa', 'Mahir', 'Melaksanakan ibadah secara mandiri sesuai ajaran Tuhan Yang Maha Esa secara konsisten dalam kehidupan nyata serta menjadi contoh dalam beribadah dan sikap religius di sekolah dan keluarga.'],
  ['Hubungan dengan Tuhan Yang Maha Esa', 'Cakap', 'Membiasakan diri melaksanakan ajaran Tuhan Yang Maha Esa dalam kehidupan nyata secara konsisten dengan bimbingan orang tua dan guru serta mampu mensyukurinya.'],
  ['Hubungan dengan Tuhan Yang Maha Esa', 'Berkembang', 'Mengenal ajaran Tuhan Yang Maha Esa melalui cerita, doa, dan praktek ibadah sesuai agamanya serta mulai memahami nilai kebaikan dalam kehidupan nyata.'],
  ['Hubungan dengan sesama Manusia', 'Mahir', 'Mampu mengajak teman sebaya untuk peduli terhadap lingkungan serta menunjukkan inisiatif dalam menjaga kebersihan lingkungan dan kelestarian alam sekitar.'],
  ['Hubungan dengan sesama Manusia', 'Cakap', 'Membiasakan bersikap jujur, adil, peduli, dan bertanggung jawab dalam interaksi dalam kehidupan nyata.'],
  ['Hubungan dengan sesama Manusia', 'Berkembang', 'Mengenal dan mencoba bersikap jujur, peduli, dan tanggung jawab dengan bimbingan.'],
  ['Hubungan dengan Lingkungan Alam', 'Mahir', 'Menjadi contoh bagi teman dalam kepedulian lingkungan serta mampu menunjukkan inisiatif dalam menjaga kebersihan lingkungan dan kelestarian alam.'],
  ['Hubungan dengan Lingkungan Alam', 'Cakap', 'Membiasakan menjaga kebersihan lingkungan dan kelestarian alam secara konsisten dan mandiri.'],
  ['Hubungan dengan Lingkungan Alam', 'Berkembang', 'Menunjukkan pemahaman tentang pentingnya menjaga kebersihan lingkungan dan kelestarian alam dengan bimbingan.'],
  ['Kewargaan Lokal', 'Mahir', 'Berperilaku sesuai aturan, norma, dan nilai sosial budaya yang berlaku di keluarga, satuan pendidikan, dan masyarakat secara mandiri.'],
  ['Kewargaan Lokal', 'Cakap', 'Berperilaku sesuai aturan, norma, dan nilai sosial budaya yang berlaku di keluarga, satuan pendidikan, dan masyarakat dengan bimbingan.'],
  ['Kewargaan Lokal', 'Berkembang', 'Menunjukkan kesadaran atas aturan, norma, dan nilai sosial budaya yang berlaku di keluarga, satuan pendidikan, dan masyarakat.'],
  ['Kewargaan Nasional', 'Mahir', 'Berperilaku sesuai aturan, norma, dan nilai sosial budaya yang berlaku di lingkup nasional secara mandiri.'],
  ['Kewargaan Nasional', 'Cakap', 'Berperilaku sesuai aturan, norma, dan nilai sosial budaya yang berlaku di lingkup nasional dengan bimbingan.'],
  ['Kewargaan Nasional', 'Berkembang', 'Menunjukkan kesadaran atas aturan, norma, dan nilai sosial budaya yang berlaku di lingkup nasional.'],
  ['Kewargaan Global', 'Mahir', 'Berperilaku sesuai aturan, norma, dan nilai sosial budaya yang berlaku di lingkup global dan menghargai keberagamannya dengan tetap menjaga identitas diri dan budaya nasional.'],
  ['Kewargaan Global', 'Cakap', 'Mengenal aturan, norma, dan nilai sosial budaya yang berlaku di lingkup global untuk menguatkan wawasan kebangsaan.'],
  ['Kewargaan Global', 'Berkembang', 'Mengenali keberadaan negara lain di dunia dan simbol-simbolnya.'],
  ['Penyampaian Argumentasi', 'Mahir', 'Menyampaikan argumen sederhana secara runtut disertai alasan secara mandiri.'],
  ['Penyampaian Argumentasi', 'Cakap', 'Menyampaikan argumen sederhana secara runtut disertai alasan.'],
  ['Penyampaian Argumentasi', 'Berkembang', 'Menyampaikan argumen sederhana namun belum tepat.'],
  ['Pengambilan Keputusan', 'Mahir', 'Mengambil keputusan secara logis berdasarkan informasi yang relevan secara mandiri.'],
  ['Pengambilan Keputusan', 'Cakap', 'Mengambil keputusan secara logis berdasarkan informasi yang relevan.'],
  ['Pengambilan Keputusan', 'Berkembang', 'Mengambil keputusan namun belum logis dan belum berdasarkan informasi yang relevan.'],
  ['Penyelesaian Masalah', 'Mahir', 'Menyelesaikan masalah sederhana dan menghasilkan solusi yang tepat sesuai dengan konteks secara mandiri.'],
  ['Penyelesaian Masalah', 'Cakap', 'Menyelesaikan masalah sederhana dan menghasilkan solusi yang tepat sesuai dengan konteks.'],
  ['Penyelesaian Masalah', 'Berkembang', 'Menyelesaikan masalah sederhana dan menghasilkan solusi namun kurang tepat.'],
  ['Gagasan baru', 'Mahir', 'Menyampaikan beberapa gagasan sederhana dengan jelas, logis, dan relevan.'],
  ['Gagasan baru', 'Cakap', 'Menyampaikan gagasan sederhana dengan runtut dan jelas.'],
  ['Gagasan baru', 'Berkembang', 'Menyampaikan gagasan secara sederhana meskipun belum runtut.'],
  ['Fleksibilitas berpikir', 'Mahir', 'Menemukan beberapa solusi alternatif dan memberikan umpan balik pada alternatif solusinya.'],
  ['Fleksibilitas berpikir', 'Cakap', 'Menemukan solusi alternatif dengan mengadaptasi berbagai gagasan.'],
  ['Fleksibilitas berpikir', 'Berkembang', 'Menemukan solusi masalah sederhana yang ditemui di lingkungan kelas dengan bantuan orang dewasa.'],
  ['Karya', 'Mahir', 'Membuat tindakan dan/atau karya sederhana yang kreatif dengan berbagai ide yang sesuai minat dan kesukaannya serta mengkritisi tindakan dan/atau karya yang dihasilkan.'],
  ['Karya', 'Cakap', 'Membuat tindakan dan/atau karya sederhana yang kreatif dengan berbagai ide yang sesuai minat dan kesukaannya.'],
  ['Karya', 'Berkembang', 'Membuat tindakan dan/atau karya sederhana yang kreatif sesuai minat dan kesukannya.'],
  ['Peduli', 'Mahir', 'Menunjukkan inisiatif kepedulian secara konsisten pada teman sebaya dan anggota keluarga di lingkungan satuan pendidikan dan keluarga.'],
  ['Peduli', 'Cakap', 'Menunjukkan kepedulian secara konsisten pada teman sebaya dan anggota keluarga dengan bimbingan guru dan orang tua di lingkungan satuan pendidikan dan keluarga.'],
  ['Peduli', 'Berkembang', 'Mulai menunjukkan kepedulian pada teman sebaya dan anggota keluarga dengan bimbingan guru dan orang tua di lingkungan satuan pendidikan dan keluarga.'],
  ['Berbagi', 'Mahir', 'Menunjukkan inisiatif untuk berbagi hal yang dianggap penting dan berharga kepada teman atau anggota keluarga.'],
  ['Berbagi', 'Cakap', 'Berbagi hal yang dianggap penting dan berharga kepada teman atau anggota keluarga dengan bimbingan guru dan orang tua.'],
  ['Berbagi', 'Berkembang', 'Mulai berbagi hal yang dianggap penting dan berharga kepada teman sebaya dan anggota keluarga dengan bimbingan guru dan orang tua.'],
  ['Kerja sama', 'Mahir', 'Menunjukkan inisiatif untuk bekerjasama dengan teman sebaya dan anggota keluarga di lingkungan satuan pendidikan dan keluarga.'],
  ['Kerja sama', 'Cakap', 'Bekerjasama dengan teman sebaya dan anggota keluarga dengan bimbingan guru dan orang tua di lingkungan satuan pendidikan dan keluarga.'],
  ['Kerja sama', 'Berkembang', 'Mulai bekerjasama dengan teman sebaya dan anggota keluarga dengan bimbingan guru dan orang tua di lingkungan satuan pendidikan dan keluarga.'],
  ['Bertanggung Jawab', 'Mahir', 'Berlatih mencapai tujuan pembelajaran yang telah ditentukan sendiri secara tepat waktu.'],
  ['Bertanggung Jawab', 'Cakap', 'Berlatih menetapkan tujuan pembelajaran untuk dirinya.'],
  ['Bertanggung Jawab', 'Berkembang', 'Melakukan upaya mencapai tujuan pembelajaran sesuai arahan.'],
  ['Kepemimpinan', 'Mahir', 'Berinisiatif untuk menjalankan peran dalam konteks pembelajaran secara otonom.'],
  ['Kepemimpinan', 'Cakap', 'Menjalankan peran yang diberikan dalam konteks pembelajaran dengan arahan minimal.'],
  ['Kepemimpinan', 'Berkembang', 'Menjalankan peran yang diberikan dalam konteks pembelajaran sesuai arahan.'],
  ['Pengembangan Diri', 'Mahir', 'Mengenal minat dan bakat sebagai potensi diri dan mengeksplorasi berbagai kegiatan pengembangan diri dengan bimbingan minimal.'],
  ['Pengembangan Diri', 'Cakap', 'Mengenal minat dan bakat sebagai potensi diri dan mengeksplorasi berbagai kegiatan pengembangan diri dengan bimbingan.'],
  ['Pengembangan Diri', 'Berkembang', 'Mengenal minat dan bakat sebagai potensi diri dengan bimbingan penuh.'],
  ['Hidup bersih dan sehat', 'Mahir', 'Mengajak orang lain untuk bersama-sama berperilaku hidup bersih dan sehat dengan memperhatikan dan menjaga kebersihan diri secara otonom dan teratur.'],
  ['Hidup bersih dan sehat', 'Cakap', 'Berperilaku hidup bersih dan sehat dengan memperhatikan dan menjaga kebersihan diri dengan bimbingan minimal.'],
  ['Hidup bersih dan sehat', 'Berkembang', 'Berperilaku hidup bersih dan sehat dengan memperhatikan dan menjaga kebersihan diri namun masih perlu bimbingan.'],
  ['Kebugaran, kesehatan fisik, dan kesehatan mental', 'Mahir', 'Mengajak teman sebaya agar berperilaku sehat secara fisik dan mental, menjaga kebugaran dengan berolahraga secara teratur, menerapkan pola makan sehat dan bergizi seimbang, serta mengendalikan emosi dengan bimbingan minimal.'],
  ['Kebugaran, kesehatan fisik, dan kesehatan mental', 'Cakap', 'Berperilaku sehat fisik dan mental, menjaga kebugaran dengan berolahraga secara teratur, menerapkan pola makan sehat dan bergizi seimbang, serta mengendalikan emosi dengan bimbingan.'],
  ['Kebugaran, kesehatan fisik, dan kesehatan mental', 'Berkembang', 'Berperilaku sehat fisik dan mental, menjaga kebugaran dengan berolahraga secara teratur, menerapkan pola makan sehat dan bergizi seimbang, serta mengendalikan emosi dengan bimbingan penuh.'],
  ['Kesehatan Lingkungan', 'Mahir', 'Mengajak teman sebaya untuk meningkatkan kesehatan lingkungan rumah dan sekolah.'],
  ['Kesehatan Lingkungan', 'Cakap', 'Berperan aktif meningkatkan kesehatan lingkungan rumah dan sekolah.'],
  ['Kesehatan Lingkungan', 'Berkembang', 'Berperan aktif meningkatkan kesehatan lingkungan rumah dan sekolah dengan bimbingan penuh.'],
  ['Menyimak', 'Mahir', 'Mendengarkan secara aktif sejumlah teks lisan sederhana yang dipilih untuk mendapatkan informasi eksplisit dan implisit, dan memberikan tanggapan sederhana dan kritis.'],
  ['Menyimak', 'Cakap', 'Mendengarkan secara aktif sejumlah teks lisan sederhana yang dipilih untuk mendapatkan informasi eksplisit dan implisit, dan memberikan tanggapan sederhana.'],
  ['Menyimak', 'Berkembang', 'Mendengarkan secara aktif sejumlah teks lisan sederhana yang dipilih untuk mendapatkan informasi eksplisit dan implisit.'],
  ['Berbicara', 'Mahir', 'Menyampaikan, menggali, dan menanggapi secara lisan berbagai jenis informasi melalui teks lisan sederhana secara benar, tepat, lancar, dan efektif.'],
  ['Berbicara', 'Cakap', 'Menyampaikan, menggali, dan menanggapi secara lisan berbagai jenis informasi melalui teks lisan sederhana secara cukup tepat, lancar, dan efektif.'],
  ['Berbicara', 'Berkembang', 'Menyampaikan, menggali, dan menanggapi secara lisan berbagai jenis informasi melalui teks lisan sederhana namun belum tepat dan lancar.'],
  ['Membaca', 'Mahir', 'Membaca secara aktif sejumlah teks tertulis sederhana yang dipilih untuk mendapatkan informasi eksplisit dan implisit, dan memberikan tanggapan sederhana dan kritis.'],
  ['Membaca', 'Cakap', 'Membaca secara aktif sejumlah teks tertulis sederhana yang dipilih untuk mendapatkan informasi eksplisit dan implisit, dan memberikan tanggapan sederhana.'],
  ['Membaca', 'Berkembang', 'Membaca secara aktif sejumlah teks tertulis sederhana yang dipilih untuk mendapatkan informasi eksplisit dan implisit.'],
  ['Menulis', 'Mahir', 'Menyampaikan, menggali, dan menanggapi secara lisan berbagai jenis informasi melalui teks tertulis sederhana secara benar, tepat, lancar, dan efektif.'],
  ['Menulis', 'Cakap', 'Menyampaikan, menggali, dan menanggapi secara lisan berbagai jenis informasi melalui teks tertulis sederhana secara cukup tepat, lancar, dan efektif.'],
  ['Menulis', 'Berkembang', 'Menyampaikan, menggali, dan menanggapi secara lisan berbagai jenis informasi melalui teks tertulis sederhana namun belum tepat dan lancar.']
];

/**
 * Narasi bawaan versi lama (sebelum disamakan dengan Kepka 058). Baris Master Narasi sekolah yang isinya persis
 * salah satu teks ini belum pernah diubah sekolah, jadi dibaca sebagai teks resmi yang baru.
 */
var NARASI_BAWAAN_LAMA = [
  ['Hubungan dengan Tuhan Yang Maha Esa', 'Berkembang', 'mengenal ajaran Tuhan Yang Maha Esa melalui cerita, doa, dan praktik ibadah sesuai agamanya serta mulai memahami nilai kebaikan dalam kehidupan nyata'],
  ['Hubungan dengan sesama Manusia', 'Mahir', 'mengajak teman sebaya untuk peduli terhadap lingkungan serta menunjukkan inisiatif dalam menjaga kebersihan lingkungan dan kelestarian alam sekitar'],
  ['Hubungan dengan sesama Manusia', 'Berkembang', 'mengenal dan mencoba bersikap jujur, peduli, dan tanggung jawab'],
  ['Hubungan dengan Lingkungan Alam', 'Berkembang', 'menunjukkan pemahaman tentang pentingnya menjaga kebersihan lingkungan dan kelestarian alam'],
  ['Kewargaan Lokal', 'Cakap', 'berperilaku sesuai aturan, norma, dan nilai sosial budaya yang berlaku di keluarga, satuan pendidikan, dan masyarakat'],
  ['Kewargaan Nasional', 'Cakap', 'berperilaku sesuai aturan, norma, dan nilai sosial budaya yang berlaku di lingkup nasional'],
  ['Penyampaian Argumentasi', 'Berkembang', 'menyampaikan argumen sederhana agar tepat'],
  ['Penyelesaian Masalah', 'Berkembang', 'menyelesaikan masalah sederhana dan menghasilkan solusi agar tepat'],
  ['Gagasan baru', 'Mahir', 'menyampaikan beberapa gagasan sederhan dengan jelas, logis, dan relevan'],
  ['Gagasan baru', 'Berkembang', 'menyampaikan gagasan secara sederhana agar runtut'],
  ['Karya', 'Mahir', 'membuat tindakan dan/ atau karya sederhana yang kreatif dengan berbagai ide yang sesuai minat dan kesukaannya serta mengkritisi tindakan dan atau karya yang dihasilkan'],
  ['Karya', 'Cakap', 'membuat tindakan dan/ atau karya sederhana yang kreatif dengan berbagai ide yang sesuai minat dan kesukaannya'],
  ['Karya', 'Berkembang', 'membuat tindakan dan atau karya sederhana yang kreatif sesuai minat dan kesukaannya'],
  ['Peduli', 'Berkembang', 'menunjukkan kepedulian pada teman sebaya dan anggota keluarga dengan bimbingan guru dan orang tua di lingkungan satuan pendidikan dan keluarga'],
  ['Berbagi', 'Berkembang', 'memulai berbagi hal yang dianggap penting dan berharga kepada teman sebaya dan anggota keluarga dengan bimbingan guru dan orang tua'],
  ['Kerja sama', 'Berkembang', 'memulai bekerjasama dengan teman sebaya dan anggota keluarga dengan bimbingan guru dan orang tua di lingkungan satuan pendidikan dan keluarga'],
  ['Kepemimpinan', 'Mahir', 'berinisiatif untuk menjalankan peran dalam konteks pembelajaran otonom'],
  ['Pengembangan Diri', 'Cakap', 'mengenal minat dan bakat sebagai potensi diri dan mengeksplorasi berbagai kegiatan pengembangan diri'],
  ['Pengembangan Diri', 'Berkembang', 'mengenal minat dan bakat sebagai potensi diri'],
  ['Hidup bersih dan sehat', 'Berkembang', 'berperilaku hidup bersih dan sehat dengan memperhatikan dan menjaga kebersihan diri'],
  ['Kebugaran, kesehatan fisik, dan kesehatan mental', 'Cakap', 'berperilaku sehat fisik dan mental, menjaga kebugaran dengan berolahraga secara teratur, menerapkan pola makan sehat dan bergizi seimbang, serta mengendalikan emosi'],
  ['Kebugaran, kesehatan fisik, dan kesehatan mental', 'Berkembang', 'berperilaku sehat fisik dan mental, menjaga kebugaran dengan berolahraga secara teratur, menerapkan pola makan sehat dan bergizi seimbang, serta mengendalikan emosi'],
  ['Kesehatan Lingkungan', 'Berkembang', 'berperan aktif meningkatkan kesehatan lingkungan rumah dan sekolah'],
  ['Menyimak', 'Mahir', 'mendengarkan secara aktif sejumlah teks lisan sederhana yang dipilih untuk mendapatkan informasi eksplisit dan implisit dan memberikan tanggapan sederhana dan kritis'],
  ['Menyimak', 'Cakap', 'mendengarkan secara aktif sejumlah teks lisan sederhana yang dipilih untuk mendapatkan informasi eksplisit dan implisit dan memberikan tanggapan sederhana'],
  ['Berbicara', 'Berkembang', 'menyampaikan, menggali, dan menanggapi secara lisan berbagai jenis informasi melalui teks lisan sederhana agar tepat dan lancar'],
  ['Menulis', 'Berkembang', 'menyampaikan, menggali, dan menanggapi secara lisan berbagai jenis informasi melalui teks tertulis sederhana agar tepat']
];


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


/* ===== Kode.gs ===== */
/**
 * Aplikasi Rapor SD (Kurikulum Merdeka) — backend Google Apps Script.
 * Melayani halaman aplikasi Rapor Merdeka Digital untuk semua sekolah yang mendaftar.
 *
 * Proyek Apps Script ini berisi berkas: Kode.gs, Akun.gs, Sekolah.gs, Data.gs, Tp.gs, Nilai.gs, Kokurikuler.gs, WaliKelas.gs, Rapor.gs, Kunci.gs, TahunAjaran.gs, Kelulusan.gs, Uji.gs, Hitung.gs, Referensi.gs, Narasi.gs, Pantauan.gs.
 *
 * Cara pasang (sekali saja, dengan akun Google PENGELOLA, bukan akun pribadi):
 * 1. Buat Google Sheet baru, beri nama "Rapor SD - Pusat".
 * 2. Menu Ekstensi → Apps Script. Buat keenam belas berkas di atas (tombol + → Skrip) dan tempel isinya.
 * 3. Pilih fungsi "siapkan" di toolbar, klik Jalankan, lalu izinkan akses.
 * 4. Deploy → Deployment baru → Jenis: Aplikasi web.
 *    Jalankan sebagai: Saya. Yang memiliki akses: Siapa saja. Klik Deploy.
 * 5. Salin URL Aplikasi web (berakhiran /exec), tempel ke API_URL di rapor/index.html.
 *
 * Memperbarui kode: tempel kode baru, simpan, jalankan "siapkan" sekali,
 * lalu Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy. URL tetap sama.
 *
 * Setiap sekolah punya SATU akun (email sekolah + kata sandi khusus aplikasi ini) yang dipakai
 * bersama oleh semua gurunya.
 *
 * Semua hasil aplikasi berada di SATU folder utama di Drive akun pengelola (dibuat oleh "siapkan"):
 *   Rapor SD/
 *     Rapor SD - Pusat        ← spreadsheet ini (otomatis dipindahkan ke sini)
 *     Data Sekolah/           ← satu spreadsheet per sekolah, dibuat otomatis
 * Folder untuk hasil lain (mis. PDF rapor) kelak juga dibuat di dalam folder utama.
 */

var FOLDER_UTAMA = 'Rapor Merdeka Digital';
var SUBFOLDER = { dataSekolah: 'Data Sekolah' };

var PUSAT = {
  sekolah: 'Sekolah',
  token: 'Token',
  atur: 'Pengaturan',
  log: 'Log'
};

var KOLOM_SEKOLAH = ['NPSN', 'Nama Sekolah', 'Email', 'Hash Sandi', 'Garam', 'Status', 'ID Spreadsheet',
  'Terdaftar Pada', 'Diverifikasi Pada', 'Masuk Terakhir', 'Gagal Masuk', 'Terkunci Sampai', 'Kabupaten/Kota', 'Provinsi', 'Aktif Sampai', 'Catatan Langganan', 'No WA', 'Program Kokurikuler', 'Kecamatan'];
var KOLOM_TOKEN = ['Hash Token', 'NPSN', 'Jenis', 'Kedaluwarsa', 'Dipakai Pada', 'Email Baru'];
var KOLOM_LOG_PUSAT = ['Waktu', 'NPSN', 'Aksi', 'Rincian'];

/* ---------- penyiapan ---------- */

function siapkan() {
  var ss = SpreadsheetApp.getActive();
  var sekolah = buatSheet_(ss, PUSAT.sekolah, KOLOM_SEKOLAH);
  sekolah.getRange(2, 1, sekolah.getMaxRows() - 1, 1).setNumberFormat('@'); // NPSN tetap teks
  buatSheet_(ss, PUSAT.token, KOLOM_TOKEN);
  buatSheet_(ss, PUSAT.log, KOLOM_LOG_PUSAT);
  var atur = buatSheet_(ss, PUSAT.atur, ['Kunci', 'Nilai', 'Keterangan']);
  var bawaan = [
    ['Alamat Halaman', 'https://bolonulis.github.io/app/', 'Alamat halaman aplikasi. Dipakai untuk tautan di email verifikasi dan lupa kata sandi.'],
    ['Nama Aplikasi', 'Rapor Merdeka Digital', 'Nama yang tampil di email.'],
    ['Folder Utama', '', 'ID folder "' + FOLDER_UTAMA + '" di Google Drive. Semua hasil aplikasi ada di dalamnya. Diisi otomatis.'],
    ['Folder Data Sekolah', '', 'ID subfolder tempat spreadsheet sekolah disimpan. Diisi otomatis.'],
    ['Pendaftaran Dibuka', 'Ya', 'Tidak = sekolah baru tidak bisa mendaftar (sekolah terdaftar tetap bisa masuk).'],
    ['NPSN Sumber TP Bawaan', '', 'NPSN sekolah yang TP-nya dipakai sebagai TP bawaan: disalin ke sekolah baru dan bisa diambil sekolah lain lewat tombol "Pakai TP bawaan".'],
    ['Mode Pemeliharaan', 'Tidak', 'Ya = semua sekolah hanya bisa melihat data (tidak bisa menyimpan, mendaftar, atau mengganti sandi). Pakai saat memasang pembaruan besar. Berlaku paling lambat 1 menit.'],
    ['Pesan Pemeliharaan', '', 'Pesan yang tampil saat mode pemeliharaan, misalnya "Sedang ada pembaruan sampai pukul 21.00 WIB." Kosong = pesan bawaan.'],
    ['Pengumuman', '', 'Pengumuman untuk semua sekolah di halaman aplikasi, misalnya "Fitur baru: Transkrip & SKL kelas 6." Kosong = tidak ada pengumuman.'],
    ['Kode Akses', '', 'Kosong = halaman masuk terbuka. Diisi (misalnya kode rahasia) = pengguna wajib memasukkan kode ini sebelum bisa masuk, mendaftar, atau meminta lupa sandi.'],
    ['Narahubung', 'Admin (WhatsApp 0811-9693-9694)', 'Disebut dalam pesan untuk sekolah yang aksesnya ditutup dan dalam pesan perpanjangan langganan.'],
    ['Info Dukungan', '', 'Nomor untuk "traktir kopi" sukarela, tampil di aplikasi dan beranda. Kosong = ajakan dukungan disembunyikan.'],
    ['Mode Langganan', 'Tidak', 'Tidak = aplikasi gratis tanpa batas waktu (bawaan). Ya = sekolah baru mendapat uji coba lalu wajib berlangganan (baris di bawah ini).'],
    ['Masa Uji Coba (hari)', 30, 'Lama uji coba gratis untuk sekolah baru, dihitung sejak akun diaktifkan.'],
    ['Harga Per Tahun', 'Rp250.000', 'Harga langganan per sekolah per tahun, ditampilkan di pesan perpanjangan.'],
    ['Program Kokurikuler Gratis', 10, 'Jumlah program kokurikuler yang bisa disusun gratis oleh setiap sekolah (dihitung per NPSN).'],
    ['Kontribusi Program Kokurikuler', 'Rp50.000', 'Kontribusi pengembangan untuk Lisensi Sekolah Program Kokurikuler, ditampilkan di aplikasi.'],
    ['Promo Program Kokurikuler', '', 'Info masa promo yang tampil di Beranda dan menu Program Kokurikuler, misalnya "Masa promo semester ini: 6 program gratis untuk setiap sekolah." Kosong = tidak ditampilkan.'],
    ['Masa Lisensi Kokurikuler (hari)', 365, 'Masa berlaku kode aktivasi Program Kokurikuler sejak diaktifkan. Berlaku untuk semua guru di sekolah itu.'],
    ['Email Peringatan Kapasitas', '', 'Email penerima peringatan otomatis bila halaman guru melaporkan server sibuk/lambat melewati batas (paling banyak sekali sehari). Kosong = tidak dikirim.'],
    ['Info Pembayaran', '', 'Cara membayar, misalnya "Transfer ke BRI 1234-5678-9 a.n. Nama Pemilik Rekening, lalu kirim bukti ke WhatsApp Admin." Ditampilkan kepada sekolah.']
  ];
  var ada = atur.getDataRange().getValues().map(function (r) { return r[0]; });
  bawaan.forEach(function (b) { if (ada.indexOf(b[0]) < 0) atur.appendRow(b); });
  var utama = folderUtama_();
  DriveApp.getFileById(ss.getId()).moveTo(utama); // spreadsheet Pusat ikut masuk folder utama
  folderBagian_('Folder Data Sekolah', SUBFOLDER.dataSekolah);
  var awal = ss.getSheetByName('Sheet1') || ss.getSheetByName('Lembar1');
  if (awal && ss.getSheets().length > 1 && awal.getLastRow() === 0) ss.deleteSheet(awal);
  MailApp.getRemainingDailyQuota(); // memicu izin kirim email
}

function buatSheet_(ss, nama, kolom) {
  var sh = ss.getSheetByName(nama) || ss.insertSheet(nama);
  if (sh.getLastRow() === 0) {
    sh.appendRow(kolom);
    sh.getRange(1, 1, 1, kolom.length).setFontWeight('bold').setBackground('#12314f').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  } else {
    var judul = sh.getDataRange().getValues()[0].filter(function (x) { return x !== ''; });
    if (judul.length < kolom.length) {
      sh.getRange(1, 1, 1, kolom.length).setValues([kolom]).setFontWeight('bold').setBackground('#12314f').setFontColor('#ffffff');
    }
  }
  return sh;
}

function pusat_() { return SpreadsheetApp.getActive(); }

/** Isi mentah sheet Pengaturan Pusat (kunci → nilai), disimpan sementara 60 detik agar tidak membaca sheet pada setiap permintaan. */
function nilaiPusat_() {
  var cache = CacheService.getScriptCache(), simpan = cache.get('aturPusat');
  var nilai = simpan ? JSON.parse(simpan) : null;
  if (!nilai) {
    nilai = {};
    var sh = pusat_().getSheetByName(PUSAT.atur);
    if (sh) sh.getDataRange().getValues().forEach(function (r) { nilai[String(r[0]).trim()] = String(r[1]).trim(); });
    cache.put('aturPusat', JSON.stringify(nilai), 60);
  }
  return nilai;
}

/** Pengaturan Pusat yang sudah diolah. */
function pengaturanPusat_() {
  var nilai = nilaiPusat_();
  var alamat = nilai['Alamat Halaman'] || 'https://bolonulis.github.io/app/';
  return {
    alamat: alamat.charAt(alamat.length - 1) === '/' ? alamat : alamat + '/',
    namaAplikasi: nilai['Nama Aplikasi'] || 'Rapor Merdeka Digital',
    daftarDibuka: String(nilai['Pendaftaran Dibuka'] || 'Ya').toLowerCase() !== 'tidak',
    sumberTp: String(nilai['NPSN Sumber TP Bawaan'] || '').trim().toUpperCase(),
    pemeliharaan: String(nilai['Mode Pemeliharaan'] || '').toLowerCase() === 'ya',
    pesanPemeliharaan: String(nilai['Pesan Pemeliharaan'] || '').slice(0, 300),
    pengumuman: String(nilai.Pengumuman || '').slice(0, 500),
    kodeAkses: String(nilai['Kode Akses'] || '').trim(),
    narahubung: String(nilai.Narahubung || 'pengelola aplikasi').trim(),
    dukungan: String(nilai['Info Dukungan'] || '').trim().slice(0, 300),
    modeLangganan: String(nilai['Mode Langganan'] || '').toLowerCase() === 'ya',
    masaUji: Math.max(0, Math.min(365, Number(nilai['Masa Uji Coba (hari)']) || 30)),
    harga: String(nilai['Harga Per Tahun'] || '').trim(),
    infoBayar: String(nilai['Info Pembayaran'] || '').trim()
  };
}

/* ---------- folder Drive ---------- */

/** Folder dari ID yang tersimpan, atau null jika kosong, terhapus, atau tidak bisa dibuka. */
function bukaFolder_(id) {
  if (!id) return null;
  try {
    var f = DriveApp.getFolderById(id);
    return f.isTrashed() ? null : f;
  } catch (e) {
    return null;
  }
}

function idPengaturan_(kunci) {
  var sh = pusat_().getSheetByName(PUSAT.atur);
  var rows = sh ? sh.getDataRange().getValues() : [];
  for (var i = 0; i < rows.length; i++) if (rows[i][0] === kunci) return String(rows[i][1]).trim();
  return '';
}

/** Folder utama "Rapor SD". Dibuat ulang jika hilang atau terhapus. */
function folderUtama_() {
  var f = bukaFolder_(idPengaturan_('Folder Utama'));
  if (f) return f;
  f = DriveApp.createFolder(FOLDER_UTAMA);
  tulisPengaturanPusat_('Folder Utama', f.getId());
  return f;
}

/**
 * Subfolder di dalam folder utama. Folder lama yang tersimpan (mis. dari versi sebelumnya yang
 * dibuat di luar folder utama) dipindahkan ke dalam folder utama; jika hilang, dibuat baru di dalamnya.
 */
function folderBagian_(kunci, nama) {
  var utama = folderUtama_();
  var f = bukaFolder_(idPengaturan_(kunci));
  if (f) {
    f.moveTo(utama);
    return f;
  }
  f = utama.createFolder(nama);
  tulisPengaturanPusat_(kunci, f.getId());
  return f;
}

function tulisPengaturanPusat_(kunci, nilai) {
  CacheService.getScriptCache().remove('aturPusat');
  var sh = pusat_().getSheetByName(PUSAT.atur);
  var rows = sh.getDataRange().getValues();
  for (var i = 0; i < rows.length; i++) {
    if (rows[i][0] === kunci) { sh.getRange(i + 1, 2).setValue(nilai); return; }
  }
  sh.appendRow([kunci, nilai, '']);
}

/* ---------- web app ---------- */

function doGet() {
  return json_({ ok: true, pesan: 'Layanan Rapor Merdeka Digital aktif.' });
}

function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, pesan: 'Permintaan tidak valid.' }); }
  if (!req || typeof req !== 'object') return json_({ ok: false, pesan: 'Permintaan tidak valid.' });
  return json_(layani_(req));
}

/*
 * Aksi yang hanya membaca. Saat mode pemeliharaan hanya aksi ini yang dilayani, sehingga guru tetap bisa
 * melihat dan mencetak, tetapi tidak ada data yang tersimpan setengah jalan selama pembaruan dipasang.
 */
var AKSI_BACA = ['info', 'loket', 'laporSibuk', 'cekKode', 'statistik', 'testimoni', 'posterPublik', 'ebookPublik', 'masuk', 'sesi', 'keluar', 'dataSekolah', 'siswaRombel', 'mapelSekolah', 'unduhExcel',
  'tpKelas', 'tpBawaan', 'tpEkspor', 'tpPembaruan', 'nilaiRombel', 'kokRombel', 'programInfo', 'programBuka', 'waliRombel', 'rekapRombel', 'lulusData', 'taBaruPratinjau',
  'peranInfo', 'pilihPeran', 'gantiPeran', 'lepasPeran', 'kelengkapan']; // memilih peran hanya mengubah sesi, tetap boleh saat pemeliharaan

var PESAN_PEMELIHARAAN = 'Aplikasi sedang dalam pemeliharaan. Data bisa dilihat dan dicetak, tetapi belum bisa disimpan. Silakan coba lagi nanti.';

/** Info umum untuk semua halaman (tanpa masuk): pengumuman, status pemeliharaan, kode akses, pendaftaran. */
function info_() {
  var atur = pengaturanPusat_();
  return { ok: true, pemeliharaan: atur.pemeliharaan, pesanPemeliharaan: atur.pemeliharaan ? (atur.pesanPemeliharaan || PESAN_PEMELIHARAAN) : '',
    pengumuman: atur.pengumuman, kodeAkses: !!atur.kodeAkses, daftarDibuka: atur.daftarDibuka, dukungan: atur.dukungan,
    berlangganan: atur.modeLangganan, promoKok: aturKokPusat_().promo };
}

/*
 * Langganan berakhir: sekolah tetap bisa masuk, melihat data sekolah, dan mengunduh salinan Excel
 * (data mereka tidak "disandera"), tetapi fitur lain menunggu perpanjangan.
 */
var AKSI_SAAT_HABIS = ['sesi', 'keluar', 'gantiSandi', 'dataSekolah', 'unduhExcel'];

/* Aksi yang wajib membawa kode akses bila Pusat mengisi "Kode Akses". */
var AKSI_BERKODE = ['cekKode', 'daftar', 'masuk', 'lupaSandi', 'kirimUlangAktivasi', 'gantiEmailDaftar'];

function kodeCocok_(kode) {
  var harus = pengaturanPusat_().kodeAkses;
  return !harus || String(kode || '').trim().toLowerCase() === harus.toLowerCase();
}

/** Pesan untuk sekolah yang aksesnya ditutup pengelola (status Nonaktif). */
function pesanDitutup_() {
  return 'Akses Rapor Merdeka Digital untuk sekolah Anda sudah ditutup. Silakan hubungi pengembang: ' + pengaturanPusat_().narahubung + '.';
}

/** Memproses satu permintaan. Dipisah dari doPost agar bisa diuji tanpa ContentService. */
function layani_(req) {
  siapkanPermintaan_(req && req.aksi);
  if (typeof catatBeban_ === 'function') catatBeban_(); // Pantauan.gs: perkiraan jumlah permintaan (1 dari 20); mesin Berkas Offline tidak memuat Pantauan.gs
  try {
    if (req.aksi === 'kendali') return kendali_(req); // Dashboard Kendali (Kendali.gs): tetap bisa dipakai saat pemeliharaan
    if (AKSI_BACA.indexOf(req.aksi) < 0 && pengaturanPusat_().pemeliharaan) {
      return { ok: false, pemeliharaan: true, pesan: pengaturanPusat_().pesanPemeliharaan || PESAN_PEMELIHARAAN };
    }
    if (AKSI_BERKODE.indexOf(req.aksi) >= 0 && !kodeCocok_(req.kodeAkses)) {
      return { ok: false, kodeSalah: true, pesan: req.kodeAkses ? 'Kode akses salah.' : 'Masukkan kode akses terlebih dahulu.' };
    }
    switch (req.aksi) {
      case 'info': return info_();
      case 'cekKode': return { ok: true };
      case 'daftar': return daftar_(req.data || {});
      case 'verifikasi': return verifikasi_(req.token);
      case 'masuk': return masuk_(req.email, req.sandi);
      case 'lupaSandi': return lupaSandi_(req.email);
      case 'kirimUlangAktivasi': return kirimUlangAktivasi_(req.email);
      case 'aktivasiUlangToken': return aktivasiUlangToken_(req.token);
      case 'konfirmasiGantiEmail': return konfirmasiGantiEmail_(req.token);
      case 'gantiEmailDaftar': return gantiEmailMenunggu_(req.email, req.sandi, req.emailBaru);
      case 'resetSandi': return resetSandi_(req.token, req.sandi, req.ulangi);
      case 'statistik': return statistik_();
      case 'testimoni': return testimoniPublik_();
      case 'posterPublik': return posterPublik_();
      case 'posterUnduh': return posterUnduh_(req);
      case 'posterTestimoni': return posterTestimoni_(req);
      case 'ebookUnduh': return ebookUnduh_(req);
      case 'ebookPublik': return ebookPublik_();
      case 'laporSibuk': return laporSibuk_(req, (bacaSesi_(req.sesi) || {}).npsn);
      case 'loket': return loket_();
    }
    var sesi = bacaSesi_(req.sesi);
    if (sesi && sesi.ditutup) return { ok: false, sesiHabis: true, ditutup: true, pesan: pesanDitutup_() };
    if (!sesi) return { ok: false, sesiHabis: true, pesan: 'Sesi berakhir. Silakan masuk lagi.' };
    if (sesi.langganan && sesi.langganan.habis && AKSI_SAAT_HABIS.indexOf(req.aksi) < 0) {
      return { ok: false, langgananHabis: true, langganan: sesi.langganan, pesan: pesanPerpanjang_(sesi.langganan) };
    }
    // Peran guru (Peran.gs): tolak aksi di luar kelas/mapel peran, lalu saring jawaban aksi baca.
    var tolakPeran = periksaPeran_(sesi, req);
    if (tolakPeran) return tolakPeran;
    req = sesuaikanPermintaanPeran_(sesi, req);
    return saringJawabanPeran_(sesi, req, jalankanAksiSesi_(sesi, req));
  } catch (err) {
    return galatLayani_(req, err);
  }
}

/** Aksi yang memerlukan sesi sekolah (sudah lolos pemeriksaan sesi, langganan, dan peran). */
function jalankanAksiSesi_(sesi, req) {
    switch (req.aksi) {
      case 'peranInfo': return peranInfo_(sesi);
      case 'pilihPeran': return pilihPeran_(sesi, req.sesi, req.peran, req.pin, req.ingat === true, req.token);
      case 'gantiPeran': return gantiPeran_(sesi, req.sesi, req.sandi);
      case 'lepasPeran': return lepasPeran_(sesi, req.sesi, req.sandi);
      case 'gantiPin': return gantiPin_(sesi, req.pinLama, req.pinBaru, req.ingat === true, req.tanpa === true);
      case 'aturPinGuru': return aturPinGuru_(sesi.npsn, req);
      case 'kelengkapan': return kelengkapan_(sesi, req);
      case 'unduhOffline': return unduhOffline_(sesi, req);
      case 'pesanOffline': return pesanOffline_(sesi, req);
      case 'simpanGuruMapel': return simpanGuruMapel_(sesi.npsn, req.guru);
      case 'sesi': return { ok: true, sekolah: ringkasSekolah_(sesi.npsn), peran: sesi.peran || null };
      case 'keluar': return keluar_(req.sesi);
      case 'gantiSandi': {
        // Sesi baru di perangkat yang mengganti sandi tetap memakai peran yang sama (Operator).
        var gs = gantiSandi_(sesi.npsn, req.lama, req.baru, req.ulangi);
        if (gs && gs.ok && gs.sesi && sesi.peran) simpanPeranSesi_(gs.sesi, sesi.peran);
        return gs;
      }
      case 'dataSekolah': return dataSekolah_(sesi.npsn);
      case 'simpanProfil': return simpanProfil_(sesi.npsn, req.profil || {}, req.semester, req.seni);
      case 'logoSekolah': return logoSekolah_(sesi.npsn);
      case 'simpanLogo': return simpanLogo_(sesi.npsn, req);
      case 'simpanRombel': return simpanRombel_(sesi.npsn, req.rombel || {});
      case 'hapusRombel': return hapusRombel_(sesi.npsn, req.id);
      case 'siswaRombel': return siswaRombel_(sesi.npsn, req.rombel);
      case 'simpanSiswa': return simpanSiswa_(sesi.npsn, req.rombel, req.siswa, req.jumlah);
      case 'mapelSekolah': return mapelSekolah_(sesi.npsn);
      case 'simpanMapel': return simpanMapel_(sesi.npsn, req.mapel);
      case 'hapusMulok': return hapusMulok_(sesi.npsn, req.kode);
      case 'unduhExcel': return unduhExcel_(sesi.npsn);
      case 'tpKelas': return tpKelas_(sesi.npsn, req.kelas, req.semester);
      case 'simpanTp': return simpanTp_(sesi.npsn, req);
      case 'tpBawaan': return tpBawaan_(sesi.npsn, req.kelas, req.semester, req.mapel, req.varian);
      case 'tpEkspor': return tpEkspor_(sesi.npsn, req.kelas, req.rombel);
      case 'tpPembaruan': return tpPembaruan_(sesi.npsn);
      case 'tpAgamaBaru': return tpAgamaBaru_(sesi.npsn, req.simpan === true);
      case 'kirimTestimoni': return kirimTestimoni_(sesi.npsn, req.data);
      case 'nilaiRombel': return nilaiRombel_(sesi.npsn, req);
      case 'simpanNilai': return simpanNilai_(sesi.npsn, req);
      case 'kokRombel': return kokRombel_(sesi.npsn, req);
      case 'simpanDimensiKok': return simpanDimensiKok_(sesi.npsn, req);
      case 'hapusSubdimensiKok': return hapusSubdimensiKok_(sesi.npsn, req);
      case 'simpanKok': return simpanKok_(sesi.npsn, req);
      case 'simpanNarasi': return simpanNarasi_(sesi.npsn, req);
      case 'simpanKegiatanKok': return simpanKegiatanKok_(sesi.npsn, req);
      case 'programInfo': return programInfo_(sesi.npsn);
      case 'programMulai': return programMulai_(sesi.npsn, req);
      case 'programUlang': return programUlang_(sesi.npsn, req);
      case 'programBuka': return programBuka_(sesi.npsn, req);
      case 'programSimpan': return programSimpan_(sesi.npsn, req);
      case 'programHapus': return programHapus_(sesi.npsn, req);
      case 'pakaiProgramKok': return pakaiProgramKok_(sesi.npsn, req);
      case 'programDocs': return programDocs_(sesi.npsn, req);
      case 'aktivasiKok': return aktivasiKok_(sesi.npsn, req);
      case 'waliRombel': return waliRombel_(sesi.npsn, req);
      case 'simpanEkskulSekolah': return simpanEkskulSekolah_(sesi.npsn, req.daftar);
      case 'simpanEkskul': return simpanEkskul_(sesi.npsn, req);
      case 'simpanPresensi': return simpanPresensi_(sesi.npsn, req);
      case 'simpanKenaikan': return simpanKenaikan_(sesi.npsn, req);
      case 'rekapRombel': return rekapRombel_(sesi.npsn, req);
      case 'kunciRapor': return kunciRapor_(sesi.npsn, req);
      case 'lulusData': return lulusData_(sesi.npsn);
      case 'simpanAturLulus': return simpanAturLulus_(sesi.npsn, req.atur);
      case 'simpanLulus': return simpanLulus_(sesi.npsn, req.isian);
      case 'taBaruPratinjau': return taBaruPratinjau_(sesi.npsn);
      case 'taBaruJalankan': return taBaruJalankan_(sesi.npsn, req.konfirmasi);
      case 'bukaKunciRapor': return bukaKunciRapor_(sesi.npsn, req);
      default: return { ok: false, pesan: 'Aksi tidak dikenal.' };
    }
}

function galatLayani_(req, err) {
    if (err.untukPengguna) return { ok: false, pesan: err.message };
    try { catatPusat_('', 'galat', String(req && req.aksi) + ': ' + err.message); } catch (e2) { /* log pun gagal: abaikan */ }
    return { ok: false, pesan: 'Terjadi kesalahan di server. Coba lagi beberapa saat lagi.' };
}

/*
 * Penunjuk loket: kode pendek yang berbeda untuk setiap akun Google yang menjalankan pemasangan ini
 * (sidik folder Drive akar akun itu, bukan email). Dipakai pengelola untuk memastikan pemasangan cadangan
 * benar-benar berjalan atas nama akun cadangan, juga setelah versinya diperbarui.
 */
function loket_() {
  return { ok: true, loket: hashToken_('loket|' + DriveApp.getRootFolder().getId()).slice(0, 8), versiKode: VERSI_KODE };
}

/*
 * Versi kode server. Halaman hanya memakai loket cadangan yang versiKode-nya sama dengan atau lebih baru dari yang
 * dibutuhkan halaman; loket yang tertinggal otomatis dilewati (semua permintaan lewat loket utama).
 * Naikkan angka ini, dan VERSI_KODE_MIN di app/index.html, bila halaman membutuhkan aksi/perilaku server yang baru.
 */
var VERSI_KODE = 9; // 9 = Tanpa PIN per guru (25 Des 2026): loket berkode lama menghapus daftar Tanpa PIN saat menyimpan PIN; 8 = PIN Guru (23 Des 2026): pilihPeran memeriksa PIN, lepasPeran minta kata sandi sekolah bila menyala; 2 = peran guru (Peran.gs, 2 Des 2026); 3 = TP khusus rombel (7 Des 2026): aksi TP/nilai/rapor (AKSI_TP_ROMBEL di halaman); 4 = guru kelas melihat nilai guru mapel (7 Des 2026); 5 = guru agama per agama (10 Des 2026); 6 = Pelengkap Rapor: isian identitas baru, logo sampul, tidak ikut ekskul (17 Des 2026); 7 = KKTP per TP (17 Des 2026)

/** Kesalahan yang pesannya aman dan berguna untuk ditampilkan apa adanya kepada pengguna. */
function galatPengguna_(pesan) {
  var e = new Error(pesan);
  e.untukPengguna = true;
  return e;
}

/*
 * Kunci penyimpanan. Perubahan data satu sekolah dikunci PER SEKOLAH, sehingga sekolah yang berbeda bisa
 * menyimpan bersamaan; kunci skrip (satu untuk semua) hanya dipegang sesaat untuk mengambil kunci sekolah,
 * dan untuk urusan akun di spreadsheet Pusat.
 */
var SEKOLAH_AKTIF_ = '';   // NPSN yang spreadsheet-nya dibuka di permintaan ini (diatur bukaSekolah_)
var KUNCI_DIPEGANG_ = {};  // kunci sekolah yang sedang dipegang eksekusi ini (boleh dipanggil bertingkat)

function denganKunci_(fn) {
  return SEKOLAH_AKTIF_ ? denganKunciSekolah_(SEKOLAH_AKTIF_, fn) : denganKunciSkrip_(fn);
}

function denganKunciSkrip_(fn) {
  var kunci = LockService.getScriptLock();
  if (!kunci.tryLock(20000)) throw galatPengguna_('Server sedang sibuk melayani sekolah lain. Coba lagi sebentar lagi.');
  try { return fn(); } finally { kunci.releaseLock(); }
}

function denganKunciSekolah_(npsn, fn) {
  if (KUNCI_DIPEGANG_[npsn]) return fn();
  var cache = CacheService.getScriptCache(), nama = 'kunci:' + npsn, token = Utilities.getUuid();
  var batas = new Date().getTime() + 20000;
  for (;;) {
    var dapat = denganKunciSkrip_(function () {
      if (cache.get(nama)) return false;
      cache.put(nama, token, 60); // lepas sendiri setelah 60 dtk bila eksekusi terhenti mendadak
      return true;
    });
    if (dapat) break;
    if (new Date().getTime() > batas) throw galatPengguna_('Data sekolah ini sedang disimpan dari perangkat lain. Coba lagi sebentar lagi.');
    Utilities.sleep(300);
  }
  KUNCI_DIPEGANG_[npsn] = true;
  try {
    return fn();
  } finally {
    delete KUNCI_DIPEGANG_[npsn];
    try { denganKunciSkrip_(function () { if (cache.get(nama) === token) cache.remove(nama); }); } catch (e) { /* lepas sendiri 60 dtk */ }
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function catatPusat_(npsn, aksi, rincian) {
  var sh = pusat_().getSheetByName(PUSAT.log);
  if (sh) sh.appendRow([new Date(), npsn || '', aksi, String(rincian || '').slice(0, 500)]);
}


/* ===== Akun.gs ===== */
/**
 * Aplikasi Rapor SD — akun sekolah: daftar, verifikasi email, masuk, keluar, lupa & ganti kata sandi.
 *
 * Satu sekolah = satu akun (email sekolah + kata sandi khusus aplikasi ini), dipakai bersama semua gurunya.
 * Kata sandi tidak pernah disimpan apa adanya: yang disimpan hanya hash HMAC-SHA256 berulang + garam acak.
 * Token verifikasi dan reset juga hanya disimpan hash-nya.
 */

var ITERASI_HASH = 500;
var BATAS_GAGAL_MASUK = 5;
var MENIT_KUNCI = 15;
var DETIK_SESI = 21600; // 6 jam, batas maksimal CacheService
var JAM_TOKEN = { verifikasi: 48, reset: 1, gantiemail: 48 };
var JAM_TUNGGU_VERIFIKASI = 48; // pendaftaran yang tidak diverifikasi selama ini boleh ditimpa

var STATUS = { menunggu: 'Menunggu verifikasi', aktif: 'Aktif', nonaktif: 'Nonaktif' };

/* ---------- pemeriksaan isian (murni, diuji di tes) ---------- */

function bersihkanEmail_(email) { return String(email || '').trim().toLowerCase(); }

function bersihkanNpsn_(npsn) { return String(npsn || '').trim().toUpperCase(); }

function npsnTidakSah_(npsn) {
  return /^0/.test(npsn) || /^(.)\1{7}$/.test(npsn) || npsn === '12345678' || npsn === '87654321';
}

function emailSah_(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 120; }

/** Daftar pesan kesalahan kata sandi (kosong = boleh dipakai). */
function cekSandiBaru_(sandi, ulangi, larangan) {
  var s = String(sandi || '');
  var salah = [];
  if (s.length < 8) salah.push('Kata sandi minimal 8 karakter.');
  if (s.length > 100) salah.push('Kata sandi maksimal 100 karakter.');
  if (s.trim() !== s) salah.push('Kata sandi tidak boleh diawali atau diakhiri spasi.');
  if (/^\d+$/.test(s)) salah.push('Kata sandi jangan hanya angka. Campurkan huruf dan angka.');
  (larangan || []).forEach(function (l) {
    if (l && s.toLowerCase() === String(l).toLowerCase()) salah.push('Kata sandi jangan sama dengan NPSN atau email.');
  });
  if (ulangi !== undefined && s !== String(ulangi || '')) salah.push('Ulangi kata sandi tidak sama.');
  return salah;
}

/**
 * Nama kabupaten/kota baku: "kab. kendal" / "KENDAL" → "Kabupaten Kendal", "kota semarang" → "Kota Semarang".
 * Tanpa awalan dianggap kabupaten. Kosong bila tidak ada nama.
 */
function kabupatenBaku_(teks) {
  var s = String(teks || '').replace(/\s+/g, ' ').trim();
  var kota = /^kota\b/i.test(s);
  s = s.replace(/^(kabupaten|kab\.?|kota)\s*/i, '').trim();
  if (!s) return '';
  var nama = s.toLowerCase().replace(/(^|[\s\-(])([a-z])/g, function (x, a, b) { return a + b.toUpperCase(); });
  nama = nama.replace(/ Dan /g, ' dan '); // Kabupaten Pangkajene dan Kepulauan
  return (kota ? 'Kota ' : 'Kabupaten ') + nama;
}

/** Nama kecamatan baku: "KEC. KOTA KENDAL" / "kecamatan  boja" → "Kota Kendal" / "Boja". Kosong bila tidak ada nama. */
function kecamatanBaku_(teks) {
  var s = String(teks || '').replace(/\s+/g, ' ').trim().replace(/^(kecamatan|kec\.?)\s*/i, '').trim();
  if (!s || s.length > 60) return '';
  return s.toLowerCase().replace(/(^|[\s(\/-])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
}

/** Nama provinsi baku dari daftar PROVINSI (tidak peka huruf besar/kecil), atau '' bila tidak dikenal. */
function provinsiBaku_(teks) {
  var s = String(teks || '').replace(/\s+/g, ' ').trim().toLowerCase().replace(/^provinsi\s+/, '');
  var alias = { 'jateng': 'jawa tengah', 'jabar': 'jawa barat', 'jatim': 'jawa timur', 'diy': 'di yogyakarta',
    'daerah istimewa yogyakarta': 'di yogyakarta', 'yogyakarta': 'di yogyakarta', 'jakarta': 'dki jakarta',
    'dki': 'dki jakarta', 'ntb': 'nusa tenggara barat', 'ntt': 'nusa tenggara timur', 'babel': 'kepulauan bangka belitung',
    'bangka belitung': 'kepulauan bangka belitung', 'kepri': 'kepulauan riau', 'sumut': 'sumatera utara',
    'sumbar': 'sumatera barat', 'sumsel': 'sumatera selatan', 'nad': 'aceh', 'nanggroe aceh darussalam': 'aceh' };
  s = alias[s] || s;
  for (var i = 0; i < PROVINSI.length; i++) if (PROVINSI[i].toLowerCase() === s) return PROVINSI[i];
  return '';
}

/** Memeriksa isian formulir daftar. Hasil: daftar pesan kesalahan (kosong = benar). */
/**
 * Nomor WhatsApp → "0812-3456-7890", atau '' bila tidak sah. Menerima 08…, 628…, +62 8…, 8…, dengan spasi/tanda hubung.
 * Disimpan sebagai teks bertanda hubung agar Google Sheets tidak mengubahnya menjadi angka (angka 0 di depan hilang).
 */
function waBaku_(v) {
  var d = String(v === undefined || v === null ? '' : v).replace(/\D/g, '');
  if (/^62/.test(d)) d = '0' + d.slice(2);
  else if (/^8/.test(d)) d = '0' + d;
  if (!/^08\d{8,11}$/.test(d)) return '';
  return d.slice(0, 4) + '-' + d.slice(4, 8) + '-' + d.slice(8);
}

function cekPendaftaran_(d) {
  var salah = [];
  var npsn = bersihkanNpsn_(d.npsn);
  var email = bersihkanEmail_(d.email);
  var nama = String(d.nama || '').trim();
  if (!/^[0-9A-Z]{8}$/.test(npsn)) salah.push('NPSN harus 8 karakter (umumnya 8 angka).');
  // NPSN palsu/isian sementara (00000000, 11111111, 12345678) dan NPSN berawalan 0 ditolak:
  // Sheets menyimpan "00000000" sebagai angka 0 sehingga pemeriksaan NPSN ganda terlewat (kejadian 4 Des 2026).
  else if (npsnTidakSah_(npsn)) salah.push('NPSN ' + npsn + ' tidak dikenal. Isi NPSN sekolah yang sebenarnya, sesuai Dapodik. Bila sekolah belum punya NPSN, silakan hubungi Admin lewat WhatsApp 0811-9693-9694.');
  if (nama.length < 3 || nama.length > 100) salah.push('Nama sekolah wajib diisi (3–100 karakter).');
  if (!emailSah_(email)) salah.push('Alamat email tidak valid.');
  var kab = kabupatenBaku_(d.kabupaten);
  if (!kab || kab.length > 60) salah.push('Kabupaten/kota wajib diisi (misalnya Kabupaten Sukamaju).');
  if (!provinsiBaku_(d.provinsi)) salah.push('Pilih provinsi sekolah.');
  // seperti WA: halaman lama di cache browser belum punya isian kecamatan
  if (d.kecamatan !== undefined && !kecamatanBaku_(d.kecamatan)) salah.push('Pilih kecamatan sekolah.');
  // halaman lama (masih tersimpan di cache browser) belum punya isian WA: jangan sampai tidak bisa mendaftar
  if (d.wa !== undefined && !waBaku_(d.wa)) salah.push('Nomor WhatsApp wajib diisi dengan benar (contoh: 0812-3456-7890).');
  salah = salah.concat(cekSandiBaru_(d.sandi, d.ulangi, [npsn, email]));
  if (d.setuju !== true) salah.push('Centang persetujuan pengelolaan data terlebih dahulu.');
  return salah;
}

/* ---------- hash & token ---------- */

function heks_(bytes) {
  return bytes.map(function (b) { var h = (b < 0 ? b + 256 : b).toString(16); return h.length === 1 ? '0' + h : h; }).join('');
}

function hashSandi_(sandi, garam) {
  var h = String(sandi);
  for (var i = 0; i < ITERASI_HASH; i++) h = heks_(Utilities.computeHmacSha256Signature(h, garam));
  return h;
}

function hashToken_(token) {
  return heks_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(token)));
}

function acak_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); }

/** Perbandingan yang waktunya tidak bergantung pada letak karakter pertama yang berbeda. */
function samaPersis_(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  var beda = 0;
  for (var i = 0; i < a.length; i++) beda |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return beda === 0;
}

/* ---------- tabel Sekolah di spreadsheet Pusat ---------- */

function bacaSekolah_() {
  var rows = pusat_().getSheetByName(PUSAT.sekolah).getDataRange().getValues();
  var hasil = [];
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (r[0] === '' || r[0] === null) continue; // NPSN angka 0 tetap terbaca (dulu terlewat, lihat npsnTidakSah_)
    hasil.push({
      baris: i + 1, npsn: String(r[0]), nama: String(r[1]), email: String(r[2]), hash: String(r[3]), garam: String(r[4]),
      status: String(r[5]), spreadsheet: String(r[6]), terdaftar: r[7], diverifikasi: r[8], masukTerakhir: r[9],
      gagal: Number(r[10]) || 0, terkunciSampai: r[11], kabupaten: String(r[12] || ''), provinsi: String(r[13] || ''),
      aktifSampai: normalisasiTanggal_(r[14]) || '', catatanLangganan: String(r[15] || ''), wa: String(r[16] || ''), programKok: Number(r[17]) || 0,
      kecamatan: String(r[18] || '')
    });
  }
  return hasil;
}

function cariSekolah_(kunci, nilai) {
  var semua = bacaSekolah_();
  for (var i = 0; i < semua.length; i++) if (semua[i][kunci] === nilai) return semua[i];
  return null;
}

function tulisKolom_(baris, nama, nilai) {
  var sh = pusat_().getSheetByName(PUSAT.sekolah);
  sh.getRange(baris, KOLOM_SEKOLAH.indexOf(nama) + 1).setValue(nilai);
  // Kolom yang dipakai pemeriksaan sesi: data sekolah yang diingat untuk sesi dibuang agar langsung berlaku.
  if (KOLOM_SESI_.indexOf(nama) >= 0) lupakanSekolahSesi_(String(sh.getRange(baris, 1).getValues()[0][0]));
}

/*
 * Data sekolah untuk pemeriksaan sesi, diingat 30 menit di CacheService agar setiap permintaan guru tidak
 * membaca seluruh sheet Sekolah di Pusat. Ganti sandi, status, dan langganan lewat aplikasi langsung berlaku
 * (tulisKolom_ membuang ingatannya); perubahan yang diketik langsung di sheet berlaku paling lambat 30 menit.
 */
var DETIK_SEKOLAH_SESI = 1800;
var KOLOM_SESI_ = ['Status', 'Garam', 'Aktif Sampai', 'Catatan Langganan', 'Nama Sekolah', 'Email'];

function sekolahSesi_(npsn) {
  var cache = CacheService.getScriptCache(), kunci = 'sekolahSesi:' + npsn, simpan = cache.get(kunci);
  if (simpan) return JSON.parse(simpan);
  var s = cariSekolah_('npsn', npsn);
  if (!s) return null;
  var ringkas = { npsn: s.npsn, nama: s.nama, email: s.email, status: s.status, garam: s.garam.slice(0, 16), aktifSampai: s.aktifSampai, catatanLangganan: s.catatanLangganan };
  cache.put(kunci, JSON.stringify(ringkas), DETIK_SEKOLAH_SESI);
  return ringkas;
}

function lupakanSekolahSesi_(npsn) { if (npsn) CacheService.getScriptCache().remove('sekolahSesi:' + npsn); }

/* Untuk aksi 'sesi' (dipanggil setiap halaman dibuka): memakai data yang diingat, tanpa membaca seluruh sheet Sekolah. */
function ringkasSekolah_(npsn) {
  var s = sekolahSesi_(npsn);
  if (s && s.nama === undefined) { lupakanSekolahSesi_(npsn); s = sekolahSesi_(npsn); } // ingatan versi lama belum berisi nama/email
  if (!s) return null;
  return { npsn: s.npsn, nama: s.nama, email: s.email, langganan: langganan_(s) };
}

function kedaluwarsaMenunggu_(s) {
  return s.status === STATUS.menunggu &&
    new Date().getTime() - new Date(s.terdaftar).getTime() > JAM_TUNGGU_VERIFIKASI * 3600000;
}

/* ---------- token verifikasi / reset ---------- */

function buatToken_(npsn, jenis, emailBaru) {
  var token = acak_();
  var sampai = new Date(new Date().getTime() + JAM_TOKEN[jenis] * 3600000);
  var baris = [hashToken_(token), npsn, jenis, sampai, ''];
  if (emailBaru) baris.push(emailBaru);   // kolom ke-6 "Email Baru", hanya untuk token ganti email
  pusat_().getSheetByName(PUSAT.token).appendRow(baris);
  return token;
}

/** Mencari token yang sah. Tidak menandainya terpakai. */
function cariToken_(token, jenis) {
  if (!token || String(token).length < 32) return null;
  var hash = hashToken_(token);
  var sh = pusat_().getSheetByName(PUSAT.token);
  var rows = sh.getDataRange().getValues();
  for (var i = rows.length - 1; i >= 1; i--) {
    if (!samaPersis_(rows[i][0], hash) || rows[i][2] !== jenis) continue;
    return {
      baris: i + 1, npsn: String(rows[i][1]), dipakai: !!rows[i][4],
      kedaluwarsa: new Date(rows[i][3]).getTime() < new Date().getTime(),
      emailBaru: bersihkanEmail_(rows[i][5])
    };
  }
  return null;
}

function pakaiToken_(t) { pusat_().getSheetByName(PUSAT.token).getRange(t.baris, 5).setValue(new Date()); }

/** Mematikan token lama yang belum terpakai (mis. tautan reset sebelumnya). */
function matikanToken_(npsn, jenis) {
  var sh = pusat_().getSheetByName(PUSAT.token);
  var rows = sh.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][1]) === npsn && rows[i][2] === jenis && !rows[i][4]) sh.getRange(i + 1, 5).setValue('dibatalkan');
  }
}

/* ---------- email ---------- */

function kirimEmail_(ke, judul, paragraf, tautan, teksTombol) {
  var p = pengaturanPusat_();
  var html = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#16202a;max-width:520px">' +
    paragraf.map(function (x) { return '<p>' + x + '</p>'; }).join('') +
    '<p><a href="' + tautan + '" style="display:inline-block;background:#d71920;color:#fff;padding:12px 20px;' +
    'border-radius:10px;text-decoration:none;font-weight:bold">' + teksTombol + '</a></p>' +
    '<p style="font-size:13px;color:#64748b">Jika tombol tidak bisa diklik, salin alamat ini ke browser:<br>' + tautan + '</p>' +
    '<p style="font-size:13px;color:#64748b">Abaikan email ini jika Anda tidak merasa melakukannya.</p></div>';
  MailApp.sendEmail({ to: ke, subject: p.namaAplikasi + ' — ' + judul, htmlBody: html, name: p.namaAplikasi });
}

function escHtml_(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ---------- daftar & verifikasi ---------- */

function daftar_(d) {
  if (!pengaturanPusat_().daftarDibuka) return { ok: false, pesan: 'Pendaftaran sekolah baru sedang ditutup.' };
  var salah = cekPendaftaran_(d);
  if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };
  if (MailApp.getRemainingDailyQuota() < 1) {
    return { ok: false, pesan: 'Kuota email harian aplikasi sudah habis. Silakan daftar lagi besok.' };
  }
  var npsn = bersihkanNpsn_(d.npsn), email = bersihkanEmail_(d.email), nama = String(d.nama).trim();
  if (npsnTerkunci_(npsn)) return { ok: false, terkunci: true, pesan: PESAN_NPSN_TERKUNCI };

  var token = denganKunci_(function () {
    var semua = bacaSekolah_();
    var lama = null;
    // dari bawah ke atas, agar menghapus baris tidak menggeser nomor baris yang belum diperiksa
    for (var i = semua.length - 1; i >= 0; i--) {
      var s = semua[i];
      if (s.npsn !== npsn && s.email !== email) continue;
      if (!kedaluwarsaMenunggu_(s)) {
        if (s.npsn === npsn) {
          return { gagal: s.status === STATUS.menunggu
            ? 'NPSN ini sudah didaftarkan dan menunggu verifikasi email. Periksa kotak masuk (dan folder spam) email sekolah.'
            : 'NPSN ini sudah terdaftar. Gunakan menu Masuk atau Lupa kata sandi.' };
        }
        return { gagal: 'Email ini sudah dipakai sekolah lain. Satu email hanya untuk satu sekolah.' };
      }
      if (s.npsn === npsn) lama = s;
      else hapusBarisSekolah_(s.baris); // pendaftaran kedaluwarsa dengan email yang sama: dibuang
    }
    var garam = acak_();
    var baris = [npsn, nama, email, hashSandi_(d.sandi, garam), garam, STATUS.menunggu, '', new Date(), '', '', 0, '',
      kabupatenBaku_(d.kabupaten), provinsiBaku_(d.provinsi), '', '', waBaku_(d.wa), '', kecamatanBaku_(d.kecamatan)];
    if (lama) {
      var segar = cariSekolah_('npsn', npsn); // baris bisa bergeser setelah penghapusan di atas
      pusat_().getSheetByName(PUSAT.sekolah).getRange(segar.baris, 1, 1, baris.length).setValues([baris]);
      matikanToken_(npsn, 'verifikasi');
    } else {
      pusat_().getSheetByName(PUSAT.sekolah).appendRow(baris);
    }
    return { token: buatToken_(npsn, 'verifikasi') };
  });
  if (token.gagal) return { ok: false, pesan: token.gagal };

  kirimAktivasi_(email, nama, npsn, token.token);
  catatPusat_(npsn, 'daftar', nama + ' / ' + email + ' / WA ' + waBaku_(d.wa));
  return { ok: true, email: email, pesan: 'Pendaftaran tersimpan. Kami mengirim tautan aktivasi ke ' + email +
    '. Buka email itu (periksa juga folder Spam) untuk mengaktifkan akun.' };
}

function kirimAktivasi_(email, nama, npsn, token) {
  kirimEmail_(email, 'Verifikasi pendaftaran ' + nama, [
    'Yth. Operator <b>' + escHtml_(nama) + '</b> (NPSN ' + npsn + '),',
    'Terima kasih telah mendaftar. Klik tombol di bawah untuk mengaktifkan akun sekolah. ' +
    'Spreadsheet rapor sekolah akan dibuat otomatis setelah akun aktif.',
    'Setelah aktif, masuk dengan email ini dan <b>kata sandi aplikasi yang Anda buat saat mendaftar</b> (bukan kata sandi email).',
    'Tautan berlaku ' + JAM_TOKEN.verifikasi + ' jam.'
  ], pengaturanPusat_().alamat + '?verifikasi=' + token, 'Aktifkan Akun Sekolah');
}

/** Mengirim ulang tautan aktivasi untuk pendaftaran yang belum diverifikasi (paling sering 1 kali per 2 menit). */
function kirimUlangAktivasi_(email) {
  email = bersihkanEmail_(email);
  if (!emailSah_(email)) return { ok: false, pesan: 'Alamat email tidak valid.' };
  var s = cariSekolah_('email', email);
  if (!s) return { ok: false, pesan: 'Email ini belum terdaftar. Periksa ejaannya, atau daftarkan sekolah lewat Daftar akun baru.' };
  if (s.status === STATUS.aktif) return { ok: true, sudahAktif: true, pesan: 'Akun ini sudah aktif. Silakan masuk.' };
  if (s.status !== STATUS.menunggu) return { ok: false, pesan: pesanDitutup_() };
  var cache = CacheService.getScriptCache(), jeda = 'ulangaktivasi:' + s.npsn;
  if (cache.get(jeda)) return { ok: false, pesan: 'Tautan aktivasi baru saja dikirim. Tunggu 2 menit, sambil memeriksa folder Spam.' };
  var h = kirimAktivasiBaru_(s, 'kirim ulang aktivasi');
  if (h.ok) cache.put(jeda, '1', 120);
  return h;
}

/*
 * Tautan aktivasi baru untuk sekolah yang belum aktif, juga bila pendaftarannya sudah lewat 48 jam:
 * waktu daftar dihitung ulang dari sekarang, tautan lama dimatikan. Dikirim hanya ke email terdaftar.
 */
function kirimAktivasiBaru_(s, alasan) {
  if (s.status !== STATUS.menunggu) return { ok: false, pesan: s.status === STATUS.aktif ? 'Akun ini sudah aktif. Silakan masuk.' : pesanDitutup_() };
  if (MailApp.getRemainingDailyQuota() < 1) return { ok: false, pesan: 'Kuota email harian aplikasi habis. Coba lagi besok.' };
  var token = denganKunci_(function () {
    var segar = cariSekolah_('npsn', s.npsn);
    if (kedaluwarsaMenunggu_(segar)) tulisKolom_(segar.baris, 'Terdaftar Pada', new Date());
    matikanToken_(s.npsn, 'verifikasi');
    return buatToken_(s.npsn, 'verifikasi');
  });
  kirimAktivasi_(s.email, s.nama, s.npsn, token);
  catatPusat_(s.npsn, alasan || 'kirim ulang aktivasi', '');
  return { ok: true, pesan: 'Tautan aktivasi baru sudah dikirim ke ' + s.email + '. Periksa Kotak Masuk dan folder Spam; tautan lama tidak berlaku lagi.' };
}

/** Tautan di email sudah kedaluwarsa: kirim tautan baru ke email sekolah tanpa perlu mengetik apa pun. */
function aktivasiUlangToken_(token) {
  if (!token || String(token).length < 32) return { ok: false, pesan: 'Tautan tidak dikenal.' };
  var hash = hashToken_(token), rows = pusat_().getSheetByName(PUSAT.token).getDataRange().getValues(), npsn = '';
  for (var i = rows.length - 1; i >= 1; i--) if (samaPersis_(rows[i][0], hash) && rows[i][2] === 'verifikasi') { npsn = String(rows[i][1]); break; }
  var s = npsn && cariSekolah_('npsn', npsn);
  if (!s) return { ok: false, pesan: 'Pendaftaran tidak ditemukan. Silakan daftar ulang.' };
  var cache = CacheService.getScriptCache(), jeda = 'ulangaktivasi:' + s.npsn;
  if (cache.get(jeda)) return { ok: false, pesan: 'Tautan baru baru saja dikirim ke ' + s.email + '. Periksa Kotak Masuk dan folder Spam.' };
  var h = kirimAktivasiBaru_(s, 'aktivasi ulang dari tautan kedaluwarsa');
  if (h.ok) cache.put(jeda, '1', 120);
  return h;
}

/*
 * Email pendaftaran ternyata salah ketik atau sudah tidak bisa dibuka, sementara akun belum diaktifkan.
 * Sekolah bisa mengganti sendiri dengan kata sandi aplikasi yang dibuatnya saat mendaftar; Admin bisa
 * menggantinya dari menu spreadsheet Pusat (tanpa kata sandi). Tautan aktivasi baru dikirim ke email baru.
 */
function gantiEmailMenunggu_(email, sandi, emailBaru) {
  email = bersihkanEmail_(email);
  var s = cariSekolah_('email', email);
  if (!s) return { ok: false, pesan: 'Email ' + email + ' belum terdaftar.' };
  if (s.status === STATUS.aktif) return { ok: false, pesan: 'Akun ini sudah aktif. Email akun yang sudah aktif hanya bisa diganti Admin.' };
  var cache = CacheService.getScriptCache(), kunci = 'gantiemail:' + s.npsn, coba = Number(cache.get(kunci)) || 0;
  if (coba >= 5) return { ok: false, pesan: 'Terlalu banyak percobaan. Coba lagi 1 jam lagi, atau hubungi Admin.' };
  if (!sandi || !(samaPersis_(hashSandi_(sandi, s.garam), s.hash) || samaPersis_(hashSandi_(String(sandi).trim(), s.garam), s.hash))) {
    cache.put(kunci, String(coba + 1), 3600);
    return { ok: false, pesan: 'Isi kata sandi aplikasi yang dibuat saat mendaftar (bukan kata sandi email), lalu coba lagi.' };
  }
  return ubahEmailMenunggu_(s, emailBaru);
}

/** Inti penggantian email untuk sekolah berstatus "Menunggu verifikasi" (dipakai sekolah dan menu Admin). */
function ubahEmailMenunggu_(s, emailBaru) {
  emailBaru = bersihkanEmail_(emailBaru);
  if (!emailSah_(emailBaru)) return { ok: false, pesan: 'Alamat email baru tidak valid.' };
  if (s.status !== STATUS.menunggu) return { ok: false, pesan: 'Hanya pendaftaran yang belum diaktifkan yang bisa diganti emailnya.' };
  if (emailBaru === s.email) return { ok: false, pesan: 'Email baru sama dengan email lama.' };
  var lain = cariSekolah_('email', emailBaru);
  if (lain && lain.npsn !== s.npsn) return { ok: false, pesan: 'Email ini sudah dipakai sekolah lain. Satu email hanya untuk satu sekolah.' };
  if (MailApp.getRemainingDailyQuota() < 1) return { ok: false, pesan: 'Kuota email harian aplikasi habis. Coba lagi besok.' };
  var token = denganKunci_(function () {
    var segar = cariSekolah_('npsn', s.npsn);
    tulisKolom_(segar.baris, 'Email', emailBaru);
    tulisKolom_(segar.baris, 'Terdaftar Pada', new Date());   // batas 48 jam dihitung ulang dari sekarang
    matikanToken_(s.npsn, 'verifikasi');
    return buatToken_(s.npsn, 'verifikasi');
  });
  kirimAktivasi_(emailBaru, s.nama, s.npsn, token);
  catatPusat_(s.npsn, 'ganti email pendaftaran', s.email + ' → ' + emailBaru);
  return { ok: true, email: emailBaru, pesan: 'Email diganti menjadi ' + emailBaru + '. Tautan aktivasi baru sudah dikirim ke sana; periksa Kotak Masuk dan folder Spam.' };
}

/* ---------- menu Admin di spreadsheet Pusat ---------- */

function menuGantiEmailSekolah() {
  var ui = SpreadsheetApp.getUi();
  var n = ui.prompt('Ganti email sekolah (belum aktif)', 'NPSN sekolah:', ui.ButtonSet.OK_CANCEL);
  if (n.getSelectedButton() !== ui.Button.OK) return;
  var s = cariSekolah_('npsn', bersihkanNpsn_(n.getResponseText()));
  if (!s) return ui.alert('NPSN tidak ditemukan di sheet Sekolah.');
  var e = ui.prompt('Ganti email ' + s.nama, 'Email lama: ' + s.email + '\nStatus: ' + s.status + '\n\nEmail baru (sebaiknya Gmail yang bisa dibuka sekolah):', ui.ButtonSet.OK_CANCEL);
  if (e.getSelectedButton() !== ui.Button.OK) return;
  ui.alert(ubahEmailMenunggu_(s, e.getResponseText()).pesan);
}

/*
 * Ganti email sekolah yang SUDAH AKTIF (menu Admin). Email baru baru berlaku setelah pemilik email baru membuka
 * tautan konfirmasi (48 jam), agar akun tidak berpindah ke alamat yang salah ketik. Kata sandi tetap.
 */
function mintaGantiEmailAktif_(s, emailBaru) {
  emailBaru = bersihkanEmail_(emailBaru);
  if (!emailSah_(emailBaru)) return { ok: false, pesan: 'Alamat email baru tidak valid.' };
  if (s.status !== STATUS.aktif) {
    return { ok: false, pesan: 'Sekolah ini berstatus ' + s.status + '. Menu ini hanya untuk sekolah yang sudah aktif; untuk yang belum aktif pakai menu "Ganti email sekolah yang belum aktif".' };
  }
  if (emailBaru === s.email) return { ok: false, pesan: 'Email baru sama dengan email lama.' };
  var lain = cariSekolah_('email', emailBaru);
  if (lain && lain.npsn !== s.npsn) return { ok: false, pesan: 'Email ini sudah dipakai sekolah lain. Satu email hanya untuk satu sekolah.' };
  if (MailApp.getRemainingDailyQuota() < 1) return { ok: false, pesan: 'Kuota email harian aplikasi habis. Coba lagi besok.' };
  var token = denganKunci_(function () {
    matikanToken_(s.npsn, 'gantiemail');
    return buatToken_(s.npsn, 'gantiemail', emailBaru);
  });
  kirimEmail_(emailBaru, 'Konfirmasi email baru akun ' + s.nama, [
    'Yth. Operator <b>' + escHtml_(s.nama) + '</b> (NPSN ' + s.npsn + '),',
    'Admin akan mengganti email akun sekolah Anda di ' + escHtml_(pengaturanPusat_().namaAplikasi) + ' menjadi alamat ini. ' +
    'Klik tombol di bawah untuk mengonfirmasi bahwa email ini bisa Anda buka.',
    'Setelah dikonfirmasi, masuk dengan <b>email ini</b> dan <b>kata sandi aplikasi yang sama seperti sebelumnya</b>. Kata sandi tidak berubah.',
    'Tautan berlaku ' + JAM_TOKEN.gantiemail + ' jam. Bila ada pertanyaan, hubungi Admin di WhatsApp 0811-9693-9694.'
  ], pengaturanPusat_().alamat + '?gantiemail=' + token, 'Konfirmasi Email Baru');
  catatPusat_(s.npsn, 'minta ganti email aktif', s.email + ' → ' + emailBaru);
  return { ok: true, pesan: 'Tautan konfirmasi sudah dikirim ke ' + emailBaru + '. Email akun baru berganti setelah tautan itu dibuka ' +
    '(berlaku ' + JAM_TOKEN.gantiemail + ' jam). Sebelum itu sekolah tetap masuk dengan email lama. Kata sandi tidak berubah.' };
}

/** Tautan konfirmasi dari email baru dibuka: kolom Email diganti, kata sandi tetap, tautan lama dimatikan. */
function konfirmasiGantiEmail_(token) {
  var t = cariToken_(token, 'gantiemail');
  if (!t || !t.emailBaru) return { ok: false, pesan: 'Tautan konfirmasi tidak dikenal. Pastikan tautan disalin lengkap.' };
  if (t.dipakai) return { ok: false, pesan: 'Tautan ini sudah tidak berlaku. Bila email akun belum berganti, hubungi Admin di WhatsApp 0811-9693-9694.' };
  if (t.kedaluwarsa) return { ok: false, pesan: 'Tautan konfirmasi ini sudah kedaluwarsa (lebih dari ' + JAM_TOKEN.gantiemail + ' jam). Hubungi Admin di WhatsApp 0811-9693-9694 untuk meminta tautan baru.' };
  var hasil = denganKunci_(function () {
    var s = cariSekolah_('npsn', t.npsn);
    if (!s || s.status !== STATUS.aktif) return { gagal: 'Akun sekolah tidak aktif. Hubungi Admin di WhatsApp 0811-9693-9694.' };
    var lain = cariSekolah_('email', t.emailBaru);
    if (lain && lain.npsn !== s.npsn) return { gagal: 'Email ini sudah dipakai sekolah lain, jadi tidak bisa dipakai. Hubungi Admin di WhatsApp 0811-9693-9694.' };
    tulisKolom_(s.baris, 'Email', t.emailBaru);
    pakaiToken_(t);
    matikanToken_(s.npsn, 'gantiemail');
    matikanToken_(s.npsn, 'reset');      // tautan buat kata sandi baru yang terkirim ke email lama tidak berlaku lagi
    lupakanSekolahSesi_(s.npsn);
    return { s: s };
  });
  if (hasil.gagal) return { ok: false, pesan: hasil.gagal };
  var s = hasil.s;
  perbaruiEmailProfil_(s.npsn, t.emailBaru);
  // Izin berbagi Google Docs Program Kokurikuler tidak diubah: dokumen lama tetap terbagi ke email lama.
  catatPusat_(s.npsn, 'ganti email aktif', s.email + ' → ' + t.emailBaru + ' (Docs Program Kokurikuler lama tetap terbagi ke email lama)');
  beritahuEmailLama_(s, t.emailBaru);
  return { ok: true, email: t.emailBaru, pesan: 'Email akun ' + s.nama + ' sudah diganti menjadi ' + t.emailBaru +
    '. Silakan masuk dengan email baru ini dan kata sandi aplikasi yang sama seperti sebelumnya.' };
}

/** Baris "Email" di Profil Sekolah (spreadsheet sekolah) ikut diganti. Gagal di sini tidak membatalkan penggantian. */
function perbaruiEmailProfil_(npsn, emailBaru) {
  try {
    var sh = bukaSekolah_(npsn).getSheetByName('Profil Sekolah');
    var rows = sh.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) if (String(rows[i][0]).trim() === 'Email') { sh.getRange(i + 1, 2).setValue(emailBaru); break; }
  } catch (e) {
    catatPusat_(npsn, 'galat', 'ganti email profil: ' + e.message);
  }
}

/** Pemberitahuan singkat ke email lama (bila masih bisa dibuka). Alamat baru disamarkan. */
function beritahuEmailLama_(s, emailBaru) {
  try {
    if (MailApp.getRemainingDailyQuota() < 1) return;
    var p = pengaturanPusat_(), samar = emailBaru.replace(/^(.{2})[^@]*/, '$1***');
    MailApp.sendEmail({ to: s.email, name: p.namaAplikasi, subject: p.namaAplikasi + ' — Email akun sekolah sudah diganti',
      htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#16202a;max-width:520px">' +
        '<p>Yth. Operator <b>' + escHtml_(s.nama) + '</b>,</p>' +
        '<p>Email akun sekolah Anda di ' + escHtml_(p.namaAplikasi) + ' sudah diganti menjadi <b>' + escHtml_(samar) + '</b>. ' +
        'Kata sandi aplikasi tidak berubah. Mulai sekarang, masuk dengan email baru tersebut.</p>' +
        '<p>Bila Anda tidak merasa meminta penggantian ini, segera hubungi Admin di WhatsApp 0811-9693-9694.</p></div>' });
  } catch (e) {
    catatPusat_(s.npsn, 'galat', 'pemberitahuan ganti email: ' + e.message);
  }
}

function menuGantiEmailAktif() {
  var ui = SpreadsheetApp.getUi();
  var n = ui.prompt('Ganti email sekolah yang sudah aktif', 'NPSN sekolah:', ui.ButtonSet.OK_CANCEL);
  if (n.getSelectedButton() !== ui.Button.OK) return;
  var s = cariSekolah_('npsn', bersihkanNpsn_(n.getResponseText()));
  if (!s) return ui.alert('NPSN tidak ditemukan di sheet Sekolah.');
  var e = ui.prompt('Ganti email ' + s.nama, 'Email lama: ' + s.email + '\nStatus: ' + s.status +
    '\n\nEmail baru (yang pasti bisa dibuka sekolah). Tautan konfirmasi dikirim ke email baru; email akun baru berganti setelah tautan dibuka:', ui.ButtonSet.OK_CANCEL);
  if (e.getSelectedButton() !== ui.Button.OK) return;
  ui.alert(mintaGantiEmailAktif_(s, e.getResponseText()).pesan);
}

function menuKirimUlangAktivasi() {
  var ui = SpreadsheetApp.getUi();
  var menunggu = bacaSekolah_().filter(function (s) { return s.status === STATUS.menunggu; });
  if (!menunggu.length) return ui.alert('Tidak ada sekolah yang menunggu verifikasi.');
  var n = ui.prompt('Kirim ulang tautan aktivasi', 'Sekolah yang menunggu verifikasi:\n' + menunggu.map(function (s) {
    return '• ' + s.npsn + ' ' + s.nama + (kedaluwarsaMenunggu_(s) ? ' (kedaluwarsa)' : '');
  }).join('\n') + '\n\nKetik NPSN, atau SEMUA untuk mengirim ke semuanya:', ui.ButtonSet.OK_CANCEL);
  if (n.getSelectedButton() !== ui.Button.OK) return;
  var jawab = n.getResponseText().trim();
  var sasaran = /^semua$/i.test(jawab) ? menunggu : menunggu.filter(function (s) { return s.npsn === bersihkanNpsn_(jawab); });
  if (!sasaran.length) return ui.alert('NPSN tidak ada di daftar menunggu verifikasi.');
  var hasil = sasaran.map(function (s) { var h = kirimAktivasiBaru_(s, 'kirim ulang aktivasi oleh Admin'); return (h.ok ? '✓ ' : '✗ ') + s.nama + (h.ok ? ' → ' + s.email : ': ' + h.pesan); });
  ui.alert('Hasil', hasil.join('\n') + '\n\nTautan baru berlaku 48 jam. Kabari sekolah agar memeriksa email (juga folder Spam).', ui.ButtonSet.OK);
}

function menuAktifkanManual() {
  var ui = SpreadsheetApp.getUi();
  var n = ui.prompt('Aktifkan sekolah tanpa email', 'Gunakan hanya setelah memastikan lewat WhatsApp bahwa pendaftar memang dari sekolah itu.\n\nNPSN sekolah:', ui.ButtonSet.OK_CANCEL);
  if (n.getSelectedButton() !== ui.Button.OK) return;
  var s = cariSekolah_('npsn', bersihkanNpsn_(n.getResponseText()));
  if (!s) return ui.alert('NPSN tidak ditemukan di sheet Sekolah.');
  if (s.status === STATUS.aktif) return ui.alert(s.nama + ' sudah aktif.');
  if (s.status !== STATUS.menunggu) return ui.alert(s.nama + ' berstatus ' + s.status + ', tidak bisa diaktifkan dari sini.');
  if (ui.alert('Aktifkan ' + s.nama + '?', 'Email akun: ' + s.email + '\nWA: ' + (s.wa || '-') + '\n\nSekolah masuk dengan email ini dan kata sandi yang dibuatnya saat mendaftar. ' +
    'Bila email tidak bisa dibuka, fitur Lupa kata sandi tidak bisa dipakai, jadi sebaiknya ganti emailnya dulu.', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  var token = denganKunci_(function () { matikanToken_(s.npsn, 'verifikasi'); return buatToken_(s.npsn, 'verifikasi'); });
  var h = verifikasi_(token);
  catatPusat_(s.npsn, 'diaktifkan manual oleh Admin', '');
  ui.alert(h.ok ? s.nama + ' sudah aktif. Kabari sekolah: silakan Masuk dengan email ' + s.email + ' dan kata sandi aplikasinya.' : h.pesan);
}

/*
 * Admin mengatur ulang kata sandi sekolah yang lupa (setelah memastikan lewat WA): kata sandi sementara dibuat,
 * kata sandi lama dan semua sesi langsung tidak berlaku, hitungan gagal/terkunci dihapus, tautan reset lama dimatikan.
 * Akun yang belum aktif sekaligus diaktifkan. Kata sandi sementara tidak disimpan di mana pun (hanya tampil sekali).
 */
function sandiSementara_() {
  var angka = String(Utilities.getUuid()).replace(/[^0-9]/g, '') + '000000';
  return 'Rapor' + angka.slice(0, 6);
}

function aturUlangSandiAdmin_(npsn) {
  var s = cariSekolah_('npsn', bersihkanNpsn_(npsn));
  if (!s) return { ok: false, pesan: 'NPSN tidak ditemukan di sheet Sekolah.' };
  if (s.status !== STATUS.aktif && s.status !== STATUS.menunggu) return { ok: false, pesan: s.nama + ' berstatus ' + s.status + ', kata sandinya tidak bisa diatur ulang dari sini.' };
  var sandi = sandiSementara_();
  denganKunci_(function () {
    simpanSandi_(cariSekolah_('npsn', s.npsn), sandi);
    matikanToken_(s.npsn, 'reset');
  });
  var diaktifkan = false;
  if (s.status === STATUS.menunggu) {
    var token = denganKunci_(function () { matikanToken_(s.npsn, 'verifikasi'); return buatToken_(s.npsn, 'verifikasi'); });
    var h = verifikasi_(token);
    if (!h.ok) return { ok: false, pesan: 'Kata sandi sudah diatur ulang, tetapi akun gagal diaktifkan: ' + h.pesan, sandi: sandi };
    diaktifkan = true;
  }
  catatPusat_(s.npsn, 'atur ulang sandi oleh Admin', diaktifkan ? 'sekaligus diaktifkan' : '');
  var alamat = pengaturanPusat_().alamat;
  var wa = 'Yth. Operator ' + s.nama + ',\n\nKata sandi akun Daftar Nilai Digital sekolah Bapak/Ibu sudah diatur ulang' +
    (diaktifkan ? ' dan akunnya sudah aktif' : '') + '.\n\nSilakan masuk di ' + alamat + '\nEmail: ' + s.email + '\nKata sandi sementara: ' + sandi +
    '\n\nSetelah masuk, mohon segera mengganti kata sandi lewat tombol Ganti kata sandi, lalu beri tahu guru di sekolah.\n\nSalam,\nAdmin';
  return { ok: true, sandi: sandi, diaktifkan: diaktifkan, nama: s.nama, email: s.email, pesanWa: wa };
}

function menuAturUlangSandi() {
  var ui = SpreadsheetApp.getUi();
  var n = ui.prompt('Atur ulang kata sandi sekolah', 'Gunakan hanya setelah memastikan lewat WhatsApp bahwa peminta memang dari sekolah itu.\n\nNPSN sekolah:', ui.ButtonSet.OK_CANCEL);
  if (n.getSelectedButton() !== ui.Button.OK) return;
  var s = cariSekolah_('npsn', bersihkanNpsn_(n.getResponseText()));
  if (!s) return ui.alert('NPSN tidak ditemukan di sheet Sekolah.');
  if (ui.alert('Atur ulang kata sandi ' + s.nama + '?', 'Email akun: ' + s.email + '\nWA terdaftar: ' + (s.wa || '-') + '\nStatus: ' + s.status +
    (s.status === STATUS.menunggu ? '\n\nAkun ini belum aktif dan akan sekaligus diaktifkan.' : '') +
    '\n\nKata sandi lama langsung tidak berlaku dan semua perangkat sekolah ini otomatis keluar.', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  var h = aturUlangSandiAdmin_(s.npsn);
  if (!h.ok) return ui.alert(h.pesan + (h.sandi ? '\n\nKata sandi sementara: ' + h.sandi : ''));
  var html = '<div style="font-family:Arial,sans-serif;font-size:14px">' +
    '<p><b>Berhasil.</b> Kata sandi sementara ' + escHtml_(h.nama) + ': <b style="font-size:18px">' + escHtml_(h.sandi) + '</b></p>' +
    '<p>Salin pesan ini lalu kirim lewat WhatsApp ke sekolah. Kata sandi ini tidak disimpan di mana pun.</p>' +
    '<textarea id="t" readonly style="width:100%;height:190px;font-size:13px">' + escHtml_(h.pesanWa) + '</textarea>' +
    '<p><button onclick="var t=document.getElementById(\'t\');t.select();document.execCommand(\'copy\');this.textContent=\'Tersalin ✓\'">Salin pesan</button></p></div>';
  ui.showModalDialog(HtmlService.createHtmlOutput(html).setWidth(480).setHeight(380), 'Kata sandi sudah diatur ulang');
}

function hapusBarisSekolah_(baris) { pusat_().getSheetByName(PUSAT.sekolah).deleteRow(baris); }

function verifikasi_(token) {
  var t = cariToken_(token, 'verifikasi');
  if (!t) return { ok: false, pesan: 'Tautan aktivasi tidak dikenal. Pastikan tautan disalin lengkap.' };
  var s = cariSekolah_('npsn', t.npsn);
  if (!s) return { ok: false, pesan: 'Pendaftaran sekolah tidak ditemukan. Silakan daftar ulang.' };
  if (s.status === STATUS.aktif) return { ok: true, sudahAktif: true, pesan: 'Akun sekolah sudah aktif. Silakan masuk.' };
  if (t.dipakai) return { ok: false, pesan: 'Tautan ini sudah tidak berlaku. Gunakan tautan di email terbaru.' };
  if (t.kedaluwarsa) return { ok: false, kedaluwarsa: true, pesan: 'Tautan aktivasi ini sudah kedaluwarsa (lebih dari 48 jam). Klik tombol di bawah untuk mengirim tautan baru ke email sekolah.' };

  // Spreadsheet dibuat di luar kunci (butuh beberapa detik), lalu dicatat di dalam kunci.
  var id = buatSpreadsheetSekolah_({ npsn: s.npsn, nama: s.nama, email: s.email, kabupaten: s.kabupaten, provinsi: s.provinsi, kecamatan: s.kecamatan, tp: tpSumber_() });
  var hasil = denganKunci_(function () {
    var segar = cariSekolah_('npsn', t.npsn);
    if (segar && segar.status === STATUS.aktif) return 'sudah';
    tulisKolom_(segar.baris, 'ID Spreadsheet', id);
    tulisKolom_(segar.baris, 'Status', STATUS.aktif);
    tulisKolom_(segar.baris, 'Diverifikasi Pada', new Date());
    if (pengaturanPusat_().modeLangganan) {
      tulisKolom_(segar.baris, 'Aktif Sampai', tambahHari_(hariIni_(), pengaturanPusat_().masaUji));
      tulisKolom_(segar.baris, 'Catatan Langganan', 'Uji coba ' + pengaturanPusat_().masaUji + ' hari');
    }
    pakaiToken_(t);
    return 'baru';
  });
  if (hasil === 'sudah') {
    DriveApp.getFileById(id).setTrashed(true); // permintaan ganda: spreadsheet kedua dibuang
    return { ok: true, sudahAktif: true, pesan: 'Akun sekolah sudah aktif. Silakan masuk.' };
  }
  catatPusat_(s.npsn, 'verifikasi', id);
  return { ok: true, pesan: 'Akun ' + s.nama + ' sudah aktif dan spreadsheet sekolah sudah dibuat. Silakan masuk.' };
}

/* ---------- masuk & sesi ---------- */

/*
 * Pesan masuk dibuat jelas agar operator bisa menemukan masalahnya sendiri: email belum terdaftar, akun belum
 * diaktifkan, atau kata sandi salah (dengan sisa percobaan). Akun yang belum aktif tidak dihitung gagal/terkunci.
 */
function masuk_(email, sandi) {
  email = bersihkanEmail_(email);
  if (!emailSah_(email)) return { ok: false, pesan: 'Alamat email tidak valid. Periksa penulisannya.' };
  if (!sandi) return { ok: false, pesan: 'Isi kata sandi.' };
  // Masuk yang berhasil tidak memegang kunci skrip (satu kunci untuk semua sekolah): ratusan guru yang masuk
  // bersamaan tidak membuat simpanan nilai sekolah lain mengantre. Hanya penghitung salah sandi yang dikunci.
  var s = cariSekolah_('email', email);
  if (!s) return { ok: false, emailTidakAda: true, pesan: 'Email ' + email + ' belum terdaftar. Periksa ejaannya (misalnya gmail.com, bukan gmail.co), atau daftarkan sekolah lewat Daftar akun baru.' };
  if (s.status === STATUS.menunggu) {
    return { ok: false, belumAktif: true, email: s.email, pesan: 'Akun belum diaktifkan. Buka email ' + s.email +
      ', cari email "Verifikasi pendaftaran" dari ' + pengaturanPusat_().namaAplikasi + ' (periksa juga folder Spam), lalu klik tombol Aktifkan Akun Sekolah.' };
  }
  var sisaMenit = s.terkunciSampai ? Math.ceil((new Date(s.terkunciSampai).getTime() - new Date().getTime()) / 60000) : 0;
  if (sisaMenit > 0) {
    return { ok: false, terkunci: true, pesan: 'Terlalu banyak percobaan salah, akun dikunci sementara. Coba lagi ' + sisaMenit +
      ' menit lagi, atau klik Lupa kata sandi untuk membuat kata sandi baru (setelah itu bisa langsung masuk).' };
  }
  // Spasi tak sengaja di awal/akhir (sering dari keyboard HP) tidak membuat kata sandi dianggap salah.
  var cocok = samaPersis_(hashSandi_(sandi, s.garam), s.hash) ||
    (String(sandi).trim() !== sandi && samaPersis_(hashSandi_(String(sandi).trim(), s.garam), s.hash));
  if (!cocok) {
    return denganKunci_(function () {
      var t = cariSekolah_('email', email) || s; // dibaca ulang di dalam kunci agar hitungan percobaan tidak terlewat
      var gagal = t.gagal + 1;
      tulisKolom_(t.baris, 'Gagal Masuk', gagal >= BATAS_GAGAL_MASUK ? 0 : gagal);
      if (gagal >= BATAS_GAGAL_MASUK) {
        tulisKolom_(t.baris, 'Terkunci Sampai', new Date(new Date().getTime() + MENIT_KUNCI * 60000));
        catatPusat_(t.npsn, 'dikunci', BATAS_GAGAL_MASUK + ' kali salah kata sandi');
        return { ok: false, terkunci: true, pesan: 'Kata sandi salah ' + BATAS_GAGAL_MASUK + ' kali, akun dikunci ' + MENIT_KUNCI +
          ' menit. Klik Lupa kata sandi untuk membuat kata sandi baru (setelah itu bisa langsung masuk).' };
      }
      return { ok: false, salahSandi: true, sisa: BATAS_GAGAL_MASUK - gagal, pesan: 'Kata sandi salah. Sisa ' + (BATAS_GAGAL_MASUK - gagal) +
        ' kali percobaan sebelum akun dikunci ' + MENIT_KUNCI + ' menit.' };
    });
  }
  if (s.status !== STATUS.aktif) return { ok: false, ditutup: true, pesan: pesanDitutup_() };
  if (s.gagal) tulisKolom_(s.baris, 'Gagal Masuk', 0);
  tulisKolom_(s.baris, 'Masuk Terakhir', new Date());
  var sesi = acak_();
  CacheService.getScriptCache().put('sesi:' + hashToken_(sesi), isiSesi_(s), DETIK_SESI);
  // Ringkasan dari data yang sudah dibaca (sama dengan ringkasSekolah_), tanpa membaca sheet Sekolah lagi.
  return { ok: true, sesi: sesi, sekolah: { npsn: s.npsn, nama: s.nama, email: s.email, langganan: langganan_(s) } };
}

/* Isi sesi memuat sidik garam kata sandi: begitu kata sandi diganti, semua sesi lama otomatis tidak berlaku. */
function isiSesi_(s) { return s.npsn + '|' + s.garam.slice(0, 16); }

/** Sesi yang masih berlaku → { npsn }. Setiap dipakai, masa berlakunya diperpanjang. */
function bacaSesi_(sesi) {
  if (!sesi || String(sesi).length < 32) return null;
  var kunci = 'sesi:' + hashToken_(sesi);
  var cache = CacheService.getScriptCache();
  var isi = cache.get(kunci);
  if (!isi) return null;
  var pecah = pecahIsiSesi_(isi); // peran guru (bila sudah dipilih) ikut tersimpan di isi sesi, lihat Peran.gs
  var npsn = String(isi).split('|')[0], s = sekolahSesi_(npsn);
  if (!s || s.status !== STATUS.aktif || pecah.dasar !== isiSesi_(s)) {
    // Sebelum menolak, pastikan dengan data segar (ingatan bisa tertinggal sesaat setelah sandi diganti).
    lupakanSekolahSesi_(npsn);
    s = sekolahSesi_(npsn);
  }
  if (s && s.status === STATUS.nonaktif) { cache.remove(kunci); return { ditutup: true }; }
  if (!s || s.status !== STATUS.aktif || pecah.dasar !== isiSesi_(s)) { cache.remove(kunci); return null; }
  cache.put(kunci, isi, DETIK_SESI);
  return { npsn: s.npsn, langganan: langganan_(s), peran: pecah.peran };
}

function keluar_(sesi) {
  CacheService.getScriptCache().remove('sesi:' + hashToken_(sesi));
  return { ok: true };
}

/* ---------- kata sandi ---------- */

function lupaSandi_(email) {
  email = bersihkanEmail_(email);
  var jawab = { ok: true, pesan: 'Jika email itu terdaftar, tautan untuk membuat kata sandi baru sudah dikirim. ' +
    'Periksa kotak masuk dan folder spam. Tautan berlaku ' + JAM_TOKEN.reset + ' jam.' };
  if (!emailSah_(email)) return { ok: false, pesan: 'Alamat email tidak valid.' };
  var s = cariSekolah_('email', email);
  if (s && s.status === STATUS.menunggu) return kirimUlangAktivasi_(email); // belum aktif: yang dibutuhkan tautan aktivasi
  if (!s || s.status !== STATUS.aktif) return jawab;
  if (MailApp.getRemainingDailyQuota() < 1) return { ok: false, pesan: 'Kuota email harian aplikasi habis. Coba lagi besok.' };
  var token = denganKunci_(function () {
    matikanToken_(s.npsn, 'reset');
    return buatToken_(s.npsn, 'reset');
  });
  kirimEmail_(s.email, 'Buat kata sandi baru', [
    'Yth. Operator <b>' + escHtml_(s.nama) + '</b>,',
    'Ada permintaan membuat kata sandi baru untuk akun rapor sekolah Anda. Klik tombol di bawah untuk melanjutkan.'
  ], pengaturanPusat_().alamat + '?reset=' + token, 'Buat Kata Sandi Baru');
  catatPusat_(s.npsn, 'lupa sandi', '');
  return jawab;
}

function resetSandi_(token, sandi, ulangi) {
  var t = cariToken_(token, 'reset');
  if (!t || t.dipakai || t.kedaluwarsa) {
    return { ok: false, pesan: 'Tautan sudah tidak berlaku. Minta tautan baru lewat menu Lupa kata sandi.' };
  }
  var s = cariSekolah_('npsn', t.npsn);
  if (!s || s.status !== STATUS.aktif) return { ok: false, pesan: 'Akun sekolah tidak aktif.' };
  var salah = cekSandiBaru_(sandi, ulangi, [s.npsn, s.email]);
  if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };
  denganKunci_(function () {
    simpanSandi_(s, sandi);
    pakaiToken_(t);
  });
  catatPusat_(s.npsn, 'reset sandi', '');
  return { ok: true, pesan: 'Kata sandi baru tersimpan. Silakan masuk.' };
}

function gantiSandi_(npsn, lama, baru, ulangi) {
  var s = cariSekolah_('npsn', npsn);
  if (!samaPersis_(hashSandi_(lama || '', s.garam), s.hash)) return { ok: false, pesan: 'Kata sandi lama salah.' };
  var salah = cekSandiBaru_(baru, ulangi, [s.npsn, s.email]);
  if (lama === baru) salah.push('Kata sandi baru harus berbeda dari yang lama.');
  if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };
  denganKunci_(function () { simpanSandi_(s, baru); });
  catatPusat_(s.npsn, 'ganti sandi', '');
  // Semua perangkat lain otomatis keluar; perangkat ini diberi sesi baru agar tidak ikut keluar.
  var sesi = acak_();
  CacheService.getScriptCache().put('sesi:' + hashToken_(sesi), isiSesi_(cariSekolah_('npsn', s.npsn)), DETIK_SESI);
  return { ok: true, sesi: sesi, pesan: 'Kata sandi sudah diganti dan semua perangkat lain otomatis keluar. ' +
    'Beritahukan kata sandi baru kepada guru di sekolah Anda.' };
}

function simpanSandi_(s, sandi) {
  var garam = acak_();
  tulisKolom_(s.baris, 'Garam', garam);
  tulisKolom_(s.baris, 'Hash Sandi', hashSandi_(sandi, garam));
  tulisKolom_(s.baris, 'Gagal Masuk', 0);
  tulisKolom_(s.baris, 'Terkunci Sampai', '');
}

/* ---------- statistik pengguna (terbuka, tanpa masuk) ---------- */

/**
 * Wilayah sekolah di tabel Pusat ikut diperbarui saat profil sekolah disimpan,
 * sehingga statistik memakai data terbaru. Gagal menulis tidak menggagalkan penyimpanan profil.
 */
function sinkronWilayah_(npsn, kabupaten, provinsi, kecamatan) {
  try {
    var s = cariSekolah_('npsn', npsn);
    if (!s) return;
    var kec = kecamatan === undefined ? null : kecamatanBaku_(kecamatan);
    if (kec && kec !== s.kecamatan) tulisKolom_(s.baris, 'Kecamatan', kec);
    var kab = kabupaten === undefined ? null : kabupatenBaku_(kabupaten);
    var prov = provinsi === undefined ? null : provinsiBaku_(provinsi);
    if (kab && kab !== s.kabupaten) tulisKolom_(s.baris, 'Kabupaten/Kota', kab);
    if (prov && prov !== s.provinsi) tulisKolom_(s.baris, 'Provinsi', prov);
    if ((kab && kab !== s.kabupaten) || (prov && prov !== s.provinsi)) CacheService.getScriptCache().remove('statistik');
  } catch (e) {
    catatPusat_(npsn, 'galat sinkron wilayah', e.message);
  }
}

/**
 * Jumlah sekolah aktif per provinsi dan kabupaten/kota. Hanya angka dan nama wilayah, tanpa nama sekolah.
 * Sekolah uji (NPSN berawalan UJI) dan akun sumber TP bawaan (sekolah contoh) tidak dihitung. Hasil disimpan sementara 10 menit.
 */
function hitungStatistik_(semua, sumberTp) {
  var per = {}, kabSemua = {}, jumlah = 0;
  semua.forEach(function (s) {
    if (s.status !== STATUS.aktif || /^UJI/.test(s.npsn) || (sumberTp && s.npsn === sumberTp)) return;
    jumlah++;
    var prov = s.provinsi || 'Belum diisi', kab = s.kabupaten || 'Belum diisi';
    var p = (per[prov] = per[prov] || { provinsi: prov, sekolah: 0, kab: {} });
    p.sekolah++;
    p.kab[kab] = (p.kab[kab] || 0) + 1;
    if (s.kabupaten) kabSemua[prov + '|' + kab] = true;
  });
  var rincian = Object.keys(per).map(function (k) {
    var p = per[k];
    return { provinsi: p.provinsi, sekolah: p.sekolah, kabupaten: Object.keys(p.kab).map(function (n) { return { nama: n, sekolah: p.kab[n] }; })
      .sort(function (a, b) { return b.sekolah - a.sekolah || a.nama.localeCompare(b.nama); }) };
  }).sort(function (a, b) { return b.sekolah - a.sekolah || a.provinsi.localeCompare(b.provinsi); });
  return {
    ok: true, sekolah: jumlah, kabupaten: Object.keys(kabSemua).length,
    provinsi: rincian.filter(function (p) { return p.provinsi !== 'Belum diisi'; }).length, rincian: rincian
  };
}

function statistik_() {
  var cache = CacheService.getScriptCache();
  var simpan = cache.get('statistik');
  if (simpan) return JSON.parse(simpan);
  var hasil = hitungStatistik_(bacaSekolah_(), pengaturanPusat_().sumberTp);
  hasil.diperbarui = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm');
  cache.put('statistik', JSON.stringify(hasil), 600);
  return hasil;
}

/* ---------- langganan ---------- */

/** Tanggal hari ini di WIB, "YYYY-MM-DD". */
function hariIni_() { return new Date(new Date().getTime() + 7 * 3600000).toISOString().slice(0, 10); }

function tambahHari_(iso, hari) {
  var p = iso.split('-');
  return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + Number(hari || 0))).toISOString().slice(0, 10);
}

/**
 * Status langganan sekolah. "Aktif Sampai" kosong = tanpa batas (mis. akun gratis/pengembang).
 * Hasil: { sampai, sisaHari, habis, tanpaBatas }. Habis = hari ini sudah lewat dari tanggal "Aktif Sampai".
 */
function langganan_(s) {
  // Mode Langganan = Tidak (bawaan): aplikasi gratis, tanggal "Aktif Sampai" diabaikan.
  if (!pengaturanPusat_().modeLangganan || !s.aktifSampai) return { sampai: '', sisaHari: null, habis: false, tanpaBatas: true };
  var sisa = Math.round((Date.parse(s.aktifSampai + 'T00:00:00Z') - Date.parse(hariIni_() + 'T00:00:00Z')) / 86400000);
  return { sampai: s.aktifSampai, sisaHari: sisa, habis: sisa < 0, tanpaBatas: false, catatan: String(s.catatanLangganan || '') };
}

/** Pesan perpanjangan: harga, cara bayar, dan narahubung dari Pengaturan Pusat. */
function pesanPerpanjang_(l) {
  var atur = pengaturanPusat_();
  return 'Masa langganan sekolah Anda berakhir pada ' + tanggalPanjang_(l.sampai) + '. Data tetap aman dan bisa diunduh lewat Beranda → Unduh salinan Excel. ' +
    'Untuk memperpanjang' + (atur.harga ? ' (' + atur.harga + ' per tahun)' : '') + ': ' + (atur.infoBayar ? atur.infoBayar + ' ' : '') +
    'Konfirmasi ke ' + atur.narahubung + '.';
}


/* ===== Sekolah.gs ===== */
/**
 * Aplikasi Rapor SD — pembuatan spreadsheet sekolah.
 *
 * Setiap sekolah yang akunnya aktif mendapat satu spreadsheet berisi data kelas 1–6.
 * Data disimpan sebagai tabel panjang (satu baris per data), sehingga tidak ada batas jumlah TP,
 * siswa, atau rombel, dan tidak ada rumus yang bisa rusak.
 */

var VERSI_STRUKTUR = 1;

var STRUKTUR_SEKOLAH = [
  { nama: 'Profil Sekolah', kolom: ['Kunci', 'Nilai', 'Keterangan'], teks: ['Nilai'] },
  { nama: 'Pengaturan', kolom: ['Kunci', 'Nilai', 'Keterangan'], teks: ['Nilai'] },
  { nama: 'KKTP', kolom: ['Batas Bawah', 'Predikat', 'Kalimat Deskripsi'] },
  { nama: 'Rombel', kolom: ['ID Rombel', 'Tahun Ajaran', 'Kelas', 'Nama Rombel', 'Wali Kelas', 'NIP Wali Kelas', 'Jumlah Siswa'],
    teks: ['ID Rombel', 'Tahun Ajaran', 'NIP Wali Kelas'] },
  { nama: 'Siswa', kolom: ['ID Siswa', 'NIS', 'NISN', 'Nama Lengkap', 'Nama Panggilan', 'Jenis Kelamin', 'Agama',
    'Tempat Lahir', 'Tanggal Lahir', 'Nama Ayah', 'Nama Ibu', 'Nama Wali', 'Alamat', 'Status', 'Keterangan Status',
    'Pendidikan Sebelumnya', 'Pekerjaan Ayah', 'Pekerjaan Ibu', 'Alamat Orang Tua', 'Pekerjaan Wali', 'Alamat Wali',
    // 17 Des 2026 (pemilik): isian identitas peserta didik seperti Pelengkap e-Rapor
    'Status dalam Keluarga', 'Anak ke', 'Diterima di Kelas', 'Tanggal Diterima'],
    teks: ['ID Siswa', 'NIS', 'NISN', 'Tanggal Lahir', 'Anak ke', 'Diterima di Kelas', 'Tanggal Diterima'] },
  { nama: 'Anggota Rombel', kolom: ['Tahun Ajaran', 'ID Rombel', 'ID Siswa', 'No Urut', 'Seni Pilihan'], teks: ['Tahun Ajaran', 'ID Rombel', 'ID Siswa'] },
  { nama: 'Mapel Aktif', kolom: ['Tahun Ajaran', 'Kelas', 'Kode Mapel', 'Nama di Rapor', 'Jenis', 'Urutan', 'Aktif'], teks: ['Tahun Ajaran'] },
  { nama: 'Tujuan Pembelajaran', kolom: ['Tahun Ajaran', 'Semester', 'Kelas', 'Kode Mapel', 'Varian', 'Kode TP',
    'Lingkup Materi', 'Tujuan Pembelajaran', 'KKTP'], teks: ['Tahun Ajaran', 'Kode TP'] },   // KKTP per TP: 17 Des 2026
  { nama: 'Nilai', kolom: ['Tahun Ajaran', 'Semester', 'ID Siswa', 'Kode Mapel', 'Jenis', 'Kode', 'Nilai', 'Diubah Pada'],
    teks: ['Tahun Ajaran', 'ID Siswa', 'Kode'], tanggal: ['Diubah Pada'] },
  { nama: 'Arsip Nilai', kolom: ['Tahun Ajaran', 'Semester', 'ID Siswa', 'Kode Mapel', 'Jenis', 'Kode', 'Nilai', 'Diubah Pada'],
    teks: ['Tahun Ajaran', 'ID Siswa', 'Kode'], tanggal: ['Diubah Pada'] },
  { nama: 'Kokurikuler', kolom: ['Tahun Ajaran', 'Semester', 'Kelas', 'No', 'Dimensi', 'Subdimensi'], teks: ['Tahun Ajaran'] },
  { nama: 'Kegiatan Kokurikuler', kolom: ['Tahun Ajaran', 'Semester', 'Kelas', 'No', 'Tema', 'Nama Kegiatan', 'Tujuan Akhir', 'Subdimensi'],
    teks: ['Tahun Ajaran'] },
  { nama: 'Program Kokurikuler', kolom: ['ID', 'Tahun Ajaran', 'Semester', 'Kelas', 'Judul', 'Tahap', 'Diubah Pada', 'Bagian', 'Isi'],
    teks: ['ID', 'Tahun Ajaran', 'Isi'], tanggal: ['Diubah Pada'] },
  { nama: 'Capaian Kokurikuler', kolom: ['Tahun Ajaran', 'Semester', 'ID Siswa', 'Subdimensi', 'Level'], teks: ['Tahun Ajaran', 'ID Siswa'] },
  { nama: 'Master Narasi', kolom: ['Subdimensi', 'Level', 'Narasi'] },
  { nama: 'Ekstrakurikuler', kolom: ['Tahun Ajaran', 'Semester', 'ID Siswa', 'Kegiatan', 'Predikat', 'Keterangan'], teks: ['Tahun Ajaran', 'ID Siswa'] },
  { nama: 'Presensi & Catatan', kolom: ['Tahun Ajaran', 'Semester', 'ID Siswa', 'Sakit', 'Izin', 'Tanpa Keterangan',
    'Catatan Wali Kelas', 'Tanggapan Orang Tua'], teks: ['Tahun Ajaran', 'ID Siswa'] },
  { nama: 'Kenaikan', kolom: ['Tahun Ajaran', 'ID Siswa', 'Keputusan'], teks: ['Tahun Ajaran', 'ID Siswa'] },
  { nama: 'Kelulusan', kolom: ['Tahun Ajaran', 'ID Siswa', 'Kunci', 'Nilai'], teks: ['Tahun Ajaran', 'ID Siswa', 'Kunci', 'Nilai'] },
  { nama: 'Log', kolom: ['Waktu', 'Aksi', 'Rincian'] },
  // 17 Des 2026: logo kabupaten/kota & sekolah untuk sampul rapor (Logo.gs). Dibuat saat logo pertama diunggah.
  { nama: 'Logo', kolom: ['Jenis', 'Bagian', 'Data', 'Diubah Pada'], teks: ['Jenis', 'Data', 'Diubah Pada'] }
];

/* teks: kolom yang wajib berformat teks biasa (lihat isiSpreadsheetSekolah_). */

/**
 * Tahun ajaran dan semester yang berjalan pada tanggal tertentu.
 * Juli–Desember → semester 1 (ganjil) tahun ajaran T/T+1; Januari–Juni → semester 2 (genap) tahun ajaran T-1/T.
 */
function tahunAjaran_(tanggal) {
  var d = tanggal ? new Date(tanggal) : new Date();
  var t = d.getFullYear();
  return d.getMonth() >= 6 ? { tahunAjaran: t + '/' + (t + 1), semester: 1 }
    : { tahunAjaran: (t - 1) + '/' + t, semester: 2 };
}

/**
 * Membuat spreadsheet sekolah di folder "Rapor SD/Data Sekolah". Hasil: ID spreadsheet.
 * Spreadsheet baru selalu muncul dulu di akar Drive, jadi langsung dipindahkan. Jika gagal dipindah
 * atau diisi, spreadsheet dibuang agar tidak ada berkas berserakan di Drive.
 */
function buatSpreadsheetSekolah_(d) {
  var folder = folderBagian_('Folder Data Sekolah', SUBFOLDER.dataSekolah);
  var ss = SpreadsheetApp.create('Rapor - ' + d.nama + ' (' + d.npsn + ')');
  var berkas = DriveApp.getFileById(ss.getId());
  try {
    berkas.moveTo(folder);
    isiSpreadsheetSekolah_(ss, d, new Date());
  } catch (e) {
    berkas.setTrashed(true);
    throw e;
  }
  return ss.getId();
}

/** Mengisi spreadsheet kosong dengan semua sheet dan data bawaan. */
function isiSpreadsheetSekolah_(ss, d, tanggal) {
  var ta = tahunAjaran_(tanggal);
  var awal = ss.getSheets()[0];
  STRUKTUR_SEKOLAH.forEach(function (st, i) {
    var sh = i === 0 ? awal.setName(st.nama) : ss.insertSheet(st.nama);
    sh.getRange(1, 1, 1, st.kolom.length).setValues([st.kolom])
      .setFontWeight('bold').setBackground('#12314f').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    formatTeks_(sh, st, 2);
  });

  tulisBaris_(ss, 'Profil Sekolah', [
    ['Nama Sekolah', d.nama, 'Seperti tertulis di rapor.'],
    ['NPSN', d.npsn, ''],
    ['NSS', '', ''],
    ['Nama Instansi', '', 'Misalnya: DINAS PENDIDIKAN DAN KEBUDAYAAN KABUPATEN ...'],
    ['Alamat', '', 'Jalan dan nomor.'],
    ['Desa/Kelurahan', '', ''],
    ['Kecamatan', d.kecamatan || '', ''],
    ['Kabupaten/Kota', d.kabupaten || '', ''],
    ['Provinsi', d.provinsi || '', ''],
    ['Kode Pos', '', ''],
    ['Telepon', '', ''],
    ['Email', d.email, 'Email akun sekolah di aplikasi rapor.'],
    ['Website', '', 'Opsional, tercetak di sampul rapor.'],
    ['Kepala Sekolah', '', 'Nama lengkap dengan gelar.'],
    ['NIP Kepala Sekolah', '', 'Kosongkan jika tidak ada.'],
    ['Tempat Pembagian Rapor', '', 'Misalnya: nama kabupaten/kota'],
    ['Tanggal Pembagian Rapor', '', '']
  ]);

  tulisBaris_(ss, 'Pengaturan', [
    ['Tahun Ajaran', ta.tahunAjaran, 'Tahun ajaran yang sedang diisi.'],
    ['Semester', ta.semester, '1 = ganjil (tanpa keterangan naik/lulus), 2 = genap.'],
    ['Bobot Lingkup Materi', BOBOT_BAWAAN.lingkup, 'Persen. Jumlah dengan bobot akhir semester harus 100.'],
    ['Bobot Akhir Semester', BOBOT_BAWAAN.akhir, 'Persen.'],
    ['Mode Deskripsi', DESKRIPSI_BAWAAN.mode, 'tetap = kalimat tertinggi/terendah di bawah; predikat = kalimat sesuai KKTP nilai TP.'],
    ['Kalimat Capaian Tertinggi', DESKRIPSI_BAWAAN.kalimatTinggi, ''],
    ['Kalimat Capaian Terendah', DESKRIPSI_BAWAAN.kalimatRendah, ''],
    ['Pakai Nama Panggilan', DESKRIPSI_BAWAAN.pakaiPanggilan ? 'Ya' : 'Tidak', 'Ya = deskripsi diawali "Ananda <nama panggilan>".'],
    ['Seni Ditawarkan', PILIHAN_SENI.join(', '), 'Seni yang diajarkan di sekolah, dipisah koma.'],
    ['Versi Struktur', VERSI_STRUKTUR, 'Jangan diubah.']
  ]);

  tulisBaris_(ss, 'KKTP', KKTP_BAWAAN.map(function (b) { return [b.min, b.predikat, b.kalimat]; }));

  var mapel = [];
  for (var k = 1; k <= 6; k++) {
    MAPEL_BAWAAN.forEach(function (m, urut) {
      if (m.kelas.indexOf(k) < 0) return;
      mapel.push([ta.tahunAjaran, k, m.kode, m.nama, m.jenis, urut + 1, m.aktifBawaan.indexOf(k) >= 0 ? 'Ya' : 'Tidak']);
    });
  }
  tulisBaris_(ss, 'Mapel Aktif', mapel);

  tulisBaris_(ss, 'Master Narasi', NARASI_BAWAAN);
  // TP bawaan dari sekolah sumber (lihat Tp.gs) langsung terpasang; sekolah tetap bebas mengubahnya.
  tulisBaris_(ss, 'Tujuan Pembelajaran', (d.tp || []).map(function (t) {
    return [ta.tahunAjaran, t.semester, t.kelas, t.mapel, t.varian, t.kode, t.materi, t.tp];
  }));
  tulisBaris_(ss, 'Log', [[tanggal || new Date(), 'dibuat', 'Spreadsheet sekolah dibuat otomatis saat akun diaktifkan.']]);
}

/**
 * Kolom identitas disimpan sebagai teks: NISN "0012345678" tidak boleh berubah jadi angka 12345678.
 * Berlaku dari baris dariBaris sampai baris terakhir sheet.
 */
function formatTeks_(sh, st, dariBaris) {
  var banyak = sh.getMaxRows() - dariBaris + 1;
  if (banyak < 1) return;
  (st.teks || []).forEach(function (nama) {
    sh.getRange(dariBaris, st.kolom.indexOf(nama) + 1, banyak, 1).setNumberFormat('@');
  });
}

function strukturSheet_(nama) {
  for (var i = 0; i < STRUKTUR_SEKOLAH.length; i++) if (STRUKTUR_SEKOLAH[i].nama === nama) return STRUKTUR_SEKOLAH[i];
  throw new Error('Struktur sheet tidak dikenal: ' + nama);
}

function tulisBaris_(ss, nama, baris) {
  if (!baris.length) return;
  ss.getSheetByName(nama).getRange(2, 1, baris.length, baris[0].length).setValues(baris);
}


/* ===== Data.gs ===== */
/**
 * Aplikasi Rapor SD — data sekolah: profil, rombel, siswa, dan unduh salinan Excel.
 *
 * Semua isian diperiksa dan dirapikan dulu (fungsi murni di bagian atas, diuji di tes),
 * baru ditulis ke spreadsheet sekolah di dalam kunci, supaya dua guru yang menyimpan
 * bersamaan tidak saling menimpa.
 */

var KUNCI_PROFIL_TETAP = ['NPSN', 'Email']; // tidak bisa diubah dari halaman: identitas akun
var MAKS_SISWA_ROMBEL = 100;

var KOLOM_SISWA = {
  id: 'ID Siswa', nis: 'NIS', nisn: 'NISN', nama: 'Nama Lengkap', panggilan: 'Nama Panggilan',
  jk: 'Jenis Kelamin', agama: 'Agama', tempatLahir: 'Tempat Lahir', tanggalLahir: 'Tanggal Lahir',
  ayah: 'Nama Ayah', ibu: 'Nama Ibu', wali: 'Nama Wali', alamat: 'Alamat',
  pendidikanSebelumnya: 'Pendidikan Sebelumnya', pekerjaanAyah: 'Pekerjaan Ayah', pekerjaanIbu: 'Pekerjaan Ibu',
  alamatOrtu: 'Alamat Orang Tua', pekerjaanWali: 'Pekerjaan Wali', alamatWali: 'Alamat Wali',
  statusKeluarga: 'Status dalam Keluarga', anakKe: 'Anak ke', diterimaKelas: 'Diterima di Kelas', diterimaTanggal: 'Tanggal Diterima'
};
/* Kolom yang ditambahkan 17 Des 2026: bila halaman/berkas lama tidak mengirimnya, isi lama di spreadsheet dipertahankan. */
var KOLOM_SISWA_BARU = ['statusKeluarga', 'anakKe', 'diterimaKelas', 'diterimaTanggal'];
var ROMAWI_KELAS = ['I', 'II', 'III', 'IV', 'V', 'VI'];
/** "1", "kelas 1", "I" → "I". Kosong → ''. Tidak dikenali → null. */
function normalisasiKelasDiterima_(v) {
  v = teks_(v).toUpperCase().replace(/^KELAS\s*/, '');
  if (!v) return '';
  if (/^[1-6]$/.test(v)) return ROMAWI_KELAS[Number(v) - 1];
  return ROMAWI_KELAS.indexOf(v) >= 0 ? v : null;
}

/* Baris profil yang ditambahkan setelah versi pertama: dilengkapi otomatis di spreadsheet lama. */
var PROFIL_TAMBAHAN = [{ Kunci: 'Website', Nilai: '', Keterangan: 'Opsional, tercetak di sampul rapor.' }];

function profilLengkap_(rows) {
  var ada = {};
  rows.forEach(function (r) { ada[teks_(r.Kunci)] = true; });
  PROFIL_TAMBAHAN.forEach(function (t) { if (!ada[t.Kunci]) rows.push({ Kunci: t.Kunci, Nilai: t.Nilai, Keterangan: t.Keterangan }); });
  return rows;
}

/* ---------- pemeriksaan & perapian isian (murni) ---------- */

function teks_(v) { return v === null || v === undefined ? '' : String(v).trim().replace(/\s+/g, ' '); }

/**
 * Tanggal dari isian guru → "YYYY-MM-DD". Menerima 2015-03-04, 04/03/2015, 4-3-2015, atau objek Date.
 * Kosong → ''. Tanggal mustahil (31/02) atau di luar rentang tahun → null.
 */
function normalisasiTanggal_(v, tahunMin, tahunMaks) {
  if (v === null || v === undefined || v === '') return '';
  var t, b, h;
  if (Object.prototype.toString.call(v) === '[object Date]') {
    if (isNaN(v.getTime())) return null;
    t = v.getFullYear(); b = v.getMonth() + 1; h = v.getDate();
  } else {
    var s = teks_(v), m;
    if (!s) return '';
    if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) { t = +m[1]; b = +m[2]; h = +m[3]; }
    else if ((m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/))) { h = +m[1]; b = +m[2]; t = +m[3]; }
    else return null;
  }
  var d = new Date(t, b - 1, h);
  if (d.getFullYear() !== t || d.getMonth() !== b - 1 || d.getDate() !== h) return null;
  if ((tahunMin && t < tahunMin) || (tahunMaks && t > tahunMaks)) return null;
  return t + '-' + (b < 10 ? '0' : '') + b + '-' + (h < 10 ? '0' : '') + h;
}

function normalisasiJk_(v) {
  var s = teks_(v).toLowerCase().replace(/[^a-z]/g, '');
  if (s === 'l' || s === 'lk' || s === 'lakilaki' || s === 'laki') return 'L';
  if (s === 'p' || s === 'pr' || s === 'perempuan' || s === 'wanita') return 'P';
  return teks_(v);
}

/**
 * Seni pilihan siswa. Boleh lebih dari satu, dipisah koma, "dan", "&", "/" atau ";".
 * "rupa dan musik" → "Seni Musik, Seni Rupa" (urut sesuai daftar seni sekolah, tanpa dobel).
 * Seni yang tidak dikenal dibiarkan apa adanya agar dilaporkan oleh cekDaftarSiswa_.
 */
function normalisasiSeni_(v, ditawarkan) {
  var bagian = teks_(v).split(/\s*(?:,|;|\/|&|\bdan\b)\s*/i).map(teks_).filter(String);
  var kenal = [], asing = [];
  bagian.forEach(function (b) {
    var s = b.toLowerCase(), cocok = null;
    for (var i = 0; i < ditawarkan.length; i++) {
      var d = ditawarkan[i].toLowerCase();
      if (s === d || 'seni ' + s === d) cocok = ditawarkan[i];
    }
    if (cocok) { if (kenal.indexOf(cocok) < 0) kenal.push(cocok); }
    else if (asing.indexOf(b) < 0) asing.push(b);
  });
  kenal.sort(function (a, b) { return ditawarkan.indexOf(a) - ditawarkan.indexOf(b); });
  return kenal.concat(asing).join(', ');
}

/** Memeriksa daftar seni yang diajarkan sekolah. Hasil: { salah[], seni[] } urut sesuai PILIHAN_SENI. */
function cekSeniSekolah_(daftar) {
  var seni = PILIHAN_SENI.filter(function (x) { return (daftar || []).indexOf(x) >= 0; });
  var asing = (daftar || []).filter(function (x) { return PILIHAN_SENI.indexOf(x) < 0; });
  var salah = [];
  if (asing.length) salah.push('Seni tidak dikenal: ' + asing.join(', ') + '.');
  if (!seni.length) salah.push('Pilih minimal satu seni yang diajarkan sekolah.');
  return { salah: salah, seni: seni };
}

/** "MUHAMMAD rizki" → "Muhammad". Dipakai bila nama panggilan dikosongkan. */
function panggilanBawaan_(nama) {
  var kata = teks_(nama).split(' ')[0] || '';
  return kata ? kata.toLowerCase().replace(/[^’'`‘]/, function (c) { return c.toUpperCase(); }) : ''; // ’AISYAH → ’Aisyah
}

/**
 * Merapikan satu baris siswa dari formulir/tempelan Excel.
 * Hasil: { siswa, salah[] }. siswa memakai kunci pendek (lihat KOLOM_SISWA) ditambah seni.
 */
/* 30 Des 2026: Google Sheets membuang petik lurus (') di awal isi sel ("'AISYAH" tersimpan "AISYAH"). Petik di awal nama
   diganti petik miring (’) yang tetap tersimpan dan tampak sama di rapor. Petik di tengah nama tidak diubah. */
function petikAwal_(t) { return String(t).replace(/^['`‘]/, '’'); }

function normalisasiSiswa_(d, seniDitawarkan, tahunSekarang) {
  d = d || {};
  var salah = [];
  var s = {
    id: teks_(d.id), nis: teks_(d.nis).replace(/\s/g, ''), nisn: teks_(d.nisn).replace(/\s/g, ''),
    nama: petikAwal_(teks_(d.nama)), panggilan: petikAwal_(teks_(d.panggilan)), jk: normalisasiJk_(d.jk),
    agama: normalisasiAgama_(d.agama) || teks_(d.agama), tempatLahir: teks_(d.tempatLahir),
    tanggalLahir: '', ayah: petikAwal_(teks_(d.ayah)), ibu: petikAwal_(teks_(d.ibu)), wali: petikAwal_(teks_(d.wali)), alamat: teks_(d.alamat),
    pendidikanSebelumnya: teks_(d.pendidikanSebelumnya), pekerjaanAyah: teks_(d.pekerjaanAyah), pekerjaanIbu: teks_(d.pekerjaanIbu),
    alamatOrtu: teks_(d.alamatOrtu), pekerjaanWali: teks_(d.pekerjaanWali), alamatWali: teks_(d.alamatWali),
    seni: normalisasiSeni_(d.seni, seniDitawarkan || PILIHAN_SENI)
  };
  // kolom baru: undefined = tidak dikirim (halaman/berkas lama) → isi lama dipertahankan saat menyimpan
  if (d.statusKeluarga !== undefined) {
    s.statusKeluarga = teks_(d.statusKeluarga);
    if (s.statusKeluarga.length > 50) salah.push('status dalam keluarga terlalu panjang (maks. 50 karakter).');
  }
  if (d.anakKe !== undefined) {
    s.anakKe = teks_(d.anakKe);
    if (s.anakKe && !/^([1-9]|1\d|20)$/.test(s.anakKe)) salah.push('anak ke "' + s.anakKe + '" harus angka 1 sampai 20.');
  }
  if (d.diterimaKelas !== undefined) {
    var kls = normalisasiKelasDiterima_(d.diterimaKelas);
    if (kls === null) salah.push('diterima di kelas "' + teks_(d.diterimaKelas) + '" harus 1 sampai 6 (atau I sampai VI).');
    else s.diterimaKelas = kls;
  }
  if (d.diterimaTanggal !== undefined) {
    var tglT = normalisasiTanggal_(d.diterimaTanggal, tahunSekarang - 15, tahunSekarang + 1);
    if (tglT === null) salah.push('tanggal diterima "' + teks_(d.diterimaTanggal) + '" tidak valid (contoh: 13/07/2026).');
    else s.diterimaTanggal = tglT;
  }
  var tgl = normalisasiTanggal_(d.tanggalLahir, tahunSekarang - 25, tahunSekarang - 3);
  if (tgl === null) salah.push('tanggal lahir "' + teks_(d.tanggalLahir) + '" tidak valid (contoh: 15/03/2016).');
  else s.tanggalLahir = tgl;
  if (s.nama.length > 100) salah.push('nama terlalu panjang (maks. 100 karakter).');
  if (!s.panggilan && s.nama) s.panggilan = panggilanBawaan_(s.nama);
  if (s.panggilan.length > 30) salah.push('nama panggilan terlalu panjang (maks. 30 karakter).');
  ['tempatLahir', 'ayah', 'ibu', 'wali', 'pendidikanSebelumnya', 'pekerjaanAyah', 'pekerjaanIbu', 'pekerjaanWali'].forEach(function (k) {
    if (s[k].length > 100) salah.push(KOLOM_SISWA[k].toLowerCase() + ' terlalu panjang (maks. 100 karakter).');
  });
  ['alamat', 'alamatOrtu', 'alamatWali'].forEach(function (k) {
    if (s[k].length > 300) salah.push(KOLOM_SISWA[k].toLowerCase() + ' terlalu panjang (maks. 300 karakter).');
  });
  return { siswa: s, salah: salah };
}

/** Memeriksa isian profil. Hasil: { salah[], bersih{} } — hanya kunci yang boleh diubah. */
function cekProfil_(isian, kunciAda) {
  var salah = [], bersih = {};
  Object.keys(isian || {}).forEach(function (k) {
    if (KUNCI_PROFIL_TETAP.indexOf(k) >= 0 || kunciAda.indexOf(k) < 0) return;
    var v = teks_(isian[k]);
    if (k === 'Nama Sekolah' && !v) salah.push('Nama sekolah wajib diisi.');
    else if (k === 'NIP Kepala Sekolah' && v && !/^\d{18}$/.test(v.replace(/\s/g, ''))) salah.push('NIP kepala sekolah harus 18 digit angka (atau kosongkan).');
    else if (k === 'Kode Pos' && v && !/^\d{5}$/.test(v)) salah.push('Kode pos harus 5 digit angka.');
    else if (k === 'Telepon' && v && !/^[0-9+\-() ]{6,20}$/.test(v)) salah.push('Nomor telepon tidak valid.');
    else if (k === 'Tanggal Pembagian Rapor' && v && !normalisasiTanggal_(v)) salah.push('Tanggal pembagian rapor tidak valid.');
    else if (v.length > 200) salah.push(k + ' terlalu panjang (maks. 200 karakter).');
    if (k === 'NIP Kepala Sekolah') v = v.replace(/\s/g, '');
    if (k === 'Tanggal Pembagian Rapor' && v) v = normalisasiTanggal_(v) || v;
    bersih[k] = v;
  });
  return { salah: salah, bersih: bersih };
}

/**
 * Memeriksa rombel baru/ubahan terhadap rombel lain di tahun ajaran yang sama.
 * Nama rombel boleh kosong untuk kelas yang hanya punya satu rombel: namanya menjadi nomor kelas ("5").
 * Huruf saja diberi awalan nomor kelas: "a" → "5A".
 */
function cekRombel_(d, rombelLain) {
  var salah = [];
  var kelas = Number(d.kelas);
  var kelasSah = kelas >= 1 && kelas <= 6 && Math.floor(kelas) === kelas;
  var nama = teks_(d.nama).toUpperCase();
  var nip = teks_(d.nip).replace(/\s/g, '');
  if (!kelasSah) salah.push('Pilih kelas 1 sampai 6.');
  if (kelasSah && !nama) nama = String(kelas);
  else if (kelasSah && /^[A-Z]{1,2}$/.test(nama)) nama = kelas + nama;
  var lain = rombelLain.filter(function (r) { return r.id !== d.id; });
  if (nama.length > 20) salah.push('Nama rombel maksimal 20 karakter.');
  else if (lain.some(function (r) { return String(r.nama).toUpperCase() === nama; })) {
    salah.push(nama === String(kelas)
      ? 'Kelas ' + kelas + ' sudah punya rombel. Jika kelas ' + kelas + ' punya lebih dari satu rombel, isi nama rombel (misalnya A atau B), lalu ubah juga nama rombel yang sudah ada.'
      : 'Rombel ' + nama + ' sudah ada di tahun ajaran ini.');
  }
  if (teks_(d.wali).length > 100) salah.push('Nama wali kelas terlalu panjang.');
  if (nip && !/^\d{18}$/.test(nip)) salah.push('NIP wali kelas harus 18 digit angka (atau kosongkan).');
  var target = cekJumlahSiswa_(d.target);
  if (target === null) salah.push('Jumlah siswa harus angka 1 sampai ' + MAKS_SISWA_ROMBEL + ' (atau kosongkan).');
  return { salah: salah, rombel: { id: d.id, kelas: kelas, nama: nama, wali: teks_(d.wali), nip: nip, target: target || 0 } };
}

/** Jumlah siswa rombel dari isian: kosong → 0 (belum ditentukan), 1–100 → angka, selain itu → null (salah). */
function cekJumlahSiswa_(v) {
  if (v === undefined || v === null || teks_(v) === '' || Number(v) === 0) return 0;
  var n = Number(teks_(v));
  return n >= 1 && n <= MAKS_SISWA_ROMBEL && Math.floor(n) === n ? n : null;
}

/** Nama rombel untuk pesan: kelas dengan satu rombel (nama = nomor kelas) disebut "Kelas 5". */
function labelRombel_(r) { return String(r.nama) === String(r.kelas) ? 'Kelas ' + r.kelas : String(r.nama); }

/* ---------- akses spreadsheet sekolah ---------- */

var DETIK_ID_SS = 21600;

function bukaSekolah_(npsn) {
  // ID spreadsheet diingat 6 jam (batas CacheService) agar tidak membaca sheet Sekolah di Pusat pada setiap permintaan.
  // Aman: ID ditulis sekali saat verifikasi dan tidak berubah; bila gagal dibuka, ingatannya dibuang.
  var cache = CacheService.getScriptCache(), kunci = 'ss:' + npsn;
  var id = cache.get(kunci);
  if (!id) {
    var s = cariSekolah_('npsn', npsn);
    if (!s || !s.spreadsheet) throw galatPengguna_('Spreadsheet sekolah tidak ditemukan. Hubungi pengelola aplikasi.');
    id = s.spreadsheet;
  }
  var ss;
  try {
    ss = SpreadsheetApp.openById(id);
  } catch (e) {
    cache.remove(kunci);
    throw galatPengguna_('Spreadsheet sekolah tidak bisa dibuka. Hubungi pengelola aplikasi.');
  }
  cache.put(kunci, id, DETIK_ID_SS);
  SEKOLAH_AKTIF_ = npsn;
  if (BACA_AWAL_.length) bacaSekaligus_(ss, BACA_AWAL_);
  return ss;
}

function sheetSekolah_(ss, nama) {
  var sh = ss.getSheetByName(nama);
  if (!sh) throw galatPengguna_('Sheet "' + nama + '" hilang dari spreadsheet sekolah. Hubungi pengelola aplikasi.');
  return sh;
}

/** Isi sheet sebagai daftar objek berkunci nama kolom. Baris kosong dilewati. */
/*
 * Isi sheet yang terakhir dibaca/ditulis dalam permintaan ini (dikosongkan di awal setiap permintaan oleh layani_).
 * tulisTabel_ memakainya untuk menulis hanya baris yang berubah, bukan seluruh sheet.
 */
var ISI_SHEET_ = {};
var JUDUL_SHEET_ = {}; // baris judul yang ikut terbaca, agar tulisTabel_ tidak perlu membacanya lagi

/* Sheet yang dibaca sekaligus di awal permintaan (diatur siapkanPermintaan_ menurut aksi). */
var BACA_AWAL_ = [];
var SHEET_INTI_ = ['Pengaturan', 'Rombel', 'Siswa', 'Anggota Rombel'];
var BACA_PER_AKSI_ = {
  dataSekolah: ['Profil Sekolah', 'Pengaturan', 'Rombel', 'Anggota Rombel'],
  nilaiRombel: SHEET_INTI_.concat(['Mapel Aktif', 'Tujuan Pembelajaran', 'Nilai', 'KKTP']),
  kokRombel: SHEET_INTI_.concat(['Kokurikuler', 'Capaian Kokurikuler', 'Master Narasi']),
  waliRombel: SHEET_INTI_.concat(['Presensi & Catatan', 'Ekstrakurikuler', 'Kenaikan']),
  tpKelas: SHEET_INTI_.concat(['Mapel Aktif', 'Tujuan Pembelajaran', 'Nilai']),
  rekapRombel: SHEET_INTI_.concat(['Profil Sekolah', 'KKTP', 'Mapel Aktif', 'Tujuan Pembelajaran', 'Nilai', 'Kokurikuler',
    'Capaian Kokurikuler', 'Master Narasi', 'Presensi & Catatan', 'Ekstrakurikuler', 'Kenaikan'])
};
BACA_PER_AKSI_.simpanNilai = BACA_PER_AKSI_.nilaiRombel;
BACA_PER_AKSI_.simpanKok = BACA_PER_AKSI_.simpanDimensiKok = BACA_PER_AKSI_.simpanKegiatanKok = BACA_PER_AKSI_.hapusSubdimensiKok = BACA_PER_AKSI_.kokRombel;
BACA_PER_AKSI_.simpanEkskul = BACA_PER_AKSI_.simpanPresensi = BACA_PER_AKSI_.simpanKenaikan = BACA_PER_AKSI_.waliRombel;
BACA_PER_AKSI_.simpanTp = BACA_PER_AKSI_.tpKelas;
BACA_PER_AKSI_.tpAgamaBaru = ['Pengaturan', 'Rombel', 'Mapel Aktif', 'Tujuan Pembelajaran'];
BACA_PER_AKSI_.kunciRapor = BACA_PER_AKSI_.bukaKunciRapor = SHEET_INTI_;

/** Dipanggil di awal setiap permintaan: kosongkan isi sheet yang diingat dan tentukan sheet yang dibaca sekaligus. */
function siapkanPermintaan_(aksi) {
  SEKOLAH_AKTIF_ = '';
  PELAKU_ = '';
  ISI_SHEET_ = {};
  JUDUL_SHEET_ = {};
  BACA_AWAL_ = BACA_PER_AKSI_[aksi] || [];
}

function hurufKolom_(n) { return String.fromCharCode(64 + n); }

/** Nomor seri tanggal Google Sheets (zona waktu spreadsheet) → Date. */
/*
 * Selisih zona waktu (menit) diingat per zona per jam. Utilities.formatDate lambat (±0,4 md per panggilan):
 * memanggilnya untuk setiap baris sheet Nilai (puluhan ribu tanggal "Diubah Pada") memakan ±13 detik.
 * Tanggal dalam jam yang sama selalu punya selisih yang sama, jadi hasilnya persis sama dengan sebelumnya.
 */
var SELISIH_ZONA_ = {};

function tanggalDariSerial_(serial, zona) {
  var kira = new Date(Math.round((serial - 25569) * 86400000));
  var kunci = zona + '|' + Math.floor(kira.getTime() / 3600000);
  var menit = SELISIH_ZONA_[kunci];
  if (menit === undefined) {
    var z = Utilities.formatDate(kira, zona, 'Z'); // mis. "+0700"
    menit = (z.charAt(0) === '-' ? -1 : 1) * (Number(z.substr(1, 2)) * 60 + Number(z.substr(3, 2)));
    SELISIH_ZONA_[kunci] = menit;
  }
  return new Date(kira.getTime() - menit * 60000);
}

/**
 * Membaca beberapa sheet dalam SATU panggilan Google Sheets API (layanan lanjutan "Sheets").
 * Membuka sheet satu per satu lewat SpreadsheetApp makan ±0,2–0,3 detik per sheet; ini memangkasnya.
 * Bila layanan belum diaktifkan, kuota habis, atau ada galat apa pun, tidak terjadi apa-apa:
 * bacaTabel_ membaca dengan cara biasa.
 */
var GALAT_BACA_SEKALIGUS_ = ''; // sebab terakhir baca sekaligus tidak dipakai (untuk ujiBeban)
var CARA_BACA_SEKALIGUS_ = '';  // 'layanan Sheets (ID: …)' atau 'Sheets API lewat UrlFetch'

/** Layanan lanjutan Google Sheets API, apa pun ID yang dipakai saat menambahkannya (biasanya "Sheets"). */
function layananSheets_() {
  if (typeof Sheets !== 'undefined' && Sheets && Sheets.Spreadsheets) return { id: 'Sheets', api: Sheets };
  var g = typeof globalThis !== 'undefined' ? globalThis : (function () { return this; })();
  var nama = g ? Object.getOwnPropertyNames(g) : [];
  for (var i = 0; i < nama.length; i++) {
    try {
      var o = g[nama[i]];
      if (o && typeof o === 'object' && o.Spreadsheets && o.Spreadsheets.Values && typeof o.Spreadsheets.Values.batchGet === 'function') {
        return { id: nama[i], api: o };
      }
    } catch (e) { /* properti yang tidak bisa dibaca: lewati */ }
  }
  return null;
}

/**
 * Satu panggilan batchGet: lewat layanan lanjutan bila ada, kalau tidak langsung ke REST API Sheets
 * dengan token skrip. Penolakan REST (mis. API tidak aktif di proyek) diingat 1 jam agar tidak dicoba terus.
 */
function ambilBatch_(id, ranges) {
  var opsi = { valueRenderOption: 'UNFORMATTED_VALUE', dateTimeRenderOption: 'SERIAL_NUMBER' };
  var layanan = layananSheets_(), galat = [];
  if (layanan) {
    try {
      var r = layanan.api.Spreadsheets.Values.batchGet(id, { ranges: ranges, valueRenderOption: opsi.valueRenderOption, dateTimeRenderOption: opsi.dateTimeRenderOption });
      CARA_BACA_SEKALIGUS_ = 'layanan Sheets (ID: ' + layanan.id + ')';
      return r;
    } catch (e) { galat.push('layanan ' + layanan.id + ': ' + e.message); }
  } else {
    galat.push('layanan Sheets tidak ditemukan');
  }
  var cache = CacheService.getScriptCache();
  var mati = cache.get('sheetsapi:mati');
  if (mati) { GALAT_BACA_SEKALIGUS_ = galat.concat(['REST: ' + mati]).join('; '); if (typeof catatBacaBiasa_ === 'function') catatBacaBiasa_(false); return null; }
  try {
    var url = 'https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(id) + '/values:batchGet?' +
      ranges.map(function (x) { return 'ranges=' + encodeURIComponent(x); }).join('&') +
      '&valueRenderOption=' + opsi.valueRenderOption + '&dateTimeRenderOption=' + opsi.dateTimeRenderOption;
    var jawab = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
    var kode = jawab.getResponseCode();
    if (kode === 200) { CARA_BACA_SEKALIGUS_ = 'Sheets API lewat UrlFetch'; return JSON.parse(jawab.getContentText()); }
    var alasan = 'HTTP ' + kode + ' ' + String(jawab.getContentText()).replace(/\s+/g, ' ').slice(0, 160);
    if (kode === 403 || kode === 404 || kode === 400) cache.put('sheetsapi:mati', alasan, 3600);
    galat.push('REST: ' + alasan);
  } catch (e2) { galat.push('REST: ' + e2.message); }
  GALAT_BACA_SEKALIGUS_ = galat.join('; ');
  if (typeof catatBacaBiasa_ === 'function') catatBacaBiasa_(/HTTP 429|RESOURCE_EXHAUSTED|[Qq]uota|too many times/.test(GALAT_BACA_SEKALIGUS_));
  return null;
}

/**
 * Membaca beberapa sheet dalam SATU panggilan Google Sheets API.
 * Membuka sheet satu per satu lewat SpreadsheetApp makan ±0,2–0,3 detik per sheet; ini memangkasnya.
 * Bila API tidak bisa dipakai, tidak terjadi apa-apa: bacaTabel_ membaca dengan cara biasa.
 */
function bacaSekaligus_(ss, daftar) {
  var perlu = daftar.filter(function (n) { return !ISI_SHEET_[kunciIsi_(ss, n)]; });
  if (!perlu.length) return true;
  try {
    var res = ambilBatch_(ss.getId(), perlu.map(function (n) { return "'" + n + "'!A1:" + hurufKolom_(strukturSheet_(n).kolom.length); }));
    if (!res) return false;
    var zona = ss.getSpreadsheetTimeZone(), hasil = {};
    perlu.forEach(function (n, i) {
      var st = strukturSheet_(n), vr = (res.valueRanges || [])[i];
      if (!vr) throw new Error('jawaban tidak lengkap');
      var baris = vr.values || [];
      JUDUL_SHEET_[kunciIsi_(ss, n)] = st.kolom.map(function (k, j) { return baris[0] && baris[0][j] !== undefined ? baris[0][j] : ''; });
      hasil[n] = baris.slice(1).map(function (r) {
        return st.kolom.map(function (kol, j) {
          var v = r[j];
          if (v === undefined || v === null) return '';
          if (st.tanggal && st.tanggal.indexOf(kol) >= 0 && typeof v === 'number') return tanggalDariSerial_(v, zona);
          return v;
        });
      });
    });
    Object.keys(hasil).forEach(function (n) { ISI_SHEET_[kunciIsi_(ss, n)] = hasil[n]; });
    return true;
  } catch (e) {
    GALAT_BACA_SEKALIGUS_ = 'Sheets API galat: ' + e.message;
    return false;
  }
}

function kunciIsi_(ss, nama) { return ss.getId() + '|' + nama; }

function bacaTabel_(ss, nama) {
  var kolom = strukturSheet_(nama).kolom;
  var kunci = kunciIsi_(ss, nama);
  if (!ISI_SHEET_[kunci]) {
    // Belum dibaca di permintaan ini: baca sekali, lalu pakai ulang (sheet yang sama tidak dibaca dua kali).
    var semua = sheetSekolah_(ss, nama).getDataRange().getValues().map(function (r) {
      return kolom.map(function (k, j) { return r[j] === undefined || r[j] === null ? '' : r[j]; });
    });
    JUDUL_SHEET_[kunci] = semua[0] || [];
    ISI_SHEET_[kunci] = semua.slice(1);
  }
  var rows = [kolom].concat(ISI_SHEET_[kunci]);
  var hasil = [];
  for (var i = 1; i < rows.length; i++) {
    var kosong = true, o = {};
    for (var j = 0; j < kolom.length; j++) {
      var v = rows[i][j];
      o[kolom[j]] = v === undefined || v === null ? '' : v;
      if (o[kolom[j]] !== '') kosong = false;
    }
    if (!kosong) hasil.push(o);
  }
  return hasil;
}

/** Menulis ulang seluruh isi sheet (di bawah judul) dari daftar objek. */
/** Sama untuk keperluan menulis: angka 85 dan teks "85", tanggal yang sama, kosong dan null. */
function samaSel_(a, b) {
  if (a instanceof Date || b instanceof Date) return String(a && a.getTime ? a.getTime() : a) === String(b && b.getTime ? b.getTime() : b);
  return String(a === null || a === undefined ? '' : a) === String(b === null || b === undefined ? '' : b);
}

function samaBaris_(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  for (var j = 0; j < a.length; j++) if (!samaSel_(a[j], b[j])) return false;
  return true;
}

/**
 * Menulis seluruh isi tabel (tanpa baris judul). Hanya rentang baris yang berbeda dari isi lama yang ditulis:
 * simpan nilai satu mapel di sekolah besar menulis puluhan baris, bukan belasan ribu.
 */
function tulisTabel_(ss, nama, data) {
  var st = strukturSheet_(nama);
  var sh = sheetSekolah_(ss, nama);
  // Spreadsheet yang dibuat versi lama belum punya kolom baru (mis. Jumlah Siswa): judulnya dilengkapi di sini.
  var kunci = kunciIsi_(ss, nama);
  // kolom bertambah melebihi lebar sheet (mis. sheet dibuat ramping): tambah kolom dulu
  if (sh.getMaxColumns && sh.getMaxColumns() < st.kolom.length) sh.insertColumnsAfter(sh.getMaxColumns(), st.kolom.length - sh.getMaxColumns());
  var judul = JUDUL_SHEET_[kunci] || sh.getRange(1, 1, 1, st.kolom.length).getValues()[0];
  if (judul.join('|') !== st.kolom.join('|')) {
    sh.getRange(1, 1, 1, st.kolom.length).setValues([st.kolom])
      .setFontWeight('bold').setBackground('#12314f').setFontColor('#ffffff');
    JUDUL_SHEET_[kunci] = st.kolom.slice();
  }
  var baru = data.map(function (o) {
    return st.kolom.map(function (k) { return o[k] === undefined || o[k] === null ? '' : o[k]; });
  });
  var lama = ISI_SHEET_[kunci];
  var jumlahLama = Math.max(sh.getLastRow() - 1, 0);
  if (!lama || lama.length !== jumlahLama) {
    // Belum dibaca di permintaan ini (atau sheet berubah di luar aplikasi): baca dulu agar perbandingan benar.
    lama = jumlahLama ? sh.getRange(2, 1, jumlahLama, st.kolom.length).getValues() : [];
  }
  var perlu = baru.length + 1;
  if (sh.getMaxRows() < perlu) {
    var awal = sh.getMaxRows() + 1;
    sh.insertRowsAfter(sh.getMaxRows(), perlu - sh.getMaxRows() + 200);
    formatTeks_(sh, st, awal);
  }
  var mulai = 0;
  while (mulai < baru.length && mulai < lama.length && samaBaris_(baru[mulai], lama[mulai])) mulai++;
  var akhir = baru.length - 1; // baris terakhir yang perlu ditulis
  if (baru.length === lama.length) {
    while (akhir >= mulai && samaBaris_(baru[akhir], lama[akhir])) akhir--;
  }
  if (akhir >= mulai) sh.getRange(mulai + 2, 1, akhir - mulai + 1, st.kolom.length).setValues(baru.slice(mulai, akhir + 1));
  if (lama.length > baru.length) sh.getRange(baru.length + 2, 1, lama.length - baru.length, st.kolom.length).clearContent();
  ISI_SHEET_[kunci] = baru;
}

/**
 * Mengganti baris dalam satu lingkup (mis. satu layar nilai) tanpa menggeser baris lain:
 * baris lama yang kuncinya masih ada diganti di tempat, yang hilang dihapus, yang baru ditambah di akhir.
 * Dengan begitu tulisTabel_ hanya menulis bagian kecil sheet.
 */
function gantiDiTempat_(semua, diLingkup, kunci, baru) {
  var per = {}, urut = [];
  baru.forEach(function (o) { var k = kunci(o); if (!(k in per)) urut.push(k); per[k] = o; });
  var hasil = [], dipakai = {};
  semua.forEach(function (r) {
    if (!diLingkup(r)) { hasil.push(r); return; }
    var k = kunci(r);
    if (k in per && !dipakai[k]) { hasil.push(per[k]); dipakai[k] = true; }
  });
  urut.forEach(function (k) { if (!dipakai[k]) hasil.push(per[k]); });
  return hasil;
}

function bacaKunciNilai_(ss, nama) {
  var hasil = {};
  bacaTabel_(ss, nama).forEach(function (r) { hasil[teks_(r.Kunci)] = r.Nilai; });
  return hasil;
}

function catatSekolah_(ss, aksi, rincian) {
  // Jejak isian Meja Guru: nama guru yang menyimpan ikut dicatat (PELAKU_, lihat Peran.gs).
  var oleh = typeof PELAKU_ === 'string' && PELAKU_ ? ' — oleh ' + PELAKU_ : '';
  sheetSekolah_(ss, 'Log').appendRow([new Date(), aksi, (String(rincian || '').slice(0, 440) + oleh).slice(0, 500)]);
}

function aturSekolah_(ss) {
  var a = bacaKunciNilai_(ss, 'Pengaturan');
  var seni = teks_(a['Seni Ditawarkan']).split(',').map(teks_).filter(String);
  return {
    tahunAjaran: teks_(a['Tahun Ajaran']),
    semester: Number(a['Semester']) === 2 ? 2 : 1,
    seni: seni.length ? seni : PILIHAN_SENI.slice()
  };
}

function idBaru_(awalan, dipakai) {
  var id;
  do { id = awalan + Utilities.getUuid().replace(/-/g, '').slice(0, 10); } while (dipakai[id]);
  return id;
}

/* ---------- aksi: ringkasan sekolah & profil ---------- */

function dataSekolah_(npsn) {
  var ss = bukaSekolah_(npsn);
  var atur = aturSekolah_(ss);
  var profil = profilLengkap_(bacaTabel_(ss, 'Profil Sekolah')).map(function (r) {
    return { kunci: teks_(r.Kunci), nilai: teks_(r.Nilai), ket: teks_(r.Keterangan), tetap: KUNCI_PROFIL_TETAP.indexOf(teks_(r.Kunci)) >= 0 };
  });
  var jumlah = {};
  bacaTabel_(ss, 'Anggota Rombel').forEach(function (a) {
    if (teks_(a['Tahun Ajaran']) === atur.tahunAjaran) jumlah[teks_(a['ID Rombel'])] = (jumlah[teks_(a['ID Rombel'])] || 0) + 1;
  });
  var rombel = daftarRombel_(ss, atur.tahunAjaran).map(function (r) { r.jumlah = jumlah[r.id] || 0; return r; });
  return { ok: true, profil: profil, tahunAjaran: atur.tahunAjaran, semester: atur.semester, seni: atur.seni, rombel: rombel };
}

function daftarRombel_(ss, tahunAjaran) {
  return bacaTabel_(ss, 'Rombel').filter(function (r) { return teks_(r['Tahun Ajaran']) === tahunAjaran; })
    .map(function (r) {
      return {
        id: teks_(r['ID Rombel']), kelas: Number(r.Kelas), nama: teks_(r['Nama Rombel']), wali: teks_(r['Wali Kelas']),
        nip: teks_(r['NIP Wali Kelas']), target: Number(r['Jumlah Siswa']) || 0
      };
    })
    .sort(function (a, b) { return a.kelas - b.kelas || (a.nama < b.nama ? -1 : a.nama > b.nama ? 1 : 0); });
}

function simpanProfil_(npsn, isian, semester, seni) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var rows = profilLengkap_(bacaTabel_(ss, 'Profil Sekolah'));
    var cek = cekProfil_(isian, rows.map(function (r) { return teks_(r.Kunci); }));
    var sem = Number(semester);
    if (semester !== undefined && sem !== 1 && sem !== 2) cek.salah.push('Semester harus 1 atau 2.');
    var cekSeni = null;
    if (seni !== undefined) {
      cekSeni = cekSeniSekolah_(Array.isArray(seni) ? seni : []);
      cek.salah = cek.salah.concat(cekSeni.salah);
      // Seni yang masih dipilih siswa tahun ini tidak boleh dihapus dari daftar sekolah.
      var atur = aturSekolah_(ss), pakai = {}; // seni → jumlah siswa yang memilihnya tahun ini
      bacaTabel_(ss, 'Anggota Rombel').forEach(function (a) {
        if (teks_(a['Tahun Ajaran']) !== atur.tahunAjaran) return;
        pecahSeni_(teks_(a['Seni Pilihan'])).forEach(function (x) { pakai[x] = (pakai[x] || 0) + 1; });
      });
      Object.keys(pakai).forEach(function (x) {
        if (cekSeni.seni.indexOf(x) < 0 && !cekSeni.salah.length) {
          cek.salah.push(x + ' masih dipilih ' + pakai[x] + ' siswa. Ubah dulu seni pilihan siswa tersebut.');
        }
      });
    }
    if (cek.salah.length) return { ok: false, salah: cek.salah, pesan: cek.salah[0] };
    rows.forEach(function (r) { if (teks_(r.Kunci) in cek.bersih) r.Nilai = cek.bersih[teks_(r.Kunci)]; });
    tulisTabel_(ss, 'Profil Sekolah', rows);
    if (sem === 1 || sem === 2 || cekSeni) {
      var pengaturan = bacaTabel_(ss, 'Pengaturan');
      pengaturan.forEach(function (r) {
        if (teks_(r.Kunci) === 'Semester' && (sem === 1 || sem === 2)) r.Nilai = sem;
        if (teks_(r.Kunci) === 'Seni Ditawarkan' && cekSeni) r.Nilai = cekSeni.seni.join(', ');
      });
      tulisTabel_(ss, 'Pengaturan', pengaturan);
    }
    if ('Kabupaten/Kota' in cek.bersih || 'Provinsi' in cek.bersih || 'Kecamatan' in cek.bersih) {
      sinkronWilayah_(npsn, cek.bersih['Kabupaten/Kota'], cek.bersih.Provinsi, cek.bersih.Kecamatan);
    }
    catatSekolah_(ss, 'ubah profil', Object.keys(cek.bersih).join(', ') + (sem ? '; semester ' + sem : '') +
      (cekSeni ? '; seni ' + cekSeni.seni.join(', ') : ''));
    return { ok: true, pesan: 'Profil sekolah tersimpan.' };
  });
}

/* ---------- aksi: rombel ---------- */

function simpanRombel_(npsn, d) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var ta = aturSekolah_(ss).tahunAjaran;
    var semua = bacaTabel_(ss, 'Rombel');
    var cek = cekRombel_(d || {}, daftarRombel_(ss, ta));
    if (cek.salah.length) return { ok: false, salah: cek.salah, pesan: cek.salah[0] };
    var r = cek.rombel;
    if (r.id) {
      var lama = semua.filter(function (x) { return teks_(x['ID Rombel']) === r.id && teks_(x['Tahun Ajaran']) === ta; })[0];
      if (!lama) return { ok: false, pesan: 'Rombel tidak ditemukan. Muat ulang halaman.' };
      lama.Kelas = r.kelas; lama['Nama Rombel'] = r.nama; lama['Wali Kelas'] = r.wali; lama['NIP Wali Kelas'] = r.nip;
      lama['Jumlah Siswa'] = r.target || '';
    } else {
      var dipakai = {};
      semua.forEach(function (x) { dipakai[teks_(x['ID Rombel'])] = true; });
      r.id = idBaru_('R', dipakai);
      semua.push({ 'ID Rombel': r.id, 'Tahun Ajaran': ta, Kelas: r.kelas, 'Nama Rombel': r.nama, 'Wali Kelas': r.wali, 'NIP Wali Kelas': r.nip,
        'Jumlah Siswa': r.target || '' });
    }
    tulisTabel_(ss, 'Rombel', semua);
    catatSekolah_(ss, d.id ? 'ubah rombel' : 'tambah rombel', r.nama + ' (kelas ' + r.kelas + ')');
    return { ok: true, rombel: r, pesan: 'Rombel ' + labelRombel_(r) + ' tersimpan.' };
  });
}

function hapusRombel_(npsn, id) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var ta = aturSekolah_(ss).tahunAjaran;
    id = teks_(id);
    var isi = bacaTabel_(ss, 'Anggota Rombel').filter(function (a) {
      return teks_(a['ID Rombel']) === id && teks_(a['Tahun Ajaran']) === ta;
    }).length;
    if (isi) return { ok: false, pesan: 'Rombel masih berisi ' + isi + ' siswa. Kosongkan daftar siswanya dulu.' };
    var semua = bacaTabel_(ss, 'Rombel');
    var sisa = semua.filter(function (x) { return !(teks_(x['ID Rombel']) === id && teks_(x['Tahun Ajaran']) === ta); });
    if (sisa.length === semua.length) return { ok: false, pesan: 'Rombel tidak ditemukan. Muat ulang halaman.' };
    tulisTabel_(ss, 'Rombel', sisa);
    catatSekolah_(ss, 'hapus rombel', id);
    return { ok: true, pesan: 'Rombel dihapus.' };
  });
}

/* ---------- aksi: siswa ---------- */

/*
 * 20 Des 2026 (perbaikan server tanggal): di sekolah lama kolom Siswa yang ditambahkan @73 tidak berformat teks, sehingga
 * Google Sheets mengubah "2026-07-13" menjadi sel tanggal. Sel itu terbaca sebagai Date (getValues) atau nomor seri
 * (Sheets API batchGet, mis. 46216 atau 46217.29 bila ada jam). Semuanya diubah menjadi teks YYYY-MM-DD; jam dibuang.
 */
var KOLOM_TANGGAL_SISWA = ['tanggalLahir', 'diterimaTanggal'];
var ZONA_SS_ = {};
function zonaSs_(ss) {
  if (!ss) return 'Asia/Jakarta';
  var id = ss.getId();
  if (!ZONA_SS_[id]) { try { ZONA_SS_[id] = ss.getSpreadsheetTimeZone() || 'Asia/Jakarta'; } catch (e) { ZONA_SS_[id] = 'Asia/Jakarta'; } }
  return ZONA_SS_[id];
}
function tanggalSel_(v, ss) {
  if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v.getTime()) ? '' : Utilities.formatDate(v, zonaSs_(ss), 'yyyy-MM-dd');
  var t = teks_(v);
  if (/^\d{5}(\.\d+)?$/.test(t)) {
    var n = Math.floor(Number(t));
    if (n >= 20000 && n <= 80000) {
      var d = new Date(Date.UTC(1899, 11, 30) + n * 86400000), b = d.getUTCMonth() + 1, h = d.getUTCDate();
      return d.getUTCFullYear() + '-' + (b < 10 ? '0' : '') + b + '-' + (h < 10 ? '0' : '') + h;
    }
  }
  return t;
}

function siswaDariBaris_(r, ss) {
  var s = {};
  Object.keys(KOLOM_SISWA).forEach(function (k) {
    s[k] = KOLOM_TANGGAL_SISWA.indexOf(k) >= 0 ? tanggalSel_(r[KOLOM_SISWA[k]], ss) : teks_(r[KOLOM_SISWA[k]]);
  });
  return s;
}

function siswaRombel_(npsn, rombelId) {
  var ss = bukaSekolah_(npsn);
  var atur = aturSekolah_(ss);
  rombelId = teks_(rombelId);
  var rombel = daftarRombel_(ss, atur.tahunAjaran).filter(function (r) { return r.id === rombelId; })[0];
  if (!rombel) return { ok: false, pesan: 'Rombel tidak ditemukan. Muat ulang halaman.' };
  var siswa = {};
  bacaTabel_(ss, 'Siswa').forEach(function (r) { siswa[teks_(r['ID Siswa'])] = r; });
  var daftar = bacaTabel_(ss, 'Anggota Rombel')
    .filter(function (a) { return teks_(a['ID Rombel']) === rombelId && teks_(a['Tahun Ajaran']) === atur.tahunAjaran; })
    .sort(function (a, b) { return Number(a['No Urut']) - Number(b['No Urut']); })
    .filter(function (a) { return siswa[teks_(a['ID Siswa'])]; })
    .map(function (a) {
      var s = siswaDariBaris_(siswa[teks_(a['ID Siswa'])], ss);
      s.seni = teks_(a['Seni Pilihan']);
      return s;
    });
  return { ok: true, rombel: rombel, siswa: daftar, seni: atur.seni };
}

/**
 * Menyimpan daftar siswa satu rombel (urutan daftar = nomor urut).
 * Siswa yang dihapus dari daftar hanya keluar dari rombel ini; datanya tetap tersimpan.
 */
function simpanSiswa_(npsn, rombelId, daftar, jumlah) {
  var ss = bukaSekolah_(npsn);
  if (!Array.isArray(daftar)) return { ok: false, pesan: 'Daftar siswa tidak valid.' };
  if (daftar.length > MAKS_SISWA_ROMBEL) return { ok: false, pesan: 'Satu rombel maksimal ' + MAKS_SISWA_ROMBEL + ' siswa.' };
  var target = jumlah === undefined ? undefined : cekJumlahSiswa_(jumlah);
  if (target === null) return { ok: false, pesan: 'Jumlah siswa harus angka 1 sampai ' + MAKS_SISWA_ROMBEL + '.' };
  if (target && daftar.length > target) {
    return { ok: false, pesan: 'Siswa yang diisi (' + daftar.length + ') lebih banyak dari jumlah siswa rombel (' + target + '). Periksa daftar atau perbarui jumlah siswa.' };
  }
  return denganKunci_(function () {
    var atur = aturSekolah_(ss);
    var ta = atur.tahunAjaran;
    rombelId = teks_(rombelId);
    var rombel = daftarRombel_(ss, ta).filter(function (r) { return r.id === rombelId; })[0];
    if (!rombel) return { ok: false, pesan: 'Rombel tidak ditemukan. Muat ulang halaman.' };
    // Data siswa (nama, agama, seni) ikut tercetak di rapor: dikunci bila rapor semester berjalan sudah final.
    cekTerkunci_(ss, ta, atur.semester, rombel);

    var tahun = new Date().getFullYear();
    var salah = [];
    var bersih = daftar.map(function (d, i) {
      var n = normalisasiSiswa_(d, atur.seni, tahun);
      if (!n.siswa.seni && atur.seni.length === 1) n.siswa.seni = atur.seni[0]; // sekolah dengan satu seni: terisi otomatis
      n.salah.forEach(function (x) { salah.push('Baris ' + (i + 1) + (n.siswa.nama ? ' (' + n.siswa.nama + ')' : '') + ': ' + x); });
      return n.siswa;
    });
    salah = salah.concat(cekDaftarSiswa_(bersih, { seniDitawarkan: atur.seni }));

    var semuaSiswa = bacaTabel_(ss, 'Siswa');
    var anggota = bacaTabel_(ss, 'Anggota Rombel');
    var namaRombel = {};
    daftarRombel_(ss, ta).forEach(function (r) { namaRombel[r.id] = labelRombel_(r); });
    var rombelSiswa = {};
    anggota.forEach(function (a) {
      if (teks_(a['Tahun Ajaran']) === ta && teks_(a['ID Rombel']) !== rombelId) rombelSiswa[teks_(a['ID Siswa'])] = teks_(a['ID Rombel']);
    });
    var adaId = {}, nisnLain = {}, nisLain = {};
    semuaSiswa.forEach(function (r) { adaId[teks_(r['ID Siswa'])] = r; });
    var idDaftar = {};
    bersih.forEach(function (s) { if (s.id) idDaftar[s.id] = true; });
    // Siswa yang diketik/ditempel ulang (tanpa ID) tetapi NISN-nya (atau NIS bila NISN kosong) cocok dengan
    // siswa tersimpan yang belum masuk rombel lain disambungkan ke data lamanya, bukan dibuat dobel.
    // Contoh: siswa dihapus dari 5A lalu ditempel di 5B.
    bersih.forEach(function (s) {
      if (s.id || (!s.nisn && !s.nis)) return;
      var cocok = semuaSiswa.filter(function (r) {
        var id = teks_(r['ID Siswa']);
        if (idDaftar[id] || rombelSiswa[id]) return false;
        return s.nisn ? teks_(r.NISN) === s.nisn : teks_(r.NIS) === s.nis;
      })[0];
      if (cocok) {
        s.id = teks_(cocok['ID Siswa']);
        idDaftar[s.id] = true;
        cocok.Status = 'Aktif';
      }
    });
    semuaSiswa.forEach(function (r) {
      var id = teks_(r['ID Siswa']);
      if (idDaftar[id] || teks_(r.Status) !== 'Aktif') return;
      if (teks_(r.NISN)) nisnLain[teks_(r.NISN)] = r;
      if (teks_(r.NIS)) nisLain[teks_(r.NIS)] = r;
    });
    bersih.forEach(function (s, i) {
      var baris = 'Baris ' + (i + 1) + (s.nama ? ' (' + s.nama + ')' : '') + ': ';
      if (s.id && !adaId[s.id]) salah.push(baris + 'data siswa tidak ditemukan. Muat ulang halaman.');
      if (s.id && rombelSiswa[s.id]) salah.push(baris + 'siswa ini sudah terdaftar di ' + (namaRombel[rombelSiswa[s.id]] || 'rombel lain') + '.');
      var lain = s.nisn && nisnLain[s.nisn];
      if (lain) salah.push(baris + 'NISN sudah dipakai ' + teks_(lain['Nama Lengkap']) + (rombelSiswa[teks_(lain['ID Siswa'])] ? ' di ' + namaRombel[rombelSiswa[teks_(lain['ID Siswa'])]] : '') + '.');
      lain = s.nis && nisLain[s.nis];
      if (lain) salah.push(baris + 'NIS sudah dipakai ' + teks_(lain['Nama Lengkap']) + '.');
    });
    if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };

    var dipakai = {};
    Object.keys(adaId).forEach(function (id) { dipakai[id] = true; });
    bersih.forEach(function (s) {
      var r;
      if (s.id) r = adaId[s.id];
      else {
        s.id = idBaru_('S', dipakai);
        dipakai[s.id] = true;
        r = { Status: 'Aktif', 'Keterangan Status': '' };
        semuaSiswa.push(r);
      }
      Object.keys(KOLOM_SISWA).forEach(function (k) {
        if (s[k] === undefined && KOLOM_SISWA_BARU.indexOf(k) >= 0) { s[k] = teks_(r[KOLOM_SISWA[k]]); return; }   // tidak dikirim: isi lama tetap
        r[KOLOM_SISWA[k]] = s[k];
      });
    });
    // 20 Des 2026: kolom teks Siswa (NIS, NISN, tanggal, Anak ke, …) diberi format teks sebelum menulis, agar sekolah lama yang
    // kolom @73-nya belum berformat teks tidak lagi menyimpan tanggal sebagai sel tanggal. Sel tanggal lama ditulis ulang
    // sebagai teks bila barisnya berubah; yang belum berubah tetap terbaca benar lewat siswaDariBaris_.
    semuaSiswa.forEach(function (r) {
      KOLOM_TANGGAL_SISWA.forEach(function (k) {
        var v = r[KOLOM_SISWA[k]];
        if (Object.prototype.toString.call(v) === '[object Date]' || /^\d{5}(\.\d+)?$/.test(teks_(v))) r[KOLOM_SISWA[k]] = tanggalSel_(v, ss);
      });
    });
    var shSiswa = sheetSekolah_(ss, 'Siswa'), stSiswa = strukturSheet_('Siswa');
    var kolTgl = stSiswa.kolom.indexOf('Tanggal Diterima') + 1;
    // Cukup sekali per sekolah: bila kolom Tanggal Diterima sudah berformat teks, kolom lain juga sudah (dipasang bersamaan).
    if (shSiswa.getRange(2, kolTgl).getNumberFormat() !== '@') formatTeks_(shSiswa, stSiswa, 2);
    tulisTabel_(ss, 'Siswa', semuaSiswa);

    var sisa = anggota.filter(function (a) { return !(teks_(a['ID Rombel']) === rombelId && teks_(a['Tahun Ajaran']) === ta); });
    bersih.forEach(function (s, i) {
      sisa.push({ 'Tahun Ajaran': ta, 'ID Rombel': rombelId, 'ID Siswa': s.id, 'No Urut': i + 1, 'Seni Pilihan': s.seni });
    });
    tulisTabel_(ss, 'Anggota Rombel', sisa);
    if (target !== undefined && target !== rombel.target) {
      var semuaRombel = bacaTabel_(ss, 'Rombel');
      semuaRombel.forEach(function (r) {
        if (teks_(r['ID Rombel']) === rombelId && teks_(r['Tahun Ajaran']) === ta) r['Jumlah Siswa'] = target || '';
      });
      tulisTabel_(ss, 'Rombel', semuaRombel);
      rombel.target = target;
    }
    catatSekolah_(ss, 'simpan siswa', rombel.nama + ': ' + bersih.length + ' siswa' + (rombel.target ? ' dari ' + rombel.target : ''));

    var tanpaSeni = bersih.filter(function (s) { return !s.seni; }).length;
    var kurang = rombel.target ? rombel.target - bersih.length : 0;
    return {
      ok: true, siswa: bersih, target: rombel.target,
      pesan: bersih.length + ' siswa ' + labelRombel_(rombel) + ' tersimpan.' +
        (kurang > 0 ? ' Catatan: masih kurang ' + kurang + ' siswa dari jumlah siswa rombel (' + rombel.target + ').' : '') +
        (tanpaSeni ? ' Catatan: ' + tanpaSeni + ' siswa belum memilih seni (wajib diisi sebelum cetak rapor).' : '')
    };
  });
}

/* ---------- aksi: mata pelajaran per kelas ---------- */

/** Baris Mapel Aktif satu tahun ajaran → daftar mapel dengan status aktif per kelas: { kelas: { 5: true, … } }. */
function kelompokMapel_(baris) {
  var urut = [], per = {};
  baris.forEach(function (r) {
    var kode = teks_(r['Kode Mapel']);
    if (!mapelBerlakuDiKelas_(kode, r.Kelas)) return;
    if (!per[kode]) {
      var bawaan = mapelBawaan_(kode);
      per[kode] = {
        kode: kode, nama: teks_(r['Nama di Rapor']), jenis: teks_(r.Jenis), urutan: Number(r.Urutan) || 99,
        pilihan: !!(bawaan && bawaan.pilihan), kelas: {}
      };
      urut.push(per[kode]);
    }
    per[kode].kelas[Number(r.Kelas)] = teks_(r.Aktif) === 'Ya';
  });
  return urut.sort(function (a, b) { return a.urutan - b.urutan || (a.kode < b.kode ? -1 : 1); });
}

/**
 * Memeriksa perubahan mapel. lama = kelompokMapel_(...), isian = [{ kode, nama, kelas: { 1: true, … } }],
 * bernilai = { 'BING|5': true } (mapel di kelas yang sudah punya nilai).
 * Hasil: { salah[], mapel[] } — mapel berisi keadaan akhir semua mapel (yang tidak dikirim tetap seperti lama).
 * Mapel wajib selalu aktif. Muatan lokal yang aktif wajib diberi nama sungguhan (bukan "Muatan Lokal 1").
 */
function cekMapel_(lama, isian, bernilai) {
  var salah = [];
  var akhir = lama.map(function (m) { return { kode: m.kode, nama: m.nama, jenis: m.jenis, urutan: m.urutan, pilihan: m.pilihan, kelas: Object.assign({}, m.kelas) }; });
  var urutanMaks = akhir.reduce(function (x, m) { return Math.max(x, m.urutan); }, 0);
  (Array.isArray(isian) ? isian : []).forEach(function (d) {
    var kode = teks_(d && d.kode).toUpperCase();
    var bawaan = mapelBawaan_(kode);
    if (!bawaan) { salah.push('Mapel "' + kode + '" tidak dikenal.'); return; }
    var m = akhir.filter(function (x) { return x.kode === kode; })[0];
    if (!m) {
      if (bawaan.jenis !== 'mulok') { salah.push('Mapel ' + bawaan.nama + ' tidak dikenal di spreadsheet sekolah.'); return; }
      m = { kode: kode, nama: bawaan.nama, jenis: 'mulok', urutan: ++urutanMaks, pilihan: true, kelas: {}, baru: true };
      bawaan.kelas.forEach(function (k) { m.kelas[k] = false; });
      akhir.push(m);
    }
    var minta = (d && d.kelas) || {};
    Object.keys(m.kelas).forEach(function (k) {
      var mau = minta[k] === true;
      if (!m.pilihan) { m.kelas[k] = true; return; }
      if (m.kelas[k] && !mau && bernilai[kode + '|' + k]) {
        salah.push(m.nama + ' kelas ' + k + ' sudah punya nilai, jadi tidak bisa dinonaktifkan.');
        return;
      }
      m.kelas[k] = mau;
    });
    if (m.jenis === 'mulok') {
      var nama = teks_(d.nama);
      var aktif = Object.keys(m.kelas).some(function (k) { return m.kelas[k]; });
      if (nama) m.nama = nama;
      if (aktif && (!nama || /^muatan lokal \d+$/i.test(nama))) salah.push('Beri nama muatan lokal yang diajarkan (misalnya Bahasa Jawa), bukan "' + (nama || m.nama) + '".');
      else if (nama.length > 60) salah.push('Nama muatan lokal maksimal 60 karakter.');
    }
  });
  var namaDipakai = {};
  akhir.forEach(function (m) {
    var aktif = Object.keys(m.kelas).some(function (k) { return m.kelas[k]; });
    if (!aktif) return;
    var kunci = m.nama.toLowerCase();
    if (namaDipakai[kunci]) salah.push('Nama mapel "' + m.nama + '" dipakai dua kali.');
    namaDipakai[kunci] = true;
  });
  return { salah: salah, mapel: akhir };
}

/** { 'KODE|kelas': true } untuk mapel yang sudah punya nilai tersimpan di tahun ajaran ini. */
function mapelBernilai_(ss, ta) {
  var kelasRombel = {}, kelasSiswa = {}, ada = {};
  daftarRombel_(ss, ta).forEach(function (r) { kelasRombel[r.id] = r.kelas; });
  bacaTabel_(ss, 'Anggota Rombel').forEach(function (a) {
    if (teks_(a['Tahun Ajaran']) === ta) kelasSiswa[teks_(a['ID Siswa'])] = kelasRombel[teks_(a['ID Rombel'])];
  });
  bacaTabel_(ss, 'Nilai').forEach(function (n) {
    if (teks_(n['Tahun Ajaran']) !== ta || teks_(n.Nilai) === '') return;
    var k = kelasSiswa[teks_(n['ID Siswa'])];
    if (k) ada[teks_(n['Kode Mapel']) + '|' + k] = true;
  });
  return ada;
}

function mapelSekolah_(npsn) {
  var ss = bukaSekolah_(npsn);
  var ta = aturSekolah_(ss).tahunAjaran;
  var baris = bacaTabel_(ss, 'Mapel Aktif').filter(function (r) { return teks_(r['Tahun Ajaran']) === ta; });
  return { ok: true, tahunAjaran: ta, mapel: kelompokMapel_(baris), maksMulok: MAKS_MULOK };
}

function simpanMapel_(npsn, isian) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var ta = aturSekolah_(ss).tahunAjaran;
    var semua = bacaTabel_(ss, 'Mapel Aktif');
    var baris = semua.filter(function (r) { return teks_(r['Tahun Ajaran']) === ta; });
    var cek = cekMapel_(kelompokMapel_(baris), isian, mapelBernilai_(ss, ta));
    if (cek.salah.length) return { ok: false, salah: cek.salah, pesan: cek.salah[0] };
    var berubah = {};
    cek.mapel.forEach(function (m) {
      Object.keys(m.kelas).forEach(function (k) {
        var r = baris.filter(function (x) { return teks_(x['Kode Mapel']) === m.kode && Number(x.Kelas) === Number(k); })[0];
        if (!r) {
          r = { 'Tahun Ajaran': ta, Kelas: Number(k), 'Kode Mapel': m.kode, Jenis: m.jenis, Urutan: m.urutan };
          semua.push(r);
        }
        if (teks_(r['Nama di Rapor']) !== m.nama || teks_(r.Aktif) !== (m.kelas[k] ? 'Ya' : 'Tidak')) berubah[Number(k)] = true;
        r['Nama di Rapor'] = m.nama;
        r.Aktif = m.kelas[k] ? 'Ya' : 'Tidak';
      });
    });
    Object.keys(berubah).forEach(function (k) { cekKelasTerkunci_(ss, ta, 0, Number(k)); });
    tulisTabel_(ss, 'Mapel Aktif', semua);
    catatSekolah_(ss, 'ubah mapel', cek.mapel.filter(function (m) { return m.pilihan; }).map(function (m) {
      return m.nama + ': ' + Object.keys(m.kelas).filter(function (k) { return m.kelas[k]; }).join(',');
    }).join('; '));
    return { ok: true, mapel: kelompokMapel_(bacaTabel_(ss, 'Mapel Aktif').filter(function (r) { return teks_(r['Tahun Ajaran']) === ta; })),
      pesan: 'Mata pelajaran tersimpan. Hanya mapel yang dicentang yang muncul di input nilai dan rapor.' };
  });
}

/*
 * Menghapus muatan lokal yang terlanjur ditambahkan (misalnya salah klik). Hanya boleh bila mulok itu
 * belum punya TP maupun nilai di tahun ajaran mana pun, sehingga tidak ada data guru yang ikut hilang.
 */
function hapusMulok_(npsn, kode) {
  kode = teks_(kode).toUpperCase();
  var bawaan = mapelBawaan_(kode);
  if (!bawaan || bawaan.jenis !== 'mulok') return { ok: false, pesan: 'Hanya muatan lokal yang bisa dihapus.' };
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var ta = aturSekolah_(ss).tahunAjaran;
    var semua = bacaTabel_(ss, 'Mapel Aktif');
    var milik = semua.filter(function (r) { return teks_(r['Tahun Ajaran']) === ta && teks_(r['Kode Mapel']) === kode; });
    if (!milik.length) return { ok: false, pesan: 'Muatan lokal ini sudah tidak ada. Muat ulang halaman.' };
    var nama = teks_(milik[0]['Nama di Rapor']) || bawaan.nama;
    var adaTp = bacaTabel_(ss, 'Tujuan Pembelajaran').some(function (r) { return teks_(r['Kode Mapel']) === kode; });
    if (adaTp) return { ok: false, pesan: nama + ' sudah punya TP, jadi tidak bisa dihapus. Hapus dulu TP-nya di menu Tujuan Pembelajaran, atau cukup hilangkan centang kelasnya agar tidak muncul di rapor.' };
    var adaNilai = bacaTabel_(ss, 'Nilai').some(function (r) { return teks_(r['Kode Mapel']) === kode && teks_(r.Nilai) !== ''; });
    if (adaNilai) return { ok: false, pesan: nama + ' sudah punya nilai, jadi tidak bisa dihapus. Hilangkan centang kelasnya saja agar tidak muncul di rapor berikutnya.' };
    tulisTabel_(ss, 'Mapel Aktif', semua.filter(function (r) { return !(teks_(r['Tahun Ajaran']) === ta && teks_(r['Kode Mapel']) === kode); }));
    catatSekolah_(ss, 'hapus mulok', kode + ' (' + nama + ')');
    return { ok: true, mapel: kelompokMapel_(bacaTabel_(ss, 'Mapel Aktif').filter(function (r) { return teks_(r['Tahun Ajaran']) === ta; })),
      pesan: nama + ' dihapus dari daftar mata pelajaran.' };
  });
}

/* ---------- aksi: unduh salinan Excel ---------- */

function unduhExcel_(npsn) {
  var s = cariSekolah_('npsn', npsn);
  if (!s || !s.spreadsheet) throw galatPengguna_('Spreadsheet sekolah tidak ditemukan. Hubungi pengelola aplikasi.');
  var res = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + s.spreadsheet + '/export?format=xlsx', {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) throw galatPengguna_('Berkas Excel gagal disiapkan. Coba lagi beberapa saat lagi.');
  var tanggal = normalisasiTanggal_(new Date());
  return {
    ok: true,
    nama: 'Rapor - ' + s.nama.replace(/[\\\/:*?"<>|]/g, '') + ' (' + s.npsn + ') ' + tanggal + '.xlsx',
    data: Utilities.base64Encode(res.getBlob().getBytes())
  };
}


/* ===== Tp.gs ===== */
/**
 * Aplikasi Rapor SD — Tujuan Pembelajaran (TP).
 *
 * TP disusun per kelas, mapel, varian (agama/seni), dan semester; dipakai semua rombel di kelas itu.
 * Setiap TP punya kode tetap (TP1, TP2, …) yang dirujuk oleh nilai, sehingga mengubah urutan atau teks TP
 * tidak memindahkan nilai ke TP lain. TP yang sudah punya nilai tidak bisa dihapus.
 *
 * TP bawaan: TP milik sekolah sumber (Pengaturan Pusat "NPSN Sumber TP Bawaan") disalin ke sekolah baru
 * saat akunnya aktif, dan bisa diambil sekolah lain lewat tombol "Pakai TP bawaan".
 */

var MAKS_TP_SET = 40; // TP per kelas, mapel, varian, dan semester
var MAKS_KARAKTER_MATERI = 150;

/* ---------- pemeriksaan (murni) ---------- */

/**
 * Merapikan daftar TP dari guru. daftar = [{ kode?, tp, materi }].
 * kodeLain = kode yang dipakai varian lain di kelas-mapel-semester yang sama (agar tidak bentrok).
 * Baris kosong dibuang; kode lama dipertahankan, TP baru mendapat kode berikutnya yang belum dipakai.
 * Hasil: { salah[], tp: [{ kode, tp, materi }] }.
 */
function cekDaftarTp_(daftar, kodeLain) {
  var salah = [], dipakai = {}, teksDipakai = {};
  (kodeLain || []).forEach(function (k) { dipakai[k] = true; });
  var bersih = (Array.isArray(daftar) ? daftar : []).map(function (d) {
    // kktp: undefined = tidak dikirim (halaman/berkas lama) → KKTP lama dipertahankan saat menyimpan
    return { kode: teks_(d && d.kode).toUpperCase(), tp: teks_(d && d.tp), materi: teks_(d && d.materi),
      kktp: d && d.kktp !== undefined ? teks_(d.kktp).replace(',', '.') : undefined };
  }).filter(function (d) { return d.tp || d.materi; });
  if (bersih.length > MAKS_TP_SET) salah.push('Maksimal ' + MAKS_TP_SET + ' TP per mapel per semester.');
  bersih.forEach(function (d, i) {
    var baris = 'TP nomor ' + (i + 1) + ': ';
    if (!d.tp) salah.push(baris + 'tujuan pembelajaran masih kosong.');
    else if (d.tp.length > MAKS_KARAKTER_TP) {
      salah.push(baris + 'terlalu panjang (' + d.tp.length + ' karakter). e-Rapor membatasi ' + MAKS_KARAKTER_TP + ' karakter.');
    }
    if (d.materi.length > MAKS_KARAKTER_MATERI) salah.push(baris + 'lingkup materi maksimal ' + MAKS_KARAKTER_MATERI + ' karakter.');
    if (d.kktp && angkaKktp_(d.kktp) === null) salah.push(baris + 'KKTP "' + d.kktp + '" harus angka 0 sampai 100.');
    else if (d.kktp) d.kktp = String(angkaKktp_(d.kktp));
    var kunci = d.tp.toLowerCase();
    if (kunci && teksDipakai[kunci]) salah.push(baris + 'sama persis dengan TP nomor ' + teksDipakai[kunci] + '.');
    else if (kunci) teksDipakai[kunci] = i + 1;
    if (!/^TP\d+$/.test(d.kode) || dipakai[d.kode]) d.kode = '';
    if (d.kode) dipakai[d.kode] = true;
  });
  var n = 0;
  bersih.forEach(function (d) {
    if (d.kode) return;
    do { n++; } while (dipakai['TP' + n]);
    d.kode = 'TP' + n;
    dipakai[d.kode] = true;
  });
  return { salah: salah, tp: bersih };
}

/* ---------- TP khusus rombel (7 Des 2026) ----------
 * Bawaan: TP berlaku untuk semua rombel di satu kelas. Sekolah boleh membuat TP KHUSUS untuk satu rombel
 * (mis. kelas inklusi). Disimpan di sheet yang sama dengan kolom Varian "<varian>#<ID Rombel>", sehingga
 * pembaca lama (Pantau, Program Terintegrasi, berkas offline lama) yang mencocokkan Varian persis mengabaikannya.
 * Kode TP khusus tidak pernah sama dengan kode TP umum di kelas-mapel-semester yang sama (nilai tidak tertukar).
 */
var PISAH_ROMBEL_TP = '#';
function varianTp_(varian, rombel) { return rombel ? teks_(varian) + PISAH_ROMBEL_TP + teks_(rombel) : teks_(varian); }
function pecahVarianTp_(v) {
  v = teks_(v); var i = v.indexOf(PISAH_ROMBEL_TP);
  return i < 0 ? { varian: v, rombel: '' } : { varian: v.slice(0, i), rombel: v.slice(i + 1) };
}
/**
 * TP satu kelas-semester untuk satu rombel: { 'MAPEL|varian': [barisTp] }. TP khusus rombel (bila ada untuk
 * mapel-varian itu) menggantikan TP umum kelas; rombel lain tidak terpengaruh. rombel kosong = TP umum saja.
 */
function tpPerRombel_(baris, ta, sem, kelas, rombel) {
  var umum = {}, khusus = {};
  baris.forEach(function (r) {
    if (teks_(r['Tahun Ajaran']) !== ta || Number(r.Semester) !== sem || Number(r.Kelas) !== kelas || !teks_(r['Tujuan Pembelajaran'])) return;
    var t = barisTp_(r), p = pecahVarianTp_(t.varian), kunci = t.mapel + '|' + p.varian;
    if (!p.rombel) (umum[kunci] = umum[kunci] || []).push(t);
    else if (rombel && p.rombel === rombel) (khusus[kunci] = khusus[kunci] || []).push(t);
  });
  Object.keys(khusus).forEach(function (k) { umum[k] = khusus[k]; });
  return umum;
}

/** Varian yang berlaku untuk satu jenis mapel: agama → daftar agama, seni → seni sekolah, lainnya → ['']. */
function varianMapel_(jenis, seniSekolah) {
  if (jenis === 'agama') return AGAMA.slice();
  if (jenis === 'seni') return seniSekolah.slice();
  return [''];
}

function kelasSah_(kelas) {
  var k = Number(kelas);
  return k >= 1 && k <= 6 && Math.floor(k) === k ? k : 0;
}

/* ---------- bantuan spreadsheet ---------- */

/** Mapel aktif di satu kelas, urut sesuai urutan rapor: [{ kode, nama, jenis }]. */
function mapelAktifKelas_(ss, ta, kelas) {
  return bacaTabel_(ss, 'Mapel Aktif')
    .filter(function (r) { return teks_(r['Tahun Ajaran']) === ta && Number(r.Kelas) === kelas && teks_(r.Aktif) === 'Ya' && mapelBerlakuDiKelas_(r['Kode Mapel'], kelas); })
    .sort(function (a, b) { return (Number(a.Urutan) || 99) - (Number(b.Urutan) || 99); })
    .map(function (r) { return { kode: teks_(r['Kode Mapel']), nama: teks_(r['Nama di Rapor']), jenis: teks_(r.Jenis) }; });
}

function barisTp_(r) {
  return {
    semester: Number(r.Semester), kelas: Number(r.Kelas), mapel: teks_(r['Kode Mapel']), varian: teks_(r.Varian),
    kode: teks_(r['Kode TP']), tp: teks_(r['Tujuan Pembelajaran']), materi: teks_(r['Lingkup Materi']),
    kktp: angkaKktp_(r.KKTP)   // 17 Des 2026: KKTP per TP (kosong = null)
  };
}

/** { 'KODEMAPEL|KODETP': true } untuk TP yang sudah punya nilai di kelas & semester ini. */
function tpBernilai_(ss, ta, semester, kelas) {
  var kelasRombel = {}, kelasSiswa = {}, ada = {};
  daftarRombel_(ss, ta).forEach(function (r) { kelasRombel[r.id] = r.kelas; });
  bacaTabel_(ss, 'Anggota Rombel').forEach(function (a) {
    if (teks_(a['Tahun Ajaran']) === ta) kelasSiswa[teks_(a['ID Siswa'])] = kelasRombel[teks_(a['ID Rombel'])];
  });
  bacaTabel_(ss, 'Nilai').forEach(function (n) {
    if (teks_(n['Tahun Ajaran']) !== ta || Number(n.Semester) !== semester || teks_(n.Jenis) !== 'TP' || teks_(n.Nilai) === '') return;
    if (kelasSiswa[teks_(n['ID Siswa'])] === kelas) ada[teks_(n['Kode Mapel']) + '|' + teks_(n.Kode)] = true;
  });
  return ada;
}

/* ---------- aksi ---------- */

function tpKelas_(npsn, kelas, semester) {
  var k = kelasSah_(kelas);
  if (!k) return { ok: false, pesan: 'Pilih kelas 1 sampai 6.' };
  var ss = bukaSekolah_(npsn);
  var atur = aturSekolah_(ss);
  var sem = Number(semester) === 2 ? 2 : Number(semester) === 1 ? 1 : atur.semester;
  var mapel = mapelAktifKelas_(ss, atur.tahunAjaran, k).map(function (m) {
    m.varian = varianMapel_(m.jenis, atur.seni);
    return m;
  });
  var tp = {};
  bacaTabel_(ss, 'Tujuan Pembelajaran').forEach(function (r) {
    if (teks_(r['Tahun Ajaran']) !== atur.tahunAjaran || Number(r.Semester) !== sem || Number(r.Kelas) !== k) return;
    var t = barisTp_(r);
    var kunci = t.mapel + '|' + t.varian;
    (tp[kunci] = tp[kunci] || []).push({ kode: t.kode, tp: t.tp, materi: t.materi, kktp: t.kktp });
  });
  // Agama siswa di kelas ini, agar halaman langsung memilih agama yang paling banyak.
  var agama = {}, rombelKelas = {}, siswaKelas = {};
  daftarRombel_(ss, atur.tahunAjaran).forEach(function (r) { if (r.kelas === k) rombelKelas[r.id] = true; });
  bacaTabel_(ss, 'Anggota Rombel').forEach(function (a) {
    if (teks_(a['Tahun Ajaran']) === atur.tahunAjaran && rombelKelas[teks_(a['ID Rombel'])]) siswaKelas[teks_(a['ID Siswa'])] = true;
  });
  bacaTabel_(ss, 'Siswa').forEach(function (s) {
    if (siswaKelas[teks_(s['ID Siswa'])]) agama[teks_(s.Agama)] = (agama[teks_(s.Agama)] || 0) + 1;
  });
  var sumber = pengaturanPusat_().sumberTp, adaBawaan = !!sumber && sumber !== npsn;
  var perbarui = {};
  if (adaBawaan) {
    try { perbarui = pembaruanTp_(k, sem, tp); } catch (e) { perbarui = {}; } // sumber bermasalah: layar TP tetap terbuka
  }
  var rombel = daftarRombel_(ss, atur.tahunAjaran).filter(function (r) { return r.kelas === k; })
    .map(function (r) { return { id: r.id, label: labelRombel_(r) }; });
  return {
    ok: true, kelas: k, fase: FASE_KELAS[k], semester: sem, tahunAjaran: atur.tahunAjaran, mapel: mapel, tp: tp, rombel: rombel,
    agama: agama, bernilai: tpBernilai_(ss, atur.tahunAjaran, sem, k), adaBawaan: adaBawaan, perbarui: perbarui,
    maksKarakter: MAKS_KARAKTER_TP
  };
}

function simpanTp_(npsn, req) {
  var k = kelasSah_(req.kelas);
  var sem = Number(req.semester);
  if (!k) return { ok: false, pesan: 'Pilih kelas 1 sampai 6.' };
  if (sem !== 1 && sem !== 2) return { ok: false, pesan: 'Semester harus 1 atau 2.' };
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var atur = aturSekolah_(ss), ta = atur.tahunAjaran;
    cekKelasTerkunci_(ss, ta, sem, k);
    var kodeMapel = teks_(req.mapel).toUpperCase();
    var m = mapelAktifKelas_(ss, ta, k).filter(function (x) { return x.kode === kodeMapel; })[0];
    if (!m) return { ok: false, pesan: 'Mapel ini tidak aktif di kelas ' + k + '. Atur di tab Mata Pelajaran.' };
    var dasarVarian = teks_(req.varian);
    var bolehVarian = varianMapel_(m.jenis, atur.seni);
    if (bolehVarian.indexOf(dasarVarian) < 0) return { ok: false, pesan: 'Pilih ' + (m.jenis === 'agama' ? 'agama' : 'seni') + ' terlebih dahulu.' };
    var rombelKhusus = teks_(req.rombel), labelKhusus = '';
    if (rombelKhusus) {
      var rb = daftarRombel_(ss, ta).filter(function (r) { return r.id === rombelKhusus && r.kelas === k; })[0];
      if (!rb) return { ok: false, pesan: 'Rombel untuk TP khusus tidak ditemukan di kelas ' + k + '. Muat ulang halaman.' };
      labelKhusus = ' khusus ' + labelRombel_(rb);
    }
    var varian = varianTp_(dasarVarian, rombelKhusus);
    var hapusKhusus = !!rombelKhusus && !!req.hapusKhusus;

    var semua = bacaTabel_(ss, 'Tujuan Pembelajaran');
    var samaMapel = function (r) {
      return teks_(r['Tahun Ajaran']) === ta && Number(r.Semester) === sem && Number(r.Kelas) === k && teks_(r['Kode Mapel']) === kodeMapel;
    };
    var lama = semua.filter(function (r) { return samaMapel(r) && teks_(r.Varian) === varian; }).map(barisTp_);
    var kodeLain = semua.filter(function (r) { return samaMapel(r) && teks_(r.Varian) !== varian; })
      .map(function (r) { return teks_(r['Kode TP']); });
    var cek = hapusKhusus ? { salah: [], tp: [] } : cekDaftarTp_(req.tp, kodeLain);

    var bernilai = tpBernilai_(ss, ta, sem, k);
    var baru = {};
    cek.tp.forEach(function (t) { baru[t.kode] = true; });
    lama.forEach(function (t) {
      if (!baru[t.kode] && bernilai[kodeMapel + '|' + t.kode]) {
        cek.salah.push('"' + t.tp + '" sudah punya nilai, jadi tidak bisa dihapus. Ubah teksnya saja jika perlu.');
      }
    });
    if (cek.salah.length) return { ok: false, salah: cek.salah, pesan: cek.salah[0] };

    var sisa = semua.filter(function (r) { return !(samaMapel(r) && teks_(r.Varian) === varian); });
    var kktpLama = {};
    lama.forEach(function (t) { kktpLama[t.kode] = t.kktp === null ? '' : String(t.kktp); });
    cek.tp.forEach(function (t) {
      if (t.kktp === undefined) t.kktp = kktpLama[t.kode] || '';   // halaman lama: KKTP tetap
      sisa.push({
        'Tahun Ajaran': ta, Semester: sem, Kelas: k, 'Kode Mapel': kodeMapel, Varian: varian,
        'Kode TP': t.kode, 'Lingkup Materi': t.materi, 'Tujuan Pembelajaran': t.tp, KKTP: t.kktp
      });
    });
    tulisTabel_(ss, 'Tujuan Pembelajaran', sisa);
    // Sekolah sumber TP bawaan menyimpan revisi: tanda "ada pembaruan" di sekolah lain langsung ikut terbarui.
    if (npsn === pengaturanPusat_().sumberTp) CacheService.getScriptCache().remove('tpsumber:' + k);
    var nm = m.nama + (dasarVarian ? ' (' + dasarVarian + ')' : '') + labelKhusus;
    catatSekolah_(ss, hapusKhusus ? 'hapus TP khusus' : 'simpan TP', 'Kelas ' + k + ' smt ' + sem + ' ' + nm + ': ' + cek.tp.length + ' TP');
    if (hapusKhusus) return { ok: true, tp: [], pesan: 'TP' + labelKhusus + ' dihapus. Rombel ini kembali memakai TP kelas ' + k + '.' };
    return { ok: true, tp: cek.tp, pesan: cek.tp.length + ' TP ' + nm + ' tersimpan.' };
  });
}

/**
 * TP bawaan dari sekolah sumber untuk tahun ajaran sumber yang sedang berjalan.
 * Tidak pernah melempar galat: jika sumber belum diatur atau tidak bisa dibuka, hasilnya daftar kosong.
 */
function tpSumber_() {
  try {
    var sumber = pengaturanPusat_().sumberTp;
    var s = sumber && cariSekolah_('npsn', sumber);
    if (!s || s.status !== STATUS.aktif || !s.spreadsheet) return [];
    var ss = SpreadsheetApp.openById(s.spreadsheet);
    var ta = aturSekolah_(ss).tahunAjaran;
    return bacaTabel_(ss, 'Tujuan Pembelajaran')
      .filter(function (r) { return teks_(r['Tahun Ajaran']) === ta && teks_(r['Tujuan Pembelajaran']) && !pecahVarianTp_(r.Varian).rombel; })
      .map(barisTp_);
  } catch (e) {
    return [];
  }
}

/**
 * TP bawaan untuk satu kelas, disimpan sementara 10 menit (agar membuka layar TP tetap cepat).
 * Hasil: [{ semester, mapel, varian, tp, materi }].
 */
function tpSumberKelas_(k) {
  var cache = CacheService.getScriptCache(), kunci = 'tpsumber:' + k;
  var simpan = cache.get(kunci);
  if (simpan) return JSON.parse(simpan);
  var hasil = tpSumber_().filter(function (t) { return t.kelas === k; })
    .map(function (t) { return { semester: t.semester, mapel: t.mapel, varian: t.varian, tp: t.tp, materi: t.materi }; });
  try { cache.put(kunci, JSON.stringify(hasil), 600); } catch (e) { /* terlalu besar untuk cache: lewati */ }
  return hasil;
}

/** Sidik pendek sebuah daftar TP (teks dan lingkup materi, urut), untuk membandingkan dengan TP bawaan. */
function sidikTp_(daftar) {
  var s = daftar.map(function (t) { return teks_(t.tp) + '\u0001' + teks_(t.materi); }).join('\u0002');
  var h = 5381;
  for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36) + '-' + daftar.length;
}

/**
 * Pembaruan TP bawaan untuk satu kelas dan semester: { 'MTK|': sidikBawaan, 'PAB|Hindu': … } hanya untuk
 * mapel/varian yang TP bawaannya ADA dan BERBEDA dari TP sekolah. Tidak mengubah apa pun di sekolah.
 */
function pembaruanTp_(k, sem, tpSekolah) {
  var bawaan = {};
  tpSumberKelas_(k).forEach(function (t) {
    if (t.semester !== sem) return;
    (bawaan[t.mapel + '|' + t.varian] = bawaan[t.mapel + '|' + t.varian] || []).push(t);
  });
  var hasil = {};
  Object.keys(bawaan).forEach(function (kunci) {
    var b = sidikTp_(bawaan[kunci]);
    if (b !== sidikTp_(tpSekolah[kunci] || [])) hasil[kunci] = b;
  });
  return hasil;
}

/**
 * Ringkasan pembaruan TP bawaan semester berjalan untuk kelas 1–6, agar Beranda bisa memberi tahu
 * tanpa guru membuka menu TP: { semester, kelas: { 5: { 'MTK|': sidik, … } }, nama: { MTK: 'Matematika' } }.
 * Hanya mapel aktif dan varian yang dipakai sekolah; sheet sekolah dibaca sekali.
 */
function tpPembaruan_(npsn) {
  var sumber = pengaturanPusat_().sumberTp;
  var ss = bukaSekolah_(npsn), atur = aturSekolah_(ss), sem = atur.semester;
  var hasil = { ok: true, semester: sem, kelas: {}, nama: {} };
  if (!sumber || sumber === npsn) return hasil;
  var tp = {};
  bacaTabel_(ss, 'Tujuan Pembelajaran').forEach(function (r) {
    if (teks_(r['Tahun Ajaran']) !== atur.tahunAjaran || Number(r.Semester) !== sem || pecahVarianTp_(r.Varian).rombel) return;
    var t = barisTp_(r), kunci = t.mapel + '|' + t.varian;
    var kls = tp[t.kelas] = tp[t.kelas] || {};
    (kls[kunci] = kls[kunci] || []).push({ tp: t.tp, materi: t.materi });
  });
  for (var k = 1; k <= 6; k++) {
    var boleh = {};
    mapelAktifKelas_(ss, atur.tahunAjaran, k).forEach(function (m) {
      hasil.nama[m.kode] = m.nama;
      varianMapel_(m.jenis, atur.seni).forEach(function (v) { boleh[m.kode + '|' + v] = true; });
    });
    var beda = {};
    try { beda = pembaruanTp_(k, sem, tp[k] || {}); } catch (e) { beda = {}; }
    var ada = {};
    Object.keys(beda).forEach(function (kunci) { if (boleh[kunci]) ada[kunci] = beda[kunci]; });
    if (Object.keys(ada).length) hasil.kelas[k] = ada;
  }
  return hasil;
}

function tpBawaan_(npsn, kelas, semester, mapel, varian) {
  var sumber = pengaturanPusat_().sumberTp;
  if (!sumber || sumber === npsn) return { ok: false, pesan: 'TP bawaan belum tersedia.' };
  var k = kelasSah_(kelas), sem = Number(semester), kode = teks_(mapel).toUpperCase(), v = teks_(varian);
  var tp = tpSumber_().filter(function (t) { return t.kelas === k && t.semester === sem && t.mapel === kode && t.varian === v; })
    .map(function (t) { return { tp: t.tp, materi: t.materi }; });
  if (!tp.length) return { ok: false, pesan: 'TP bawaan untuk mapel, kelas, dan semester ini belum ada.' };
  return { ok: true, tp: tp, pesan: tp.length + ' TP bawaan dimuat. Periksa dan ubah bila perlu, lalu klik Simpan TP.' };
}

/*
 * Tawaran TP agama baru (pemilik 27 Des 2026). TP bawaan kini juga memuat empat agama/kepercayaan ini; sekolah yang
 * mendaftar lebih dulu ditawari menyimpannya sekaligus (halaman: tp-agama-baru.js). Hanya mengisi yang MASIH KOSONG:
 * TP, kode, dan nilai yang sudah ada tidak pernah diubah. Kelas yang rapornya terkunci dilewati.
 */
var AGAMA_TP_BARU_ = ['Hindu', 'Buddha', 'Khonghucu', 'Kepercayaan terhadap Tuhan YME'];

/** Yang masih kosong: { grup: [{ k, sem, mapel, agama, tp: [{ tp, materi }] }], terkunci: ['Kelas 1 semester 1'] }. */
function tpAgamaKosong_(ss, ta) {
  var ada = {}, hasil = { grup: [], terkunci: [] };
  bacaTabel_(ss, 'Tujuan Pembelajaran').forEach(function (r) {
    if (teks_(r['Tahun Ajaran']) !== ta || !teks_(r['Tujuan Pembelajaran'])) return;
    ada[[Number(r.Kelas), Number(r.Semester), teks_(r['Kode Mapel']), pecahVarianTp_(r.Varian).varian].join('|')] = true;
  });
  for (var k = 1; k <= 6; k++) {
    var agama = mapelAktifKelas_(ss, ta, k).filter(function (m) { return m.jenis === 'agama'; });
    if (!agama.length) continue;
    var per = {};
    tpSumberKelas_(k).forEach(function (t) {
      if (AGAMA_TP_BARU_.indexOf(t.varian) < 0 || !agama.some(function (m) { return m.kode === t.mapel; })) return;
      var kunci = [k, t.semester, t.mapel, t.varian].join('|');
      if (ada[kunci]) return;
      (per[kunci] = per[kunci] || { k: k, sem: t.semester, mapel: t.mapel, agama: t.varian, tp: [] }).tp.push({ tp: t.tp, materi: t.materi });
    });
    [1, 2].forEach(function (sem) {
      var g = Object.keys(per).map(function (x) { return per[x]; }).filter(function (x) { return x.sem === sem; });
      if (!g.length) return;
      if (rombelKelasTerkunci_(ss, ta, sem, k).length) hasil.terkunci.push('Kelas ' + k + ' semester ' + sem);
      else hasil.grup = hasil.grup.concat(g);
    });
  }
  return hasil;
}

function ringkasTpAgama_(grup) {
  return AGAMA_TP_BARU_.map(function (a) {
    var g = grup.filter(function (x) { return x.agama === a; });
    return { agama: a, tp: g.reduce(function (n, x) { return n + x.tp.length; }, 0) };
  }).filter(function (x) { return x.tp; });
}

/** simpan = false: hanya memeriksa apa yang bisa ditawarkan. simpan = true: menyimpan semuanya sekaligus. */
function tpAgamaBaru_(npsn, simpan) {
  var sumber = pengaturanPusat_().sumberTp;
  if (!sumber || sumber === npsn) return { ok: true, daftar: [], terkunci: [] };
  var ss = bukaSekolah_(npsn);
  if (!simpan) {
    var lihat = tpAgamaKosong_(ss, aturSekolah_(ss).tahunAjaran);
    return { ok: true, daftar: ringkasTpAgama_(lihat.grup), terkunci: lihat.terkunci };
  }
  return denganKunci_(function () {
    var ta = aturSekolah_(ss).tahunAjaran, kosong = tpAgamaKosong_(ss, ta), jumlah = 0;
    var semua = bacaTabel_(ss, 'Tujuan Pembelajaran');
    kosong.grup.forEach(function (g) {
      // Kode TP satu mapel dipakai bersama semua agama di kelas dan semester itu: nomor baru melanjutkan yang ada.
      var kode = semua.filter(function (r) {
        return teks_(r['Tahun Ajaran']) === ta && Number(r.Semester) === g.sem && Number(r.Kelas) === g.k && teks_(r['Kode Mapel']) === g.mapel;
      }).map(function (r) { return teks_(r['Kode TP']); });
      var cek = cekDaftarTp_(g.tp, kode);
      if (cek.salah.length) throw galatPengguna_('TP ' + g.agama + ' kelas ' + g.k + ' belum bisa disimpan: ' + cek.salah[0]);
      cek.tp.forEach(function (t) {
        jumlah++;
        semua.push({ 'Tahun Ajaran': ta, Semester: g.sem, Kelas: g.k, 'Kode Mapel': g.mapel, Varian: g.agama,
          'Kode TP': t.kode, 'Lingkup Materi': t.materi, 'Tujuan Pembelajaran': t.tp, KKTP: '' });
      });
    });
    if (jumlah) {
      tulisTabel_(ss, 'Tujuan Pembelajaran', semua);
      catatSekolah_(ss, 'simpan TP', 'TP agama baru dari TP bawaan: ' + jumlah + ' TP');
    }
    return { ok: true, jumlah: jumlah, daftar: ringkasTpAgama_(kosong.grup), terkunci: kosong.terkunci };
  });
}

/**
 * Data untuk berkas impor TP e-Rapor satu kelas (dua semester), satu berkas per mapel.
 * Agama: satu berkas per agama (di e-Rapor tiap agama adalah mapel tersendiri).
 * Seni: semua seni digabung dalam satu berkas "Seni Budaya" (kode e-Rapor yang dikirim sekolah).
 */
function tpEkspor_(npsn, kelas, rombel) {
  var k = kelasSah_(kelas);
  if (!k) return { ok: false, pesan: 'Pilih kelas 1 sampai 6.' };
  var ss = bukaSekolah_(npsn);
  var atur = aturSekolah_(ss), ta = atur.tahunAjaran;
  // Hanya semester yang sedang berjalan (keputusan pemilik 2 Des 2026): salinan ke template e-Rapor tidak tercampur
  // TP semester lain.
  var sem = atur.semester;
  // TP khusus rombel menggantikan TP umum hanya bila rombel itu diminta; tanpa rombel = TP umum kelas.
  var perRombel = tpPerRombel_(bacaTabel_(ss, 'Tujuan Pembelajaran'), ta, sem, k, teks_(rombel)), semua = [];
  Object.keys(perRombel).forEach(function (kunci) {
    var v = kunci.slice(kunci.indexOf('|') + 1);
    perRombel[kunci].forEach(function (t) { t.varian = v; semua.push(t); });
  });
  var berkas = [], peringatan = [];
  mapelAktifKelas_(ss, ta, k).forEach(function (m) {
    var kelompok = m.jenis === 'agama' ? AGAMA.map(function (a) { return [a]; }) : [varianMapel_(m.jenis, atur.seni)];
    kelompok.forEach(function (varianBerkas) {
      var baris = semua.filter(function (t) { return t.mapel === m.kode && varianBerkas.indexOf(t.varian) >= 0; })
        .sort(function (a, b) {
          return a.semester - b.semester || varianBerkas.indexOf(a.varian) - varianBerkas.indexOf(b.varian) ||
            Number(a.kode.slice(2)) - Number(b.kode.slice(2));
        });
      if (!baris.length) return;
      var agama = m.jenis === 'agama' ? varianBerkas[0] : '';
      var nama = agama ? namaMapelAgama_(agama) : m.nama;
      var e = agama ? (KODE_ERAPOR_AGAMA[agama] ? { kode: KODE_ERAPOR_AGAMA[agama], nama: nama.toUpperCase(), berkas: nama } : null) : KODE_ERAPOR[m.kode];
      if (!e) peringatan.push('Kode e-Rapor untuk ' + nama + ' belum diketahui: sel C2 di berkasnya masih kosong, isi sendiri sebelum impor.');
      if (baris.length > 100) peringatan.push(nama + ': ' + baris.length + ' TP, melebihi 100 baris template e-Rapor.');
      berkas.push({
        mapel: m.kode, varian: agama, nama: nama,
        judul: e ? e.nama : nama.toUpperCase(), kodeErapor: e ? e.kode : '', namaBerkas: 'f_tp (' + (e ? e.berkas : nama) + ').xlsx',
        baris: baris.map(function (t) { return { tingkat: k, fase: FASE_KELAS[k], semester: t.semester, tp: t.tp }; })
      });
    });
  });
  if (!berkas.length) return { ok: false, pesan: 'Belum ada TP semester ' + sem + ' yang tersimpan untuk kelas ' + k + '.' };
  return { ok: true, kelas: k, semester: sem, tahunAjaran: ta, berkas: berkas, peringatan: peringatan };
}


/* ===== Nilai.gs ===== */
/**
 * Aplikasi Rapor SD — input nilai mapel per rombel.
 *
 * Satu layar = satu rombel, satu mapel, satu varian (agama/seni), satu semester.
 * Nilai disimpan di sheet Nilai, satu baris per angka:
 *   Jenis "TP"  → Kode = kode TP (TP1, TP2, …; unik di kelas-mapel-semester, jadi tanpa varian)
 *   Jenis "SAS" → Kode = "TES" / "PRAKTIK", diawali varian bila mapel punya varian ("Seni Musik|TES"),
 *                 karena satu siswa bisa mengikuti beberapa seni.
 * Nilai rapor, predikat, dan deskripsi tidak disimpan; selalu dihitung ulang dari angka-angka ini
 * dengan hitungNilaiMapel_ (Hitung.gs), sehingga mengubah bobot/KKTP langsung berlaku.
 */

var KODE_SAS = ['TES', 'PRAKTIK'];

function kodeSas_(varian, kode) { return varian ? varian + '|' + kode : kode; }

/* ---------- aturan perhitungan sekolah ---------- */

/**
 * Bobot, KKTP, dan gaya deskripsi dari spreadsheet sekolah, sudah diperiksa.
 * Pengaturan yang rusak (mis. bobot tidak 100%) menghasilkan galat yang jelas, bukan nilai yang salah.
 */
function aturanNilai_(ss) {
  var a = bacaKunciNilai_(ss, 'Pengaturan');
  var bobot = { lingkup: Number(a['Bobot Lingkup Materi']), akhir: Number(a['Bobot Akhir Semester']) };
  var kktp = bacaTabel_(ss, 'KKTP').map(function (r) {
    return { min: Number(r['Batas Bawah']), predikat: teks_(r.Predikat), kalimat: teks_(r['Kalimat Deskripsi']) };
  }).sort(function (x, y) { return y.min - x.min; });
  var salah = cekBobot_(bobot).concat(cekKktp_(kktp));
  if (salah.length) throw galatPengguna_('Pengaturan nilai sekolah perlu diperbaiki: ' + salah[0]);
  var mode = teks_(a['Mode Deskripsi']).toLowerCase() === 'predikat' ? 'predikat' : 'tetap';
  return {
    bobot: bobot, kktp: kktp,
    deskripsi: {
      mode: mode,
      kalimatTinggi: teks_(a['Kalimat Capaian Tertinggi']) || DESKRIPSI_BAWAAN.kalimatTinggi,
      kalimatRendah: teks_(a['Kalimat Capaian Terendah']) || DESKRIPSI_BAWAAN.kalimatRendah,
      pakaiPanggilan: teks_(a['Pakai Nama Panggilan']).toLowerCase() !== 'tidak'
    }
  };
}

/* ---------- siswa dan TP untuk satu layar ---------- */

/** Siswa satu rombel urut nomor absen, dengan agama dan seni pilihan. */
function siswaUrut_(ss, ta, rombelId) {
  var siswa = {};
  bacaTabel_(ss, 'Siswa').forEach(function (r) { siswa[teks_(r['ID Siswa'])] = r; });
  return bacaTabel_(ss, 'Anggota Rombel')
    .filter(function (a) { return teks_(a['ID Rombel']) === rombelId && teks_(a['Tahun Ajaran']) === ta && siswa[teks_(a['ID Siswa'])]; })
    .sort(function (a, b) { return Number(a['No Urut']) - Number(b['No Urut']); })
    .map(function (a, i) {
      var s = siswa[teks_(a['ID Siswa'])];
      return {
        id: teks_(a['ID Siswa']), no: i + 1, nama: teks_(s['Nama Lengkap']), panggilan: teks_(s['Nama Panggilan']),
        agama: teks_(s.Agama), seni: pecahSeni_(teks_(a['Seni Pilihan']))
      };
    });
}

/** Apakah siswa mengikuti varian ini (agama/seni)? Mapel tanpa varian diikuti semua siswa. */
function ikutVarian_(s, jenis, varian) {
  if (jenis === 'agama') return s.agama === varian;
  if (jenis === 'seni') return s.seni.indexOf(varian) >= 0;
  return true;
}

/** Varian yang punya siswa di rombel ini, terbanyak dulu. */
function varianRombel_(siswa, jenis, seniSekolah) {
  if (jenis !== 'agama' && jenis !== 'seni') return [''];
  var daftar = jenis === 'agama' ? AGAMA : seniSekolah;
  return daftar.map(function (v) {
    return { v: v, n: siswa.filter(function (s) { return ikutVarian_(s, jenis, v); }).length };
  }).filter(function (x) { return x.n; })
    .sort(function (a, b) { return b.n - a.n; })
    .map(function (x) { return x.v; });
}

/** TP satu rombel-mapel-varian: TP khusus rombel bila ada, selain itu TP umum kelas (lihat tpPerRombel_ di Tp.gs). */
function tpSet_(ss, ta, sem, kelas, mapel, varian, rombel) {
  return tpPerRombel_(bacaTabel_(ss, 'Tujuan Pembelajaran'), ta, sem, kelas, rombel)[mapel + '|' + varian] || [];
}

/**
 * Konteks satu layar input: rombel, mapel, varian, semester, siswa yang ikut, dan TP.
 * Hasil { galat } bila ada yang tidak cocok.
 */
function konteksNilai_(ss, req) {
  var atur = aturSekolah_(ss), ta = atur.tahunAjaran;
  var sem = Number(req.semester) === 1 || Number(req.semester) === 2 ? Number(req.semester) : atur.semester;
  var rombel = daftarRombel_(ss, ta).filter(function (r) { return r.id === teks_(req.rombel); })[0];
  if (!rombel) return { galat: 'Rombel tidak ditemukan. Muat ulang halaman.' };
  var mapelKelas = mapelAktifKelas_(ss, ta, rombel.kelas);
  if (!mapelKelas.length) return { galat: 'Belum ada mapel aktif di kelas ' + rombel.kelas + '.' };
  var mapel = teks_(req.mapel) ? mapelKelas.filter(function (m) { return m.kode === teks_(req.mapel).toUpperCase(); })[0] : mapelKelas[0];
  if (!mapel) return { galat: 'Mapel ini tidak aktif di kelas ' + rombel.kelas + '.' };
  var semuaSiswa = siswaUrut_(ss, ta, rombel.id);
  var varianAda = varianRombel_(semuaSiswa, mapel.jenis, atur.seni);
  var varian = req.varian !== undefined && varianAda.indexOf(teks_(req.varian)) >= 0 ? teks_(req.varian) : (varianAda[0] || '');
  var siswa = semuaSiswa.filter(function (s) { return ikutVarian_(s, mapel.jenis, varian); });
  return {
    ta: ta, sem: sem, rombel: rombel, mapelKelas: mapelKelas, mapel: mapel, varian: varian, varianAda: varianAda,
    siswa: siswa, jumlahRombel: semuaSiswa.length, tp: tpSet_(ss, ta, sem, rombel.kelas, mapel.kode, varian, rombel.id)
  };
}

/** Angka tersimpan untuk siswa-siswa di konteks ini: { idSiswa: { TP1: 85, TES: 80, PRAKTIK: '' } }. */
function nilaiTersimpan_(ss, k) {
  var ids = {}, hasil = {};
  k.siswa.forEach(function (s) { ids[s.id] = true; hasil[s.id] = {}; });
  var kodeTp = {};
  k.tp.forEach(function (t) { kodeTp[t.kode] = true; });
  bacaTabel_(ss, 'Nilai').forEach(function (n) {
    var id = teks_(n['ID Siswa']);
    if (!ids[id] || teks_(n['Tahun Ajaran']) !== k.ta || Number(n.Semester) !== k.sem || teks_(n['Kode Mapel']) !== k.mapel.kode) return;
    var kode = teks_(n.Kode), jenis = teks_(n.Jenis);
    if (jenis === 'TP' && kodeTp[kode]) hasil[id][kode] = n.Nilai;
    if (jenis === 'SAS') {
      KODE_SAS.forEach(function (s) { if (kode === kodeSas_(k.varian, s)) hasil[id][s] = n.Nilai; });
    }
  });
  return hasil;
}

/** Nilai rapor, predikat, deskripsi, dan peringatan untuk tiap siswa di layar ini. */
function hasilNilai_(k, nilai, aturan) {
  var hasil = {};
  k.siswa.forEach(function (s) {
    var n = nilai[s.id] || {};
    var h = hitungNilaiMapel_({
      tp: k.tp.map(function (t) { return { kode: t.kode, materi: t.materi || t.tp, nilai: n[t.kode], kktp: t.kktp }; }),
      akhir: KODE_SAS.map(function (x) { return n[x]; })
    }, {
      bobot: aturan.bobot, kktp: aturan.kktp, deskripsi: aturan.deskripsi, panggilan: s.panggilan
    });
    hasil[s.id] = {
      nilai: h.nilai, predikat: h.predikat, lengkap: h.lengkap, deskripsiTinggi: h.deskripsiTinggi,
      deskripsiRendah: h.deskripsiRendah, peringatan: h.peringatan, salah: h.salah
    };
  });
  return hasil;
}

function bentukLayar_(k, nilai, hasil, aturan) {
  return {
    ok: true, tahunAjaran: k.ta, semester: k.sem, rombel: k.rombel,
    mapelKelas: k.mapelKelas.map(function (m) { return { kode: m.kode, nama: m.nama, jenis: m.jenis }; }),
    mapel: { kode: k.mapel.kode, nama: k.mapel.nama, jenis: k.mapel.jenis }, varian: k.varian, varianAda: k.varianAda,
    siswa: k.siswa.map(function (s) { return { id: s.id, no: s.no, nama: s.nama, panggilan: s.panggilan }; }), jumlahRombel: k.jumlahRombel,
    tp: k.tp.map(function (t) { return { kode: t.kode, tp: t.tp, materi: t.materi, kktp: t.kktp }; }),
    nilai: nilai, hasil: hasil,
    // 22 Des 2026: aturan hitung ikut dikirim agar halaman bisa menghitung Nilai Akhir langsung saat guru mengetik
    // (rumus sama: Hitung.gs dibawa ke halaman sebagai app/hitung-nilai.js). Tetap tersimpan hanya lewat Simpan.
    aturan: aturan ? { bobot: aturan.bobot, kktp: aturan.kktp, deskripsi: aturan.deskripsi } : undefined
  };
}

/* ---------- aksi ---------- */

function nilaiRombel_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  var k = konteksNilai_(ss, req || {});
  if (k.galat) return { ok: false, pesan: k.galat };
  var nilai = nilaiTersimpan_(ss, k);
  var aturan = aturanNilai_(ss);
  var layar = bentukLayar_(k, nilai, hasilNilai_(k, nilai, aturan), aturan);
  layar.terkunci = infoKunci_(ss, k.ta, k.sem, k.rombel.id);
  return layar;
}

/**
 * Menyimpan angka satu layar. req.nilai = { idSiswa: { TP1: '85', TES: '80,5', PRAKTIK: '' } }.
 * Semua angka diperiksa dulu (0–100, koma desimal boleh); satu saja salah → tidak ada yang tersimpan.
 * Isian kosong menghapus angka lama. Baris di luar layar ini (mapel/varian/semester lain) tidak disentuh.
 */
function simpanNilai_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var k = konteksNilai_(ss, req || {});
    if (k.galat) return { ok: false, pesan: k.galat };
    cekTerkunci_(ss, k.ta, k.sem, k.rombel);
    if (!k.tp.length) return { ok: false, pesan: 'Belum ada TP untuk mapel ini. Susun dulu di menu Tujuan Pembelajaran.' };
    if (k.varian !== teks_(req.varian)) return { ok: false, pesan: 'Pilihan agama/seni berubah. Muat ulang halaman.' };
    var isian = req.nilai && typeof req.nilai === 'object' ? req.nilai : {};
    var kenal = {};
    k.siswa.forEach(function (s) { kenal[s.id] = s; });
    var salah = [], baru = {};
    Object.keys(isian).forEach(function (id) {
      if (!kenal[id]) salah.push('Ada siswa yang tidak terdaftar di layar ini. Muat ulang halaman.');
    });
    k.siswa.forEach(function (s) {
      var n = isian[s.id] || {};
      baru[s.id] = {};
      k.tp.map(function (t) { return t.kode; }).concat(KODE_SAS).forEach(function (kode) {
        var b = bacaNilai_(n[kode]);
        if (!b.ok) salah.push(s.no + '. ' + s.nama + ' — ' + (KODE_SAS.indexOf(kode) >= 0 ? 'Sumatif akhir ' + kode.toLowerCase() : kode) + ': ' + b.pesan);
        else if (b.nilai !== null) baru[s.id][kode] = b.nilai;
      });
    });
    if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };

    var kodeTp = {};
    k.tp.forEach(function (t) { kodeTp[t.kode] = true; });
    var kodeSasIni = {};
    KODE_SAS.forEach(function (x) { kodeSasIni[kodeSas_(k.varian, x)] = x; });
    var semua = bacaTabel_(ss, 'Nilai');
    var diLingkup = function (n) {
      if (!kenal[teks_(n['ID Siswa'])] || teks_(n['Tahun Ajaran']) !== k.ta || Number(n.Semester) !== k.sem ||
        teks_(n['Kode Mapel']) !== k.mapel.kode) return false;
      var kode = teks_(n.Kode);
      return (teks_(n.Jenis) === 'TP' && kodeTp[kode]) || (teks_(n.Jenis) === 'SAS' && kodeSasIni[kode]);
    };
    var kunciBaris = function (n) { return teks_(n['ID Siswa']) + '|' + teks_(n.Jenis) + '|' + teks_(n.Kode); };
    var lamaPer = {};
    semua.forEach(function (n) { if (diLingkup(n)) lamaPer[kunciBaris(n)] = n; });
    var waktu = new Date(), jumlah = 0, ganti = [];
    k.siswa.forEach(function (s) {
      Object.keys(baru[s.id]).forEach(function (kode) {
        var sas = KODE_SAS.indexOf(kode) >= 0;
        var r = {
          'Tahun Ajaran': k.ta, Semester: k.sem, 'ID Siswa': s.id, 'Kode Mapel': k.mapel.kode,
          Jenis: sas ? 'SAS' : 'TP', Kode: sas ? kodeSas_(k.varian, kode) : kode, Nilai: baru[s.id][kode], 'Diubah Pada': waktu
        };
        var lama = lamaPer[kunciBaris(r)];
        ganti.push(lama && Number(lama.Nilai) === r.Nilai && teks_(lama.Nilai) !== '' ? lama : r); // angka sama: baris tidak disentuh
        jumlah++;
      });
    });
    tulisTabel_(ss, 'Nilai', gantiDiTempat_(semua, diLingkup, kunciBaris, ganti));
    catatSekolah_(ss, 'simpan nilai', k.rombel.nama + ' ' + k.mapel.nama + (k.varian ? ' (' + k.varian + ')' : '') +
      ' smt ' + k.sem + ': ' + jumlah + ' angka');
    var aturan = aturanNilai_(ss);
    var hasil = hasilNilai_(k, baru, aturan);
    var belum = k.siswa.filter(function (s) { return !hasil[s.id].lengkap; }).length;
    var layar = bentukLayar_(k, baru, hasil, aturan);
    layar.pesan = 'Nilai ' + k.mapel.nama + (k.varian ? ' (' + k.varian + ')' : '') + ' ' + labelRombel_(k.rombel) + ' tersimpan.' +
      (belum ? ' ' + belum + ' siswa nilainya belum lengkap.' : ' Semua siswa sudah lengkap.');
    return layar;
  });
}


/* ===== Kokurikuler.gs ===== */
/**
 * Aplikasi Rapor SD — kokurikuler (dimensi profil lulusan).
 *
 * Per kelas per semester sekolah memilih subdimensi yang dinilai (sheet Kokurikuler; dimensi mengikuti
 * subdimensinya). Capaian per siswa disimpan per subdimensi (sheet Capaian Kokurikuler), bukan per nomor
 * urut, sehingga mengubah urutan atau menambah subdimensi tidak menggeser capaian yang sudah ada.
 * Narasi diambil dari Master Narasi sekolah (bisa diubah di aplikasi) dan deskripsinya dihitung ulang
 * setiap kali dengan deskripsiKokurikuler_ (Hitung.gs).
 */

/* ---------- referensi ---------- */

/** Nama baku subdimensi (tanpa beda huruf besar/kecil dan spasi), atau '' bila tidak dikenal. */
function subdimensiBaku_(v) {
  var kunci = teks_(v).toLowerCase();
  if (!kunci) return '';
  if (ALIAS_SUBDIMENSI[kunci]) return ALIAS_SUBDIMENSI[kunci];
  for (var i = 0; i < DIMENSI_PROFIL.length; i++) {
    for (var j = 0; j < DIMENSI_PROFIL[i].sub.length; j++) {
      if (DIMENSI_PROFIL[i].sub[j].toLowerCase() === kunci) return DIMENSI_PROFIL[i].sub[j];
    }
  }
  return '';
}

function dimensiDari_(sub) {
  for (var i = 0; i < DIMENSI_PROFIL.length; i++) if (DIMENSI_PROFIL[i].sub.indexOf(sub) >= 0) return DIMENSI_PROFIL[i].dimensi;
  return '';
}

/** 'mahir' / 'M' → 'Mahir'; '' → ''; selain itu null (tidak sah). */
function levelKok_(v) {
  var t = teks_(v).toLowerCase();
  if (!t || t === '-') return '';
  for (var i = 0; i < LEVEL_KOKURIKULER.length; i++) {
    var l = LEVEL_KOKURIKULER[i];
    if (t === l.toLowerCase() || t === l.charAt(0).toLowerCase()) return l;
  }
  return null;
}

/**
 * Memeriksa daftar subdimensi satu kelas-semester. daftar = ['Kerjasama', ...] atau [{ subdimensi }].
 * Hasil { daftar: [{ dimensi, subdimensi }], salah: [] }. Daftar kosong boleh (belum dinilai).
 */
function cekDimensiKelas_(daftar) {
  var hasil = [], salah = [], ada = {};
  if (!Array.isArray(daftar)) daftar = [];
  daftar.forEach(function (d, i) {
    var mentah = d && typeof d === 'object' ? d.subdimensi : d;
    if (!teks_(mentah)) return;
    var sub = subdimensiBaku_(mentah);
    if (!sub) { salah.push('Baris ' + (i + 1) + ': subdimensi "' + teks_(mentah) + '" tidak dikenal.'); return; }
    if (ada[sub]) { salah.push('Subdimensi "' + sub + '" dipilih lebih dari sekali.'); return; }
    ada[sub] = true;
    hasil.push({ dimensi: dimensiDari_(sub), subdimensi: sub });
  });
  if (hasil.length > MAKS_SUBDIMENSI) salah.push('Paling banyak ' + MAKS_SUBDIMENSI + ' subdimensi per semester.');
  return { daftar: hasil, salah: salah };
}

/** Narasi teks bebas → bentuk yang pas di tengah kalimat: huruf kecil di awal, tanpa titik di akhir. */
function rapikanNarasi_(v) {
  return hurufKecilAwal_(teks_(v).replace(/[.\s]+$/, ''));
}

/* ---------- baca dari spreadsheet ---------- */

/**
 * Master Narasi sekolah: { subdimensi: { Mahir: '...', ... } }, dilengkapi narasi bawaan untuk yang tidak ada.
 * Baris yang isinya persis narasi bawaan versi lama (belum pernah diubah sekolah) dibaca sebagai teks resmi Kepka.
 * Baris rusak dilewati.
 */
function bacaNarasi_(ss) {
  var hasil = narasiBawaan_(), lama = {};
  NARASI_BAWAAN_LAMA.forEach(function (r) { lama[subdimensiBaku_(r[0]) + '|' + r[1]] = rapikanNarasi_(r[2]); });
  bacaTabel_(ss, 'Master Narasi').forEach(function (r) {
    var sub = subdimensiBaku_(r.Subdimensi), level = levelKok_(r.Level), narasi = rapikanNarasi_(r.Narasi);
    if (!sub || !level || !narasi || lama[sub + '|' + level] === narasi) return;
    (hasil[sub] = hasil[sub] || {})[level] = narasi;
  });
  return hasil;
}

/** Narasi bawaan dalam bentuk siap disisipkan ke kalimat rapor. */
function narasiBawaan_() {
  var hasil = {};
  NARASI_BAWAAN.forEach(function (r) {
    var sub = subdimensiBaku_(r[0]);
    if (sub) (hasil[sub] = hasil[sub] || {})[r[1]] = rapikanNarasi_(r[2]);
  });
  return hasil;
}

/** Teks resmi Kepka apa adanya (huruf kapital dan titiknya utuh), untuk acuan guru. */
function narasiResmi_() {
  var hasil = {};
  NARASI_BAWAAN.forEach(function (r) { (hasil[r[0]] = hasil[r[0]] || {})[r[1]] = r[2]; });
  return hasil;
}

function dimensiKelas_(ss, ta, sem, kelas) {
  return bacaTabel_(ss, 'Kokurikuler').filter(function (r) {
    return teks_(r['Tahun Ajaran']) === ta && Number(r.Semester) === sem && Number(r.Kelas) === kelas && subdimensiBaku_(r.Subdimensi);
  }).sort(function (a, b) { return Number(a.No) - Number(b.No); }).map(function (r) {
    var sub = subdimensiBaku_(r.Subdimensi);
    return { dimensi: dimensiDari_(sub), subdimensi: sub };
  });
}

/**
 * Kegiatan kokurikuler kelas-semester: [{ tema, nama, tujuan, subdimensi: [] }], urut nomor.
 * Spreadsheet sekolah lama belum punya sheetnya: dianggap kosong (sheet dibuat saat pertama menyimpan).
 */
function kegiatanKelas_(ss, ta, sem, kelas) {
  if (!ss.getSheetByName('Kegiatan Kokurikuler')) return [];
  return bacaTabel_(ss, 'Kegiatan Kokurikuler').filter(function (r) {
    return teks_(r['Tahun Ajaran']) === ta && Number(r.Semester) === sem && Number(r.Kelas) === kelas;
  }).sort(function (a, b) { return Number(a.No) - Number(b.No); }).map(function (r) {
    return {
      tema: teks_(r.Tema), nama: teks_(r['Nama Kegiatan']), tujuan: teks_(r['Tujuan Akhir']),
      subdimensi: teks_(r.Subdimensi).split(';').map(subdimensiBaku_).filter(String)
    };
  });
}

/** Subdimensi kelas-semester ini yang sudah punya capaian siswa: { subdimensi: jumlah siswa }. */
function subdimensiTerisi_(ss, ta, sem, kelas) {
  var kelasRombel = {}, kelasSiswa = {}, ada = {};
  daftarRombel_(ss, ta).forEach(function (r) { kelasRombel[r.id] = r.kelas; });
  bacaTabel_(ss, 'Anggota Rombel').forEach(function (a) {
    if (teks_(a['Tahun Ajaran']) === ta) kelasSiswa[teks_(a['ID Siswa'])] = kelasRombel[teks_(a['ID Rombel'])];
  });
  bacaTabel_(ss, 'Capaian Kokurikuler').forEach(function (c) {
    if (teks_(c['Tahun Ajaran']) !== ta || Number(c.Semester) !== sem || !levelKok_(c.Level)) return;
    if (kelasSiswa[teks_(c['ID Siswa'])] !== kelas) return;
    var sub = subdimensiBaku_(c.Subdimensi);
    if (sub) ada[sub] = (ada[sub] || 0) + 1;
  });
  return ada;
}

/** Konteks satu layar: rombel, semester, siswa, dan subdimensi kelasnya. Hasil { galat } bila tidak cocok. */
function konteksKok_(ss, req) {
  var atur = aturSekolah_(ss), ta = atur.tahunAjaran;
  var sem = Number(req.semester) === 1 || Number(req.semester) === 2 ? Number(req.semester) : atur.semester;
  var rombel = daftarRombel_(ss, ta).filter(function (r) { return r.id === teks_(req.rombel); })[0];
  if (!rombel) return { galat: 'Rombel tidak ditemukan. Muat ulang halaman.' };
  return { ta: ta, sem: sem, rombel: rombel, siswa: siswaUrut_(ss, ta, rombel.id), dimensi: dimensiKelas_(ss, ta, sem, rombel.kelas) };
}

/** Capaian tersimpan siswa di layar ini: { idSiswa: { subdimensi: 'Cakap' } }, hanya subdimensi kelas ini. */
function capaianTersimpan_(ss, k) {
  var hasil = {}, sub = {};
  k.siswa.forEach(function (s) { hasil[s.id] = {}; });
  k.dimensi.forEach(function (d) { sub[d.subdimensi] = true; });
  bacaTabel_(ss, 'Capaian Kokurikuler').forEach(function (c) {
    var id = teks_(c['ID Siswa']), s = subdimensiBaku_(c.Subdimensi), level = levelKok_(c.Level);
    if (!hasil[id] || !sub[s] || !level || teks_(c['Tahun Ajaran']) !== k.ta || Number(c.Semester) !== k.sem) return;
    hasil[id][s] = level;
  });
  return hasil;
}

function hasilKok_(ss, k, capaian, narasi) {
  var pakaiPanggilan = teks_(bacaKunciNilai_(ss, 'Pengaturan')['Pakai Nama Panggilan']).toLowerCase() !== 'tidak';
  var hasil = {};
  k.siswa.forEach(function (s) {
    var c = capaian[s.id] || {};
    var d = deskripsiKokurikuler_(pakaiPanggilan ? s.panggilan : '', k.dimensi.map(function (x) {
      return { dimensi: x.dimensi, subdimensi: x.subdimensi, level: c[x.subdimensi] || '' };
    }), narasi);
    var kurang = k.dimensi.filter(function (x) { return !c[x.subdimensi]; }).length;
    if (k.dimensi.length && kurang && kurang < k.dimensi.length) d.peringatan.push(kurang + ' subdimensi belum diisi.');
    hasil[s.id] = { teks: d.teks, peringatan: d.peringatan, lengkap: k.dimensi.length > 0 && !kurang };
  });
  return hasil;
}

function bentukKok_(ss, k, capaian) {
  var narasi = bacaNarasi_(ss), bawaan = narasiBawaan_(), resmi = narasiResmi_();
  var narasiDipakai = {};
  k.dimensi.forEach(function (d) {
    narasiDipakai[d.subdimensi] = {};
    LEVEL_KOKURIKULER.forEach(function (l) {
      narasiDipakai[d.subdimensi][l] = {
        teks: (narasi[d.subdimensi] || {})[l] || '', bawaan: (bawaan[d.subdimensi] || {})[l] || '', resmi: (resmi[d.subdimensi] || {})[l] || ''
      };
    });
  });
  return {
    ok: true, tahunAjaran: k.ta, semester: k.sem, rombel: k.rombel, level: LEVEL_KOKURIKULER, maks: MAKS_SUBDIMENSI,
    referensi: DIMENSI_PROFIL, dimensi: k.dimensi,
    terisi: subdimensiTerisi_(ss, k.ta, k.sem, k.rombel.kelas),
    siswa: k.siswa.map(function (s) { return { id: s.id, no: s.no, nama: s.nama }; }),
    capaian: capaian, hasil: hasilKok_(ss, k, capaian, narasi), narasi: narasiDipakai,
    kegiatan: kegiatanKelas_(ss, k.ta, k.sem, k.rombel.kelas), frasaTujuan: FRASA_TUJUAN, temaKok: TEMA_KOKURIKULER,
    maksKegiatan: MAKS_KEGIATAN, panjangKegiatan: PANJANG_KEGIATAN
  };
}

/* ---------- aksi ---------- */

function kokRombel_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  var k = konteksKok_(ss, req || {});
  if (k.galat) return { ok: false, pesan: k.galat };
  var layar = bentukKok_(ss, k, capaianTersimpan_(ss, k));
  layar.terkunci = infoKunci_(ss, k.ta, k.sem, k.rombel.id);
  return layar;
}

/**
 * Menyimpan subdimensi yang dinilai untuk kelas rombel ini pada semester itu (berlaku untuk semua rombel kelas itu).
 * Subdimensi yang sudah punya capaian siswa tidak bisa dihapus.
 */
function simpanDimensiKok_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var k = konteksKok_(ss, req || {});
    if (k.galat) return { ok: false, pesan: k.galat };
    cekKelasTerkunci_(ss, k.ta, k.sem, k.rombel.kelas);
    var cek = cekDimensiKelas_(req.dimensi);
    var terisi = subdimensiTerisi_(ss, k.ta, k.sem, k.rombel.kelas);
    var baru = {};
    cek.daftar.forEach(function (d) { baru[d.subdimensi] = true; });
    k.dimensi.forEach(function (d) {
      if (!baru[d.subdimensi] && terisi[d.subdimensi]) {
        cek.salah.push('"' + d.subdimensi + '" sudah punya capaian ' + terisi[d.subdimensi] + ' siswa, jadi tidak bisa dihapus.');
      }
    });
    if (cek.salah.length) return { ok: false, salah: cek.salah, pesan: cek.salah[0] };

    var sisa = bacaTabel_(ss, 'Kokurikuler').filter(function (r) {
      return !(teks_(r['Tahun Ajaran']) === k.ta && Number(r.Semester) === k.sem && Number(r.Kelas) === k.rombel.kelas);
    });
    cek.daftar.forEach(function (d, i) {
      sisa.push({ 'Tahun Ajaran': k.ta, Semester: k.sem, Kelas: k.rombel.kelas, No: i + 1, Dimensi: d.dimensi, Subdimensi: d.subdimensi });
    });
    tulisTabel_(ss, 'Kokurikuler', sisa);
    catatSekolah_(ss, 'simpan dimensi kokurikuler', 'Kelas ' + k.rombel.kelas + ' smt ' + k.sem + ': ' + cek.daftar.length + ' subdimensi');
    k.dimensi = cek.daftar;
    var layar = bentukKok_(ss, k, capaianTersimpan_(ss, k));
    layar.pesan = cek.daftar.length + ' subdimensi kelas ' + k.rombel.kelas + ' semester ' + k.sem + ' tersimpan.';
    return layar;
  });
}

/**
 * Menghapus satu subdimensi yang sudah dipilih untuk kelas rombel ini pada semester itu, BESERTA capaian siswanya
 * (semua rombel kelas itu) dan centangnya di kartu kegiatan kelas itu (16 Des 2026). Halaman meminta konfirmasi dulu.
 * req = { rombel, semester, subdimensi }. Subdimensi lain dan semester/tahun lain tidak disentuh.
 */
function hapusSubdimensiKok_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  req = req || {};
  return denganKunci_(function () {
    var k = konteksKok_(ss, req);
    if (k.galat) return { ok: false, pesan: k.galat };
    cekKelasTerkunci_(ss, k.ta, k.sem, k.rombel.kelas);
    var sub = subdimensiBaku_(req.subdimensi);
    if (!sub || !k.dimensi.some(function (d) { return d.subdimensi === sub; })) {
      return { ok: false, pesan: 'Subdimensi itu tidak ada di kelas ' + k.rombel.kelas + ' semester ' + k.sem + '. Muat ulang halaman.' };
    }
    // 1) daftar subdimensi kelas-semester tanpa subdimensi ini (nomor urut dirapikan)
    var no = 0;
    var kok = bacaTabel_(ss, 'Kokurikuler').filter(function (r) {
      var lingkup = teks_(r['Tahun Ajaran']) === k.ta && Number(r.Semester) === k.sem && Number(r.Kelas) === k.rombel.kelas;
      return !(lingkup && subdimensiBaku_(r.Subdimensi) === sub);
    }).map(function (r) {
      if (teks_(r['Tahun Ajaran']) === k.ta && Number(r.Semester) === k.sem && Number(r.Kelas) === k.rombel.kelas) r.No = ++no;
      return r;
    });
    tulisTabel_(ss, 'Kokurikuler', kok);
    // 2) capaian subdimensi ini untuk siswa kelas itu (semua rombel), semester itu
    var kelasRombel = {}, siswaKelas = {};
    daftarRombel_(ss, k.ta).forEach(function (r) { kelasRombel[r.id] = r.kelas; });
    bacaTabel_(ss, 'Anggota Rombel').forEach(function (a) {
      if (teks_(a['Tahun Ajaran']) === k.ta && kelasRombel[teks_(a['ID Rombel'])] === k.rombel.kelas) siswaKelas[teks_(a['ID Siswa'])] = true;
    });
    var semuaCap = bacaTabel_(ss, 'Capaian Kokurikuler'), dihapus = 0;
    var sisaCap = semuaCap.filter(function (c) {
      var kena = teks_(c['Tahun Ajaran']) === k.ta && Number(c.Semester) === k.sem && siswaKelas[teks_(c['ID Siswa'])] &&
        subdimensiBaku_(c.Subdimensi) === sub;
      if (kena && levelKok_(c.Level)) dihapus++;
      return !kena;
    });
    if (sisaCap.length !== semuaCap.length) tulisTabel_(ss, 'Capaian Kokurikuler', sisaCap);
    // 3) centang subdimensi ini di kartu kegiatan kelas itu (agar tidak masuk lagi saat Simpan kegiatan)
    if (ss.getSheetByName('Kegiatan Kokurikuler')) {
      var ubahKeg = false;
      var keg = bacaTabel_(ss, 'Kegiatan Kokurikuler').map(function (r) {
        if (teks_(r['Tahun Ajaran']) !== k.ta || Number(r.Semester) !== k.sem || Number(r.Kelas) !== k.rombel.kelas) return r;
        var lama = teks_(r.Subdimensi).split(';').filter(String);
        var baru = lama.filter(function (x) { return subdimensiBaku_(x) !== sub; });
        if (baru.length !== lama.length) { r.Subdimensi = baru.join(';'); ubahKeg = true; }
        return r;
      });
      if (ubahKeg) tulisTabel_(ss, 'Kegiatan Kokurikuler', keg);
    }
    catatSekolah_(ss, 'hapus subdimensi kokurikuler', 'Kelas ' + k.rombel.kelas + ' smt ' + k.sem + ': ' + sub + ' (' + dihapus + ' capaian)');
    k.dimensi = k.dimensi.filter(function (d) { return d.subdimensi !== sub; });
    var layar = bentukKok_(ss, k, capaianTersimpan_(ss, k));
    layar.pesan = 'Subdimensi "' + sub + '" kelas ' + k.rombel.kelas + ' semester ' + k.sem + ' dihapus' +
      (dihapus ? ', beserta capaian ' + dihapus + ' siswa.' : '.');
    return layar;
  });
}

/**
 * Menyimpan capaian satu rombel. req.capaian = { idSiswa: { subdimensi: 'Cakap' | 'C' | '' } }.
 * Semua isian diperiksa dulu; satu salah → tidak ada yang tersimpan. Kosong menghapus capaian lama.
 */
function simpanKok_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var k = konteksKok_(ss, req || {});
    if (k.galat) return { ok: false, pesan: k.galat };
    cekTerkunci_(ss, k.ta, k.sem, k.rombel);
    if (!k.dimensi.length) return { ok: false, pesan: 'Pilih dulu subdimensi yang dinilai di kelas ini.' };
    var isian = req.capaian && typeof req.capaian === 'object' ? req.capaian : {};
    var kenal = {}, salah = [], baru = {};
    k.siswa.forEach(function (s) { kenal[s.id] = s; });
    Object.keys(isian).forEach(function (id) {
      if (!kenal[id]) salah.push('Ada siswa yang tidak terdaftar di rombel ini. Muat ulang halaman.');
    });
    k.siswa.forEach(function (s) {
      var mentah = isian[s.id] && typeof isian[s.id] === 'object' ? isian[s.id] : {}, c = {};
      // kunci dibakukan: halaman yang dibuka sebelum nama subdimensi diganti masih mengirim ejaan lama ("Kerjasama")
      Object.keys(mentah).forEach(function (x) { c[subdimensiBaku_(x) || x] = mentah[x]; });
      baru[s.id] = {};
      k.dimensi.forEach(function (d) {
        var l = levelKok_(c[d.subdimensi]);
        if (l === null) salah.push(s.no + '. ' + s.nama + ' — ' + d.subdimensi + ': isi Mahir, Cakap, atau Berkembang.');
        else if (l) baru[s.id][d.subdimensi] = l;
      });
    });
    if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };

    var sub = {};
    k.dimensi.forEach(function (d) { sub[d.subdimensi] = true; });
    var ganti = [];
    k.siswa.forEach(function (s) {
      k.dimensi.forEach(function (d) {
        if (baru[s.id][d.subdimensi]) ganti.push({ 'Tahun Ajaran': k.ta, Semester: k.sem, 'ID Siswa': s.id, Subdimensi: d.subdimensi, Level: baru[s.id][d.subdimensi] });
      });
    });
    var jumlah = ganti.length;
    tulisTabel_(ss, 'Capaian Kokurikuler', gantiDiTempat_(bacaTabel_(ss, 'Capaian Kokurikuler'), function (c) {
      return kenal[teks_(c['ID Siswa'])] && teks_(c['Tahun Ajaran']) === k.ta && Number(c.Semester) === k.sem && sub[subdimensiBaku_(c.Subdimensi)];
    }, function (c) { return teks_(c['ID Siswa']) + '|' + subdimensiBaku_(c.Subdimensi); }, ganti));
    catatSekolah_(ss, 'simpan kokurikuler', k.rombel.nama + ' smt ' + k.sem + ': ' + jumlah + ' capaian');
    var layar = bentukKok_(ss, k, baru);
    var belum = k.siswa.filter(function (s) { return !layar.hasil[s.id].lengkap; }).length;
    layar.pesan = 'Capaian kokurikuler ' + labelRombel_(k.rombel) + ' tersimpan.' +
      (belum ? ' ' + belum + ' siswa belum lengkap.' : ' Semua siswa sudah lengkap.');
    return layar;
  });
}

/**
 * Mengubah Master Narasi sekolah. req.narasi = [{ subdimensi, level, narasi }].
 * Narasi kosong mengembalikan narasi bawaan untuk subdimensi-level itu.
 */
function simpanNarasi_(npsn, req) {
  var daftar = req && Array.isArray(req.narasi) ? req.narasi : [];
  var bawaan = narasiBawaan_(), salah = [], ubah = {};
  daftar.forEach(function (n) {
    var sub = subdimensiBaku_(n && n.subdimensi), level = levelKok_(n && n.level);
    if (!sub || !level) { salah.push('Subdimensi atau capaian tidak dikenal.'); return; }
    var teks = rapikanNarasi_(n.narasi) || (bawaan[sub] || {})[level] || '';
    if (!teks) { salah.push(sub + ' (' + level + '): narasi tidak boleh kosong.'); return; }
    if (teks.length > 300) { salah.push(sub + ' (' + level + '): narasi terlalu panjang (maks. 300 karakter).'); return; }
    ubah[sub + '|' + level] = { Subdimensi: sub, Level: level, Narasi: teks };
  });
  if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };
  if (!Object.keys(ubah).length) return { ok: false, pesan: 'Tidak ada narasi yang diubah.' };
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    // Narasi yang dipakai rapor terkunci tidak boleh berubah diam-diam.
    var ta = aturSekolah_(ss).tahunAjaran, rombel = {};
    daftarRombel_(ss, ta).forEach(function (r) { rombel[r.id] = r; });
    var dipakai = {};
    daftarKunci_(ss).forEach(function (x) {
      if (x.ta !== ta || !rombel[x.rombel]) return;
      dimensiKelas_(ss, ta, x.sem, rombel[x.rombel].kelas).forEach(function (d) { dipakai[d.subdimensi] = rombel[x.rombel]; });
    });
    var kena = Object.keys(ubah).map(function (x) { return ubah[x].Subdimensi; }).filter(function (sub) { return dipakai[sub]; })[0];
    if (kena) return { ok: false, pesan: 'Narasi "' + kena + '" dipakai rapor ' + labelRombel_(dipakai[kena]) + ' yang sudah dikunci, jadi tidak bisa diubah. Buka kunci dulu jika memang perlu.' };
    var sisa = bacaTabel_(ss, 'Master Narasi').filter(function (r) {
      return !ubah[subdimensiBaku_(r.Subdimensi) + '|' + levelKok_(r.Level)];
    });
    Object.keys(ubah).forEach(function (x) { sisa.push(ubah[x]); });
    tulisTabel_(ss, 'Master Narasi', sisa);
    catatSekolah_(ss, 'simpan narasi', Object.keys(ubah).length + ' narasi');
    return { ok: true, pesan: Object.keys(ubah).length + ' narasi tersimpan.' };
  });
}

/**
 * Menyimpan kegiatan kokurikuler kelas rombel ini pada semester itu (berlaku untuk semua rombel kelas itu).
 * req.kegiatan = [{ tema, nama, tujuan, subdimensi: [] }]. Daftar kosong menghapus semua kegiatan kelas-semester itu.
 */
function simpanKegiatanKok_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var k = konteksKok_(ss, req || {});
    if (k.galat) return { ok: false, pesan: k.galat };
    cekKelasTerkunci_(ss, k.ta, k.sem, k.rombel.kelas);
    var daftar = Array.isArray(req.kegiatan) ? req.kegiatan : [], salah = [], baris = [];
    if (daftar.length > MAKS_KEGIATAN) salah.push('Paling banyak ' + MAKS_KEGIATAN + ' kegiatan per semester.');
    daftar.forEach(function (g, i) {
      g = g && typeof g === 'object' ? g : {};
      var tema = teks_(g.tema), nama = teks_(g.nama), tujuan = teks_(g.tujuan).replace(/\s+/g, ' ');
      var label = 'Kegiatan ' + (i + 1) + ': ';
      if (!tema && !nama && !tujuan) return;
      if (!tema) salah.push(label + 'tema belum diisi.');
      if (!nama) salah.push(label + 'nama kegiatan belum diisi.');
      if (!tujuan) salah.push(label + 'tujuan akhir kegiatan belum diisi.');
      [['tema', tema], ['nama', nama], ['tujuan', tujuan]].forEach(function (x) {
        if (x[1].length > PANJANG_KEGIATAN[x[0]]) salah.push(label + (x[0] === 'nama' ? 'nama kegiatan' : x[0] === 'tujuan' ? 'tujuan akhir' : 'tema') +
          ' terlalu panjang (maks. ' + PANJANG_KEGIATAN[x[0]] + ' karakter).');
      });
      var sub = (Array.isArray(g.subdimensi) ? g.subdimensi : []).map(subdimensiBaku_).filter(String);
      baris.push({ 'Tahun Ajaran': k.ta, Semester: k.sem, Kelas: k.rombel.kelas, No: baris.length + 1,
        Tema: tema, 'Nama Kegiatan': nama, 'Tujuan Akhir': tujuan, Subdimensi: sub.join(';') });
    });
    if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };
    pastikanSheet_(ss, 'Kegiatan Kokurikuler');
    var sisa = bacaTabel_(ss, 'Kegiatan Kokurikuler').filter(function (r) {
      return !(teks_(r['Tahun Ajaran']) === k.ta && Number(r.Semester) === k.sem && Number(r.Kelas) === k.rombel.kelas);
    });
    tulisTabel_(ss, 'Kegiatan Kokurikuler', sisa.concat(baris));
    catatSekolah_(ss, 'simpan kegiatan kokurikuler', 'Kelas ' + k.rombel.kelas + ' smt ' + k.sem + ': ' + baris.length + ' kegiatan');
    var layar = bentukKok_(ss, k, capaianTersimpan_(ss, k));
    layar.pesan = baris.length + ' kegiatan kokurikuler kelas ' + k.rombel.kelas + ' semester ' + k.sem + ' tersimpan.';
    return layar;
  });
}

/* =====================================================================
 * PROGRAM KOKURIKULER (penyusun berbantuan Gemini)
 * Gemini dipanggil langsung dari browser guru dengan kunci API milik guru; server tidak pernah menerima kunci itu.
 * Server hanya: menghitung kuota per sekolah (NPSN), memeriksa kode aktivasi sekolah, menyimpan draf program
 * di spreadsheet sekolah, dan mengubah berkas Word menjadi Google Docs.
 * Kuota: setiap sekolah mendapat beberapa program gratis (Pengaturan Pusat). Setelah itu memerlukan
 * kode aktivasi sekolah yang berlaku sekian hari untuk semua guru di sekolah itu.
 * ===================================================================== */

var KOLOM_KODE_KOK = ['Kode', 'Status', 'NPSN', 'Nama Sekolah', 'Dibuat Pada', 'Dipakai Pada', 'Berlaku Sampai', 'Catatan'];
/* Pola waktu: JP kokurikuler per minggu 6 (kelas 1–2) atau 7 (kelas 3–6) = alokasi setahun : 36 minggu (Panduan, Tabel 6). */
var POLA_KOK = ['Dua hari', 'Sehari', 'Blok'];
var BENTUK_KOK = ['Kolaboratif lintas disiplin ilmu', 'Gerakan 7 Kebiasaan Anak Indonesia Hebat', 'Cara lainnya'];
var KEBIASAAN_7KAIH = ['Bangun pagi', 'Beribadah', 'Berolahraga', 'Makan sehat dan bergizi', 'Gemar belajar', 'Bermasyarakat', 'Tidur cepat'];
/* Jenis aktivitas (Panduan Kokurikuler 2025, bagian Merancang aktivitas a–g). */
var JENIS_AKTIVITAS_KOK = ['Praktikal', 'Keagamaan', 'Kunjungan/pemanfaatan fasilitas umum', 'Pengumpulan dan penyajian data',
  'Riset dan studi literatur', 'Advokasi', 'Pelibatan narasumber'];
var DASAR_DIMENSI_KOK = ['Kurikulum Satuan Pendidikan (KOSP)', 'Rapor Pendidikan', 'KOSP dan Rapor Pendidikan'];
var KONTEKS_KOK = ['lingkungan', 'masalah', 'mitra', 'sarana', 'murid', 'unggulan'];
var BATAS_ISI_PROGRAM = 400000;   // karakter JSON per program
var POTONG_ISI_PROGRAM = 45000;   // satu sel Google Sheets maksimal 50.000 karakter

/** JP kokurikuler per tahun (Panduan Kokurikuler 2025, Tabel 6; Permendikdasmen 13/2025). */
function jpKokTahun_(kelas) { return { 1: 216, 2: 216, 3: 252, 4: 252, 5: 252, 6: 224 }[Number(kelas)] || 0; }

/** JP kokurikuler per minggu: 216 : 36 = 6 (kelas 1–2), 252 : 36 = 7 (kelas 3–6; kelas 6 ±32 minggu efektif). */
function jpMingguKok_(kelas) { return Number(kelas) <= 2 ? 6 : 7; }

function aturKokPusat_() {
  var nilai = nilaiPusat_(); // memakai cache 60 detik yang sama dengan pengaturan lain
  var gratis = Number(nilai['Program Kokurikuler Gratis']);
  return {
    gratis: isNaN(gratis) || nilai['Program Kokurikuler Gratis'] === undefined || nilai['Program Kokurikuler Gratis'] === '' ? 10 : Math.max(0, gratis),
    kontribusi: nilai['Kontribusi Program Kokurikuler'] || 'Rp50.000',
    masaHari: Math.max(1, Number(nilai['Masa Lisensi Kokurikuler (hari)']) || 365),
    promo: String(nilai['Promo Program Kokurikuler'] || '').slice(0, 200)
  };
}

function sheetKodeKok_() {
  var ss = pusat_(), sh = ss.getSheetByName('Kode Kokurikuler');
  if (!sh) sh = buatSheet_(ss, 'Kode Kokurikuler', KOLOM_KODE_KOK);
  return sh;
}

/** Lisensi sekolah yang masih berlaku: tanggal ISO terjauh, atau ''. */
function lisensiKok_(npsn) {
  var sh = pusat_().getSheetByName('Kode Kokurikuler');
  if (!sh) return '';
  var hari = hariIni_(), terjauh = '';
  sh.getDataRange().getValues().slice(1).forEach(function (r) {
    if (String(r[2]).trim() !== npsn || String(r[1]).trim().toLowerCase() !== 'terpakai') return;
    var s = normalisasiTanggal_(r[6]) || '';
    if (s && s >= hari && s > terjauh) terjauh = s;
  });
  return terjauh;
}

function kuotaKok_(s) {
  var atur = aturKokPusat_(), sampai = lisensiKok_(s.npsn);
  var pakai = Number(s.programKok) || 0;
  return {
    gratis: atur.gratis, terpakai: pakai, sisaGratis: Math.max(0, atur.gratis - pakai),
    lisensiSampai: sampai, bisaBaru: !!sampai || pakai < atur.gratis,
    kontribusi: atur.kontribusi, masaHari: atur.masaHari, promo: atur.promo
  };
}

function pesanKuotaKok_(k) {
  return 'Program kokurikuler gratis untuk sekolah Anda (' + k.gratis + ' program) sudah terpakai. Program yang sudah dibuat tetap bisa dibuka, ' +
    'diperbaiki, dan diunduh ulang. Untuk menyusun program baru, sekolah dapat mengaktifkan Lisensi Sekolah (' + k.masaHari +
    ' hari, untuk semua guru) dengan kontribusi pengembangan ' + k.kontribusi + '. Hubungi ' + pengaturanPusat_().narahubung + ' untuk mendapatkan kode aktivasi.';
}

/* ---------- penyimpanan program di spreadsheet sekolah ---------- */

function programSekolah_(ss) {
  if (!ss.getSheetByName('Program Kokurikuler')) return {};
  var hasil = {};
  bacaTabel_(ss, 'Program Kokurikuler').forEach(function (r) {
    var id = teks_(r.ID);
    if (!id) return;
    var p = hasil[id] = hasil[id] || { id: id, ta: teks_(r['Tahun Ajaran']), semester: Number(r.Semester), kelas: Number(r.Kelas),
      judul: teks_(r.Judul), tahap: Number(r.Tahap) || 0, diubah: r['Diubah Pada'], bagian: [] };
    p.bagian.push({ no: Number(r.Bagian) || 0, isi: String(r.Isi || '') });
  });
  return hasil;
}

function ringkasProgram_(p) {
  return { id: p.id, ta: p.ta, semester: p.semester, kelas: p.kelas, judul: p.judul, tahap: p.tahap,
    diubah: p.diubah instanceof Date ? Utilities.formatDate(p.diubah, 'Asia/Jakarta', 'yyyy-MM-dd HH:mm') : teks_(p.diubah) };
}

function isiProgram_(p) {
  var json = p.bagian.sort(function (a, b) { return a.no - b.no; }).map(function (b) { return b.isi; }).join('');
  try { return JSON.parse(json); } catch (e) { return null; }
}

function tulisProgram_(ss, id, meta, data) {
  var json = JSON.stringify(data);
  if (json.length > BATAS_ISI_PROGRAM) throw galatPengguna_('Program terlalu panjang untuk disimpan. Kurangi isi pertemuan lalu coba lagi.');
  pastikanSheet_(ss, 'Program Kokurikuler');
  var sisa = bacaTabel_(ss, 'Program Kokurikuler').filter(function (r) { return teks_(r.ID) !== id; });
  var waktu = new Date();
  for (var i = 0, n = 1; i < json.length || n === 1; i += POTONG_ISI_PROGRAM, n++) {
    sisa.push({ ID: id, 'Tahun Ajaran': meta.ta, Semester: meta.semester, Kelas: meta.kelas, Judul: meta.judul, Tahap: meta.tahap,
      'Diubah Pada': waktu, Bagian: n, Isi: json.slice(i, i + POTONG_ISI_PROGRAM) });
    if (i + POTONG_ISI_PROGRAM >= json.length) break;
  }
  tulisTabel_(ss, 'Program Kokurikuler', sisa);
}

/** Persiapan dari formulir → bentuk baku, atau { salah: [] }. */
function cekPersiapanKok_(d) {
  d = d && typeof d === 'object' ? d : {};
  var salah = [], kelas = Number(d.kelas), sem = Number(d.semester);
  var pilih = function (daftar, v) { return daftar.filter(function (x) { return x.toLowerCase() === teks_(v).toLowerCase(); })[0]; };
  var banyak = function (daftar, arr) {
    var hasil = [];
    (Array.isArray(arr) ? arr : []).forEach(function (v) { var x = pilih(daftar, v); if (x && hasil.indexOf(x) < 0) hasil.push(x); });
    return hasil;
  };
  if (!(kelas >= 1 && kelas <= 6)) salah.push('Pilih kelas 1–6.');
  if (sem !== 1 && sem !== 2) salah.push('Pilih semester 1 atau 2.');
  var jpTahun = jpKokTahun_(kelas), jpMinggu = jpMingguKok_(kelas);
  var minggu = Math.round(Number(d.minggu));
  if (!(minggu >= 1 && minggu <= 20)) salah.push('Minggu efektif semester ini: 1–20 minggu.');
  var jp = Math.round(Number(d.jp));
  if (!(jp >= 1) || (jpTahun && jp > jpTahun)) salah.push('JP semester ini harus 1–' + (jpTahun || 'alokasi tahunan') + ' JP (alokasi kelas ' + (kelas || '…') + ' setahun: ' + jpTahun + ' JP).');
  var kegiatan = Math.round(Number(d.jumlahKegiatan));
  if (kegiatan !== 1 && kegiatan !== 2) salah.push('Jumlah kegiatan semester ini: 1 atau 2.');
  var pola = pilih(POLA_KOK, d.pola);
  if (!pola) salah.push('Pilih pola waktu: dua hari per minggu, sehari penuh, atau blok.');
  var jpHari = Math.round(Number(d.jpHari)), hariBlok = Math.round(Number(d.hariBlok));
  if (pola === 'Blok' && !(jpHari >= 2 && jpHari <= 8)) salah.push('Pola blok: JP per hari 2–8.');
  if (pola === 'Blok' && !(hariBlok >= 1 && hariBlok <= 6)) salah.push('Pola blok: hari blok per minggu 1–6.');
  var bentuk = (Array.isArray(d.bentuk) ? d.bentuk : []).slice(0, kegiatan).map(function (b) { return pilih(BENTUK_KOK, b); });
  if (bentuk.length !== kegiatan || bentuk.some(function (b) { return !b; })) salah.push('Pilih bentuk kokurikuler untuk setiap kegiatan.');
  var kebiasaan = banyak(KEBIASAAN_7KAIH, d.kebiasaan), unggulan = teks_(d.unggulan).slice(0, 300);
  if (bentuk.indexOf(BENTUK_KOK[1]) >= 0 && !kebiasaan.length) salah.push('Gerakan 7 KAIH: pilih minimal satu kebiasaan yang dibiasakan.');
  if (bentuk.indexOf(BENTUK_KOK[2]) >= 0 && !unggulan) salah.push('Cara lainnya: tulis nilai, kekhasan, program unggulan sekolah, atau kebijakan pemerintah setempat yang diangkat.');
  var jenis = banyak(JENIS_AKTIVITAS_KOK, d.jenisAktivitas);
  if (!jenis.length) salah.push('Pilih minimal satu jenis aktivitas.');
  var po = d.porsi || {};
  var porsi = { memahami: Math.round(Number(po.memahami)), mengaplikasi: Math.round(Number(po.mengaplikasi)), merefleksi: Math.round(Number(po.merefleksi)) };
  if (['memahami', 'mengaplikasi', 'merefleksi'].some(function (k) { return !(porsi[k] >= 10 && porsi[k] <= 80); }) ||
      porsi.memahami + porsi.mengaplikasi + porsi.merefleksi !== 100) salah.push('Porsi memahami, mengaplikasi, dan merefleksi masing-masing 10–80% dan jumlahnya 100%.');
  var sub = [], ada = {};
  (Array.isArray(d.subdimensi) ? d.subdimensi : []).forEach(function (x) {
    var s = subdimensiBaku_(x);
    if (s && !ada[s]) { ada[s] = true; sub.push(s); }
  });
  if (!sub.length || sub.length > 3) salah.push('Pilih 1–3 subdimensi profil lulusan yang menjadi fokus (e-Rapor membatasi paling banyak 3).');
  var dasar = pilih(DASAR_DIMENSI_KOK, d.dasarDimensi);
  if (!dasar) salah.push('Pilih dasar penentuan dimensi: KOSP, Rapor Pendidikan, atau keduanya.');
  var konteks = {}, adaKonteks = false;
  KONTEKS_KOK.forEach(function (k) { konteks[k] = teks_((d.konteks || {})[k]).slice(0, 400); if (konteks[k]) adaKonteks = true; });
  if (!adaKonteks) salah.push('Isi keadaan sekolah, minimal lingkungan sekitar atau masalah nyata, agar kegiatan kontekstual.');
  if (salah.length) return { salah: salah };
  return { kelas: kelas, semester: sem, jp: jp, jpMinggu: jpMinggu, minggu: minggu, jumlahKegiatan: kegiatan, pola: pola,
    jpHari: pola === 'Blok' ? jpHari : 0, hariBlok: pola === 'Blok' ? hariBlok : 0,
    bentuk: bentuk, kebiasaan: kebiasaan, unggulan: unggulan, jenisAktivitas: jenis, porsi: porsi,
    mulai: normalisasiTanggal_(d.mulai) || '', subdimensi: sub, dasarDimensi: dasar, sumberData: teks_(d.sumberData).slice(0, 600),
    konteks: konteks, soalMapel: d.soalMapel === true, guru: teks_(d.guru).slice(0, 100) };
}

/* ---------- aksi ---------- */

function programInfo_(npsn) {
  var s = cariSekolah_('npsn', npsn), ss = bukaSekolah_(npsn), daftar = programSekolah_(ss);
  var resmi = narasiResmi_();
  return {
    ok: true, sekolah: { nama: s.nama, npsn: s.npsn, kabupaten: s.kabupaten },
    tahunAjaran: aturSekolah_(ss).tahunAjaran, semester: aturSekolah_(ss).semester,
    kuota: kuotaKok_(s), narahubung: pengaturanPusat_().narahubung, infoBayar: pengaturanPusat_().infoBayar,
    jpTahun: { 1: 216, 2: 216, 3: 252, 4: 252, 5: 252, 6: 224 }, jpMinggu: { 1: 6, 2: 6, 3: 7, 4: 7, 5: 7, 6: 7 },
    referensi: DIMENSI_PROFIL, resmi: resmi, frasaTujuan: FRASA_TUJUAN, temaKok: TEMA_KOKURIKULER, pola: POLA_KOK,
    bentuk: BENTUK_KOK, kebiasaan: KEBIASAAN_7KAIH, jenisAktivitas: JENIS_AKTIVITAS_KOK, dasarDimensi: DASAR_DIMENSI_KOK,
    program: Object.keys(daftar).map(function (id) { return ringkasProgram_(daftar[id]); })
      .sort(function (a, b) { return a.diubah < b.diubah ? 1 : -1; })
  };
}

/** Memulai program baru: memotong kuota sekali di sini. Memperbaiki dan mengunduh ulang tidak memotong kuota. */
function programMulai_(npsn, req) {
  var p = cekPersiapanKok_(req && req.persiapan);
  if (p.salah) return { ok: false, salah: p.salah, pesan: p.salah[0] };
  var ss = bukaSekolah_(npsn), ta = aturSekolah_(ss).tahunAjaran;
  var kuota = denganKunci_(function () {
    var s = cariSekolah_('npsn', npsn), k = kuotaKok_(s);
    if (!k.bisaBaru) return { tolak: pesanKuotaKok_(k) };
    if (!k.lisensiSampai) tulisKolom_(s.baris, 'Program Kokurikuler', k.terpakai + 1);
    return { k: kuotaKok_(cariSekolah_('npsn', npsn)) };
  });
  if (kuota.tolak) return { ok: false, kuotaHabis: true, pesan: kuota.tolak };
  var id = 'PK-' + Utilities.getUuid().replace(/-/g, '').slice(0, 10).toUpperCase();
  var judul = 'Kelas ' + p.kelas + ' Semester ' + p.semester;
  var data = { versi: 2, tahap: 0, persiapan: p };
  tulisProgram_(ss, id, { ta: ta, semester: p.semester, kelas: p.kelas, judul: judul, tahap: 0 }, data);
  catatSekolah_(ss, 'program kokurikuler baru', id + ' ' + judul);
  catatPusat_(npsn, 'program kokurikuler', id + ' ' + judul + (kuota.k.lisensiSampai ? ' (lisensi)' : ' (gratis ' + kuota.k.terpakai + '/' + kuota.k.gratis + ')'));
  return { ok: true, id: id, ta: ta, data: data, kuota: kuota.k, pesan: 'Program ' + judul + ' dimulai. Lanjutkan ke Tahap 1.' };
}

/*
 * Menyusun ulang program (misalnya program pola lama) dengan persiapan baru tanpa memotong kuota:
 * isi tahap 1–3 dikosongkan, ID dan tahun ajaran tetap.
 */
function programUlang_(npsn, req) {
  var p = cekPersiapanKok_(req && req.persiapan);
  if (p.salah) return { ok: false, salah: p.salah, pesan: p.salah[0] };
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var lama = programSekolah_(ss)[teks_(req && req.id)];
    if (!lama) return { ok: false, pesan: 'Program tidak ditemukan. Muat ulang halaman.' };
    var judul = 'Kelas ' + p.kelas + ' Semester ' + p.semester, data = { versi: 2, tahap: 0, persiapan: p };
    tulisProgram_(ss, lama.id, { ta: lama.ta, semester: p.semester, kelas: p.kelas, judul: judul, tahap: 0 }, data);
    catatSekolah_(ss, 'susun ulang program kokurikuler', lama.id + ' ' + judul);
    return { ok: true, id: lama.id, ta: lama.ta, data: data, pesan: 'Program disusun ulang dengan pola baru tanpa memotong kuota. Lanjutkan ke Tahap 1.' };
  });
}

function programBuka_(npsn, req) {
  var p = programSekolah_(bukaSekolah_(npsn))[teks_(req && req.id)];
  if (!p) return { ok: false, pesan: 'Program tidak ditemukan. Muat ulang halaman.' };
  var data = isiProgram_(p);
  if (!data) return { ok: false, pesan: 'Isi program rusak dan tidak bisa dibuka.' };
  return { ok: true, id: p.id, ta: p.ta, data: data, ringkas: ringkasProgram_(p) };
}

/** Menyimpan hasil tahap yang sudah dikoreksi guru. Persiapan (kelas, semester, JP) tidak bisa diubah setelah dimulai. */
function programSimpan_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var p = programSekolah_(ss)[teks_(req && req.id)];
    if (!p) return { ok: false, pesan: 'Program tidak ditemukan. Muat ulang halaman.' };
    var lama = isiProgram_(p) || {}, baru = req.data && typeof req.data === 'object' ? req.data : null;
    if (!baru) return { ok: false, pesan: 'Data program kosong.' };
    baru.persiapan = lama.persiapan;
    baru.tahap = Math.max(0, Math.min(4, Math.round(Number(baru.tahap) || 0)));
    var judul = teks_(req.judul).slice(0, 150) || p.judul;
    tulisProgram_(ss, p.id, { ta: p.ta, semester: p.semester, kelas: p.kelas, judul: judul, tahap: baru.tahap }, baru);
    return { ok: true, pesan: 'Tersimpan.' };
  });
}

function programHapus_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var id = teks_(req && req.id);
    if (!programSekolah_(ss)[id]) return { ok: false, pesan: 'Program tidak ditemukan.' };
    tulisTabel_(ss, 'Program Kokurikuler', bacaTabel_(ss, 'Program Kokurikuler').filter(function (r) { return teks_(r.ID) !== id; }));
    catatSekolah_(ss, 'hapus program kokurikuler', id);
    return { ok: true, pesan: 'Program dihapus. Kuota yang sudah terpakai tidak kembali.' };
  });
}

/**
 * Memakai rancangan Tahap 1 program untuk menu Kokurikuler kelas-semester program itu (tahun ajaran aktif, semua rombel
 * kelas itu): kegiatan ke sheet Kegiatan Kokurikuler dan subdimensinya ke sheet Kokurikuler, dalam satu kunci.
 * req = { id, mode: 'tambah' | 'ganti', rapikanSub: bool, cek: bool }.
 *  - tambah (bawaan): kegiatan program ditambahkan di belakang kegiatan lama; kegiatan lama bertema dan bernama sama diperbarui.
 *  - ganti: semua kegiatan lama kelas-semester itu diganti kegiatan program.
 *  - Subdimensi lama selalu dipertahankan. Bila gabungannya lebih dari MAKS_SUBDIMENSI, subdimensi lama yang belum berisi
 *    capaian dan tidak dipakai kegiatan mana pun boleh dilepas, tetapi hanya bila rapikanSub = true (sudah dikonfirmasi guru).
 *  - cek = true: hanya menghitung rencananya (tidak menulis), agar guru bisa mengonfirmasi dulu.
 * Hasil gagal yang bisa dipilih guru membawa penuh: 'kegiatan' atau 'subdimensi'.
 */
function pakaiProgramKok_(npsn, req) {
  req = req || {};
  var ss = bukaSekolah_(npsn), cekSaja = req.cek === true, mode = req.mode === 'ganti' ? 'ganti' : 'tambah';
  var kerja = function () {
    var p = programSekolah_(ss)[teks_(req.id)];
    if (!p) return { ok: false, pesan: 'Program tidak ditemukan. Muat ulang halaman.' };
    var data = isiProgram_(p) || {}, t1 = data.tahap1 && Array.isArray(data.tahap1.kegiatan) ? data.tahap1.kegiatan : [];
    if (!t1.length) return { ok: false, pesan: 'Selesaikan dan simpan Tahap 1 (rancangan kegiatan) dulu.' };
    var atur = aturSekolah_(ss), ta = atur.tahunAjaran, sem = p.semester, kelas = p.kelas;
    var rombel = daftarRombel_(ss, ta).filter(function (r) { return r.kelas === kelas; });
    if (!rombel.length) return { ok: false, pesan: 'Belum ada rombel kelas ' + kelas + ' di tahun ajaran aktif. Buat dulu di Data Sekolah & Siswa.' };
    cekKelasTerkunci_(ss, ta, sem, kelas);

    // kegiatan program → bentuk baku, diperiksa seperti simpanKegiatanKok_
    var salah = [], dariProgram = [];
    t1.forEach(function (g, i) {
      g = g && typeof g === 'object' ? g : {};
      var x = { tema: teks_(g.tema), nama: teks_(g.nama), tujuan: teks_(g.tujuan).replace(/\s+/g, ' '),
        subdimensi: (Array.isArray(g.subdimensi) ? g.subdimensi : []).map(subdimensiBaku_).filter(function (v, j, arr) { return v && arr.indexOf(v) === j; }) };
      var label = 'Kegiatan program ' + (i + 1) + ': ';
      if (!x.tema || !x.nama || !x.tujuan) salah.push(label + 'tema, nama, dan tujuan akhir wajib diisi di Tahap 1.');
      [['tema', 'tema'], ['nama', 'nama kegiatan'], ['tujuan', 'tujuan akhir']].forEach(function (f) {
        if (x[f[0]].length > PANJANG_KEGIATAN[f[0]]) salah.push(label + f[1] + ' terlalu panjang (maks. ' + PANJANG_KEGIATAN[f[0]] + ' karakter).');
      });
      dariProgram.push(x);
    });
    if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };

    var kunciKeg = function (g) { return g.tema.toLowerCase() + '|' + g.nama.toLowerCase(); };
    var lama = kegiatanKelas_(ss, ta, sem, kelas), akhir, diperbarui = [], ditambah = 0;
    if (mode === 'ganti') akhir = dariProgram.slice();
    else {
      akhir = lama.map(function (g) { return { tema: g.tema, nama: g.nama, tujuan: g.tujuan, subdimensi: g.subdimensi.slice() }; });
      dariProgram.forEach(function (x) {
        var i = akhir.map(kunciKeg).indexOf(kunciKeg(x));
        if (i >= 0) { akhir[i] = x; diperbarui.push(x.nama); } else { akhir.push(x); ditambah++; }
      });
    }
    if (akhir.length > MAKS_KEGIATAN) {
      return { ok: false, penuh: 'kegiatan', jumlahLama: lama.length, jumlahProgram: dariProgram.length, maks: MAKS_KEGIATAN,
        kegiatanLama: lama.map(function (g) { return g.nama; }),
        pesan: 'Kelas ' + kelas + ' semester ' + sem + ' sudah punya ' + lama.length + ' kegiatan. Ditambah ' + ditambah + ' kegiatan program menjadi ' +
          akhir.length + ', padahal paling banyak ' + MAKS_KEGIATAN + '.' };
    }

    // subdimensi: yang lama dipertahankan, subdimensi kegiatan ditambahkan di belakang
    var dimLama = dimensiKelas_(ss, ta, sem, kelas).map(function (d) { return d.subdimensi; });
    var dipakai = {}, subAkhir = dimLama.slice(), subBaru = [];
    akhir.forEach(function (g) { g.subdimensi.forEach(function (x) { dipakai[x] = true; if (subAkhir.indexOf(x) < 0) { subAkhir.push(x); subBaru.push(x); } }); });
    var dilepas = [];
    if (subAkhir.length > MAKS_SUBDIMENSI) {
      var terisi = subdimensiTerisi_(ss, ta, sem, kelas), lepasBoleh = dimLama.filter(function (x) { return !dipakai[x] && !terisi[x]; });
      var perlu = subAkhir.length - MAKS_SUBDIMENSI;
      if (lepasBoleh.length < perlu) {
        return { ok: false, penuh: 'subdimensi', bisaDirapikan: false, maks: MAKS_SUBDIMENSI,
          pesan: 'Subdimensi kelas ' + kelas + ' semester ' + sem + ' akan menjadi ' + subAkhir.length + ', padahal paling banyak ' + MAKS_SUBDIMENSI +
            '. Kurangi subdimensi di Tahap 1 program atau di menu Kokurikuler (subdimensi yang sudah berisi capaian tidak bisa dilepas).' };
      }
      dilepas = lepasBoleh.slice(lepasBoleh.length - perlu); // lepas dari yang paling belakang
      if (!req.rapikanSub) {
        return { ok: false, penuh: 'subdimensi', bisaDirapikan: true, dilepas: dilepas, maks: MAKS_SUBDIMENSI,
          pesan: 'Subdimensi kelas ' + kelas + ' semester ' + sem + ' akan menjadi ' + subAkhir.length + ' (maks. ' + MAKS_SUBDIMENSI + '). ' +
            'Agar muat, subdimensi lama yang belum dipakai kegiatan dan belum berisi capaian perlu dilepas: ' + dilepas.join(', ') + '.' };
      }
      subAkhir = subAkhir.filter(function (x) { return dilepas.indexOf(x) < 0; });
    }

    var rencana = { mode: mode, kelas: kelas, semester: sem, tahunAjaran: ta, programTa: p.ta, jumlahLama: lama.length, ditambah: mode === 'ganti' ? dariProgram.length : ditambah,
      diperbarui: diperbarui, jumlahKegiatan: akhir.length, subBaru: subBaru, dilepas: dilepas, jumlahSub: subAkhir.length };
    if (cekSaja) return { ok: true, cek: true, rencana: rencana };

    tulisTabel_(ss, 'Kokurikuler', bacaTabel_(ss, 'Kokurikuler').filter(function (r) {
      return !(teks_(r['Tahun Ajaran']) === ta && Number(r.Semester) === sem && Number(r.Kelas) === kelas);
    }).concat(subAkhir.map(function (x, i) {
      return { 'Tahun Ajaran': ta, Semester: sem, Kelas: kelas, No: i + 1, Dimensi: dimensiDari_(x), Subdimensi: x };
    })));
    pastikanSheet_(ss, 'Kegiatan Kokurikuler');
    tulisTabel_(ss, 'Kegiatan Kokurikuler', bacaTabel_(ss, 'Kegiatan Kokurikuler').filter(function (r) {
      return !(teks_(r['Tahun Ajaran']) === ta && Number(r.Semester) === sem && Number(r.Kelas) === kelas);
    }).concat(akhir.map(function (g, i) {
      return { 'Tahun Ajaran': ta, Semester: sem, Kelas: kelas, No: i + 1, Tema: g.tema, 'Nama Kegiatan': g.nama, 'Tujuan Akhir': g.tujuan, Subdimensi: g.subdimensi.join(';') };
    })));
    catatSekolah_(ss, 'pakai program kokurikuler', p.id + ' → kelas ' + kelas + ' smt ' + sem + ' (' + mode + '): ' + akhir.length + ' kegiatan, ' + subAkhir.length + ' subdimensi');
    return { ok: true, rencana: rencana,
      pesan: 'Menu Kokurikuler kelas ' + kelas + ' semester ' + sem + ' sudah terisi: ' + akhir.length + ' kegiatan dan ' + subAkhir.length + ' subdimensi' +
        (dilepas.length ? ' (dilepas: ' + dilepas.join(', ') + ')' : '') + '. Capaian murid diisi di menu Kokurikuler.' };
  };
  return cekSaja ? kerja() : denganKunci_(kerja);
}

/** Mengaktifkan Lisensi Sekolah dengan kode dari pengembang. Kode hanya berlaku untuk satu sekolah. */
function aktivasiKok_(npsn, req) {
  var kode = teks_(req && req.kode).toUpperCase().replace(/\s+/g, '');
  if (!/^KOK-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(kode)) return { ok: false, pesan: 'Format kode aktivasi: KOK-XXXX-XXXX.' };
  return denganKunci_(function () {
    var sh = sheetKodeKok_(), rows = sh.getDataRange().getValues(), s = cariSekolah_('npsn', npsn);
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][0]).trim().toUpperCase() !== kode) continue;
      var status = String(rows[i][1]).trim().toLowerCase();
      if (status === 'terpakai') {
        return String(rows[i][2]).trim() === npsn
          ? { ok: true, kuota: kuotaKok_(s), pesan: 'Kode ini sudah aktif untuk sekolah Anda.' }
          : { ok: false, pesan: 'Kode ini sudah dipakai sekolah lain.' };
      }
      if (status !== 'tersedia') return { ok: false, pesan: 'Kode ini tidak aktif. Hubungi ' + pengaturanPusat_().narahubung + '.' };
      // perpanjangan: masa baru dihitung dari akhir lisensi yang masih berjalan
      var awal = lisensiKok_(npsn) || hariIni_(), sampai = tambahHari_(awal, aturKokPusat_().masaHari);
      sh.getRange(i + 1, 2, 1, 6).setValues([['terpakai', npsn, s.nama, rows[i][4], new Date(), sampai]]);
      catatPusat_(npsn, 'aktivasi kokurikuler', kode + ' sampai ' + sampai);
      return { ok: true, kuota: kuotaKok_(s), pesan: 'Lisensi Sekolah aktif sampai ' + sampai + ' untuk semua guru di ' + s.nama + '. Terima kasih atas dukungannya.' };
    }
    return { ok: false, pesan: 'Kode aktivasi tidak ditemukan. Periksa ejaannya.' };
  });
}

/** Membuat kode aktivasi baru (dijalankan pengembang dari menu spreadsheet Pusat). */
function buatKodeKokurikuler(jumlah, catatan) {
  var sh = sheetKodeKok_(), hasil = [], n = Math.max(1, Math.min(50, Number(jumlah) || 1));
  var huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var acak = function () { var t = ''; for (var i = 0; i < 4; i++) t += huruf.charAt(Math.floor(Math.random() * huruf.length)); return t; };
  for (var i = 0; i < n; i++) {
    var kode = 'KOK-' + acak() + '-' + acak();
    // tanggal pasti ditulis saat sekolah mengaktifkan kode (masa berlaku dihitung sejak hari itu)
    sh.appendRow([kode, 'tersedia', '', '', new Date(), '', aturKokPusat_().masaHari + ' hari sejak diaktifkan', catatan || '']);
    hasil.push(kode);
  }
  return hasil;
}

/** Menu di spreadsheet Pusat: pengembang membuat kode aktivasi dengan sekali klik. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Rapor Digital')
    .addItem('Buat kode aktivasi Program Kokurikuler', 'menuBuatKodeKok')
    .addSeparator()
    .addItem('Kirim ulang tautan aktivasi (termasuk yang kedaluwarsa)', 'menuKirimUlangAktivasi')
    .addItem('Ganti email sekolah yang belum aktif', 'menuGantiEmailSekolah')
    .addItem('Ganti email sekolah yang sudah aktif', 'menuGantiEmailAktif')
    .addItem('Aktifkan sekolah tanpa email (sudah dicek lewat WA)', 'menuAktifkanManual')
    .addItem('Atur ulang kata sandi sekolah (sudah dicek lewat WA)', 'menuAturUlangSandi')
    .addToUi();
}

function menuBuatKodeKok() {
  var ui = SpreadsheetApp.getUi();
  var jawab = ui.prompt('Kode aktivasi Program Kokurikuler', 'Catatan (misalnya nama sekolah atau nomor WA pemesan):', ui.ButtonSet.OK_CANCEL);
  if (jawab.getSelectedButton() !== ui.Button.OK) return;
  var kode = buatKodeKokurikuler(1, jawab.getResponseText())[0];
  ui.alert('Kode aktivasi baru', kode + '\n\nKirimkan kode ini ke sekolah. Kode berlaku untuk satu sekolah, ' + aturKokPusat_().masaHari +
    ' hari sejak diaktifkan di aplikasi.', ui.ButtonSet.OK);
}

/** Berkas Word (base64) → Google Docs di folder "Program Kokurikuler", dibagikan (hanya lihat) ke email akun sekolah itu saja. */
function programDocs_(npsn, req) {
  var p = programSekolah_(bukaSekolah_(npsn))[teks_(req && req.id)];
  if (!p) return { ok: false, pesan: 'Program tidak ditemukan.' };
  var b64 = String(req.berkas || '');
  if (!b64 || b64.length > 8000000) return { ok: false, pesan: 'Berkas dokumen kosong atau terlalu besar.' };
  var s = cariSekolah_('npsn', npsn);
  var nama = ('Program Kokurikuler ' + p.judul + ' - ' + s.nama + ' (' + p.ta + ')').replace(/[\\/:*?"<>|]/g, '-').slice(0, 180);
  var folder = folderBagian_('Folder Program Kokurikuler', 'Program Kokurikuler');
  var batas = 'batas' + Utilities.getUuid().replace(/-/g, '');
  var meta = JSON.stringify({ name: nama, mimeType: 'application/vnd.google-apps.document', parents: [folder.getId()] });
  var badan = '--' + batas + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + batas +
    '\r\nContent-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document\r\nContent-Transfer-Encoding: base64\r\n\r\n' +
    b64 + '\r\n--' + batas + '--';
  var res = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', {
    method: 'post', contentType: 'multipart/related; boundary=' + batas, payload: badan,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) {
    catatPusat_(npsn, 'galat', 'programDocs: ' + res.getResponseCode() + ' ' + String(res.getContentText()).slice(0, 200));
    return { ok: false, pesan: 'Google Docs gagal dibuat. Berkas Word tetap bisa diunduh; coba lagi nanti.' };
  }
  var id = JSON.parse(res.getContentText()).id, berkas = DriveApp.getFileById(id);
  // Tidak memakai "siapa saja yang memiliki link": hanya email akun sekolah yang diberi akses lihat.
  try {
    berkas.addViewer(s.email);
  } catch (e) {
    berkas.setTrashed(true); // tidak bisa dibagikan ke email sekolah: dokumen tidak ditinggalkan tanpa pemilik akses
    catatPusat_(npsn, 'galat', 'programDocs berbagi: ' + e.message);
    return { ok: false, pesan: 'Google Docs tidak bisa dibagikan ke email sekolah (' + s.email + '), mungkin email itu belum berupa akun Google. ' +
      'Silakan pakai tombol Unduh Word.' };
  }
  catatPusat_(npsn, 'program kokurikuler docs', p.id);
  return { ok: true, url: 'https://docs.google.com/document/d/' + id + '/edit',
    pesan: 'Google Docs siap dan hanya dibagikan ke email sekolah ' + s.email + '. Buka dengan akun Google sekolah itu, lalu pilih File → Buat salinan agar bisa diedit di Drive Anda.' };
}


/* ===== WaliKelas.gs ===== */
/**
 * Aplikasi Rapor SD — isian wali kelas per rombel: ekstrakurikuler, ketidakhadiran, catatan wali kelas, dan kenaikan.
 *
 * Ekstrakurikuler: sekolah menyusun daftar kegiatan (Pengaturan "Ekstrakurikuler Ditawarkan"); siswa boleh mengikuti
 *   sebanyak apa pun dari daftar itu (tiap kegiatan sekali), masing-masing dengan predikat dan keterangan. Keterangan yang dikosongkan dibuat
 *   otomatis dari predikat saat dibaca (tidak disimpan), sehingga mengubah predikat langsung mengubah kalimatnya.
 * Presensi & Catatan: satu baris per siswa per semester. Kolom Tanggapan Orang Tua tidak disentuh.
 * Kenaikan: satu baris per siswa per tahun ajaran; hanya tampil di rapor semester 2 (keteranganKenaikan_).
 */

/* Batas pengaman daftar kegiatan sekolah (bukan batas per siswa). */
var MAKS_EKSKUL_SEKOLAH = 50;
var PREDIKAT_EKSKUL = ['Sangat Baik', 'Baik', 'Cukup', 'Kurang'];
var MAKS_HARI = 200;
var MAKS_CATATAN = 500;
var KUNCI_EKSKUL = 'Ekstrakurikuler Ditawarkan';

/* ---------- aturan ---------- */

function predikatEkskul_(v) {
  var t = teks_(v).toLowerCase();
  if (!t) return '';
  for (var i = 0; i < PREDIKAT_EKSKUL.length; i++) {
    var p = PREDIKAT_EKSKUL[i];
    if (t === p.toLowerCase() || t === p.split(' ').map(function (x) { return x.charAt(0); }).join('').toLowerCase()) return p;
  }
  return null;
}

/** Keterangan bawaan bila guru tidak menulis sendiri: "Sangat baik dalam mengikuti kegiatan Pramuka." */
function keteranganEkskul_(kegiatan, predikat) {
  return predikat ? hurufBesarAwal_(predikat.toLowerCase()) + ' dalam mengikuti kegiatan ' + kegiatan + '.' : '';
}

/** Daftar kegiatan sekolah: nama unik (tanpa beda huruf besar/kecil), tanpa titik koma. */
function cekDaftarEkskul_(daftar) {
  var hasil = [], salah = [], ada = {};
  (Array.isArray(daftar) ? daftar : []).forEach(function (x) {
    var n = teks_(x);
    if (!n) return;
    if (n.indexOf(';') >= 0) { salah.push('"' + n + '": nama kegiatan tidak boleh memakai titik koma.'); return; }
    if (n.length > 60) { salah.push('"' + n.slice(0, 30) + '…": nama kegiatan terlalu panjang (maks. 60 karakter).'); return; }
    if (ada[n.toLowerCase()]) { salah.push('"' + n + '" tertulis lebih dari sekali.'); return; }
    ada[n.toLowerCase()] = true;
    hasil.push(n);
  });
  if (hasil.length > MAKS_EKSKUL_SEKOLAH) salah.push('Paling banyak ' + MAKS_EKSKUL_SEKOLAH + ' kegiatan ekstrakurikuler.');
  return { daftar: hasil, salah: salah };
}

/** Jumlah hari: '' → '' (belum diisi), selain itu bilangan bulat 0–MAKS_HARI; null bila tidak sah. */
function jumlahHari_(v) {
  var t = teks_(v);
  if (t === '' || t === '-') return '';
  if (!/^\d+$/.test(t) || Number(t) > MAKS_HARI) return null;
  return Number(t);
}

function keputusanNaik_(v) {
  var t = teks_(v).toLowerCase();
  if (!t) return '';
  if (['naik', 'lulus', 'ya'].indexOf(t) >= 0) return 'naik';
  if (['tinggal', 'tidak naik', 'tidak lulus', 'tidak'].indexOf(t) >= 0) return 'tinggal';
  return null;
}

/* ---------- baca ---------- */

function ekskulSekolah_(ss) {
  return teks_(bacaKunciNilai_(ss, 'Pengaturan')[KUNCI_EKSKUL]).split(';').map(teks_).filter(String);
}

function konteksWali_(ss, req) {
  var atur = aturSekolah_(ss), ta = atur.tahunAjaran;
  var sem = Number(req.semester) === 1 || Number(req.semester) === 2 ? Number(req.semester) : atur.semester;
  var rombel = daftarRombel_(ss, ta).filter(function (r) { return r.id === teks_(req.rombel); })[0];
  if (!rombel) return { galat: 'Rombel tidak ditemukan. Muat ulang halaman.' };
  var siswa = siswaUrut_(ss, ta, rombel.id);
  var kenal = {};
  siswa.forEach(function (s) { kenal[s.id] = s; });
  return { ta: ta, sem: sem, rombel: rombel, siswa: siswa, kenal: kenal };
}

function milikLayar_(k, r, perSemester) {
  return k.kenal[teks_(r['ID Siswa'])] && teks_(r['Tahun Ajaran']) === k.ta && (!perSemester || Number(r.Semester) === k.sem);
}

/* 17 Des 2026 (pemilik): siswa yang memang tidak mengikuti ekstrakurikuler ditandai dengan baris penanda ini di sheet
   Ekstrakurikuler. Penanda tidak tercetak di rapor dan tidak dihitung sebagai kekurangan. */
var TANPA_EKSKUL = 'Tidak mengikuti ekstrakurikuler';

function bentukWali_(ss, k) {
  var ekskul = {}, presensi = {}, kenaikan = {}, tanpa = {};
  k.siswa.forEach(function (s) { ekskul[s.id] = []; presensi[s.id] = { sakit: '', izin: '', alpa: '', catatan: '' }; kenaikan[s.id] = ''; });
  bacaTabel_(ss, 'Ekstrakurikuler').forEach(function (r) {
    if (!milikLayar_(k, r, true) || !teks_(r.Kegiatan)) return;
    if (teks_(r.Kegiatan) === TANPA_EKSKUL) { tanpa[teks_(r['ID Siswa'])] = true; return; }
    var p = predikatEkskul_(r.Predikat) || '';
    ekskul[teks_(r['ID Siswa'])].push({ kegiatan: teks_(r.Kegiatan), predikat: p, keterangan: teks_(r.Keterangan),
      otomatis: keteranganEkskul_(teks_(r.Kegiatan), p) });
  });
  bacaTabel_(ss, 'Presensi & Catatan').forEach(function (r) {
    if (!milikLayar_(k, r, true)) return;
    presensi[teks_(r['ID Siswa'])] = { sakit: r.Sakit, izin: r.Izin, alpa: r['Tanpa Keterangan'], catatan: teks_(r['Catatan Wali Kelas']) };
  });
  bacaTabel_(ss, 'Kenaikan').forEach(function (r) {
    if (milikLayar_(k, r, false)) kenaikan[teks_(r['ID Siswa'])] = keputusanNaik_(r.Keputusan) || '';
  });
  var ket = {};
  k.siswa.forEach(function (s) {
    var p = [];
    if (!ekskul[s.id].length && !tanpa[s.id]) p.push('Ekstrakurikuler belum diisi.');
    var pr = presensi[s.id];
    if (pr.sakit === '' || pr.izin === '' || pr.alpa === '') p.push('Ketidakhadiran belum lengkap.');
    if (!pr.catatan) p.push('Catatan wali kelas belum diisi.');
    var naik = keteranganKenaikan_(k.rombel.kelas, k.sem, kenaikan[s.id]);
    p = p.concat(naik.peringatan);
    ket[s.id] = { peringatan: p, kenaikan: naik.teks };
  });
  return {
    ok: true, tahunAjaran: k.ta, semester: k.sem, rombel: k.rombel, maksEkskulSekolah: MAKS_EKSKUL_SEKOLAH, predikat: PREDIKAT_EKSKUL,
    ekskulSekolah: ekskulSekolah_(ss),
    siswa: k.siswa.map(function (s) { return { id: s.id, no: s.no, nama: s.nama }; }),
    ekskul: ekskul, tanpaEkskul: tanpa, presensi: presensi, kenaikan: kenaikan, cek: ket
  };
}

/* ---------- aksi ---------- */

function waliRombel_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  var k = konteksWali_(ss, req || {});
  if (k.galat) return { ok: false, pesan: k.galat };
  var layar = bentukWali_(ss, k);
  layar.terkunci = infoKunci_(ss, k.ta, k.sem, k.rombel.id);
  return layar;
}

/** Mengganti daftar kegiatan ekstrakurikuler sekolah. Kegiatan yang sudah diikuti siswa tahun ini tidak bisa dihapus. */
function simpanEkskulSekolah_(npsn, daftar) {
  var cek = cekDaftarEkskul_(daftar);
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var ta = aturSekolah_(ss).tahunAjaran, baru = {}, pakai = {};
    cek.daftar.forEach(function (n) { baru[n.toLowerCase()] = true; });
    bacaTabel_(ss, 'Ekstrakurikuler').forEach(function (r) {
      if (teks_(r['Tahun Ajaran']) === ta && teks_(r.Kegiatan) && teks_(r.Kegiatan) !== TANPA_EKSKUL) pakai[teks_(r.Kegiatan)] = (pakai[teks_(r.Kegiatan)] || 0) + 1;
    });
    Object.keys(pakai).forEach(function (n) {
      if (!baru[n.toLowerCase()]) cek.salah.push(n + ' sudah diisi untuk ' + pakai[n] + ' data siswa tahun ini, jadi tidak bisa dihapus.');
    });
    if (cek.salah.length) return { ok: false, salah: cek.salah, pesan: cek.salah[0] };
    aturPengaturan_(ss, KUNCI_EKSKUL, cek.daftar.join('; '), 'Kegiatan ekstrakurikuler sekolah, dipisah titik koma.');
    catatSekolah_(ss, 'ubah daftar ekstrakurikuler', cek.daftar.join('; '));
    return { ok: true, ekskulSekolah: cek.daftar, pesan: cek.daftar.length + ' kegiatan ekstrakurikuler tersimpan.' };
  });
}

/**
 * req.ekskul = { idSiswa: [{ kegiatan, predikat, keterangan }] }. Baris tanpa kegiatan diabaikan.
 * Semua isian diperiksa dulu; satu salah → tidak ada yang tersimpan.
 */
function simpanEkskul_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var k = konteksWali_(ss, req || {});
    if (k.galat) return { ok: false, pesan: k.galat };
    cekTerkunci_(ss, k.ta, k.sem, k.rombel);
    var isian = req.ekskul && typeof req.ekskul === 'object' ? req.ekskul : {};
    var tawar = {}, salah = [], baru = [];
    // req.tanpaEkskul = [idSiswa] yang memang tidak mengikuti ekskul. Halaman lama tidak mengirimnya: penanda lama dipertahankan.
    var tanpa = {}, kirimTanpa = Array.isArray(req.tanpaEkskul);
    if (kirimTanpa) req.tanpaEkskul.forEach(function (id) { tanpa[teks_(id)] = true; });
    else bacaTabel_(ss, 'Ekstrakurikuler').forEach(function (r) { if (milikLayar_(k, r, true) && teks_(r.Kegiatan) === TANPA_EKSKUL) tanpa[teks_(r['ID Siswa'])] = true; });
    ekskulSekolah_(ss).forEach(function (n) { tawar[n.toLowerCase()] = n; });
    Object.keys(isian).forEach(function (id) { if (!k.kenal[id]) salah.push('Ada siswa yang tidak terdaftar di rombel ini. Muat ulang halaman.'); });
    k.siswa.forEach(function (s) {
      var daftar = (Array.isArray(isian[s.id]) ? isian[s.id] : []).filter(function (e) { return e && teks_(e.kegiatan); });
      var ada = {}, awal = s.no + '. ' + s.nama + ' — ';
      if (tanpa[s.id]) {
        if (daftar.length && kirimTanpa) salah.push(awal + 'ditandai tidak mengikuti ekstrakurikuler, tetapi ada kegiatan yang diisi. Pilih salah satu.');
        else if (!daftar.length) baru.push({ 'Tahun Ajaran': k.ta, Semester: k.sem, 'ID Siswa': s.id, Kegiatan: TANPA_EKSKUL, Predikat: '', Keterangan: '' });
      }
      daftar.forEach(function (e) {
        var keg = tawar[teks_(e.kegiatan).toLowerCase()], pred = predikatEkskul_(e.predikat), ket = teks_(e.keterangan);
        if (!keg) { salah.push(awal + '"' + teks_(e.kegiatan) + '" tidak ada di daftar ekstrakurikuler sekolah.'); return; }
        if (ada[keg]) { salah.push(awal + keg + ' tertulis lebih dari sekali.'); return; }
        ada[keg] = true;
        if (pred === null) { salah.push(awal + keg + ': predikat harus ' + PREDIKAT_EKSKUL.join(', ') + '.'); return; }
        if (!pred && !ket) { salah.push(awal + keg + ': isi predikat atau keterangan.'); return; }
        if (ket.length > 300) { salah.push(awal + keg + ': keterangan terlalu panjang (maks. 300 karakter).'); return; }
        baru.push({ 'Tahun Ajaran': k.ta, Semester: k.sem, 'ID Siswa': s.id, Kegiatan: keg, Predikat: pred, Keterangan: ket });
      });
    });
    if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };
    tulisTabel_(ss, 'Ekstrakurikuler', gantiDiTempat_(bacaTabel_(ss, 'Ekstrakurikuler'), function (r) { return milikLayar_(k, r, true); },
      function (r) { return teks_(r['ID Siswa']) + '|' + teks_(r.Kegiatan).toLowerCase(); }, baru));
    catatSekolah_(ss, 'simpan ekstrakurikuler', k.rombel.nama + ' smt ' + k.sem + ': ' + baru.filter(function (b) { return b.Kegiatan !== TANPA_EKSKUL; }).length + ' kegiatan');
    var layar = bentukWali_(ss, k);
    var belum = k.siswa.filter(function (s) { return !layar.ekskul[s.id].length && !layar.tanpaEkskul[s.id]; }).length;
    var nTanpa = Object.keys(layar.tanpaEkskul).length;
    layar.pesan = 'Ekstrakurikuler ' + labelRombel_(k.rombel) + ' tersimpan.' + (nTanpa ? ' ' + nTanpa + ' siswa ditandai tidak mengikuti ekstrakurikuler.' : '') +
      (belum ? ' ' + belum + ' siswa belum punya ekstrakurikuler.' : '');
    return layar;
  });
}

/** req.presensi = { idSiswa: { sakit, izin, alpa, catatan } }. Kosong = belum diisi. */
function simpanPresensi_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var k = konteksWali_(ss, req || {});
    if (k.galat) return { ok: false, pesan: k.galat };
    cekTerkunci_(ss, k.ta, k.sem, k.rombel);
    var isian = req.presensi && typeof req.presensi === 'object' ? req.presensi : {};
    var salah = [], baru = {};
    Object.keys(isian).forEach(function (id) { if (!k.kenal[id]) salah.push('Ada siswa yang tidak terdaftar di rombel ini. Muat ulang halaman.'); });
    k.siswa.forEach(function (s) {
      var p = isian[s.id] && typeof isian[s.id] === 'object' ? isian[s.id] : {}, b = {};
      [['sakit', 'Sakit'], ['izin', 'Izin'], ['alpa', 'Tanpa keterangan']].forEach(function (x) {
        var h = jumlahHari_(p[x[0]]);
        if (h === null) salah.push(s.no + '. ' + s.nama + ' — ' + x[1] + ': isi bilangan bulat 0–' + MAKS_HARI + '.');
        b[x[0]] = h;
      });
      b.catatan = teks_(p.catatan);
      if (b.catatan.length > MAKS_CATATAN) salah.push(s.no + '. ' + s.nama + ' — catatan terlalu panjang (maks. ' + MAKS_CATATAN + ' karakter).');
      baru[s.id] = b;
    });
    if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };
    var lama = {}, semua = bacaTabel_(ss, 'Presensi & Catatan'), ganti = [];
    semua.forEach(function (r) { if (milikLayar_(k, r, true)) lama[teks_(r['ID Siswa'])] = r; });
    k.siswa.forEach(function (s) {
      var b = baru[s.id], tanggapan = lama[s.id] ? lama[s.id]['Tanggapan Orang Tua'] : '';
      if (b.sakit === '' && b.izin === '' && b.alpa === '' && !b.catatan && !teks_(tanggapan)) return;
      ganti.push({ 'Tahun Ajaran': k.ta, Semester: k.sem, 'ID Siswa': s.id, Sakit: b.sakit, Izin: b.izin, 'Tanpa Keterangan': b.alpa,
        'Catatan Wali Kelas': b.catatan, 'Tanggapan Orang Tua': tanggapan });
    });
    tulisTabel_(ss, 'Presensi & Catatan', gantiDiTempat_(semua, function (r) { return milikLayar_(k, r, true); },
      function (r) { return teks_(r['ID Siswa']); }, ganti));
    catatSekolah_(ss, 'simpan presensi & catatan', k.rombel.nama + ' smt ' + k.sem);
    var layar = bentukWali_(ss, k);
    layar.pesan = 'Ketidakhadiran dan catatan ' + labelRombel_(k.rombel) + ' tersimpan.';
    return layar;
  });
}

/** req.kenaikan = { idSiswa: 'naik' | 'tinggal' | '' }. Berlaku untuk tahun ajaran ini (rapor semester 2). */
function simpanKenaikan_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var k = konteksWali_(ss, req || {});
    if (k.galat) return { ok: false, pesan: k.galat };
    cekTerkunci_(ss, k.ta, 2, k.rombel); // keputusan kenaikan hanya tampil di rapor semester 2
    var isian = req.kenaikan && typeof req.kenaikan === 'object' ? req.kenaikan : {};
    var salah = [], baru = {};
    Object.keys(isian).forEach(function (id) { if (!k.kenal[id]) salah.push('Ada siswa yang tidak terdaftar di rombel ini. Muat ulang halaman.'); });
    k.siswa.forEach(function (s) {
      var v = keputusanNaik_(isian[s.id]);
      if (v === null) salah.push(s.no + '. ' + s.nama + ' — keputusan tidak dikenal.');
      else baru[s.id] = v;
    });
    if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };
    var lulus = k.rombel.kelas === 6, ganti = [];
    k.siswa.forEach(function (s) {
      if (baru[s.id]) ganti.push({ 'Tahun Ajaran': k.ta, 'ID Siswa': s.id, Keputusan: baru[s.id] === 'naik' ? (lulus ? 'Lulus' : 'Naik') : (lulus ? 'Tidak Lulus' : 'Tinggal') });
    });
    tulisTabel_(ss, 'Kenaikan', gantiDiTempat_(bacaTabel_(ss, 'Kenaikan'), function (r) { return milikLayar_(k, r, false); },
      function (r) { return teks_(r['ID Siswa']); }, ganti));
    catatSekolah_(ss, 'simpan kenaikan', k.rombel.nama);
    var layar = bentukWali_(ss, k);
    layar.pesan = 'Keputusan ' + (lulus ? 'kelulusan' : 'kenaikan kelas') + ' ' + labelRombel_(k.rombel) + ' tersimpan.';
    return layar;
  });
}


/* ===== Rapor.gs ===== */
/**
 * Aplikasi Rapor SD — rekap satu rombel: kelengkapan, leger, dan isi rapor tiap siswa.
 *
 * Semua dihitung ulang dari data mentah (angka nilai, capaian, isian wali kelas) dengan fungsi yang sama
 * dengan layar input, jadi yang dicetak selalu sama dengan yang dilihat guru.
 * Rapor dicetak dari peramban (Cetak / Simpan sebagai PDF), sehingga sekolah tidak perlu akses ke Drive pengelola.
 */

var NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var KUNCI_PROFIL_RAPOR = ['Kepala Sekolah', 'Tempat Pembagian Rapor', 'Tanggal Pembagian Rapor', 'Alamat'];

/** "2026-06-20" → "20 Juni 2026"; tanggal tidak sah → ''. */
function tanggalPanjang_(v) {
  var t = normalisasiTanggal_(v);
  if (!t) return '';
  var p = t.split('-');
  return Number(p[2]) + ' ' + NAMA_BULAN[Number(p[1]) - 1] + ' ' + p[0];
}

/** Nama mapel agama di rapor sesuai agama siswa. */
function namaMapelAgama_(agama) {
  if (!agama) return 'Pendidikan Agama dan Budi Pekerti';
  if (/^Kepercayaan/.test(agama)) return 'Pendidikan Kepercayaan terhadap Tuhan YME dan Budi Pekerti';
  return 'Pendidikan Agama ' + (EJAAN_AGAMA_ERAPOR[agama] || agama) + ' dan Budi Pekerti';
}

/** Isian hitungNilaiMapel_ untuk satu siswa dari indeks nilai: tp = daftar TP, awalSas = '' atau 'Seni Musik|'. */
function isianSiswa_(nilaiSiswa, tp, awalSas) {
  var n = nilaiSiswa || {};
  return {
    tp: tp.map(function (t) { return { kode: t.kode, materi: t.materi || t.tp, nilai: n['TP|' + t.kode], kktp: t.kktp }; }),
    akhir: KODE_SAS.map(function (x) { return n['SAS|' + awalSas + x]; })
  };
}

/** Nilai satu mapel untuk satu siswa, sudah memperhitungkan agama/seni pilihannya. */
function nilaiMapelSiswa_(m, s, nilaiSiswa, tpPer, aturan) {
  var atur = { bobot: aturan.bobot, kktp: aturan.kktp, deskripsi: aturan.deskripsi, panggilan: s.panggilan };
  var tpOf = function (v) { return tpPer[m.kode + '|' + v] || []; };
  var h, nama = m.nama;
  if (m.jenis === 'seni') {
    var bagian = s.seni.map(function (v) { return { nama: v, isian: isianSiswa_(nilaiSiswa, tpOf(v), v + '|') }; });
    h = hitungNilaiGabungan_(bagian, atur);
    s.seni.forEach(function (v) { if (!tpOf(v).length) h.peringatan.push(v + ': TP belum disusun.'); });
  } else {
    var varian = m.jenis === 'agama' ? s.agama : '';
    if (m.jenis === 'agama') nama = namaMapelAgama_(s.agama);
    if (m.jenis === 'agama' && !s.agama) {
      h = hitungNilaiMapel_({ tp: [], akhir: [] }, atur);
      h.peringatan = ['Agama siswa belum diisi.'];
    } else {
      h = hitungNilaiMapel_(isianSiswa_(nilaiSiswa, tpOf(varian), varian ? varian + '|' : ''), atur);
      if (!tpOf(varian).length) h.peringatan.unshift('TP belum disusun.');
    }
  }
  // TP tertinggi/terendah lengkap dengan isi TP-nya, untuk dipilih guru di e-Rapor (seni: satu per seni).
  var isiTp = function (t, seni) {
    var cari = (tpOf(seni || (m.jenis === 'agama' ? s.agama : '')) || []).filter(function (x) { return x.kode === t.kode; })[0];
    return { kode: t.kode, tp: cari ? cari.tp : '', nilai: t.nilai, seni: seni || '' };
  };
  var tinggi = [], rendah = [];
  (h.rincian || [{ nama: '', hasil: h }]).forEach(function (r) {
    if (r.hasil.tertinggi) tinggi.push(isiTp(r.hasil.tertinggi, r.nama));
    if (r.hasil.terendah) rendah.push(isiTp(r.hasil.terendah, r.nama));
  });
  return {
    rSama: rSamaMapel_(m, s, nilaiSiswa, h, tinggi, rendah, tpOf, isiTp),
    kode: m.kode, nama: nama, jenis: m.jenis, nilai: h.nilai, predikat: h.predikat, lengkap: h.lengkap && !h.salah.length,
    deskripsi: [h.deskripsiTinggi, h.deskripsiRendah].filter(String), peringatan: h.peringatan.concat(h.salah),
    deskripsiTinggi: h.deskripsiTinggi, deskripsiRendah: h.deskripsiRendah, tpTinggi: tinggi, tpRendah: rendah
  };
}

/**
 * 16 Des 2026 (DND 70.61): tanda R pengganti bila server tidak punya TP terendah (semua TP bernilai sama / satu TP).
 * Persis aturan halaman (lengkapiRSama + tandaTR, 70.40): hanya bila ada TP tertinggi, belum ada TP terendah,
 * nilai < 100, dan seni hanya bila satu seni; R = TP terendah pertama bila lebih rendah, bila sama semua = TP terakhir
 * yang bernilai; tidak dipakai bila sama dengan TP tertinggi. Dikirim sebagai rSama (null = tidak ada) agar halaman
 * tidak perlu meminta nilai per mapel lagi. tpRendah sendiri TIDAK diubah (fitur lain tetap sama).
 */
function rSamaMapel_(m, s, nilaiSiswa, h, tinggi, rendah, tpOf, isiTp) {
  if (!tinggi.length || rendah.length || !(h.nilai < 100)) return null;
  if (m.jenis === 'seni' && tinggi.length !== 1) return null;
  var varian = m.jenis === 'agama' ? String(s.agama || '') : m.jenis === 'seni' ? String(tinggi[0].seni || '') : '';
  if (m.jenis === 'agama' && !varian) return null;
  var n = nilaiSiswa || {};
  var angka = function (v) { var t = String(v === null || v === undefined ? '' : v).trim().replace(',', '.'); return t === '' || isNaN(Number(t)) ? null : Number(t); };
  var ada = tpOf(varian).map(function (t) { return { kode: t.kode, v: angka(n['TP|' + t.kode]) }; }).filter(function (x) { return x.v !== null; });
  if (!ada.length) return null;
  var ting = ada[0], ren = ada[0];
  ada.forEach(function (x) { if (x.v > ting.v) ting = x; if (x.v < ren.v) ren = x; });
  var kodeR = ren.v < ting.v ? ren.kode : ada.length > 1 ? ada[ada.length - 1].kode : ting.kode;
  if (tinggi.some(function (t) { return t.kode === kodeR; })) return null;
  var hasil = isiTp({ kode: kodeR, nilai: null }, m.jenis === 'seni' ? varian : '');
  return hasil;
}

function rekapRombel_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  req = req || {};
  var k = konteksWali_(ss, req);
  if (k.galat) return { ok: false, pesan: k.galat };
  var kelas = k.rombel.kelas;
  var aturan = aturanNilai_(ss);

  // profil sekolah
  var profil = {};
  bacaTabel_(ss, 'Profil Sekolah').forEach(function (r) { profil[teks_(r.Kunci)] = teks_(r.Nilai); });
  var masalahUmum = [];
  KUNCI_PROFIL_RAPOR.forEach(function (x) { if (!profil[x]) masalahUmum.push('Profil sekolah: ' + x + ' belum diisi.'); });
  if (profil['Tanggal Pembagian Rapor'] && !tanggalPanjang_(profil['Tanggal Pembagian Rapor'])) masalahUmum.push('Profil sekolah: tanggal pembagian rapor tidak valid.');
  if (!k.rombel.wali) masalahUmum.push('Nama wali kelas ' + labelRombel_(k.rombel) + ' belum diisi (Data Sekolah → Rombel).');

  // siswa + identitas
  var identitas = {};
  bacaTabel_(ss, 'Siswa').forEach(function (r) {
    var s = siswaDariBaris_(r, ss);
    s.tanggalLahirPanjang = tanggalPanjang_(s.tanggalLahir);
    s.jkPanjang = s.jk === 'L' ? 'Laki-laki' : s.jk === 'P' ? 'Perempuan' : s.jk;
    s.diterimaTanggalPanjang = tanggalPanjang_(s.diterimaTanggal);   // tanggal diterima = tanggal tanda tangan identitas peserta didik
    identitas[teks_(r['ID Siswa'])] = s;
  });

  // mapel, TP, dan nilai
  var mapel = mapelAktifKelas_(ss, k.ta, kelas);
  if (!mapel.length) masalahUmum.push('Belum ada mapel aktif di kelas ' + kelas + '.');
  var tpPer = tpPerRombel_(bacaTabel_(ss, 'Tujuan Pembelajaran'), k.ta, k.sem, kelas, k.rombel.id);
  var nilai = {}; // idSiswa → kodeMapel → { 'TP|TP1': 80, 'SAS|Seni Musik|TES': 75 }
  bacaTabel_(ss, 'Nilai').forEach(function (n) {
    var id = teks_(n['ID Siswa']);
    if (!k.kenal[id] || teks_(n['Tahun Ajaran']) !== k.ta || Number(n.Semester) !== k.sem) return;
    var per = (nilai[id] = nilai[id] || {});
    (per[teks_(n['Kode Mapel'])] = per[teks_(n['Kode Mapel'])] || {})[teks_(n.Jenis) + '|' + teks_(n.Kode)] = n.Nilai;
  });

  // kokurikuler dan isian wali kelas
  var kk = { ta: k.ta, sem: k.sem, rombel: k.rombel, siswa: k.siswa, dimensi: dimensiKelas_(ss, k.ta, k.sem, kelas) };
  var capaianKk = capaianTersimpan_(ss, kk);
  var hasilKok = hasilKok_(ss, kk, capaianKk, bacaNarasi_(ss));
  var wali = bentukWali_(ss, k);

  var siswa = k.siswa.map(function (s) {
    var hasilMapel = mapel.map(function (m) { return nilaiMapelSiswa_(m, s, (nilai[s.id] || {})[m.kode], tpPer, aturan); });
    var masalah = [];
    hasilMapel.forEach(function (h) {
      if (!h.lengkap) masalah.push(h.nama + ': ' + (h.peringatan[0] || 'nilai belum lengkap.'));
    });
    if (!kk.dimensi.length) masalah.push('Kokurikuler: subdimensi kelas ' + kelas + ' belum dipilih.');
    else if (!hasilKok[s.id].lengkap) masalah.push('Kokurikuler: ' + (hasilKok[s.id].peringatan[0] || 'capaian belum lengkap.'));
    wali.cek[s.id].peringatan.forEach(function (p) { masalah.push(p); });
    var ekskul = wali.ekskul[s.id].map(function (e) { return { kegiatan: e.kegiatan, keterangan: e.keterangan || e.otomatis }; });
    var naik = keteranganKenaikan_(kelas, k.sem, wali.kenaikan[s.id]);
    var nilaiAda = hasilMapel.filter(function (h) { return h.lengkap; }).map(function (h) { return h.nilai; });
    var semuaLengkap = hasilMapel.length > 0 && nilaiAda.length === hasilMapel.length;
    return {
      id: s.id, no: s.no, nama: s.nama, nis: (identitas[s.id] || {}).nis || '', nisn: (identitas[s.id] || {}).nisn || '',
      identitas: identitas[s.id] || {},
      mapel: hasilMapel, kokurikuler: hasilKok[s.id].teks, ekskul: ekskul,
      presensi: wali.presensi[s.id], kenaikan: naik,
      jumlah: semuaLengkap ? nilaiAda.reduce(function (a, b) { return a + b; }, 0) : null,
      rataRata: semuaLengkap ? bulatkan_(rataRata_(nilaiAda), 2) : null,
      masalah: masalah
    };
  });
  var urutan = peringkat_(siswa.map(function (s) { return { id: s.id, jumlah: s.jumlah }; }));
  siswa.forEach(function (s) { s.peringkat = urutan[s.id] || null; });

  return {
    ok: true, tahunAjaran: k.ta, semester: k.sem,
    rombel: { id: k.rombel.id, kelas: kelas, nama: k.rombel.nama, label: labelRombel_(k.rombel), wali: k.rombel.wali, nip: k.rombel.nip,
      romawi: ROMAWI[kelas], fase: FASE_KELAS[kelas] },
    sekolah: {
      nama: profil['Nama Sekolah'] || '', npsn: profil.NPSN || '', alamat: [profil.Alamat, profil['Desa/Kelurahan'], profil.Kecamatan, profil['Kabupaten/Kota']].filter(String).join(', '),
      kepala: profil['Kepala Sekolah'] || '', nipKepala: profil['NIP Kepala Sekolah'] || '',
      tempat: profil['Tempat Pembagian Rapor'] || '', tanggal: tanggalPanjang_(profil['Tanggal Pembagian Rapor']),
      jalan: profil.Alamat || '', kodePos: profil['Kode Pos'] || '', desa: profil['Desa/Kelurahan'] || '', kecamatan: profil.Kecamatan || '',
      kabupaten: profil['Kabupaten/Kota'] || '', provinsi: profil.Provinsi || '', website: profil.Website || '', email: profil.Email || '',
      instansi: profil['Nama Instansi'] || ''
    },
    mapel: mapel.map(function (m) { return { kode: m.kode, nama: m.nama, jenis: m.jenis }; }),
    siswa: siswa, masalahUmum: masalahUmum,
    siap: siswa.filter(function (s) { return !s.masalah.length; }).length,
    terkunci: infoKunci_(ss, k.ta, k.sem, k.rombel.id),
    // 70.61: bahan deskripsi kokurikuler pola e-Rapor di halaman (sama dengan kokRombel), agar tidak perlu permintaan kedua
    kok: { dimensi: kk.dimensi, kegiatan: kegiatanKelas_(ss, k.ta, k.sem, kelas), capaian: capaianKk }
  };
}


/* ===== Kunci.gs ===== */
/**
 * Aplikasi Rapor SD — kunci rapor.
 *
 * Setelah rapor satu rombel pada satu semester final, rapor dikunci: nilai, capaian kokurikuler, ekstrakurikuler,
 * ketidakhadiran, catatan, dan kenaikan rombel itu tidak bisa diubah. Hal yang berlaku untuk seluruh kelas
 * (TP, subdimensi kokurikuler, mapel aktif) dan narasi yang dipakai kelas itu juga terkunci.
 * Karena satu akun dipakai bersama, kunci melindungi dari salah ubah, bukan dari orang yang berniat jahat:
 * kunci bisa dibuka lagi dengan menuliskan alasan, dan semuanya tercatat di Log sekolah.
 * Disimpan di Pengaturan "Rapor Terkunci": entri "tahunAjaran|semester|idRombel|waktu" dipisah titik koma.
 */

var KUNCI_RAPOR = 'Rapor Terkunci';

/** Menulis satu kunci di sheet Pengaturan; baris dibuat bila belum ada (spreadsheet versi lama). */
function aturPengaturan_(ss, kunci, nilai, keterangan) {
  var rows = bacaTabel_(ss, 'Pengaturan'), ada = false;
  rows.forEach(function (r) { if (teks_(r.Kunci) === kunci) { r.Nilai = nilai; ada = true; } });
  if (!ada) rows.push({ Kunci: kunci, Nilai: nilai, Keterangan: keterangan || '' });
  tulisTabel_(ss, 'Pengaturan', rows);
}

function daftarKunci_(ss) {
  return teks_(bacaKunciNilai_(ss, 'Pengaturan')[KUNCI_RAPOR]).split(';').map(teks_).filter(String).map(function (x) {
    var p = x.split('|');
    return { ta: p[0], sem: Number(p[1]), rombel: p[2], waktu: p[3] || '' };
  });
}

function kunciRombel_(ss, ta, sem, rombelId) {
  return daftarKunci_(ss).filter(function (x) { return x.ta === ta && x.sem === sem && x.rombel === rombelId; })[0] || null;
}

/** Rombel kelas ini yang terkunci pada semester itu (sem kosong = semester mana pun). */
function rombelKelasTerkunci_(ss, ta, sem, kelas) {
  var idKelas = {};
  daftarRombel_(ss, ta).forEach(function (r) { if (r.kelas === kelas) idKelas[r.id] = r; });
  return daftarKunci_(ss).filter(function (x) { return x.ta === ta && (!sem || x.sem === sem) && idKelas[x.rombel]; })
    .map(function (x) { return idKelas[x.rombel]; });
}

function pesanTerkunci_(rombel, sem) {
  return 'Rapor ' + labelRombel_(rombel) + ' semester ' + sem + ' sudah dikunci, jadi tidak bisa diubah. ' +
    'Jika memang perlu, buka kunci di menu Cek & Cetak Rapor.';
}

/** Galat bila rapor rombel ini terkunci. */
function cekTerkunci_(ss, ta, sem, rombel) {
  if (kunciRombel_(ss, ta, sem, rombel.id)) throw galatPengguna_(pesanTerkunci_(rombel, sem));
}

/** Galat bila ada rombel kelas ini yang terkunci (untuk TP, subdimensi, mapel: berlaku sekelas). */
function cekKelasTerkunci_(ss, ta, sem, kelas) {
  var r = rombelKelasTerkunci_(ss, ta, sem, kelas)[0];
  if (r) throw galatPengguna_('Ada rapor kelas ' + kelas + ' yang sudah dikunci (' + labelRombel_(r) + (sem ? ' semester ' + sem : '') +
    '). Pengaturan yang berlaku untuk seluruh kelas ' + kelas + ' tidak bisa diubah. Buka kunci di menu Cek & Cetak Rapor jika memang perlu.');
}

function infoKunci_(ss, ta, sem, rombelId) {
  var x = kunciRombel_(ss, ta, sem, rombelId);
  return x ? { waktu: x.waktu } : null;
}

/* ---------- aksi ---------- */

function kunciRapor_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var k = konteksWali_(ss, req || {});
    if (k.galat) return { ok: false, pesan: k.galat };
    if (kunciRombel_(ss, k.ta, k.sem, k.rombel.id)) return { ok: false, pesan: 'Rapor ini sudah terkunci.' };
    var waktu = Utilities.formatDate ? Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd/MM/yyyy HH:mm') : new Date().toISOString();
    var semua = daftarKunci_(ss).concat([{ ta: k.ta, sem: k.sem, rombel: k.rombel.id, waktu: waktu }]);
    aturPengaturan_(ss, KUNCI_RAPOR, semua.map(function (x) { return [x.ta, x.sem, x.rombel, x.waktu].join('|'); }).join('; '),
      'Diatur dari menu Cek & Cetak Rapor. Jangan diubah langsung.');
    catatSekolah_(ss, 'kunci rapor', labelRombel_(k.rombel) + ' smt ' + k.sem);
    return { ok: true, terkunci: { waktu: waktu }, pesan: 'Rapor ' + labelRombel_(k.rombel) + ' semester ' + k.sem + ' dikunci. Nilai dan isian rombel ini tidak bisa diubah lagi.' };
  });
}

function bukaKunciRapor_(npsn, req) {
  var alasan = teks_(req && req.alasan);
  if (alasan.length < 5) return { ok: false, pesan: 'Tuliskan alasan membuka kunci (minimal 5 huruf). Alasan dicatat di log sekolah.' };
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var k = konteksWali_(ss, req || {});
    if (k.galat) return { ok: false, pesan: k.galat };
    if (!kunciRombel_(ss, k.ta, k.sem, k.rombel.id)) return { ok: false, pesan: 'Rapor ini tidak sedang terkunci.' };
    var sisa = daftarKunci_(ss).filter(function (x) { return !(x.ta === k.ta && x.sem === k.sem && x.rombel === k.rombel.id); });
    aturPengaturan_(ss, KUNCI_RAPOR, sisa.map(function (x) { return [x.ta, x.sem, x.rombel, x.waktu].join('|'); }).join('; '));
    catatSekolah_(ss, 'buka kunci rapor', labelRombel_(k.rombel) + ' smt ' + k.sem + ' — alasan: ' + alasan.slice(0, 200));
    return { ok: true, terkunci: null, pesan: 'Kunci rapor ' + labelRombel_(k.rombel) + ' semester ' + k.sem + ' dibuka. Jangan lupa mengunci lagi setelah selesai.' };
  });
}


/* ===== TahunAjaran.gs ===== */
/**
 * Aplikasi Rapor SD — pindah ke tahun ajaran baru (kenaikan kelas tahunan).
 *
 * Dijalankan operator sekali setahun, di semester 2 setelah keputusan naik/tinggal/lulus semua siswa diisi.
 *   1. cadangan: salinan spreadsheet sekolah di folder "Rapor SD/Cadangan" (gagal mencadangkan = batal);
 *   2. rombel tahun baru dengan susunan yang sama per kelas (nama, wali kelas, NIP ikut);
 *   3. siswa naik → rombel kelas berikutnya (akhiran nama sama: 4A → 5A), tinggal → rombel yang sama,
 *      kelas 6 lulus → status "Lulus" (tidak masuk rombel), tidak lulus → tetap kelas 6;
 *   4. mapel aktif, TP (semester 1 dan 2), dan subdimensi kokurikuler disalin sebagai titik awal;
 *   5. nilai tahun lalu dipindah ke sheet "Arsip Nilai" agar sheet Nilai tetap kecil dan cepat;
 *   6. Pengaturan: tahun ajaran baru, semester 1.
 * Kelas 1 tahun baru tetap kosong untuk diisi siswa baru.
 */

/** "2026/2027" → "2027/2028"; format lain → ''. */
function tahunAjaranBerikut_(ta) {
  var m = teks_(ta).match(/^(\d{4})\/(\d{4})$/);
  return m && Number(m[2]) === Number(m[1]) + 1 ? m[2] + '/' + (Number(m[2]) + 1) : '';
}

/** Akhiran nama rombel setelah nomor kelas: "5A" → "A", "5" → "", nama bebas ("Melati") → null. */
function akhiranRombel_(r) {
  var n = String(r.nama), k = String(r.kelas);
  return n.indexOf(k) === 0 ? n.slice(k.length) : null;
}

/**
 * Rombel tujuan siswa yang naik dari rombel r: di kelas berikutnya, akhiran sama; bila tidak ada, satu-satunya
 * rombel kelas itu; bila tidak ada juga, rombel pada urutan yang sama (atau yang terakhir).
 * Hasil: rombel tahun baru (objek dari daftar) atau { baru: true, kelas, nama } bila kelas itu belum punya rombel.
 */
function tujuanNaik_(r, rombelKelas, urutan) {
  var kelas = r.kelas + 1, ada = rombelKelas[kelas] || [];
  var akhir = akhiranRombel_(r);
  if (!ada.length) return { baru: true, kelas: kelas, nama: akhir === null ? r.nama : kelas + akhir };
  var sama = ada.filter(function (x) { return akhir !== null && akhiranRombel_(x) === akhir; })[0];
  if (sama) return sama;
  if (ada.length === 1) return ada[0];
  return ada[Math.min(urutan, ada.length - 1)];
}

/**
 * Rencana pindah tahun ajaran (tanpa mengubah apa pun). Hasil:
 * { taLama, taBaru, salah[], peringatan[], rombel: [{ kelas, nama, wali, nip, idLama, siswa: [{ id, nama, asal, seni, status }] }],
 *   lulus: [{ id, nama, asal }], ringkas: { naik, tinggal, lulus, tidakLulus } }
 */
function rencanaTaBaru_(ss) {
  var atur = aturSekolah_(ss), ta = atur.tahunAjaran, taBaru = tahunAjaranBerikut_(ta);
  var salah = [], peringatan = [];
  if (!taBaru) salah.push('Tahun ajaran "' + ta + '" di Pengaturan tidak dikenali (seharusnya seperti 2026/2027).');
  if (atur.semester !== 2) salah.push('Tahun ajaran baru hanya bisa dimulai di semester 2 (Genap), setelah keputusan kenaikan kelas diisi. Semester sekarang: ' + atur.semester + '.');

  var rombelLama = daftarRombel_(ss, ta);
  var rombelKelas = {}, urutKelas = {};
  rombelLama.forEach(function (r) {
    (rombelKelas[r.kelas] = rombelKelas[r.kelas] || []).push(r);
  });
  Object.keys(rombelKelas).forEach(function (k) { rombelKelas[k].forEach(function (r, i) { urutKelas[r.id] = i; }); });

  var keputusan = {};
  bacaTabel_(ss, 'Kenaikan').forEach(function (r) {
    if (teks_(r['Tahun Ajaran']) === ta) keputusan[teks_(r['ID Siswa'])] = keputusanNaik_(r.Keputusan) || '';
  });

  // rombel tahun baru: susunan sama per kelas
  var baru = [], perId = {}, perNama = {};
  rombelLama.forEach(function (r) {
    var x = { kelas: r.kelas, nama: r.nama, wali: r.wali, nip: r.nip, idLama: r.id, siswa: [] };
    baru.push(x); perId[r.id] = x; perNama[r.kelas + '|' + r.nama] = x;
  });
  var tambahan = function (t) {
    var kunci = t.kelas + '|' + t.nama;
    if (!perNama[kunci]) {
      perNama[kunci] = { kelas: t.kelas, nama: t.nama, wali: '', nip: '', idLama: '', siswa: [] };
      baru.push(perNama[kunci]);
      peringatan.push('Rombel ' + labelRombel_(t) + ' dibuat baru untuk siswa yang naik dari kelas ' + (t.kelas - 1) + '. Isi wali kelasnya.');
    }
    return perNama[kunci];
  };

  var lulus = [], ringkas = { naik: 0, tinggal: 0, lulus: 0, tidakLulus: 0 }, belum = [];
  rombelLama.forEach(function (r) {
    siswaUrut_(ss, ta, r.id).forEach(function (s) {
      var k = keputusan[s.id], data = { id: s.id, nama: s.nama, asal: labelRombel_(r), seni: s.seni.join(', ') };
      if (!k) { belum.push(s.nama + ' (' + labelRombel_(r) + ')'); return; }
      if (k === 'tinggal') {
        perId[r.id].siswa.push(Object.assign(data, { status: 'tinggal' }));
        ringkas[r.kelas === 6 ? 'tidakLulus' : 'tinggal']++;
      } else if (r.kelas === 6) {
        lulus.push(data); ringkas.lulus++;
      } else {
        var t = tujuanNaik_(r, rombelKelas, urutKelas[r.id]);
        var tujuan = t.baru ? tambahan(t) : perId[t.id];
        tujuan.siswa.push(Object.assign(data, { status: 'naik' }));
        ringkas.naik++;
      }
    });
  });
  if (belum.length) {
    salah.push(belum.length + ' siswa belum punya keputusan naik/tinggal kelas (isi di menu Wali Kelas → Kenaikan): ' +
      belum.slice(0, 8).join(', ') + (belum.length > 8 ? ', dan lainnya' : '') + '.');
  }
  if (!rombelLama.length) salah.push('Belum ada rombel di tahun ajaran ' + ta + '.');
  var terkunci = daftarKunci_(ss).filter(function (x) { return x.ta === ta && x.sem === 2; }).length;
  if (rombelLama.length && terkunci < rombelLama.length) {
    peringatan.push((rombelLama.length - terkunci) + ' rombel belum mengunci rapor semester 2. Sebaiknya kunci dulu setelah rapor dibagikan.');
  }
  baru.sort(function (a, b) { return a.kelas - b.kelas || (a.nama < b.nama ? -1 : a.nama > b.nama ? 1 : 0); });
  return { taLama: ta, taBaru: taBaru, salah: salah, peringatan: peringatan, rombel: baru, lulus: lulus, ringkas: ringkas };
}

/** Sheet yang belum ada di spreadsheet versi lama (mis. Arsip Nilai) dibuat dengan judul dan format teksnya. */
function pastikanSheet_(ss, nama) {
  if (ss.getSheetByName(nama)) return;
  var st = strukturSheet_(nama), sh = ss.insertSheet(nama);
  sh.getRange(1, 1, 1, st.kolom.length).setValues([st.kolom]).setFontWeight('bold').setBackground('#12314f').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  formatTeks_(sh, st, 2);
}

/* ---------- aksi ---------- */

function taBaruPratinjau_(npsn) {
  var ss = bukaSekolah_(npsn);
  var r = rencanaTaBaru_(ss);
  return {
    ok: true, taLama: r.taLama, taBaru: r.taBaru, salah: r.salah, peringatan: r.peringatan, ringkas: r.ringkas,
    rombel: r.rombel.map(function (x) {
      return { kelas: x.kelas, nama: x.nama, label: labelRombel_(x), wali: x.wali, jumlah: x.siswa.length,
        naik: x.siswa.filter(function (s) { return s.status === 'naik'; }).length,
        tinggal: x.siswa.filter(function (s) { return s.status === 'tinggal'; }).length,
        asal: x.siswa.reduce(function (o, s) { if (s.status === 'naik') o[s.asal] = (o[s.asal] || 0) + 1; return o; }, {}) };
    }),
    lulus: r.lulus.map(function (s) { return s.nama + ' (' + s.asal + ')'; })
  };
}

function taBaruJalankan_(npsn, konfirmasi) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var r = rencanaTaBaru_(ss);
    if (r.salah.length) return { ok: false, salah: r.salah, pesan: r.salah[0] };
    if (teks_(konfirmasi).toUpperCase() !== 'MULAI ' + r.taBaru) {
      return { ok: false, pesan: 'Ketik MULAI ' + r.taBaru + ' untuk memastikan.' };
    }

    // 1. cadangan dulu; gagal = tidak ada yang diubah
    var cadangan;
    try {
      cadangan = DriveApp.getFileById(ss.getId()).makeCopy(ss.getName() + ' — cadangan sebelum ' + r.taBaru.replace('/', '-'),
        folderBagian_('Folder Cadangan', 'Cadangan'));
    } catch (e) {
      return { ok: false, pesan: 'Cadangan spreadsheet gagal dibuat, jadi tahun ajaran tidak diubah. Coba lagi nanti. (' + e.message + ')' };
    }

    var ta = r.taLama, taBaru = r.taBaru;
    // 2–3. rombel dan anggota tahun baru
    var semuaRombel = bacaTabel_(ss, 'Rombel'), dipakai = {};
    semuaRombel.forEach(function (x) { dipakai[teks_(x['ID Rombel'])] = true; });
    var anggota = bacaTabel_(ss, 'Anggota Rombel').filter(function (a) { return teks_(a['Tahun Ajaran']) !== taBaru; });
    r.rombel.forEach(function (x) {
      var id = idBaru_('R', dipakai);
      dipakai[id] = true;
      semuaRombel.push({ 'ID Rombel': id, 'Tahun Ajaran': taBaru, Kelas: x.kelas, 'Nama Rombel': x.nama, 'Wali Kelas': x.wali,
        'NIP Wali Kelas': x.nip, 'Jumlah Siswa': x.siswa.length || '' });
      x.siswa.forEach(function (s, i) {
        anggota.push({ 'Tahun Ajaran': taBaru, 'ID Rombel': id, 'ID Siswa': s.id, 'No Urut': i + 1, 'Seni Pilihan': s.seni });
      });
    });
    tulisTabel_(ss, 'Rombel', semuaRombel);
    tulisTabel_(ss, 'Anggota Rombel', anggota);
    var idLulus = {};
    r.lulus.forEach(function (s) { idLulus[s.id] = true; });
    var siswa = bacaTabel_(ss, 'Siswa');
    siswa.forEach(function (s) {
      if (idLulus[teks_(s['ID Siswa'])]) { s.Status = 'Lulus'; s['Keterangan Status'] = 'Lulus tahun ajaran ' + ta; }
    });
    tulisTabel_(ss, 'Siswa', siswa);

    // 4. salin pengaturan kelas sebagai titik awal (bila tahun baru belum punya)
    [['Mapel Aktif'], ['Tujuan Pembelajaran'], ['Kokurikuler']].forEach(function (x) {
      var semua = bacaTabel_(ss, x[0]);
      if (semua.some(function (row) { return teks_(row['Tahun Ajaran']) === taBaru; })) return;
      semua.filter(function (row) {
        // TP khusus rombel tidak ikut: rombel tahun baru berbeda (tetap tersimpan di tahun lama).
        return teks_(row['Tahun Ajaran']) === ta && !(x[0] === 'Tujuan Pembelajaran' && pecahVarianTp_(row.Varian).rombel);
      }).forEach(function (row) {
        var salin = {};
        Object.keys(row).forEach(function (k) { salin[k] = row[k]; });
        salin['Tahun Ajaran'] = taBaru;
        semua.push(salin);
      });
      tulisTabel_(ss, x[0], semua);
    });

    // 5. arsip nilai tahun-tahun sebelumnya
    pastikanSheet_(ss, 'Arsip Nilai');
    var nilai = bacaTabel_(ss, 'Nilai');
    var pindah = nilai.filter(function (n) { return teks_(n['Tahun Ajaran']) !== taBaru; });
    if (pindah.length) {
      tulisTabel_(ss, 'Arsip Nilai', bacaTabel_(ss, 'Arsip Nilai').concat(pindah));
      tulisTabel_(ss, 'Nilai', nilai.filter(function (n) { return teks_(n['Tahun Ajaran']) === taBaru; }));
    }

    // 6. pengaturan
    var atur = bacaTabel_(ss, 'Pengaturan');
    atur.forEach(function (x) {
      if (teks_(x.Kunci) === 'Tahun Ajaran') x.Nilai = taBaru;
      if (teks_(x.Kunci) === 'Semester') x.Nilai = 1;
    });
    tulisTabel_(ss, 'Pengaturan', atur);

    catatSekolah_(ss, 'tahun ajaran baru', ta + ' → ' + taBaru + ': naik ' + r.ringkas.naik + ', tinggal ' + r.ringkas.tinggal +
      ', lulus ' + r.ringkas.lulus + ', tidak lulus ' + r.ringkas.tidakLulus + '; ' + pindah.length + ' nilai diarsipkan; cadangan ' + cadangan.getId());
    return {
      ok: true, taBaru: taBaru, ringkas: r.ringkas,
      pesan: 'Tahun ajaran ' + taBaru + ' semester 1 dimulai. ' + r.ringkas.naik + ' siswa naik kelas, ' + r.ringkas.tinggal + ' tinggal kelas, ' +
        r.ringkas.lulus + ' lulus. Cadangan data lama tersimpan di folder Rapor SD/Cadangan. Isi siswa baru kelas 1 dan periksa wali kelas setiap rombel.'
    };
  });
}


/* ===== Kelulusan.gs ===== */
/**
 * Aplikasi Rapor SD — transkrip nilai dan Surat Keterangan Lulus (SKL) kelas 6.
 *
 * Nilai tiap mapel = rata-rata nilai rapor (yang tercetak, sudah dibulatkan) kelas 5 semester 1 dan 2,
 * kelas 6 semester 1 dan 2, ditambah nilai praktik bila ada; dua desimal. Rata-rata = rata-rata nilai mapel.
 * Nilai rapor diambil otomatis dari aplikasi (kelas 5 dari tahun ajaran sebelumnya, termasuk Arsip Nilai);
 * setiap angka bisa diisi/ditimpa manual (mis. tahun pertama memakai aplikasi). Isian manual, nomor ijazah,
 * pengaturan surat, dan logo kop disimpan di sheet "Kelulusan" (Tahun Ajaran, ID Siswa, Kunci, Nilai).
 * Baris pengaturan memakai ID Siswa kosong; logo dan kop memakai Tahun Ajaran "*" (berlaku tiap tahun).
 */

var KOLOM_LULUS = ['5-1', '5-2', '6-1', '6-2', 'PRAKTIK'];
var JUDUL_KOLOM_LULUS = { '5-1': 'Kelas 5 Smt 1', '5-2': 'Kelas 5 Smt 2', '6-1': 'Kelas 6 Smt 1', '6-2': 'Kelas 6 Smt 2', PRAKTIK: 'Praktik' };
/* Urutan baris transkrip (sama dengan master); BING dan KKA hanya bila dicentang sekolah. */
var URUT_TRANSKRIP = ['PAB', 'PP', 'BIND', 'MTK', 'IPAS', 'PJOK', 'SENI', 'BING', 'KKA'];
var ATUR_LULUS = {
  kop1: { tahunan: true, judul: 'Kop baris 1 (instansi)' },
  tempat: { tahunan: true, judul: 'Tempat surat' },
  mapelTambahan: { tahunan: true, judul: 'Mapel tambahan' },
  logoPemda: { tahunan: true, judul: 'Logo pemerintah daerah' },
  logoSekolah: { tahunan: true, judul: 'Logo sekolah' },
  nomorTranskrip: { judul: 'Nomor transkrip pertama' },
  nomorSkl: { judul: 'Nomor SKL pertama' },
  nomorSk: { judul: 'Nomor SK kelulusan' },
  tanggalLulus: { judul: 'Tanggal kelulusan' },
  tanggalTranskrip: { judul: 'Tanggal transkrip' }
};
var MAKS_LOGO = 48000; // karakter data URI; satu sel Google Sheets maksimal 50.000

/** "2026/2027" → "2025/2026". */
function tahunAjaranSebelum_(ta) {
  var m = teks_(ta).match(/^(\d{4})\/(\d{4})$/);
  return m ? (Number(m[1]) - 1) + '/' + m[1] : '';
}

/** Nomor ke-i dari nomor pertama: angka terakhir dinaikkan, nol di depan dipertahankan ("400.3.11/060/SD" → ".../061/SD"). */
function nomorKe_(awal, i) {
  var s = teks_(awal);
  var m = s.match(/^(.*?)(\d+)(\D*)$/);
  if (!m) return s;
  var n = String(Number(m[2]) + i);
  while (n.length < m[2].length) n = '0' + n;
  return m[1] + n + m[3];
}

/** "85.3125" → 85.31; kosong → null. */
function duaDesimal_(v) { return v === null || v === undefined || v === '' ? null : Math.round(Number(v) * 100 + 1e-9) / 100; }

/* ---------- baca ---------- */

function bacaKelulusan_(ss, ta) {
  pastikanSheet_(ss, 'Kelulusan');
  var atur = {}, siswa = {};
  bacaTabel_(ss, 'Kelulusan').forEach(function (r) {
    var t = teks_(r['Tahun Ajaran']), id = teks_(r['ID Siswa']), k = teks_(r.Kunci), v = r.Nilai === undefined ? '' : String(r.Nilai);
    if (!id && (t === '*' || t === ta)) { if (t === ta || atur[k] === undefined) atur[k] = v; return; }
    if (t !== ta || !id) return;
    (siswa[id] = siswa[id] || {})[k] = v;
  });
  return { atur: atur, siswa: siswa };
}

/**
 * Nilai rapor tercetak satu tahun ajaran-semester untuk siswa kelas tertentu: { idSiswa: { kodeMapel: nilai } }.
 * Hanya nilai yang lengkap (TP dan sumatif akhir) yang dipakai. nilaiBaris = baris sheet Nilai + Arsip Nilai.
 */
function nilaiRaporTahun_(ss, ta, kelas, sem, nilaiBaris, aturan) {
  var hasil = {}, siswa = [];
  daftarRombel_(ss, ta).filter(function (r) { return r.kelas === kelas; }).forEach(function (r) {
    siswa = siswa.concat(siswaUrut_(ss, ta, r.id).map(function (s) { s.rombel = r.id; return s; }));
  });
  if (!siswa.length) return hasil;
  var kenal = {};
  siswa.forEach(function (s) { kenal[s.id] = true; });
  var mapel = mapelAktifKelas_(ss, ta, kelas);
  var barisTp = bacaTabel_(ss, 'Tujuan Pembelajaran'), tpRombel = {};
  var tpUntuk = function (rombel) { return tpRombel[rombel] || (tpRombel[rombel] = tpPerRombel_(barisTp, ta, sem, kelas, rombel)); };
  var nilai = {};
  nilaiBaris.forEach(function (n) {
    var id = teks_(n['ID Siswa']);
    if (!kenal[id] || teks_(n['Tahun Ajaran']) !== ta || Number(n.Semester) !== sem) return;
    var per = (nilai[id] = nilai[id] || {});
    (per[teks_(n['Kode Mapel'])] = per[teks_(n['Kode Mapel'])] || {})[teks_(n.Jenis) + '|' + teks_(n.Kode)] = n.Nilai;
  });
  siswa.forEach(function (s) {
    hasil[s.id] = {};
    mapel.forEach(function (m) {
      var h = nilaiMapelSiswa_(m, s, (nilai[s.id] || {})[m.kode], tpUntuk(s.rombel), aturan);
      if (h.lengkap && h.nilai !== null) hasil[s.id][m.kode] = h.nilai;
    });
  });
  return hasil;
}

/** Mapel yang tercantum di transkrip kelas 6: urutan master, lalu muatan lokal yang aktif di kelas 6. */
function mapelTranskrip_(ss, ta, atur) {
  var tambahan = teks_(atur.mapelTambahan).split(',').map(teks_);
  var aktif = mapelAktifKelas_(ss, ta, 6);
  var per = {};
  aktif.forEach(function (m) { per[m.kode] = m; });
  var hasil = [];
  URUT_TRANSKRIP.forEach(function (kode) {
    if ((kode === 'BING' || kode === 'KKA') && tambahan.indexOf(kode) < 0) return;
    var m = per[kode] || mapelBawaan_(kode);
    if (!m) return;
    if ((kode === 'BING' || kode === 'KKA') && !per[kode]) return; // dicentang tetapi tidak diajarkan di kelas 6
    hasil.push({ kode: kode, nama: m.nama, jenis: m.jenis });
  });
  aktif.filter(function (m) { return m.jenis === 'mulok'; }).forEach(function (m) {
    hasil.push({ kode: m.kode, nama: 'Muatan Lokal: ' + m.nama, jenis: 'mulok' });
  });
  return hasil;
}

/**
 * Data transkrip/SKL seluruh siswa kelas 6 tahun ini (nomor berurutan lintas rombel kelas 6).
 * Hasil: { atur, mapel, siswa: [{ id, rombel, no, nama, ..., status, ijazah, nilai: { kode: { auto, manual, akhir } }, rata, jumlah,
 *          nomorTranskrip, nomorSkl, peringatan[] }] }
 */
function dataKelulusan_(ss) {
  var atur = aturSekolah_(ss), ta = atur.tahunAjaran, taLalu = tahunAjaranSebelum_(ta);
  var simpan = bacaKelulusan_(ss, ta);
  var aturan = aturanNilai_(ss);
  var mapel = mapelTranskrip_(ss, ta, simpan.atur);
  pastikanSheet_(ss, 'Arsip Nilai');
  var baris = bacaTabel_(ss, 'Nilai').concat(bacaTabel_(ss, 'Arsip Nilai'));
  var auto = {
    '5-1': nilaiRaporTahun_(ss, taLalu, 5, 1, baris, aturan), '5-2': nilaiRaporTahun_(ss, taLalu, 5, 2, baris, aturan),
    '6-1': nilaiRaporTahun_(ss, ta, 6, 1, baris, aturan), '6-2': nilaiRaporTahun_(ss, ta, 6, 2, baris, aturan)
  };
  var identitas = {};
  bacaTabel_(ss, 'Siswa').forEach(function (r) { identitas[teks_(r['ID Siswa'])] = siswaDariBaris_(r, ss); });
  var keputusan = {};
  bacaTabel_(ss, 'Kenaikan').forEach(function (r) {
    if (teks_(r['Tahun Ajaran']) === ta) keputusan[teks_(r['ID Siswa'])] = keputusanNaik_(r.Keputusan) || '';
  });

  var siswa = [], urutLulus = 0;
  daftarRombel_(ss, ta).filter(function (r) { return r.kelas === 6; }).forEach(function (r) {
    siswaUrut_(ss, ta, r.id).forEach(function (s) {
      var I = identitas[s.id] || {}, isi = simpan.siswa[s.id] || {}, peringatan = [];
      var nilai = {}, akhirSemua = [];
      mapel.forEach(function (m) {
        var n = { auto: {}, manual: {}, akhir: null };
        var dipakai = [];
        KOLOM_LULUS.forEach(function (kol) {
          var a = kol === 'PRAKTIK' ? null : (auto[kol][s.id] || {})[m.kode];
          if (a !== undefined && a !== null) n.auto[kol] = a;
          var mn = isi['nilai:' + m.kode + ':' + kol];
          if (mn !== undefined && mn !== '') n.manual[kol] = Number(mn);
          var v = n.manual[kol] !== undefined ? n.manual[kol] : n.auto[kol];
          if (v !== undefined && v !== null) dipakai.push(v);
          else if (kol !== 'PRAKTIK') peringatan.push(m.nama + ': nilai ' + JUDUL_KOLOM_LULUS[kol].toLowerCase() + ' belum ada.');
        });
        n.akhir = dipakai.length ? duaDesimal_(rataRata_(dipakai)) : null;
        if (n.akhir !== null) akhirSemua.push(n.akhir);
        nilai[m.kode] = n;
      });
      var status = keputusan[s.id] === 'naik' ? 'LULUS' : keputusan[s.id] === 'tinggal' ? 'TIDAK LULUS' : '';
      if (!status) peringatan.unshift('Keputusan kelulusan belum diisi (Wali Kelas → Kelulusan).');
      if (!isi.ijazah) peringatan.push('Nomor ijazah belum diisi.');
      var x = {
        id: s.id, rombel: labelRombel_(r), no: s.no, nama: s.nama, nis: teks_(I.nis), nisn: teks_(I.nisn), agama: s.agama,
        namaAgama: namaMapelAgama_(s.agama),
        ttl: [teks_(I.tempatLahir), tanggalPanjang_(I.tanggalLahir)].filter(String).join(', '),
        status: status, ijazah: teks_(isi.ijazah), nilai: nilai,
        jumlah: akhirSemua.length ? duaDesimal_(akhirSemua.reduce(function (p, q) { return p + q; }, 0)) : null,
        rata: akhirSemua.length === mapel.length && mapel.length ? duaDesimal_(rataRata_(akhirSemua)) : null,
        peringatan: peringatan
      };
      if (status !== 'TIDAK LULUS') {
        x.nomorTranskrip = simpan.atur.nomorTranskrip ? nomorKe_(simpan.atur.nomorTranskrip, urutLulus) : '';
        x.nomorSkl = simpan.atur.nomorSkl ? nomorKe_(simpan.atur.nomorSkl, urutLulus) : '';
        urutLulus++;
      }
      siswa.push(x);
    });
  });
  return { ta: ta, taLalu: taLalu, atur: simpan.atur, mapel: mapel, siswa: siswa };
}

/* ---------- aksi ---------- */

function lulusData_(npsn) {
  var ss = bukaSekolah_(npsn);
  var d = dataKelulusan_(ss);
  var profil = {};
  profilLengkap_(bacaTabel_(ss, 'Profil Sekolah')).forEach(function (r) { profil[teks_(r.Kunci)] = teks_(r.Nilai); });
  var umum = [];
  ['nomorTranskrip', 'nomorSkl', 'nomorSk', 'tanggalLulus', 'tanggalTranskrip'].forEach(function (k) {
    if (!d.atur[k]) umum.push(ATUR_LULUS[k].judul + ' belum diisi.');
  });
  if (!profil['Kepala Sekolah']) umum.push('Profil sekolah: Kepala Sekolah belum diisi.');
  return {
    ok: true, tahunAjaran: d.ta, tahunLalu: d.taLalu, atur: d.atur, mapel: d.mapel, siswa: d.siswa, kolom: KOLOM_LULUS, judulKolom: JUDUL_KOLOM_LULUS,
    adaKelas6: d.siswa.length > 0, masalahUmum: umum,
    mapelPilihan: mapelAktifKelas_(ss, d.ta, 6).filter(function (m) { return m.kode === 'BING' || m.kode === 'KKA'; }),
    sekolah: {
      nama: profil['Nama Sekolah'] || '', npsn: profil.NPSN || '', jalan: profil.Alamat || '', desa: profil['Desa/Kelurahan'] || '',
      kecamatan: profil.Kecamatan || '', kabupaten: profil['Kabupaten/Kota'] || '', provinsi: profil.Provinsi || '', kodePos: profil['Kode Pos'] || '',
      telepon: profil.Telepon || '', website: profil.Website || '', email: profil.Email || '',
      kepala: profil['Kepala Sekolah'] || '', nipKepala: profil['NIP Kepala Sekolah'] || ''
    },
    tanggalLulusPanjang: tanggalPanjang_(d.atur.tanggalLulus), tanggalTranskripPanjang: tanggalPanjang_(d.atur.tanggalTranskrip)
  };
}

/** Pengaturan surat dan logo. atur = { kop1, tempat, mapelTambahan: ['BING'], nomorTranskrip, ..., logoPemda, logoSekolah }. */
function simpanAturLulus_(npsn, atur) {
  atur = atur && typeof atur === 'object' ? atur : {};
  var salah = [], bersih = {};
  Object.keys(atur).forEach(function (k) {
    if (!ATUR_LULUS[k]) return;
    var v = atur[k];
    if (k === 'mapelTambahan') {
      v = (Array.isArray(v) ? v : []).map(function (x) { return teks_(x).toUpperCase(); }).filter(function (x) { return x === 'BING' || x === 'KKA'; }).join(',');
    } else if (k === 'logoPemda' || k === 'logoSekolah') {
      v = String(v || '');
      if (v && !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(v)) salah.push(ATUR_LULUS[k].judul + ': berkas harus gambar PNG atau JPG.');
      else if (v.length > MAKS_LOGO) salah.push(ATUR_LULUS[k].judul + ': gambar terlalu besar. Pilih gambar yang lebih kecil.');
    } else if (k === 'tanggalLulus' || k === 'tanggalTranskrip') {
      v = teks_(v);
      if (v && !normalisasiTanggal_(v)) salah.push(ATUR_LULUS[k].judul + ' tidak valid.');
      else v = v ? normalisasiTanggal_(v) : '';
    } else {
      v = teks_(v);
      if (v.length > 150) salah.push(ATUR_LULUS[k].judul + ' terlalu panjang.');
      if ((k === 'nomorTranskrip' || k === 'nomorSkl') && v && !/\d/.test(v)) salah.push(ATUR_LULUS[k].judul + ' harus memuat angka urut, misalnya 400.3.11/060/SD.');
    }
    bersih[k] = v;
  });
  if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    pastikanSheet_(ss, 'Kelulusan');
    var ta = aturSekolah_(ss).tahunAjaran;
    var semua = bacaTabel_(ss, 'Kelulusan');
    Object.keys(bersih).forEach(function (k) {
      var t = ATUR_LULUS[k].tahunan ? '*' : ta;
      var r = semua.filter(function (x) { return teks_(x['Tahun Ajaran']) === t && !teks_(x['ID Siswa']) && teks_(x.Kunci) === k; })[0];
      if (r) r.Nilai = bersih[k];
      else semua.push({ 'Tahun Ajaran': t, 'ID Siswa': '', Kunci: k, Nilai: bersih[k] });
    });
    tulisTabel_(ss, 'Kelulusan', semua);
    catatSekolah_(ss, 'pengaturan kelulusan', Object.keys(bersih).join(', '));
    return { ok: true, pesan: 'Pengaturan transkrip dan SKL tersimpan.' };
  });
}

/**
 * Nilai manual dan nomor ijazah. isian = { idSiswa: { ijazah: '...', nilai: { MTK: { '5-1': '80', PRAKTIK: '' } } } }.
 * Kosong = memakai nilai dari aplikasi (atau tidak ada untuk praktik). Semua diperiksa dulu.
 */
function simpanLulus_(npsn, isian) {
  isian = isian && typeof isian === 'object' ? isian : {};
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var d = dataKelulusan_(ss);
    var kenal = {}, kodeMapel = {};
    d.siswa.forEach(function (s) { kenal[s.id] = s; });
    d.mapel.forEach(function (m) { kodeMapel[m.kode] = m; });
    var salah = [], baru = [];
    Object.keys(isian).forEach(function (id) {
      var s = kenal[id];
      if (!s) { salah.push('Ada siswa yang bukan kelas 6 tahun ini. Muat ulang halaman.'); return; }
      var x = isian[id] || {};
      var ij = teks_(x.ijazah);
      if (ij.length > 60) salah.push(s.nama + ': nomor ijazah terlalu panjang.');
      else if (ij) baru.push({ 'Tahun Ajaran': d.ta, 'ID Siswa': id, Kunci: 'ijazah', Nilai: ij });
      Object.keys(x.nilai || {}).forEach(function (kode) {
        if (!kodeMapel[kode]) return;
        KOLOM_LULUS.forEach(function (kol) {
          var b = bacaNilai_((x.nilai[kode] || {})[kol]);
          if (!b.ok) salah.push(s.nama + ' — ' + kodeMapel[kode].nama + ' (' + JUDUL_KOLOM_LULUS[kol] + '): ' + b.pesan);
          else if (b.nilai !== null) baru.push({ 'Tahun Ajaran': d.ta, 'ID Siswa': id, Kunci: 'nilai:' + kode + ':' + kol, Nilai: String(b.nilai) });
        });
      });
    });
    if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };
    var ubah = {};
    Object.keys(isian).forEach(function (id) { ubah[id] = isian[id] || {}; });
    var diLingkup = function (r) {
      var id = teks_(r['ID Siswa']), k = teks_(r.Kunci), x = ubah[id];
      if (!x || teks_(r['Tahun Ajaran']) !== d.ta) return false;
      if (k === 'ijazah') return x.ijazah !== undefined;
      var m = k.match(/^nilai:([^:]+):/);
      return !!(m && x.nilai && x.nilai[m[1]] !== undefined);
    };
    tulisTabel_(ss, 'Kelulusan', gantiDiTempat_(bacaTabel_(ss, 'Kelulusan'), diLingkup,
      function (r) { return teks_(r['ID Siswa']) + '|' + teks_(r.Kunci); }, baru));
    catatSekolah_(ss, 'simpan kelulusan', Object.keys(isian).length + ' siswa');
    var hasil = lulusData_(npsn);
    hasil.pesan = 'Data transkrip dan SKL tersimpan.';
    return hasil;
  });
}


/* ===== Peran.gs ===== */
/**
 * Meja Guru (keputusan pemilik 2 Des 2026).
 *
 * Beranda Sekolah (sesi tanpa peran) dipakai bersama semua guru: akses penuh seperti sebelumnya (data sekolah,
 * rombel, siswa, guru & tugas, Transkrip & SKL, papan kelengkapan). Dari Beranda, guru masuk "Meja Guru" dengan
 * memilih NAMANYA (tanpa kata sandi). Di Meja Guru:
 *   - Guru Kelas (wali) satu atau beberapa rombel: nilai mapel kelasnya (kecuali mapel yang dipegang guru mapel),
 *     siswa, kokurikuler, ekstrakurikuler, ketidakhadiran & catatan, kenaikan, kunci rapor, cetak, Program Kokurikuler;
 *   - Guru Mapel: nilai dan TP mapel yang ditugaskan saja.
 * Kembali ke Beranda tanpa kata sandi. Peran disimpan di sesi (CacheService) dan DIPERIKSA DI SERVER: selama di
 * Meja Guru, isian di luar kelas/mapel guru itu ditolak. Setiap simpanan di Meja Guru dicatat atas nama guru (Log).
 *
 * Pembagian tugas guru mapel disimpan di sheet Pengaturan (kunci "Guru Mapel", JSON) agar spreadsheet sekolah
 * lama tidak perlu sheet baru: { ta: '2026/2027', guru: [{ nama, tugas: [{ rombel: 'R…', mapel: 'PJOK' }] }] }.
 *
 * Guru agama per agama (keputusan pemilik 10 Des 2026): tugas mapel agama boleh membawa { agama: 'Kristen' }.
 * Guru itu hanya memegang siswa dan TP agama tersebut; agama lain tetap dipegang guru kelas (atau guru agama lain).
 * Tugas tanpa agama = semua agama (seperti sebelumnya).
 */

var KUNCI_GURU_MAPEL = 'Guru Mapel';
var MAKS_GURU_MAPEL = 40;
var MAKS_SALAH_GANTI_PERAN = 5;

/* Aksi yang selalu boleh, juga di Meja Guru. */
var AKSI_TANPA_PERAN = ['sesi', 'keluar', 'peranInfo', 'pilihPeran', 'lepasPeran', 'gantiPeran', 'gantiPin', 'kirimTestimoni', 'kelengkapan', 'unduhOffline', 'pesanOffline', 'logoSekolah']; // unduhOffline/pesanOffline: memeriksa peran sendiri (Offline.gs); logoSekolah: hanya membaca logo sampul
/* Aksi Beranda Sekolah (tidak tersedia di Meja Guru). */
var AKSI_OPERATOR = ['gantiSandi', 'simpanProfil', 'simpanRombel', 'hapusRombel', 'simpanMapel', 'hapusMulok', 'unduhExcel',
  'bukaKunciRapor', 'taBaruPratinjau', 'taBaruJalankan',
  'simpanGuruMapel', 'simpanLogo', 'aturPinGuru', 'tpAgamaBaru'];
/* Aksi wali kelas untuk satu rombel (req.rombel). */
var AKSI_WALI_ROMBEL = ['siswaRombel', 'simpanSiswa', 'kokRombel', 'simpanKok', 'simpanDimensiKok', 'hapusSubdimensiKok', 'simpanKegiatanKok',
  'waliRombel', 'simpanEkskul', 'simpanPresensi', 'simpanKenaikan', 'kunciRapor', 'rekapRombel'];
/* Transkrip & SKL: Beranda, atau Meja Guru wali kelas 6. */
var AKSI_KELAS6 = ['lulusData', 'simpanAturLulus', 'simpanLulus'];
/* Aksi untuk guru kelas mana pun (tidak terikat satu rombel). */
var AKSI_GURU_KELAS = ['simpanEkskulSekolah', 'simpanNarasi', 'programInfo', 'programMulai', 'programUlang', 'programBuka', 'programSimpan', 'programHapus',
  'pakaiProgramKok', 'programDocs', 'aktivasiKok'];

/* ---------- peran di dalam sesi ---------- */

/** Isi sesi = "npsn|garam16" atau "npsn|garam16|<peran JSON, encodeURIComponent>". */
function pecahIsiSesi_(isi) {
  var p = String(isi || '').split('|');
  var dasar = p[0] + '|' + (p[1] || ''), peran = null;
  if (p[2]) {
    try { peran = bersihkanPeran_(JSON.parse(decodeURIComponent(p[2]))); } catch (e) { peran = null; }
  }
  return { dasar: dasar, peran: peran };
}

/* encodeURIComponent tidak menghasilkan tanda "|", jadi aman di dalam isi sesi. */
function sandiPeran_(peran) {
  return encodeURIComponent(JSON.stringify(peran));
}

function simpanPeranSesi_(sesi, peran) {
  var kunci = 'sesi:' + hashToken_(sesi), cache = CacheService.getScriptCache();
  var isi = cache.get(kunci);
  if (!isi) return false;
  var dasar = pecahIsiSesi_(isi).dasar;
  cache.put(kunci, peran ? dasar + '|' + sandiPeran_(peran) : dasar, DETIK_SESI);
  return true;
}

/**
 * Peran Meja Guru yang dibersihkan: { k: ['R…'], g: 'Nama Guru Mapel', n: 'Nama tampil' } (k/g boleh salah satu kosong).
 * { o: true } (peran Operator versi awal) = tanpa peran = Beranda Sekolah.
 */
function bersihkanPeran_(p) {
  if (!p || typeof p !== 'object' || p.o) return null;
  var k = Array.isArray(p.k) ? p.k.map(teks_).filter(function (x) { return /^R[0-9a-f]{6,20}$/.test(x); }).slice(0, 12) : [];
  var g = teks_(p.g).slice(0, 60);
  if (!k.length && !g) return null;
  var hasil = { k: k, g: g, n: teks_(p.n).slice(0, 80) };
  // PIN Guru (76.xx): u = kunci orang, pv = PIN sudah diperiksa server saat pilihPeran (hanya diisi server, lihat pilihPeran_)
  if (p.u) hasil.u = teks_(p.u).slice(0, 80);
  if (p.pv) hasil.pv = 1;
  return hasil;
}

/* Nama pelaku simpanan di permintaan ini (Meja Guru), ditambahkan ke Log sekolah oleh catatSekolah_. */
var PELAKU_ = '';

/* ---------- pembagian tugas guru mapel ---------- */

function bacaGuruMapel_(ss, ta) {
  var isi = teks_(bacaKunciNilai_(ss, 'Pengaturan')[KUNCI_GURU_MAPEL]);
  if (!isi) return [];
  try {
    var d = JSON.parse(isi);
    if (!d || d.ta !== ta || !Array.isArray(d.guru)) return [];
    return d.guru.filter(function (g) { return g && teks_(g.nama); }).map(function (g) {
      return {
        nama: teks_(g.nama), nip: teks_(g.nip),
        tugas: (Array.isArray(g.tugas) ? g.tugas : []).map(function (t) {
          var a = AGAMA.indexOf(teks_(t.agama)) >= 0 ? teks_(t.agama) : '';
          return a ? { rombel: teks_(t.rombel), mapel: teks_(t.mapel).toUpperCase(), agama: a } : { rombel: teks_(t.rombel), mapel: teks_(t.mapel).toUpperCase() };
        })
      };
    });
  } catch (e) {
    return [];
  }
}

/** Peta "rombel|mapel" → nama guru mapel (semua agama/varian), dan "rombel|mapel|agama" → guru agama itu. */
function petaGuruMapel_(guru) {
  var peta = {};
  guru.forEach(function (g) { g.tugas.forEach(function (t) { peta[t.rombel + '|' + t.mapel + (t.agama ? '|' + t.agama : '')] = g.nama; }); });
  return peta;
}

/* Varian dasar: TP khusus rombel memakai "<varian>#<ID rombel>". */
function varianDasar_(v) {
  return teks_(v).split('#')[0];
}

/**
 * Hak satu peran di satu sekolah (dihitung sekali per permintaan):
 * { operator, rombelWali: {id:true}, rombelBaca: {id:true}, kelasRombel: {id: kelas}, boleh(rombel, mapel), bolehTp(kelas, mapel), label }
 */
function hakPeran_(ss, peran) {
  var ta = aturSekolah_(ss).tahunAjaran;
  var rombel = daftarRombel_(ss, ta), kelasRombel = {};
  rombel.forEach(function (r) { kelasRombel[r.id] = r.kelas; });
  if (!peran) {
    return { operator: true, ta: ta, kelasRombel: kelasRombel, rombelWali: null, rombelBaca: null,
      boleh: function () { return true; }, bolehTp: function () { return true; }, pemegang: function () { return ''; }, agamaku: function () { return []; } };
  }
  var guru = bacaGuruMapel_(ss, ta), peta = petaGuruMapel_(guru);
  var wali = {}, baca = {};
  (peran && peran.k || []).forEach(function (id) { if (kelasRombel[id]) { wali[id] = true; baca[id] = true; } });
  var tugasku = [];
  if (peran && peran.g) {
    guru.forEach(function (g) {
      if (g.nama !== peran.g) return;
      g.tugas.forEach(function (t) { if (kelasRombel[t.rombel]) { tugasku.push(t); baca[t.rombel] = true; } });
    });
  }
  // Agama yang dipegang guru mapel ini per "rombel|mapel" (tugas guru agama per agama).
  var agamaku = {};
  tugasku.forEach(function (t) { if (t.agama) (agamaku[t.rombel + '|' + t.mapel] = agamaku[t.rombel + '|' + t.mapel] || {})[t.agama] = true; });
  /* Nama pemegang mapel (untuk satu varian bila diberikan); '' = guru kelas. */
  function pemegang(rombelId, mapel, varian) {
    var dasar = rombelId + '|' + teks_(mapel).toUpperCase(), v = varianDasar_(varian);
    return (v && peta[dasar + '|' + v]) || peta[dasar] || '';
  }
  /* varian kosong = mapel secara umum (daftar mapel, papan kelengkapan); varian diisi = satu agama/seni (simpan nilai/TP). */
  function boleh(rombelId, mapel, varian) {
    mapel = teks_(mapel).toUpperCase();
    var v = varianDasar_(varian), p = pemegang(rombelId, mapel, v);
    if (p) return !!(peran && peran.g && p === peran.g);
    if (!v && agamaku[rombelId + '|' + mapel]) return true; // guru agama: mapel agama di rombel ini (sebagian siswa)
    return !!wali[rombelId];
  }
  function bolehTp(kelas, mapel, varian) {
    kelas = Number(kelas); mapel = teks_(mapel).toUpperCase();
    for (var id in kelasRombel) {
      if (kelasRombel[id] === kelas && boleh(id, mapel, varian)) return true;
    }
    return false;
  }
  return { operator: false, ta: ta, kelasRombel: kelasRombel, rombelWali: wali, rombelBaca: baca, boleh: boleh, bolehTp: bolehTp, pemegang: pemegang,
    agamaku: function (rombelId, mapel) { return Object.keys(agamaku[rombelId + '|' + teks_(mapel).toUpperCase()] || {}); } };
}

var PESAN_BUKAN_PERAN = 'Bagian ini bukan tugas Anda di Meja Guru. Bila perlu, tekan Kembali ke Beranda lalu pilih nama yang sesuai.';

/**
 * Pemeriksaan peran sebelum aksi dijalankan. Mengembalikan jawaban penolakan, atau null bila boleh.
 * Boleh juga menyesuaikan req (misalnya mapel bawaan layar nilai) agar halaman tidak menampilkan mapel orang lain.
 */
function periksaPeran_(sesi, req) {
  var aksi = req.aksi;
  var peran = sesi.peran;
  PELAKU_ = peran ? (peran.n || peran.g || '') : '';
  if (AKSI_TANPA_PERAN.indexOf(aksi) >= 0 || !peran) return null; // Beranda Sekolah: akses penuh
  if (AKSI_OPERATOR.indexOf(aksi) >= 0) return { ok: false, bukanPeran: true, pesan: 'Bagian ini ada di Beranda Sekolah. Tekan Kembali ke Beranda.' };
  var ss = bukaSekolah_(sesi.npsn);
  if (!peran.pv && bacaPinGuru_(ss).aktif) {
    // Peran dipilih sebelum PIN Guru dinyalakan (atau lewat jalan lain tanpa PIN): kembali ke pilih nama + PIN.
    if (req.sesi) simpanPeranSesi_(req.sesi, null);
    return { ok: false, bukanPeran: true, perluPin: true, pesan: 'Meja Guru sekarang memakai PIN. Pilih nama Anda lalu masukkan PIN.' };
  }
  var hak = hakPeran_(ss, peran);
  var rombel = teks_(req.rombel);
  if (AKSI_WALI_ROMBEL.indexOf(aksi) >= 0) {
    return hak.rombelWali[rombel] ? null : { ok: false, bukanPeran: true, pesan: 'Rombel ini bukan kelas Anda. ' + PESAN_BUKAN_PERAN };
  }
  if (AKSI_KELAS6.indexOf(aksi) >= 0) {
    var wali6 = Object.keys(hak.rombelWali).some(function (id) { return hak.kelasRombel[id] === 6; });
    return wali6 ? null : { ok: false, bukanPeran: true, pesan: 'Transkrip & SKL untuk wali kelas 6. ' + PESAN_BUKAN_PERAN };
  }
  if (AKSI_GURU_KELAS.indexOf(aksi) >= 0) {
    return Object.keys(hak.rombelWali).length ? null : { ok: false, bukanPeran: true, pesan: 'Bagian ini untuk guru kelas. ' + PESAN_BUKAN_PERAN };
  }
  if (aksi === 'nilaiRombel') {
    if (!hak.rombelBaca[rombel]) return { ok: false, bukanPeran: true, pesan: 'Rombel ini bukan kelas Anda. ' + PESAN_BUKAN_PERAN };
    return null; // daftar mapel disaring setelah dijawab (saringJawabanPeran_)
  }
  if (aksi === 'simpanNilai') {
    return hak.boleh(rombel, req.mapel, req.varian) ? null : { ok: false, bukanPeran: true, pesan: 'Mapel ini bukan bagian Anda di rombel ini. ' + PESAN_BUKAN_PERAN };
  }
  if (aksi === 'tpKelas' || aksi === 'tpEkspor') {
    var k = Number(req.kelas), ada = false;
    for (var id in hak.rombelBaca) if (hak.kelasRombel[id] === k) ada = true;
    return ada ? null : { ok: false, bukanPeran: true, pesan: 'Kelas ini bukan kelas Anda. ' + PESAN_BUKAN_PERAN };
  }
  if (aksi === 'simpanTp' || aksi === 'tpBawaan') {
    return hak.bolehTp(req.kelas, req.mapel, req.varian) ? null : { ok: false, bukanPeran: true, pesan: 'TP mapel ini bukan bagian Anda. ' + PESAN_BUKAN_PERAN };
  }
  // Aksi baca umum (dataSekolah, mapelSekolah) boleh; jawabannya disaring.
  if (['dataSekolah', 'mapelSekolah'].indexOf(aksi) >= 0) return null;
  return { ok: false, bukanPeran: true, pesan: PESAN_BUKAN_PERAN };
}

/** Menyaring jawaban aksi baca menurut peran (dipanggil setelah aksi dijalankan). */
function saringJawabanPeran_(sesi, req, res) {
  if (!res || !res.ok || !sesi.peran) return res;
  var aksi = req.aksi;
  if (['dataSekolah', 'nilaiRombel', 'tpKelas', 'tpEkspor'].indexOf(aksi) < 0) return res;
  var hak = hakPeran_(bukaSekolah_(sesi.npsn), sesi.peran);
  if (aksi === 'dataSekolah') {
    res.rombel = (res.rombel || []).filter(function (r) { return hak.rombelBaca[r.id]; });
    // Profil sekolah tetap tampil (untuk dibaca), tetapi tidak bisa disimpan (aksi operator).
  }
  if (aksi === 'nilaiRombel') {
    var rid = res.rombel && res.rombel.id;
    // Lihat nilai guru mapel (keputusan pemilik 7 Des 2026): guru kelas melihat mapel yang dipegang guru mapel di
    // rombelnya, hanya baca. Simpan tetap ditolak di periksaPeran_ (hak.boleh), jadi nilai mapel tetap wewenang guru mapel.
    var waliIni = !!hak.rombelWali[rid];
    res.mapelKelas = (res.mapelKelas || []).filter(function (m) {
      if (hak.boleh(rid, m.kode)) return true;
      var g = waliIni && hak.pemegang(rid, m.kode);
      if (g) m.lihat = g;
      return !!g;
    });
    if (res.mapel && res.mapel.jenis === 'agama' && Array.isArray(res.varianAda)) {
      // Guru agama hanya melihat agamanya; guru kelas melihat semua agama (yang dipegang guru agama: hanya lihat).
      res.varianAda = res.varianAda.filter(function (v) { return hak.boleh(rid, res.mapel.kode, v) || (waliIni && hak.pemegang(rid, res.mapel.kode, v)); });
    }
    if (res.mapel && !hak.boleh(rid, res.mapel.kode, res.varian)) res.hanyaLihat = { guru: hak.pemegang(rid, res.mapel.kode, res.varian) };
  }
  if (aksi === 'tpKelas') {
    res.mapel = (res.mapel || []).filter(function (m) { return hak.bolehTp(res.kelas, m.kode); });
    res.mapel.forEach(function (m) {
      if (m.jenis === 'agama' && Array.isArray(m.varian)) m.varian = m.varian.filter(function (v) { return hak.bolehTp(res.kelas, m.kode, v); });
    });
  }
  if (aksi === 'tpEkspor' && Array.isArray(res.berkas)) {
    res.berkas = res.berkas.filter(function (b) { return !b.mapel || hak.bolehTp(req.kelas, b.mapel, b.varian); });
  }
  return res;
}

/**
 * nilaiRombel tanpa mapel (atau mapel orang lain) → pakai mapel pertama yang boleh, agar layar nilai
 * langsung membuka mapel milik guru ini.
 */
function sesuaikanPermintaanPeran_(sesi, req) {
  if (req.aksi !== 'nilaiRombel' || !sesi.peran) return req;
  var ss = bukaSekolah_(sesi.npsn), hak = hakPeran_(ss, sesi.peran), rombel = teks_(req.rombel);
  if (req.mapel && hak.boleh(rombel, req.mapel)) {
    // Guru agama: buka langsung agamanya bila agama yang diminta bukan bagiannya.
    var ag = hak.agamaku(rombel, req.mapel);
    if (ag.length && (!teks_(req.varian) || !hak.boleh(rombel, req.mapel, req.varian))) req.varian = ag[0];
    return req;
  }
  if (req.mapel && hak.rombelWali[rombel] && hak.pemegang(rombel, req.mapel)) return req; // guru kelas: lihat saja
  var kelas = hak.kelasRombel[rombel];
  if (!kelas) return req;
  var pertama = mapelAktifKelas_(ss, hak.ta, kelas).filter(function (m) { return hak.boleh(rombel, m.kode); })[0];
  if (pertama) {
    req.mapel = pertama.kode;
    var ag2 = hak.agamaku(rombel, req.mapel);
    if (ag2.length && (!teks_(req.varian) || !hak.boleh(rombel, req.mapel, req.varian))) req.varian = ag2[0]; // guru agama: langsung agamanya
  }
  return req;
}

/* ---------- aksi ---------- */

/** Pilihan peran untuk layar "Mulai sebagai…", dan peran yang sedang dipakai. */
function peranInfo_(sesi) {
  var ss = bukaSekolah_(sesi.npsn), ta = aturSekolah_(ss).tahunAjaran;
  var rombel = daftarRombel_(ss, ta), label = {};
  rombel.forEach(function (r) { label[r.id] = { kelas: r.kelas, label: labelRombel_(r) }; });
  var namaMapel = {};
  bacaTabel_(ss, 'Mapel Aktif').forEach(function (m) {
    if (teks_(m['Tahun Ajaran']) === ta) namaMapel[teks_(m['Kode Mapel'])] = teks_(m['Nama di Rapor']);
  });
  var guru = bacaGuruMapel_(ss, ta).map(function (g) {
    return {
      nama: g.nama, nip: g.nip,
      tugas: g.tugas.filter(function (t) { return label[t.rombel]; }).map(function (t) {
        return { rombel: t.rombel, kelas: label[t.rombel].kelas, label: label[t.rombel].label, mapel: t.mapel, agama: t.agama || '',
          namaMapel: t.agama ? namaMapelAgama_(t.agama) : (namaMapel[t.mapel] || t.mapel) };
      })
    };
  });
  // Mapel aktif per kelas, untuk layar pembagian tugas (operator).
  var mapelKelas = {};
  for (var k = 1; k <= 6; k++) {
    mapelKelas[k] = mapelAktifKelas_(ss, ta, k).map(function (m) { return { kode: m.kode, nama: m.nama, jenis: m.jenis }; });
  }
  var orangList = daftarOrang_(rombel, guru), pin = bacaPinGuru_(ss);
  orangList.forEach(function (o) { var k = kunciOrang_(o.nama); o.pinGanti = !!pin.pin[k]; if (pin.tanpa[k]) { o.tanpaPin = true; o.tanpaOleh = pin.tanpa[k].oleh || ''; } });
  var uSaya = sesi.peran && sesi.peran.pv && sesi.peran.u;
  return {
    ok: true, tahunAjaran: ta, peran: sesi.peran || null,
    orang: orangList,
    rombel: rombel.map(function (r) { return { id: r.id, kelas: r.kelas, label: labelRombel_(r), wali: r.wali, nip: r.nip }; }),
    guruMapel: guru, mapelKelas: mapelKelas, adaSiswa: rombel.length > 0,
    pinAktif: pin.aktif, pinAwal: !!(uSaya && !pin.pin[uSaya] && !pin.tanpa[uSaya]), tanpaPin: !!(uSaya && pin.tanpa[uSaya])
  };
}

/** Daftar ORANG untuk layar Meja Guru: wali kelas (dari Rombel) digabung dengan guru mapel bernama sama. */
function daftarOrang_(rombel, guru) {
  var orang = {}, urut = [];
  function tambah(nama) {
    var kunci = nama.toLowerCase();
    if (!orang[kunci]) { orang[kunci] = { nama: nama, k: [], g: '', tugas: [] }; urut.push(kunci); }
    return orang[kunci];
  }
  rombel.forEach(function (r) {
    var o = tambah(r.wali || ('Guru Kelas ' + labelRombel_(r)));
    o.k.push(r.id);
    o.tugas.push('Guru Kelas ' + labelRombel_(r).replace(/^Kelas /, ''));
    if (!r.wali) o.tanpaNama = true;
  });
  guru.forEach(function (g) {
    var o = tambah(g.nama);
    o.g = g.nama;
    var per = {};
    (g.tugas || []).forEach(function (t) { (per[t.namaMapel] = per[t.namaMapel] || []).push(t.label.replace(/^Kelas /, '')); });
    Object.keys(per).forEach(function (m) { o.tugas.push(m + ' ' + per[m].join(', ')); });
  });
  return urut.map(function (k) { return orang[k]; });
}

/** Memilih peran pertama kali (tanpa kata sandi). Bila sudah punya peran, harus lewat gantiPeran. */
function pilihPeran_(sesi, reqSesi, peranBaru, pin, ingat, token) {
  var p = bersihkanPeran_(peranBaru);
  if (!p) return { ok: false, pesan: 'Pilih nama Anda terlebih dahulu.' };
  delete p.u; delete p.pv;   // hanya server yang mengisi
  var ss = bukaSekolah_(sesi.npsn), ta = aturSekolah_(ss).tahunAjaran, ada = {}, wali = [];
  var daftarR = daftarRombel_(ss, ta);
  daftarR.forEach(function (r) { ada[r.id] = r; });
  var dataPin = bacaPinGuru_(ss), pinAwal = false;
  if (dataPin.aktif) {
    // Mode PIN Guru: peran diambil dari daftar orang (bukan dari halaman), lalu PIN orang itu diperiksa.
    var guruNama = bacaGuruMapel_(ss, ta).map(function (g) { return { nama: g.nama }; });
    var orang = daftarOrang_(daftarR, guruNama).filter(function (o) {
      return (p.g && o.g === p.g) || p.k.some(function (id) { return o.k.indexOf(id) >= 0; });
    })[0];
    if (!orang) return { ok: false, pesan: 'Nama guru atau kelas tidak ditemukan. Muat ulang halaman lalu pilih lagi.' };
    var kunci = kunciOrang_(orang.nama), tokenBaru = '';
    if (dataPin.tanpa[kunci]) {
      // Guru Tanpa PIN (dipilih guru sendiri atau Admin): cukup memilih nama.
    } else if (!teks_(pin) && teks_(token) && tokenCocok_(dataPin, kunci, token)) {
      // Perangkat yang sudah diingat: masuk tanpa mengetik PIN lagi.
    } else {
      if (!teks_(pin)) return { ok: false, perluPin: true, nama: orang.nama, pesan: 'Masukkan PIN Anda untuk masuk Meja Guru.' };
      var cek = periksaPinGuru_(sesi.npsn, dataPin, kunci, pin);
      if (!cek.ok) return cek;
      if (ingat) tokenBaru = ingatPerangkat_(ss, kunci);
    }
    pinAwal = !dataPin.pin[kunci] && !dataPin.tanpa[kunci];
    p = { k: orang.k.slice(), g: orang.g || '', n: '', u: kunci, pv: 1 };
  }
  p.k = p.k.filter(function (id) { return ada[id]; });
  if (p.g && !bacaGuruMapel_(ss, ta).some(function (g) { return g.nama === p.g; })) p.g = '';
  if (!p.k.length && !p.g) return { ok: false, pesan: 'Nama guru atau kelas tidak ditemukan. Muat ulang halaman lalu pilih lagi.' };
  p.k.forEach(function (id) { if (ada[id].wali && wali.indexOf(ada[id].wali) < 0) wali.push(ada[id].wali); });
  p.n = p.g || wali.join(', ') || ('Guru Kelas ' + p.k.map(function (id) { return labelRombel_(ada[id]); }).join(', '));
  if (!simpanPeranSesi_(reqSesi, p)) return { ok: false, sesiHabis: true, pesan: 'Sesi berakhir. Silakan masuk lagi.' };
  var jawab = { ok: true, peran: p, pinAwal: pinAwal, pesan: 'Selamat datang di Meja Guru.' };
  if (dataPin.aktif && tokenBaru) jawab.tokenPerangkat = tokenBaru;
  return jawab;
}

/** Kembali ke Beranda Sekolah. Tanpa kata sandi, kecuali Mode PIN Guru menyala (PIN Admin = kata sandi sekolah). */
function lepasPeran_(sesi, reqSesi, sandi) {
  if (sesi && sesi.peran && bacaPinGuru_(bukaSekolah_(sesi.npsn)).aktif) {
    if (!teks_(sandi)) return { ok: false, perluSandi: true, pesan: 'Masukkan kata sandi sekolah untuk membuka Beranda Sekolah.' };
    return gantiPeran_(sesi, reqSesi, sandi);
  }
  if (!simpanPeranSesi_(reqSesi, null)) return { ok: false, sesiHabis: true, pesan: 'Sesi berakhir. Silakan masuk lagi.' };
  return { ok: true };
}

/* ---------- PIN Guru (pemilik 22–23 Des 2026, rencana/DND-KARTU-PIN.md §7) ----------
 * Pilihan per sekolah, bawaan MATI. Disimpan di Pengaturan "PIN Guru" (JSON):
 *   { aktif: true/false, pin: { "<nama guru huruf kecil>": { h: hash, g: garam, w: waktu ganti } } }
 * Guru yang belum mengganti PIN tidak punya entri: PIN-nya = kata sandi sekolah (PIN awal).
 * PIN baru bebas, minimal 4 huruf/angka, tidak boleh sama dengan kata sandi sekolah. Hanya hash yang disimpan.
 */
var KUNCI_PIN_GURU = 'PIN Guru';
var MAKS_SALAH_PIN = 5;
var DETIK_TAHAN_PIN = 900;
var PANJANG_MIN_PIN = 4;

function kunciOrang_(nama) { return teks_(nama).replace(/\s+/g, ' ').toLowerCase(); }

function bacaPinGuru_(ss) {
  var isi = teks_(bacaKunciNilai_(ss, 'Pengaturan')[KUNCI_PIN_GURU]), d = null;
  if (isi) { try { d = JSON.parse(isi); } catch (e) { d = null; } }
  return { aktif: !!(d && d.aktif), pin: d && d.pin && typeof d.pin === 'object' ? d.pin : {},
    ingat: d && d.ingat && typeof d.ingat === 'object' ? d.ingat : {},
    tanpa: d && d.tanpa && typeof d.tanpa === 'object' ? d.tanpa : {} };   // 25 Des 2026: guru Tanpa PIN { "<nama>": { w, oleh } }
}
function tulisPinGuru_(ss, d) {
  aturPengaturan_(ss, KUNCI_PIN_GURU, JSON.stringify({ aktif: !!d.aktif, pin: d.pin || {}, ingat: d.ingat || {}, tanpa: d.tanpa || {} }), 'PIN Meja Guru (teracak). Jangan diubah manual.');
}

/* Perangkat yang diingat (pemilik 23 Des 2026: "agar tidak berulangkali memasukkan pin"): sesudah PIN benar, perangkat guru
   menerima tanda rahasia acak (bukan PIN). Server hanya menyimpan hash-nya: ingat["<nama>"] = [{ h, s: berlaku sampai (ms) }].
   Paling banyak 5 perangkat per guru, berlaku 90 hari. Ganti PIN atau Admin atur ulang PIN = semua perangkat dilupakan. */
var HARI_INGAT_PERANGKAT = 90;
var MAKS_PERANGKAT_INGAT = 5;
function tokenCocok_(dataPin, kunci, token) {
  var h = hashToken_('pin|' + teks_(token)), kini = new Date().getTime();
  return (dataPin.ingat[kunci] || []).some(function (x) { return x && x.s > kini && samaPersis_(x.h, h); });
}
function ingatPerangkat_(ss, kunci) {
  var t = acak_();
  denganKunci_(function () {
    var d = bacaPinGuru_(ss), kini = new Date().getTime();
    var daftar = (d.ingat[kunci] || []).filter(function (x) { return x && x.s > kini; });
    daftar.push({ h: hashToken_('pin|' + t), s: kini + HARI_INGAT_PERANGKAT * 86400000 });
    d.ingat[kunci] = daftar.slice(-MAKS_PERANGKAT_INGAT);
    tulisPinGuru_(ss, d);
  });
  return t;
}

/** Teks cocok dengan kata sandi sekolah? */
function cocokSandiSekolah_(npsn, teks) {
  var s = cariSekolah_('npsn', npsn);
  return !!(s && teks && (samaPersis_(hashSandi_(String(teks), s.garam), s.hash) || samaPersis_(hashSandi_(String(teks).trim(), s.garam), s.hash)));
}

/** Memeriksa PIN seorang guru: PIN miliknya bila sudah diganti, selain itu kata sandi sekolah. Salah 5× → tunggu 15 menit. */
function periksaPinGuru_(npsn, dataPin, kunci, pin) {
  var cache = CacheService.getScriptCache(), hitung = 'pinSalah:' + hashToken_(npsn + '|' + kunci);
  var salah = Number(cache.get(hitung)) || 0;
  if (salah >= MAKS_SALAH_PIN) return { ok: false, tertahan: true, pesan: 'PIN salah ' + MAKS_SALAH_PIN + ' kali. Tunggu 15 menit, lalu coba lagi. Lupa PIN? Minta Admin sekolah mengatur ulang.' };
  var milik = dataPin.pin[kunci], teks = String(pin == null ? '' : pin);
  var benar = milik ? (samaPersis_(hashSandi_(teks, milik.g), milik.h) || samaPersis_(hashSandi_(teks.trim(), milik.g), milik.h))
    : cocokSandiSekolah_(npsn, teks);
  if (!benar) {
    cache.put(hitung, String(salah + 1), DETIK_TAHAN_PIN);
    var sisa = MAKS_SALAH_PIN - salah - 1;
    return { ok: false, pinSalah: true, pesan: sisa > 0 ? 'PIN salah. Sisa ' + sisa + ' kali percobaan.' : 'PIN salah ' + MAKS_SALAH_PIN + ' kali. Tunggu 15 menit, lalu coba lagi. Lupa PIN? Minta Admin sekolah mengatur ulang.' };
  }
  cache.remove(hitung);
  return { ok: true };
}

/** Guru di Meja Guru mengganti PIN-nya sendiri. */
function gantiPin_(sesi, lama, baru, ingat, tanpa) {
  var peran = sesi.peran;
  if (!peran || !peran.pv || !peran.u) return { ok: false, pesan: 'Masuk Meja Guru dengan PIN dulu, lalu ganti PIN.' };
  var ss = bukaSekolah_(sesi.npsn), dataPin = bacaPinGuru_(ss);
  if (!dataPin.aktif) return { ok: false, pesan: 'PIN Guru tidak dinyalakan di sekolah ini.' };
  var sedangTanpa = !!dataPin.tanpa[peran.u];
  if (tanpa) {
    // 25 Des 2026: guru memilih Tanpa PIN sendiri. PIN sekarang harus benar dulu.
    if (sedangTanpa) return { ok: true, pesan: 'Anda sudah masuk Meja Guru tanpa PIN.' };
    var c = periksaPinGuru_(sesi.npsn, dataPin, peran.u, lama);
    if (!c.ok) return c.pinSalah ? { ok: false, pinSalah: true, pesan: c.pesan.replace(/^PIN salah/, 'PIN sekarang salah') } : c;
    return denganKunci_(function () {
      var d = bacaPinGuru_(ss);
      delete d.pin[peran.u]; delete d.ingat[peran.u];
      d.tanpa[peran.u] = { w: new Date().toISOString(), oleh: 'guru' };
      tulisPinGuru_(ss, d);
      catatSekolah_(ss, 'guru memilih Tanpa PIN', peran.n || peran.g || '');
      return { ok: true, tanpaPin: true, pesan: 'Tersimpan: Anda masuk Meja Guru tanpa PIN, cukup memilih nama. Bisa pakai PIN lagi kapan saja lewat tombol 🔐 Pakai PIN.' };
    });
  }
  var b = String(baru == null ? '' : baru).trim();
  if (b.length < PANJANG_MIN_PIN) return { ok: false, pesan: 'PIN baru minimal ' + PANJANG_MIN_PIN + ' huruf atau angka.' };
  if (b.length > 40) return { ok: false, pesan: 'PIN baru terlalu panjang (paling banyak 40).' };
  var cek = sedangTanpa ? { ok: true } : periksaPinGuru_(sesi.npsn, dataPin, peran.u, lama);   // guru Tanpa PIN membuat PIN baru tanpa PIN lama
  if (!cek.ok) return cek.pinSalah ? { ok: false, pinSalah: true, pesan: cek.pesan.replace(/^PIN salah/, 'PIN lama salah') } : cek;
  if (cocokSandiSekolah_(sesi.npsn, b)) return { ok: false, pesan: 'PIN baru tidak boleh sama dengan kata sandi sekolah. Pilih PIN lain.' };
  return denganKunci_(function () {
    var d = bacaPinGuru_(ss), garam = acak_();
    d.pin[peran.u] = { h: hashSandi_(b, garam), g: garam, w: new Date().toISOString() };
    delete d.ingat[peran.u];   // PIN diganti: perangkat lain yang diingat harus memakai PIN baru
    delete d.tanpa[peran.u];
    var t = '';
    if (ingat) { t = acak_(); d.ingat[peran.u] = [{ h: hashToken_('pin|' + t), s: new Date().getTime() + HARI_INGAT_PERANGKAT * 86400000 }]; }
    tulisPinGuru_(ss, d);
    catatSekolah_(ss, 'ganti PIN guru', peran.n || peran.g || '');
    var j = { ok: true, pesan: 'PIN baru tersimpan. Pakai PIN ini saat masuk Meja Guru berikutnya.' };
    if (t) j.tokenPerangkat = t;
    return j;
  });
}

/** Admin (Beranda Sekolah): menyalakan/mematikan PIN Guru, atau mengatur ulang PIN seorang guru ke PIN awal. */
function aturPinGuru_(npsn, req) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var d = bacaPinGuru_(ss), pesan = '';
    if (typeof req.aktif === 'boolean') {
      d.aktif = req.aktif;
      catatSekolah_(ss, 'PIN Guru', req.aktif ? 'dinyalakan' : 'dimatikan');
      pesan = req.aktif ? 'PIN Guru dinyalakan. Guru masuk Meja Guru dengan PIN; PIN awal = kata sandi sekolah.' : 'PIN Guru dimatikan. Guru masuk Meja Guru cukup dengan memilih nama.';
    }
    if (teks_(req.aturUlang)) {
      var k = kunciOrang_(req.aturUlang);
      if (d.pin[k]) delete d.pin[k];
      delete d.ingat[k];   // perangkat yang diingat juga dilupakan
      var tadiTanpa = !!d.tanpa[k]; delete d.tanpa[k];
      catatSekolah_(ss, tadiTanpa ? 'guru kembali Pakai PIN (oleh Admin)' : 'atur ulang PIN guru', teks_(req.aturUlang).slice(0, 60));
      pesan = (tadiTanpa ? teks_(req.aturUlang) + ' kembali memakai PIN. PIN awal' : 'PIN ' + teks_(req.aturUlang) + ' kembali ke PIN awal') + ' (kata sandi sekolah).';
    }
    if (teks_(req.tanpaPin)) {
      // 25 Des 2026: Admin memberi Tanpa PIN untuk seorang guru.
      var kt = kunciOrang_(req.tanpaPin);
      delete d.pin[kt]; delete d.ingat[kt];
      d.tanpa[kt] = { w: new Date().toISOString(), oleh: 'admin' };
      catatSekolah_(ss, 'guru Tanpa PIN (oleh Admin)', teks_(req.tanpaPin).slice(0, 60));
      pesan = teks_(req.tanpaPin) + ' masuk Meja Guru tanpa PIN, cukup memilih nama.';
    }
    tulisPinGuru_(ss, d);
    var ganti = {}; Object.keys(d.pin).forEach(function (k) { ganti[k] = true; });
    var tanpaDaftar = {}; Object.keys(d.tanpa).forEach(function (k) { tanpaDaftar[k] = d.tanpa[k].oleh || ''; });
    return { ok: true, pesan: pesan, pinAktif: d.aktif, pinGanti: ganti, tanpaPin: tanpaDaftar };
  });
}

/** Mengganti peran: memeriksa kata sandi sekolah, lalu menghapus peran (halaman menampilkan pilihan lagi). */
function gantiPeran_(sesi, reqSesi, sandi) {
  var cache = CacheService.getScriptCache(), hitung = 'gantiPeran:' + hashToken_(reqSesi);
  var salah = Number(cache.get(hitung)) || 0;
  if (salah >= MAKS_SALAH_GANTI_PERAN) {
    keluar_(reqSesi);
    return { ok: false, sesiHabis: true, pesan: 'Kata sandi salah ' + MAKS_SALAH_GANTI_PERAN + ' kali. Silakan masuk lagi dengan akun sekolah.' };
  }
  var s = cariSekolah_('npsn', sesi.npsn);
  if (!s || !sandi || !(samaPersis_(hashSandi_(String(sandi), s.garam), s.hash) ||
      samaPersis_(hashSandi_(String(sandi).trim(), s.garam), s.hash))) {
    cache.put(hitung, String(salah + 1), 3600);
    return { ok: false, pesan: 'Kata sandi sekolah salah. Sisa ' + (MAKS_SALAH_GANTI_PERAN - salah - 1) + ' kali percobaan.' };
  }
  cache.remove(hitung);
  if (!simpanPeranSesi_(reqSesi, null)) return { ok: false, sesiHabis: true, pesan: 'Sesi berakhir. Silakan masuk lagi.' };
  return { ok: true, pesan: 'Silakan pilih peran baru.' };
}

/** Operator menyimpan pembagian tugas guru mapel: [{ nama, nip, tugas: [{ rombel, mapel, agama? }] }]. */
function simpanGuruMapel_(npsn, daftar) {
  var ss = bukaSekolah_(npsn);
  return denganKunci_(function () {
    var ta = aturSekolah_(ss).tahunAjaran, kelas = {};
    daftarRombel_(ss, ta).forEach(function (r) { kelas[r.id] = r.kelas; });
    var salah = [], namaDipakai = {}, pasangan = {}, bersih = [];
    (Array.isArray(daftar) ? daftar : []).forEach(function (g, i) {
      var nama = teks_(g && g.nama).replace(/\s+/g, ' ');
      var tugas = Array.isArray(g && g.tugas) ? g.tugas : [];
      if (!nama && !tugas.length) return;
      var baris = 'Guru ' + (i + 1) + ': ';
      if (!nama) { salah.push(baris + 'nama masih kosong.'); return; }
      if (nama.length > 60) salah.push(baris + 'nama terlalu panjang.');
      if (namaDipakai[nama.toLowerCase()]) salah.push(baris + 'nama "' + nama + '" tertulis dua kali.');
      namaDipakai[nama.toLowerCase()] = true;
      var t2 = [];
      tugas.forEach(function (t) {
        var r = teks_(t && t.rombel), m = teks_(t && t.mapel).toUpperCase(), a = teks_(t && t.agama);
        if (!kelas[r]) { salah.push(baris + 'rombel tidak ditemukan. Muat ulang halaman.'); return; }
        var mx = mapelAktifKelas_(ss, ta, kelas[r]).filter(function (x) { return x.kode === m; })[0];
        if (!mx) { salah.push(baris + 'mapel ' + m + ' tidak aktif di kelas ' + kelas[r] + '.'); return; }
        if (a && (mx.jenis !== 'agama' || AGAMA.indexOf(a) < 0)) { salah.push(baris + 'pilihan agama "' + a + '" tidak dikenal.'); return; }
        var umum = r + '|' + m, kunci = umum + (a ? '|' + a : '');
        var bentrok = pasangan[kunci] || (a ? pasangan[umum] : Object.keys(pasangan).filter(function (x) { return x.indexOf(umum + '|') === 0; }).map(function (x) { return pasangan[x]; })[0]);
        if (bentrok) {
          salah.push(baris + (a ? 'Pendidikan Agama ' + a : 'mapel ' + m) + ' di rombel itu sudah dipegang ' + bentrok + '.'); return;
        }
        pasangan[kunci] = nama;
        t2.push(a ? { rombel: r, mapel: m, agama: a } : { rombel: r, mapel: m });
      });
      if (!tugas.length) salah.push(baris + 'pilih minimal satu mapel dan rombel.');
      bersih.push({ nama: nama, nip: teks_(g.nip).slice(0, 30), tugas: t2 });
    });
    if (bersih.length > MAKS_GURU_MAPEL) salah.push('Paling banyak ' + MAKS_GURU_MAPEL + ' guru mapel.');
    if (salah.length) return { ok: false, salah: salah, pesan: salah[0] };
    aturPengaturan_(ss, KUNCI_GURU_MAPEL, JSON.stringify({ ta: ta, guru: bersih }),
      'Pembagian tugas guru mapel (diisi lewat aplikasi, jangan diubah manual).');
    catatSekolah_(ss, 'ubah guru mapel', bersih.map(function (g) { return g.nama + ' (' + g.tugas.length + ')'; }).join('; '));
    return { ok: true, guru: bersih, pesan: bersih.length + ' guru mapel tersimpan.' };
  });
}

/**
 * Papan kelengkapan rapor: per rombel, per mapel, berapa siswa yang nilainya lengkap (perhitungan sama dengan
 * Cek & Cetak Rapor), siapa pemegangnya (guru mapel atau wali kelas), dan kokurikuler/wali kelas.
 * Di Meja Guru hanya rombel/mapel milik guru itu.
 */
function kelengkapan_(sesi, req) {
  var ss = bukaSekolah_(sesi.npsn), atur = aturSekolah_(ss), ta = atur.tahunAjaran;
  var sem = Number(req && req.semester) === 2 ? 2 : Number(req && req.semester) === 1 ? 1 : atur.semester;
  var hak = hakPeran_(ss, sesi.peran || null);
  var peta = petaGuruMapel_(bacaGuruMapel_(ss, ta));
  var hasil = [];
  daftarRombel_(ss, ta).forEach(function (r) {
    if (hak.rombelBaca && !hak.rombelBaca[r.id]) return;
    var rk = rekapRombel_(sesi.npsn, { rombel: r.id, semester: sem });
    if (!rk.ok) return;
    var total = rk.siswa.length, mapel = [];
    // Beranda & wali kelas: semua mapel rombel (wali melihat juga mapel guru mapel, untuk mengingatkan).
    // Guru mapel (bukan wali rombel itu): hanya mapelnya. "milik" = mapel yang diisi sendiri oleh peran ini.
    var wali = hak.operator || hak.rombelWali[r.id];
    rk.mapel.forEach(function (m, i) {
      var milik = hak.boleh(r.id, m.kode);
      if (!wali && !milik) return;
      var lengkap = rk.siswa.filter(function (s) { return s.mapel[i] && s.mapel[i].lengkap; }).length;
      mapel.push({ kode: m.kode, nama: m.nama, lengkap: lengkap, total: total, pemegang: peta[r.id + '|' + m.kode] || r.wali || '',
        milik: !!(milik && !hak.operator), guruMapel: !!peta[r.id + '|' + m.kode] });
    });
    hasil.push({
      id: r.id, label: labelRombel_(r), kelas: r.kelas, wali: r.wali, total: total, mapel: mapel,
      siap: wali ? rk.siap : null,
      kelasLain: wali ? rk.siswa.filter(function (s) {
        return s.masalah.some(function (x) { return /^Kokurikuler|hadir|catatan|ekstra|kenaikan/i.test(x); });
      }).length : null,
      terkunci: !!rk.terkunci
    });
  });
  return { ok: true, tahunAjaran: ta, semester: sem, rombel: hasil };
}

/* ===== 🧪 Mode Coba: mesin yang sama dengan Berkas Offline, berjalan di peramban dengan data sekolah contoh (fiktif) ===== */
var OFFLINE_ = null;

/* Aksi yang boleh dicoba. Selain ini: "tersedia setelah sekolah mendaftar". Tidak ada yang menyentuh Drive, email, Pusat, atau AI. */
var AKSI_OFFLINE_ = ['sesi', 'peranInfo', 'pilihPeran', 'lepasPeran', 'kelengkapan', 'dataSekolah', 'mapelSekolah', 'siswaRombel',
  'nilaiRombel', 'simpanNilai', 'tpKelas', 'tpEkspor', 'simpanTp',
  'kokRombel', 'simpanKok', 'simpanDimensiKok', 'simpanKegiatanKok', 'simpanNarasi',
  'waliRombel', 'simpanEkskul', 'simpanEkskulSekolah', 'simpanPresensi', 'simpanKenaikan', 'rekapRombel', 'kunciRapor', 'bukaKunciRapor',
  'simpanProfil', 'simpanRombel', 'simpanSiswa', 'simpanMapel', 'hapusMulok', 'simpanGuruMapel',
  'lulusData', 'simpanAturLulus', 'simpanLulus'];

function pusat_() { return TANPA_ONLINE_(); }
function bukaSekolah_(npsn) { SEKOLAH_AKTIF_ = npsn; return OFFLINE_.ss; }
function bacaSesi_() { return OFFLINE_.sesi; }
function pengaturanPusat_() { return OFFLINE_.pusat.pengaturan; }
function aturKokPusat_() { return OFFLINE_.pusat.kok; }
function catatPusat_() {}
function ringkasSekolah_() { return OFFLINE_.sekolah; }
function layananSheets_() { return null; }
function ambilBatch_() { return null; }
function denganKunciSkrip_(fn) { return fn(); }
function denganKunciSekolah_(npsn, fn) { return fn(); }
function simpanPeranSesi_(s, p) { OFFLINE_.sesi.peran = p || null; return true; }

function layaniOffline_(req) {
  siapkanPermintaan_(req && req.aksi);
  try {
    if (!req || AKSI_OFFLINE_.indexOf(req.aksi) < 0) {
      return { ok: false, offlineTidak: true, cobaTidak: true, pesan: 'Bagian ini tersedia setelah sekolah Anda mendaftar. Pendaftaran gratis.' };
    }
    var sesi = OFFLINE_.sesi;
    var tolak = periksaPeran_(sesi, req);
    if (tolak) return tolak;
    req = sesuaikanPermintaanPeran_(sesi, req);
    return saringJawabanPeran_(sesi, req, jalankanAksiSesi_(sesi, req));
  } catch (err) {
    if (err && err.untukPengguna) return { ok: false, pesan: err.message };
    return { ok: false, pesan: 'Bagian ini belum bisa dicoba di Mode Coba. (' + (err && err.message) + ')' };
  }
}

function dariOffline_(v) { return v && typeof v === 'object' && '$t' in v ? new Date(v.$t) : v; }
function keOffline_(v) { return v instanceof Date ? { $t: v.getTime() } : (v === undefined || v === null ? '' : v); }

return {
  pasang: function (d) {
    var ss = new Spreadsheet_('coba-' + d.sekolah.npsn);
    STRUKTUR_SEKOLAH.forEach(function (st) {
      var sh = ss.insertSheet(st.nama), src = (d.sheet || {})[st.nama] || { baris: [] };
      sh.data = [st.kolom.slice()].concat((src.baris || []).map(function (r) { return r.map(dariOffline_); }));
      (st.teks || []).forEach(function (k) { sh.teks[st.kolom.indexOf(k)] = true; });
    });
    CACHE_OFFLINE_ = {};
    OFFLINE_ = { ss: ss, sesi: { npsn: d.sekolah.npsn, peran: d.peran || null, langganan: null }, sekolah: d.sekolah, pusat: d.pusat };
  },
  layani: function (req) { return JSON.parse(JSON.stringify(layaniOffline_(JSON.parse(JSON.stringify(req))))); },
  ekspor: function () {
    var hasil = {};
    OFFLINE_.ss.sheets.forEach(function (sh) {
      hasil[sh.nama] = { baris: sh.data.slice(1, sh.getLastRow()).map(function (r) { return r.map(keOffline_); }) };
    });
    return hasil;
  }
};

};
