/**
 * SERVER SIMULASI TKA (Google Apps Script, terikat pada Google Spreadsheet).
 *
 * Tugas server:
 *  1. Menilai jawaban siswa. Kunci jawaban hanya ada di sini (berkas Kunci.gs), tidak pernah dikirim ke peramban
 *     kecuali kepada pemegang kode akses yang sah.
 *  2. Memeriksa kode akses Pembahasan (lembar "Akses").
 *  3. Mencatat setiap pengerjaan (lembar "Nilai").
 *
 * Berkas di proyek Apps Script:
 *  - Code.gs  : berkas ini (boleh publik).
 *  - Kunci.gs : kunci jawaban & pembahasan (RAHASIA, dikirim terpisah oleh pengembang, JANGAN diunggah ke GitHub).
 *
 * Cara memasang: lihat tka/server/PANDUAN.md.
 */

var PENGATURAN = {
  MAKS_PERANGKAT: 50,         // satu kode akses boleh dipakai di berapa perangkat (HP/laptop) berbeda
  WA_ADMIN: '6281196939694',
  HARI_COBA_PREMIUM: 14,      // coba gratis Kelas Premium (sekali per kelas)
  COBA_ULANG_SEJAK: '2026-11-12T22:10:00Z',   // coba gratis yang dipakai sebelum tanggal ini dianggap belum dipakai (reset)
  KELAS_PER_KODE: 1,          // satu kode akses Pembahasan LAMA (Rp50.000) dapat mengaktifkan Kelas Premium untuk berapa kelas
  TANDA_KODE_SISWA: 'Kode siswa Rp20.000',   // isi kolom Catatan kode baru: khusus siswa pribadi, tidak mengaktifkan Kelas Premium
  JALUR_AKTIF: true,          // Jalur Belajar Bertahap: true = soal lama tidak lagi tercatat ke dasbor kelas (semua soal kelas lewat rilis guru)
  MIN_SISWA_BUKA_SOAL: 1,     // soal & kunci paket try out eksklusif baru terbuka untuk guru setelah sekian siswa di kelasnya mengumpulkan ujian paket itu
  AWAL_SEJAK: '2027-01-01T00:00:00Z',   // kelas yang dibuat sejak waktu ini memulai dengan Asesmen Awal; kelas lama hanya diingatkan
  AWAL_BAGIAN_SISWA: 0.8,     // fitur terbuka setelah sekian bagian siswa mengumpulkan asesmen awal di kedua mapel
  AWAL_HARI_BUKA: 7,          // fitur terbuka sendiri sekian hari setelah kelas dibuat, walau asesmen awal belum selesai
  AWAL_LAMA_MIN: 10,          // kelas lama dianggap sudah bila sekian siswa (atau setengah kelas) sudah mengerjakan paket lengkap di kedua mapel
  JEDA_KUMPUL_MENIT: 15       // tenggang pengumpulan setelah waktu mengerjakan habis (koneksi lambat)
};

var LEMBAR_AKSES = 'Akses';
var LEMBAR_NILAI = 'Nilai';
var KEPALA_AKSES = ['Kode', 'Nama', 'No. WA', 'Dibuat', 'Aktif', 'Perangkat', 'Dipakai', 'Terakhir dipakai', 'Catatan'];
var KEPALA_NILAI = ['Waktu', 'Nama', 'Sekolah', 'Kelas', 'Paket', 'Nilai', 'Terjawab', 'Kode akses', 'Perangkat', 'Provinsi', 'Kabupaten/Kota', 'Kecamatan', 'Kode kelas', 'Skor per soal', 'Ujian serentak', 'Jawaban'];
var LEMBAR_KELAS = 'Kelas';
var LEMBAR_UJIAN = 'Ujian';
var KEPALA_UJIAN = ['ID ujian', 'Kode kelas', 'Paket', 'Mulai', 'Selesai', 'Durasi (menit)', 'Dibuat', 'Status', 'Piagam dirilis', 'Mode ketat'];
var LEMBAR_PESERTA = 'Peserta Ujian';
var KEPALA_PESERTA = ['ID ujian', 'Nama', 'Mulai mengerjakan', 'Selesai', 'Nilai', 'Keluar halaman', 'Catatan keluar'];
/** Mode Ujian Ketat (keputusan pemilik 13 Des 2026): ujian serentak Premium, siswa keluar halaman 3 kali = jawaban dikumpulkan otomatis. */
var BATAS_KELUAR = 3;
var LEMBAR_RILIS = 'Rilis';
var KEPALA_RILIS = ['Kode kelas', 'Dibuka', 'Diperbarui', 'Waktu buka'];
var LEMBAR_KAPASITAS = 'Kapasitas';
var KEPALA_KAPASITAS = ['Waktu', 'Jenis', 'Aksi', 'Jam', 'Jumlah', 'Loket', 'Perangkat'];
var LEMBAR_KEMAJUAN = 'Kemajuan';
var LEMBAR_MATERI = 'Kunjungan Materi';
var KEPALA_MATERI = ['Waktu', 'Tanggal', 'Mapel', 'Indikator', 'Pembaca'];
var KEPALA_KEMAJUAN = ['Kunci', 'Kode kelas', 'Nama', 'Data', 'Diperbarui'];
var KEPALA_KELAS = ['Kode kelas', 'PIN guru', 'Nama guru', 'Sekolah', 'Kelas', 'No. WA', 'Dibuat', 'Daftar siswa', 'Premium sampai', 'Coba gratis dipakai', 'Catatan premium', 'Kode akses'];

/* ============================ DATA BESAR ============================ */
/* Kunci jawaban (kunci.html) dan bank soal server (bank-eksklusif.html, bank-kelas.html) disimpan sebagai JSON di
 * berkas HTML proyek, bukan di kode. Kode Apps Script dimuat ulang di setiap permintaan; data sebesar 2,5 MB di kode
 * menambah ±1 detik per permintaan. Berkas HTML baru dibaca saat benar-benar dibutuhkan (±50 ms) dan diingat selama
 * satu permintaan. Berkas ini tidak pernah disajikan doGet. Pemisahan dikerjakan workflow (tka/server/pisah-kunci.js). */
var DATA_BESAR_ = {};
function dataBesar_(nama) {
  if (!DATA_BESAR_.hasOwnProperty(nama)) DATA_BESAR_[nama] = JSON.parse(HtmlService.createHtmlOutputFromFile(nama).getContent());
  return DATA_BESAR_[nama];
}
function kunciTka_() {
  return typeof KUNCI_TKA !== 'undefined' ? KUNCI_TKA : dataBesar_('kunci');  // KUNCI_TKA: Kunci.gs lama (semua data di kode)
}

/* ============================ WEB APP ============================ */

function doGet(e) {
  if (e && e.parameter && e.parameter.aksi === 'statistik') return json_(statistik_());
  if (e && e.parameter && e.parameter.aksi === 'loket') return json_(loket_());
  return json_({ ok: true, layanan: 'Try Out TKA', paket: Object.keys(kunciTka_()) });
}

function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, pesan: 'Permintaan tidak valid.' }); }
  try {
    if (req.aksi === 'nilai') return json_(nilai_(req));
    if (req.aksi === 'loket') return json_(loket_());
    if (req.aksi === 'laporSibuk') return json_(laporSibuk_(req));
    if (req.aksi === 'cekKode') return json_(cekKode_(req));
    if (req.aksi === 'statistik') return json_(statistik_());
    if (req.aksi === 'buatKelas') return json_(buatKelas_(req));
    if (req.aksi === 'cekKelas') return json_(cekKelas_(req));
    if (req.aksi === 'dasbor') return json_(dasbor_(req));
    if (req.aksi === 'aturSiswa') return json_(aturSiswa_(req));
    if (req.aksi === 'cobaPremium') return json_(cobaPremium_(req));
    if (req.aksi === 'premiumDenganKode') return json_(premiumDenganKode_(req));
    if (req.aksi === 'buatUjian') return json_(buatUjian_(req));
    if (req.aksi === 'batalUjian') return json_(batalUjian_(req));
    if (req.aksi === 'cekUjian') return json_(cekUjian_(req));
    if (req.aksi === 'mulaiUjian') return json_(mulaiUjian_(req));
    if (req.aksi === 'statusUjian') return json_(statusUjian_(req));
    if (req.aksi === 'rilisPiagam') return json_(rilisPiagam_(req));
    if (req.aksi === 'piagam') return json_(piagam_(req));
    if (req.aksi === 'bankGuru') return json_(bankGuru_(req));
    if (req.aksi === 'pembahasanGuru') return json_(pembahasanGuru_(req));
    if (req.aksi === 'simpanRilis') return json_(simpanRilis_(req));
    if (req.aksi === 'admin') return json_(admin_(req));
    if (req.aksi === 'adminPremium') return json_(adminPremium_(req));
    if (req.aksi === 'adminBuatKode') return json_(adminBuatKode_(req));
    if (req.aksi === 'adminKodeSiswa') return json_(adminKodeSiswa_(req));
    if (req.aksi === 'adminButir') return json_(adminButir_(req));
    if (req.aksi === 'izinUlang') return json_(izinUlang_(req));
    if (req.aksi === 'petaSiswa') return json_(petaSiswa_(req));
    if (req.aksi === 'mulaiItem') return json_(mulaiItem_(req));
    if (req.aksi === 'latihanHarian') return json_(latihanHarian_(req));
    if (req.aksi === 'cobaGuru') return json_(cobaGuru_(req));
    if (req.aksi === 'materiPremium') return json_(materiPremium_(req));
    if (req.aksi === 'catatMateri') return json_(catatMateri_(req));
    return json_({ ok: false, pesan: 'Aksi tidak dikenal.' });
  } catch (err) {
    return json_({ ok: false, pesan: 'Server sedang sibuk. Coba lagi sebentar lagi. (' + err.message + ')' });
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* ============================ PENILAIAN ============================ */

/** Skor satu butir (0–1).
 *  pg  : benar = 1.
 *  pgk : (pilihan benar − pilihan salah) / banyak kunci, paling kecil 0.
 *  bs  : banyak pernyataan yang tepat / banyak pernyataan. */
function skorButir_(kunci, jawab) {
  if (jawab === undefined || jawab === null) return 0;
  // Kunci PG berupa daftar = beberapa pilihan sama-sama diterima (Contoh Soal 2026 MAT 15).
  if (kunci.t === 'pg') return (Array.isArray(kunci.k) ? kunci.k.indexOf(jawab) >= 0 : jawab === kunci.k) ? 1 : 0;
  if (kunci.t === 'pgk') {
    if (!Array.isArray(jawab)) return 0;
    var benar = 0, salah = 0, sudah = {};
    jawab.forEach(function (h) {
      if (sudah[h]) return; sudah[h] = true;
      if (kunci.k.indexOf(h) >= 0) benar++; else salah++;
    });
    return Math.max(0, benar - salah) / kunci.k.length;
  }
  if (kunci.t === 'bs') {
    if (!Array.isArray(jawab)) return 0;
    var cocok = 0;
    // k === null: pernyataan dibebaskan, semua jawaban dianggap benar (Contoh Soal 2026 MAT 14).
    kunci.k.forEach(function (k, i) { if (k === null || jawab[i] === k) cocok++; });
    return cocok / kunci.k.length;
  }
  return 0;
}

function terisi_(jawab) {
  if (jawab === undefined || jawab === null || jawab === '') return false;
  if (Array.isArray(jawab)) return jawab.some(function (x) { return x !== null && x !== undefined; });
  return true;
}

/** Menilai seluruh jawaban satu paket. */
function hitung_(bank, jawaban) {
  var nomor = Object.keys(bank), total = 0, terjawab = 0, skor = {};
  nomor.forEach(function (no) {
    var j = jawaban[no];
    skor[no] = skorButir_(bank[no], j);
    total += skor[no];
    if (terisi_(j)) terjawab++;
  });
  return { skor: skor, nilai: Math.round(total / nomor.length * 10000) / 100, terjawab: terjawab, jumlah: nomor.length };
}

function nilai_(req) {
  var bank = kunciTka_()[req.paket];
  if (!bank) return { ok: false, pesan: 'Paket soal tidak dikenal.' };
  var jawaban = (req.jawaban && typeof req.jawaban === 'object') ? req.jawaban : {};
  if (infoItem_(req.paket) && !req.ujian) return nilaiItem_(req, bank, jawaban);
  if (bankEksklusif_(req.paket) && !req.ujian && !req.lihatUlang) return { ok: false, pesan: 'Paket ini hanya dapat dikerjakan lewat ujian serentak.' };
  if (req.lihatUlang && !infoItem_(req.paket) && bankEksklusif_(req.paket) && !sudahUjian_(req)) return { ok: false, terkunci: true, pesan: 'Pembahasan paket ini terbuka setelah kamu mengumpulkan ujian serentaknya.' };
  // Jalur Belajar aktif: soal umum (Paket 1–2 lama dan latihan lama) tidak lagi masuk dasbor kelas, kecuali lewat ujian serentak.
  if (PENGATURAN.JALUR_AKTIF && !req.ujian && req.peserta && req.peserta.kodeKelas) req.peserta.kodeKelas = '';
  var h = hitung_(bank, jawaban);
  var akses = req.kode ? periksaKode_(req.kode, req.perangkat) : null;
  // Kelas Premium membuka semua latihan untuk siswa, tetapi kunci & pembahasan hanya untuk guru (dasbor) dan pemegang kode akses.
  var kelasPremium = (akses && akses.ok) ? null : premiumLewatKelas_(req.peserta);
  // Latihan per indikator: hanya set gratis yang terbuka untuk semua; set lain untuk Kelas Premium atau pemegang kode akses.
  if (latihanTerkunci_(req.paket) && !(akses && akses.ok) && !kelasPremium) {
    return { ok: false, terkunci: true, pesan: 'Latihan ini khusus Kelas Premium atau pemegang kode akses Pembahasan.' };
  }
  var uj = null;
  if (req.ujian && !req.lihatUlang) {
    uj = periksaKirimUjian_(req);
    if (!uj.ok) return uj;
    if (uj.sudah) return { ok: true, nilai: uj.nilai, terjawab: h.terjawab, jumlah: h.jumlah, premium: false, ujian: true };
  }
  if (uj) {
    var lama = catatPesertaUjian_(uj.id, req.peserta.nama, h.nilai, req.keluar, function (sh) { catatNilai_(req, h, akses && akses.ok ? akses.kode : '', sh); });
    if (lama) return { ok: true, nilai: lama.nilai, terjawab: h.terjawab, jumlah: h.jumlah, premium: false, ujian: true };
  } else if (!req.lihatUlang) catatNilai_(req, h, akses && akses.ok ? akses.kode : '');

  var hasil = { ok: true, nilai: h.nilai, terjawab: h.terjawab, jumlah: h.jumlah, premium: false };
  if (uj) hasil.ujian = true;
  var saran = saranLatihan_(req.paket, h.skor);
  if (saran.length) hasil.saran = saran;
  if (bahasGratis_(req.paket)) {
    hasil.rinci = {};
    Object.keys(bank).forEach(function (no) { hasil.rinci[no] = { skor: h.skor[no], kunci: bank[no].k, bahas: bank[no].b }; });
  }
  if (akses && akses.ok) {
    hasil.premium = true;
    hasil.nama = akses.nama;
    hasil.rinci = {};
    Object.keys(bank).forEach(function (no) { hasil.rinci[no] = { skor: h.skor[no], kunci: bank[no].k, bahas: bank[no].b }; });
  } else if (akses) {
    hasil.pesanKode = akses.pesan;
  }
  return hasil;
}

/** Paket yang kunci & pembahasannya terbuka untuk semua (Contoh Soal TKA SD 2026, sumber Kemendikdasmen). */
var PAKET_BAHAS_GRATIS = ['sd-mat-6', 'sd-bi-6'];
function bahasGratis_(paket) { return PAKET_BAHAS_GRATIS.indexOf(String(paket)) >= 0; }

/** Remedial otomatis: latihan per indikator untuk soal yang belum benar penuh (skor terendah dahulu, maksimal 5).
 *  Hanya nama latihan yang dikirim, bukan kunci jawaban. */
function saranLatihan_(paket, skor) {
  var m = /^sd-(mat|bi)-/.exec(String(paket));
  var peta = m && typeof LATIHAN_PETA !== 'undefined' ? LATIHAN_PETA[m[1]] : null;
  if (!peta) return [];
  var hasil = [];
  Object.keys(skor).filter(function (no) { return skor[no] < 1 && peta[no]; })
    .sort(function (a, b) { return skor[a] - skor[b] || a - b; })
    .forEach(function (no) { if (hasil.indexOf(peta[no]) < 0 && hasil.length < 5) hasil.push(peta[no]); });
  return hasil;
}

function latihanTerkunci_(paket) {
  if (!/^lt-/.test(String(paket))) return false;
  var gratis = typeof LATIHAN_GRATIS !== 'undefined' ? LATIHAN_GRATIS : [];
  return gratis.indexOf(paket) < 0;
}

/* ============================ KODE AKSES ============================ */

function rapikanKode_(kode) {
  return String(kode || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function cekKode_(req) {
  var a = periksaKode_(req.kode, req.perangkat);
  return a.ok ? { ok: true, nama: a.nama, kode: a.kode } : { ok: false, pesan: a.pesan };
}

/* Pemeriksaan kode dibuat ringan agar server tahan banyak siswa sekaligus (batas Apps Script 30 proses bersamaan):
 *  - Peta kode → baris disimpan di CacheService (10 menit), tidak membaca seluruh lembar Akses setiap kali.
 *  - Perangkat yang sudah terdaftar dilayani tanpa LockService (tanpa antre).
 *  - Lock hanya dipakai saat mendaftarkan perangkat baru; hitungan "Dipakai" diperbarui paling sering sejam sekali per kode.
 *  - Mengedit lembar Akses (atau membuat kode baru lewat menu) langsung mengosongkan cache. */
var CACHE_AKSES = 'akses_v2';
var CACHE_TTL = 600;
var PESAN_TIDAK_DIKENAL = 'Kode akses tidak dikenal. Periksa kembali penulisannya.';

function daftarPerangkat_(nilai) {
  return String(nilai || '').split(',').map(function (s) { return s.trim(); }).filter(String);
}

/** { KODERAPI: [nomorBaris, nama, aktif] } dari cache, atau dibaca ulang dari lembar Akses. */
function petaAkses_(paksa) {
  var cache = CacheService.getScriptCache();
  if (!paksa) {
    var c = cache.get(CACHE_AKSES);
    if (c) return JSON.parse(c);
  }
  var data = lembar_(LEMBAR_AKSES, KEPALA_AKSES).getDataRange().getValues();
  var peta = {};
  for (var r = 1; r < data.length; r++) {
    var k = rapikanKode_(data[r][0]);
    if (k) peta[k] = [r + 1, String(data[r][1] || ''), String(data[r][4] || '').trim().toUpperCase()];
  }
  try { cache.put(CACHE_AKSES, JSON.stringify(peta), CACHE_TTL); } catch (err) { /* terlalu besar: tanpa cache */ }
  return peta;
}

function lupakanAkses_(kodeRapi) {
  var cache = CacheService.getScriptCache();
  cache.remove(CACHE_AKSES);
  if (kodeRapi) cache.remove('dev_' + kodeRapi);
}

/** Memeriksa kode dan mendaftarkan perangkat baru bila masih ada kuota. */
function periksaKode_(kode, perangkat) {
  var dicari = rapikanKode_(kode);
  if (dicari.length < 6) return { ok: false, pesan: PESAN_TIDAK_DIKENAL };
  perangkat = String(perangkat || 'tanpa-id').slice(0, 40);
  var cache = CacheService.getScriptCache();
  var peta = petaAkses_(false), e = peta[dicari];
  if (!e) { peta = petaAkses_(true); e = peta[dicari]; }          // kode baru yang belum masuk cache
  if (!e) return { ok: false, pesan: PESAN_TIDAK_DIKENAL };
  if (e[2] && e[2] !== 'YA') return { ok: false, pesan: 'Kode akses ini sedang tidak aktif. Silakan hubungi Admin.' };

  var sh = lembar_(LEMBAR_AKSES, KEPALA_AKSES);
  var simpananDev = cache.get('dev_' + dicari);
  var daftar = simpananDev !== null ? daftarPerangkat_(simpananDev) : null;
  if (daftar === null) {
    var baris = sh.getRange(e[0], 1, 1, 6).getValues()[0];
    if (rapikanKode_(baris[0]) !== dicari) { lupakanAkses_(dicari); return periksaKodeLambat_(dicari, perangkat); }   // baris bergeser
    daftar = daftarPerangkat_(baris[5]);
    cache.put('dev_' + dicari, daftar.join(', '), CACHE_TTL);
  }

  if (daftar.indexOf(perangkat) >= 0) {
    // jalur cepat: perangkat sudah terdaftar, tanpa antre
    if (!cache.get('pakai_' + dicari)) {
      cache.put('pakai_' + dicari, '1', 3600);
      try { if (rapikanKode_(sh.getRange(e[0], 1).getValue()) === dicari) sh.getRange(e[0], 8).setValue(new Date()); } catch (err) { /* tidak penting */ }
    }
    return { ok: true, nama: e[1], kode: kodeAsli_(sh, e[0], dicari) };
  }
  return periksaKodeLambat_(dicari, perangkat);
}

function kodeAsli_(sh, baris, dicari) {
  var c = CacheService.getScriptCache(), k = c.get('asli_' + dicari);
  if (k) return k;
  k = String(sh.getRange(baris, 1).getValue());
  c.put('asli_' + dicari, k, 21600);
  return k;
}

/** Jalur lambat dengan lock: mendaftarkan perangkat baru (atau mencari ulang bila baris bergeser). */
function periksaKodeLambat_(dicari, perangkat) {
  var kunci = LockService.getScriptLock();
  kunci.waitLock(15000);
  try {
    var sh = lembar_(LEMBAR_AKSES, KEPALA_AKSES);
    var data = sh.getDataRange().getValues();
    for (var r = 1; r < data.length; r++) {
      if (rapikanKode_(data[r][0]) !== dicari) continue;
      var aktif = String(data[r][4]).trim().toUpperCase();
      if (aktif && aktif !== 'YA') return { ok: false, pesan: 'Kode akses ini sedang tidak aktif. Silakan hubungi Admin.' };
      var daftar = daftarPerangkat_(data[r][5]);
      if (daftar.indexOf(perangkat) < 0) {
        if (daftar.length >= PENGATURAN.MAKS_PERANGKAT) {
          return { ok: false, pesan: 'Kode akses ini sudah dipakai di ' + PENGATURAN.MAKS_PERANGKAT + ' perangkat. Hubungi Admin bila perlu dipindahkan ke perangkat baru.' };
        }
        daftar.push(perangkat);
        sh.getRange(r + 1, 6).setValue(daftar.join(', '));
      }
      sh.getRange(r + 1, 7, 1, 2).setValues([[(Number(data[r][6]) || 0) + 1, new Date()]]);
      CacheService.getScriptCache().put('dev_' + dicari, daftar.join(', '), CACHE_TTL);
      return { ok: true, nama: String(data[r][1] || ''), kode: String(data[r][0]) };
    }
    return { ok: false, pesan: PESAN_TIDAK_DIKENAL };
  } finally {
    kunci.releaseLock();
  }
}

/** Admin mengubah lembar Akses (menonaktifkan kode, mengosongkan Perangkat, menambah/menghapus baris):
 *  cache dikosongkan agar perubahan langsung berlaku. */
function onEdit(e) {
  try {
    if (!e || !e.range) return;
    var sh = e.range.getSheet(), awal = e.range.getRow(), n = Math.min(e.range.getNumRows(), 200);
    var cache = CacheService.getScriptCache();
    if (sh.getName() === LEMBAR_NILAI) { cache.put(CACHE_REV_NILAI, Date.now() + '-' + Math.random(), 21600); return; }
    if (sh.getName() === LEMBAR_RILIS) {
      sh.getRange(awal, 1, n, 1).getValues().forEach(function (b) { var k = rapikanKode_(b[0]); if (k) cache.remove('rilis_' + k); });
      return;
    }
    if (sh.getName() === LEMBAR_KELAS) {
      sh.getRange(awal, 1, n, 1).getValues().forEach(function (b) { var k = rapikanKode_(b[0]); if (k) cache.remove('kelas_' + k); });
      return;
    }
    if (sh.getName() !== LEMBAR_AKSES) return;
    cache.remove(CACHE_AKSES);
    sh.getRange(awal, 1, n, 1).getValues().forEach(function (b) { var k = rapikanKode_(b[0]); if (k) cache.remove('dev_' + k); });
  } catch (err) { /* abaikan */ }
}

/* ============================ PENCATATAN ============================ */

/* sh (opsional) = lembar Nilai yang sudah dibuka. Membuka lembar berarti membaca, dan membaca sesudah menulis memaksa
 * Google menyimpan dulu; dengan lembar yang dibuka lebih awal, kemajuan siswa dan baris nilai tersimpan dalam satu kali simpan. */
function catatNilai_(req, h, kode, sh) {
  try {
    var p = req.peserta || {};
    var potong = function (s) { return String(s || '').slice(0, 80); };
    (sh || lembar_(LEMBAR_NILAI, KEPALA_NILAI)).appendRow([new Date(), potong(p.nama), potong(p.sekolah), potong(p.kelas), req.paket, h.nilai, h.terjawab + '/' + h.jumlah, kode, potong(req.perangkat),
      potong(p.provinsi), potong(p.kabupaten), potong(p.kecamatan), rapikanKode_(p.kodeKelas).slice(0, 12),
      Object.keys(h.skor).sort(function (a, b) { return a - b; }).map(function (n) { return Math.round(h.skor[n] * 100) / 100; }).join(','),
      req.ujian ? String(req.ujian).slice(0, 12) : '', ringkasJawaban_(req.jawaban, h.skor)]);
  } catch (err) { /* pencatatan gagal tidak boleh menggagalkan penilaian */ }
}

/** Jawaban siswa per soal (urut nomor) untuk analisis butir: PG "B", PGK "AC", B/S "BSB" (B = kolom pertama), kosong "-". */
function ringkasJawaban_(jawaban, skor) {
  try {
    var j = (jawaban && typeof jawaban === 'object') ? jawaban : {};
    return Object.keys(skor).sort(function (a, b) { return a - b; }).map(function (no) {
      var x = j[no];
      if (x === undefined || x === null || x === '') return '-';
      if (Array.isArray(x)) return x.map(function (v) { return v === true ? 'B' : v === false ? 'S' : v === null || v === undefined ? '_' : String(v).charAt(0); }).join('') || '-';
      return String(x).charAt(0);
    }).join(',').slice(0, 400);
  } catch (e) { return ''; }
}

function lembar_(nama, kepala) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(nama);
  if (!sh) {
    sh = ss.insertSheet(nama);
    sh.getRange(1, 1, 1, kepala.length).setValues([kepala]).setFontWeight('bold').setBackground('#12314f').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  } else if (sh.getLastColumn() < kepala.length) {
    // lembar lama: tambahkan judul kolom baru tanpa mengubah data
    sh.getRange(1, 1, 1, kepala.length).setValues([kepala]).setFontWeight('bold').setBackground('#12314f').setFontColor('#ffffff');
  }
  return sh;
}

/* ============================ KELAS & DASBOR GURU ============================ */

/** Guru membuat kelas: mendapat kode kelas (dibagikan ke siswa) dan PIN guru (rahasia, untuk membuka dasbor). */
function buatKelas_(req) {
  var potong = function (s, n) { return String(s || '').trim().slice(0, n || 60); };
  var nama = potong(req.nama), kelas = potong(req.kelas, 30), sekolah = potong(req.sekolah, 80);
  if (!nama || !kelas || !sekolah) return { ok: false, pesan: 'Lengkapi nama guru, sekolah, dan kelas.' };
  var huruf = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  var kunci = LockService.getScriptLock();
  kunci.waitLock(15000);
  try {
    var sh = lembar_(LEMBAR_KELAS, KEPALA_KELAS);
    var ada = {};
    sh.getDataRange().getValues().slice(1).forEach(function (b) { ada[rapikanKode_(b[0])] = true; });
    var kode;
    do { kode = ''; for (var i = 0; i < 6; i++) kode += huruf.charAt(Math.floor(Math.random() * huruf.length)); } while (ada[kode]);
    var pin = String(Math.floor(100000 + Math.random() * 900000));
    sh.appendRow([kode, "'" + pin, nama, sekolah, kelas, "'" + potong(req.wa, 20), new Date(), rapikanSiswa_(req.siswa).join('\n')]);
    CacheService.getScriptCache().remove('kelas_' + kode);
    return { ok: true, kode: kode, pin: pin, nama: nama, sekolah: sekolah, kelas: kelas, siswa: rapikanSiswa_(req.siswa) };
  } finally { kunci.releaseLock(); }
}

/** Data kelas berdasarkan kode (disimpan sementara 5 menit agar perubahan manual di lembar Kelas cepat terbaca). */
function dataKelas_(kode) {
  kode = rapikanKode_(kode);
  if (kode.length < 4) return null;
  var c = CacheService.getScriptCache(), k = c.get('kelas_' + kode);
  if (k) return JSON.parse(k);
  var hasil = null;
  lembar_(LEMBAR_KELAS, KEPALA_KELAS).getDataRange().getValues().slice(1).some(function (b) {
    if (rapikanKode_(b[0]) !== kode) return false;
    hasil = { kode: kode, pin: String(b[1]).replace(/^'/, ''), guru: String(b[2]), sekolah: String(b[3]), kelas: String(b[4]), siswa: rapikanSiswa_(b[7]),
      premiumSampai: waktu_(b[8]), cobaDipakai: cobaDipakai_(b[9]), masaCoba: String(b[10] || '').indexOf('Coba') === 0, dibuat: waktu_(b[6]) };
    return true;
  });
  if (hasil) c.put('kelas_' + kode, JSON.stringify(hasil), 300);
  return hasil;
}

/** Daftar nama siswa: dari teks (satu nama per baris) atau array; dirapikan, tanpa duplikat, maksimal 60 nama. */
function rapikanSiswa_(v) {
  var a = Array.isArray(v) ? v : String(v || '').split(/\r?\n|;/);
  var lihat = {}, hasil = [];
  a.forEach(function (n) {
    n = String(n || '').replace(/^\s*\d+[.)]\s*/, '').replace(/\s+/g, ' ').trim().slice(0, 60);
    var k = n.toLowerCase();
    if (n && !lihat[k] && hasil.length < 60) { lihat[k] = 1; hasil.push(n); }
  });
  return hasil;
}

/** Guru mengubah daftar nama siswa (butuh PIN). */
function aturSiswa_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  var siswa = rapikanSiswa_(req.siswa);
  var kunci = LockService.getScriptLock();
  kunci.waitLock(15000);
  try {
    var sh = lembar_(LEMBAR_KELAS, KEPALA_KELAS), data = sh.getDataRange().getValues();
    for (var r = 1; r < data.length; r++) {
      if (rapikanKode_(data[r][0]) !== k.kode) continue;
      sh.getRange(r + 1, 8).setValue(siswa.join('\n'));
      CacheService.getScriptCache().remove('kelas_' + k.kode);
      return { ok: true, siswa: siswa };
    }
    return { ok: false, pesan: 'Kelas tidak ditemukan.' };
  } finally { kunci.releaseLock(); }
}

/** Bagian Premium Materi per Indikator (trik + latihan + jawaban), satu indikator, hanya untuk Kelas Premium.
 *  Isinya tersimpan di Kunci.gs (MATERI_PREMIUM_TKA, terenkripsi di repo), tidak lagi di berkas halaman. */
function materiPremium_(req) {
  var k = dataKelas_(req.kode);
  if (!k) return { ok: false, pesan: 'Kode kelas tidak ditemukan. Periksa kembali kode dari gurumu.' };
  if (!premiumAktif_(k)) return { ok: false, terkunci: true, pesan: 'Bagian ini khusus Kelas Premium.' };
  var semua = typeof MATERI_PREMIUM_TKA !== 'undefined' ? MATERI_PREMIUM_TKA : {};
  var m = semua[String(Number(req.no))];
  return m ? { ok: true, materi: m } : { ok: false, pesan: 'Materi indikator ini belum tersedia.' };
}

/** Pencatatan pemakaian (pemilik 21 Des 2026): satu baris per kunjungan halaman Materi per Indikator.
 *  Halaman mengirim paling sering sekali per perangkat per materi per hari. Tanpa nama/kode kelas (hanya peran). */
function catatMateri_(req) {
  var mp = req.mapel === 'bi' ? 'bi' : 'mat', no = Math.floor(Number(req.no));
  if (!(no >= 1 && no <= 40)) return { ok: false, pesan: 'Materi tidak dikenal.' };
  var peran = ['siswa', 'guru', 'umum'].indexOf(req.peran) >= 0 ? req.peran : 'umum', now = new Date();
  lembar_(LEMBAR_MATERI, KEPALA_MATERI).appendRow([now.getTime(), "'" + Utilities.formatDate(now, 'Asia/Jakarta', 'yyyy-MM-dd'), mp, no, peran]);
  return { ok: true };
}

/** Siswa memeriksa kode kelas sebelum mengerjakan (tanpa PIN). */
function cekKelas_(req) {
  var k = dataKelas_(req.kode);
  return k ? { ok: true, kode: k.kode, guru: k.guru, sekolah: k.sekolah, kelas: k.kelas, siswa: k.siswa || [], premium: premiumAktif_(k), jalur: PENGATURAN.JALUR_AKTIF } : { ok: false, pesan: 'Kode kelas tidak ditemukan. Periksa kembali kode dari gurumu.' };
}

/** Dasbor guru: semua pengerjaan siswa di kelas itu (butuh PIN). */
function dasbor_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  var baris = [], nilai = barisNilaiKelas_(k.kode);
  nilai.forEach(function (b) {
    baris.push({ waktu: b[0], nama: b[1], paket: b[2], nilai: b[3], terjawab: b[4], skor: b[5].split(',').filter(String).map(Number), ujian: b[6] });
  });
  return { ok: true, kelas: { kode: k.kode, guru: k.guru, sekolah: k.sekolah, kelas: k.kelas, dibuat: k.dibuat || 0 }, siswa: k.siswa || [], baris: baris, premium: infoPremium_(k), ujian: daftarUjian_(k.kode),
    rilis: dataRilis_(k.kode), rilisWaktu: rilisWaktu_(k.kode), kemajuan: kemajuanKelas_(k.kode), awal: statusAwal_(k, nilai), jalurAktif: PENGATURAN.JALUR_AKTIF, sekarang: Date.now() };
}

/* ============================ KELAS PREMIUM ============================ */
/* Kolom "Premium sampai" (I) di lembar Kelas menentukan status Premium. Diisi oleh:
 *  - guru sendiri: "Coba Premium gratis" sekali per kelas (PENGATURAN.HARI_COBA_PREMIUM hari), atau
 *  - Admin: menu "Aktifkan Kelas Premium…" setelah dukungan diterima (berlaku satu tahun ajaran). */

/* ---------- nilai satu kelas dari lembar Nilai (puluhan ribu baris milik semua sekolah) ----------
 * Bentuk ringkas satu baris: [waktu, nama, paket, nilai, terjawab, skor, ujian]; kolom lain tidak dibaca.
 * Hasil baca diingat di cache beserta nomor baris terakhir, sehingga pembukaan berikutnya hanya membaca baris baru.
 * Lembar Nilai hanya ditambah di bawah. Bila baris dihapus atau diurutkan, tanda baris terakhir tidak cocok lagi dan
 * semuanya dibaca ulang; bila diedit tangan, onEdit mengganti CACHE_REV_NILAI. Ingatan paling lama 12 jam. */
var JEDA_POTONG_NILAI = 1500, CACHE_REV_NILAI = 'nk_rev', UMUR_NILAI = 12 * 36e5, POTONG_CACHE = 90000;

function ringkasNilai_(waktu, nama, paket, nilai, terjawab, skor, ujian) {
  return [waktu instanceof Date ? waktu.getTime() : String(waktu), String(nama), String(paket), Number(nilai) || 0, String(terjawab), String(skor || ''), String(ujian || '')];
}
function tandaNilai_(b) { return [b[0] instanceof Date ? b[0].getTime() : String(b[0]), b[4], b[12]].join('|'); }

/** Membaca baris awal..akhir: kolom Kode kelas dulu, lalu hanya potongan yang memuat kelas itu dan hanya kolom yang dipakai. */
function bacaNilai_(sh, kode, awal, akhir) {
  var hasil = [], potong = [];
  if (akhir < awal) return hasil;
  var milik = sh.getRange(awal, 13, akhir - awal + 1, 1).getValues().map(function (b) { return !!b[0] && rapikanKode_(b[0]) === kode; });
  milik.forEach(function (ya, i) {
    if (!ya) return;
    var r = i + awal, p = potong[potong.length - 1];
    if (p && r - p[1] <= JEDA_POTONG_NILAI) p[1] = r; else potong.push([r, r]);
  });
  potong.forEach(function (p) {
    var n = p[1] - p[0] + 1, ab = sh.getRange(p[0], 1, n, 2).getValues(), eg = sh.getRange(p[0], 5, n, 3).getValues(), no = sh.getRange(p[0], 14, n, 2).getValues();
    for (var i = 0; i < n; i++) if (milik[p[0] + i - awal]) hasil.push(ringkasNilai_(ab[i][0], ab[i][1], eg[i][0], eg[i][1], eg[i][2], no[i][0], no[i][1]));
  });
  return hasil;
}

function ingatanNilai_(c, kode) {
  try {
    var m = JSON.parse(c.get('nk_' + kode) || 'null'), isi = '';
    if (!m || m.rev !== (c.get(CACHE_REV_NILAI) || '') || Date.now() - m.sejak > UMUR_NILAI) return null;
    for (var i = 0; i < m.n; i++) { var s = c.get('nk_' + kode + '_' + m.id + '_' + i); if (!s) return null; isi += s; }
    m.baris = JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(isi), 'application/x-gzip')).getDataAsString());
    return m.baris.length === m.jumlah ? m : null;
  } catch (e) { return null; }
}
function ingatNilai_(c, kode, m) {
  try {
    var isi = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(m.baris))).getBytes()), n = Math.ceil(isi.length / POTONG_CACHE);
    if (n > 12) return;
    var id = Math.random().toString(36).slice(2, 10);   // potongan dari dua permintaan bersamaan tidak tercampur
    for (var i = 0; i < n; i++) c.put('nk_' + kode + '_' + id + '_' + i, isi.slice(i * POTONG_CACHE, (i + 1) * POTONG_CACHE), 21600);
    c.put('nk_' + kode, JSON.stringify({ id: id, n: n, jumlah: m.baris.length, akhir: m.akhir, tanda: m.tanda, sejak: m.sejak, rev: m.rev }), 21600);
  } catch (e) { /* tanpa ingatan, dasbor tetap berjalan (membaca dari lembar) */ }
}

function barisNilaiKelas_(kode) {
  var sh = lembar_(LEMBAR_NILAI, KEPALA_NILAI), akhir = sh.getLastRow(), c = CacheService.getScriptCache(), lebar = KEPALA_NILAI.length - 1;
  if (akhir < 2) return [];
  var m = ingatanNilai_(c, kode), rev = m ? m.rev : c.get(CACHE_REV_NILAI) || '';
  if (m && m.akhir <= akhir) {
    // baris terakhir yang sudah dikenal ikut dibaca untuk memastikan susunan lembar belum berubah
    var pendek = akhir - m.akhir <= JEDA_POTONG_NILAI, v = sh.getRange(m.akhir, 1, pendek ? akhir - m.akhir + 1 : 1, lebar).getValues();
    if (tandaNilai_(v[0]) === m.tanda) {
      if (m.akhir === akhir) return m.baris;
      var baru = pendek ? v.slice(1).filter(function (b) { return b[12] && rapikanKode_(b[12]) === kode; }).map(function (b) { return ringkasNilai_(b[0], b[1], b[4], b[5], b[6], b[13], b[14]); })
        : bacaNilai_(sh, kode, m.akhir + 1, akhir);
      m.baris = m.baris.concat(baru); m.akhir = akhir; m.tanda = tandaNilai_(pendek ? v[v.length - 1] : sh.getRange(akhir, 1, 1, lebar).getValues()[0]);
      ingatNilai_(c, kode, m);
      return m.baris;
    }
  }
  var tanda = tandaNilai_(sh.getRange(akhir, 1, 1, lebar).getValues()[0]), baris = bacaNilai_(sh, kode, 2, akhir);
  ingatNilai_(c, kode, { baris: baris, akhir: akhir, tanda: tanda, sejak: Date.now(), rev: rev });
  return baris;
}

function waktu_(v) {
  if (v instanceof Date) return v.getTime();
  var t = v ? new Date(v).getTime() : 0;
  return isNaN(t) ? 0 : t;
}

/** Coba gratis dianggap terpakai hanya bila dipakai sejak tanggal reset terakhir. */
function cobaDipakai_(v) { return !!v && waktu_(v) >= waktu_(PENGATURAN.COBA_ULANG_SEJAK); }

function premiumAktif_(k) { return !!(k && k.premiumSampai && k.premiumSampai > Date.now()); }

function infoPremium_(k) {
  return { aktif: premiumAktif_(k), sampai: k.premiumSampai || 0, cobaDipakai: !!k.cobaDipakai, masaCoba: !!k.masaCoba, hariCoba: PENGATURAN.HARI_COBA_PREMIUM, minSiswaBuka: PENGATURAN.MIN_SISWA_BUKA_SOAL };
}

/** Siswa di Kelas Premium boleh mengerjakan semua latihan. Bila guru mengisi daftar siswa, nama harus ada di daftar. */
function premiumLewatKelas_(peserta) {
  var kode = peserta && peserta.kodeKelas;
  if (!kode) return null;
  var k = dataKelas_(kode);
  if (!premiumAktif_(k)) return null;
  if (k.siswa && k.siswa.length) {
    var nama = String(peserta.nama || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!k.siswa.some(function (n) { return n.toLowerCase() === nama; })) return null;
  }
  return k.kelas + ' · ' + k.sekolah;
}

function ubahKelas_(kode, ubah) {
  var kunci = LockService.getScriptLock();
  kunci.waitLock(15000);
  try {
    var sh = lembar_(LEMBAR_KELAS, KEPALA_KELAS), data = sh.getDataRange().getValues();
    for (var r = 1; r < data.length; r++) {
      if (rapikanKode_(data[r][0]) !== kode) continue;
      var baris = data[r].slice(0, KEPALA_KELAS.length);
      while (baris.length < KEPALA_KELAS.length) baris.push('');
      var hasil = ubah(baris);
      if (hasil && hasil.ok === false) return hasil;
      sh.getRange(r + 1, 9, 1, 4).setValues([baris.slice(8, 12)]);   // hanya kolom Premium (I–L) yang ditulis
      CacheService.getScriptCache().remove('kelas_' + kode);
      return hasil || { ok: true };
    }
    return { ok: false, pesan: 'Kelas tidak ditemukan.' };
  } finally { kunci.releaseLock(); }
}

/** Guru mengaktifkan coba gratis Kelas Premium (sekali per kelas, butuh PIN). */
function cobaPremium_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  var tutup = tolakAwal_(k); if (tutup) return tutup;   // masa coba 14 hari tidak terbuang selama fitur masih terkunci
  var hasil = ubahKelas_(k.kode, function (b) {
    if (cobaDipakai_(b[9])) return { ok: false, pesan: 'Coba gratis Premium sudah pernah dipakai untuk kelas ini.' };
    var sampai = new Date(Date.now() + PENGATURAN.HARI_COBA_PREMIUM * 86400000);
    if (waktu_(b[8]) < sampai.getTime()) b[8] = sampai;
    b[9] = new Date();
    b[10] = 'Coba gratis ' + PENGATURAN.HARI_COBA_PREMIUM + ' hari';
    return { ok: true };
  });
  if (!hasil.ok) return hasil;
  return { ok: true, premium: infoPremium_(dataKelas_(k.kode)) };
}

/** Guru yang sudah membeli kode akses Pembahasan memakai kode itu untuk mengaktifkan Kelas Premium (1 tahun ajaran). */
function premiumDenganKode_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  if (kodeKhususSiswa_(req.kodeAkses)) return { ok: false, pesan: 'Kode ini adalah kode Pembahasan khusus siswa (Rp20.000), jadi tidak dapat mengaktifkan Kelas Premium. Kelas Premium Rp50.000 per kelas per tahun ajaran dapat diaktifkan lewat tombol ⭐ Aktifkan Premium.' };
  var a = periksaKode_(req.kodeAkses, 'kelas-' + k.kode);
  if (!a.ok) return { ok: false, pesan: a.pesan };
  var dipakai = 0, sh = lembar_(LEMBAR_KELAS, KEPALA_KELAS);
  sh.getDataRange().getValues().slice(1).forEach(function (b) { if (rapikanKode_(b[11]) === rapikanKode_(a.kode) && rapikanKode_(b[0]) !== k.kode) dipakai++; });
  var sampai = akhirTahunAjaran_(new Date());
  var h = ubahKelas_(k.kode, function (b) {
    if (rapikanKode_(b[11]) === rapikanKode_(a.kode)) {
      if (waktu_(b[8]) > Date.now()) return { ok: true };
      return { ok: false, pesan: 'Kode ini sudah pernah mengaktifkan Premium untuk kelas ini. Untuk tahun ajaran baru, hubungi Admin.' };
    }
    if (dipakai >= PENGATURAN.KELAS_PER_KODE) return { ok: false, pesan: 'Kode akses ini sudah dipakai untuk Kelas Premium lain. Satu kode berlaku untuk ' + PENGATURAN.KELAS_PER_KODE + ' kelas. Hubungi Admin bila perlu kelas tambahan.' };
    if (waktu_(b[8]) < sampai.getTime()) b[8] = sampai;
    b[10] = 'Premium dari kode akses (' + a.nama + ')';
    b[11] = a.kode;
    return { ok: true };
  });
  if (!h.ok) return h;
  return { ok: true, premium: infoPremium_(dataKelas_(k.kode)) };
}

/** Kode akses baru (sejak harga Rp20.000) ditandai di kolom Catatan lembar Akses: khusus siswa pribadi.
 *  Kode lama (tanpa tanda) tetap boleh mengaktifkan Kelas Premium seperti janji saat dibeli. */
function kodeKhususSiswa_(kode) {
  var dicari = rapikanKode_(kode);
  if (dicari.length < 6) return false;
  var data = lembar_(LEMBAR_AKSES, KEPALA_AKSES).getDataRange().getValues();
  for (var r = 1; r < data.length; r++) {
    if (rapikanKode_(data[r][0]) === dicari) return String(data[r][8] || '').indexOf(PENGATURAN.TANDA_KODE_SISWA) === 0;
  }
  return false;
}

/** Kunci & pembahasan satu paket untuk guru Kelas Premium. */
function pembahasanGuru_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  // Kunci & pembahasan di dasbor guru (termasuk cetak kunci latihan Jalur Belajar) khusus Kelas Premium.
  if (!premiumAktif_(k)) return { ok: false, pesan: 'Kunci & pembahasan untuk guru tersedia di Kelas Premium.' };
  var tutup = soalMasihTerkunci_(k, req.paket);
  if (tutup) return tutup;
  var bank = kunciTka_()[req.paket];
  if (!bank) return { ok: false, pesan: 'Paket soal tidak dikenal.' };
  var rinci = {};
  Object.keys(bank).forEach(function (no) { rinci[no] = { kunci: bank[no].k, bahas: bank[no].b }; });
  return { ok: true, rinci: rinci };
}

/** Akhir masa Premium berbayar: 31 Juli setelah tahun ajaran berjalan selesai.
 *  Aktivasi Januari–April → 31 Juli tahun ini; Mei–Desember → 31 Juli tahun depan (sudah mencakup tahun ajaran berikutnya). */
function akhirTahunAjaran_(dari) {
  var th = dari.getFullYear() + (dari.getMonth() >= 4 ? 1 : 0);
  return new Date(th, 6, 31, 23, 59, 59);
}

function aktifkanPremium(kode) {
  kode = rapikanKode_(kode);
  var sampai = akhirTahunAjaran_(new Date());
  var h = ubahKelas_(kode, function (b) {
    if (waktu_(b[8]) < sampai.getTime()) b[8] = sampai;
    b[10] = 'Premium tahun ajaran, diaktifkan ' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'd MMM yyyy');
    return { ok: true, guru: String(b[2]), kelas: String(b[4]), sekolah: String(b[3]), sampai: b[8] };
  });
  return h;
}

function menuAktifkanPremium() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Aktifkan Kelas Premium', 'Kode kelas (6 huruf, dari guru):', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK || !r.getResponseText().trim()) return;
  var h = aktifkanPremium(r.getResponseText());
  if (!h.ok) { ui.alert(h.pesan); return; }
  var tgl = Utilities.formatDate(h.sampai, 'Asia/Jakarta', 'd MMMM yyyy');
  ui.alert('Kelas Premium aktif sampai ' + tgl,
    'Kirimkan pesan ini kepada guru:\n\nTerima kasih atas dukungannya, ' + h.guru + ' 🙏\n\n' +
    'Kelas Intensif TKA ' + h.kelas + ' (' + h.sekolah + ') kini *Premium* sampai ' + tgl + '.\n' +
    'Semua latihan per indikator kini terbuka untuk siswa di daftar kelas, dan Bapak/Ibu dapat melihat kunci & pembahasan setiap soal di dasbor (siap ditampilkan atau dicetak untuk membahas di kelas).\n\n' +
    'Buka dasbor: https://bolonulis.github.io/tka/guru.html', ui.ButtonSet.OK);
}

/* ============================ UJIAN SERENTAK (KELAS PREMIUM) ============================ */
/* Guru menjadwalkan tryout: semua siswa mulai dan selesai pada jam yang sama, hanya satu kali kesempatan.
 * Lembar "Ujian" menyimpan jadwal; lembar "Peserta Ujian" mencatat siapa yang sedang/sudah mengerjakan. */

function barisUjian_(b) {
  var mulai = waktu_(b[3]), selesai = waktu_(b[4]);
  return { id: String(b[0]), kode: rapikanKode_(b[1]), paket: String(b[2]), mulai: mulai, selesai: selesai, durasi: Number(b[5]) || 0, status: String(b[7] || 'AKTIF'), piagam: waktu_(b[8]) || 0, ketat: String(b[9] || '') === 'YA' };
}

function daftarUjian_(kode) {
  var hasil = [];
  lembar_(LEMBAR_UJIAN, KEPALA_UJIAN).getDataRange().getValues().slice(1).forEach(function (b) {
    if (rapikanKode_(b[1]) === kode) hasil.push(barisUjian_(b));
  });
  return hasil.sort(function (a, b) { return b.mulai - a.mulai; }).slice(0, 30);
}

function dataUjian_(id) {
  id = String(id || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (id.length < 6) return null;
  var c = CacheService.getScriptCache(), simpan = c.get('uj_' + id);
  if (simpan) return JSON.parse(simpan);
  var hasil = null;
  lembar_(LEMBAR_UJIAN, KEPALA_UJIAN).getDataRange().getValues().slice(1).some(function (b) {
    if (String(b[0]).toUpperCase() !== id) return false;
    hasil = barisUjian_(b); return true;
  });
  if (hasil) c.put('uj_' + id, JSON.stringify(hasil), 600);
  return hasil;
}

function buatUjian_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  if (paketAwal_(req.paket)) {
    if (!(k.siswa || []).length) return { ok: false, pesan: 'Isi daftar nama siswa dulu, lalu jadwalkan asesmen awal.' };
  } else {
    if (!premiumAktif_(k)) return { ok: false, pesan: 'Ujian serentak tersedia untuk Kelas Premium.' };
    var tutup = tolakAwal_(k); if (tutup) return tutup;
  }
  if (!kunciTka_()[req.paket] || /^(lt|jb)-/.test(String(req.paket))) return { ok: false, pesan: 'Pilih paket tryout.' };
  var mulai = Number(req.mulai), durasi = Math.round(Number(req.durasi));
  if (!mulai || mulai < Date.now() - 5 * 60000) return { ok: false, pesan: 'Waktu mulai sudah lewat. Pilih waktu yang akan datang.' };
  if (mulai > Date.now() + 120 * 86400000) return { ok: false, pesan: 'Jadwal paling lambat 120 hari dari sekarang.' };
  if (!(durasi >= 10 && durasi <= 180)) return { ok: false, pesan: 'Durasi 10–180 menit.' };
  var huruf = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', id;
  var kunci = LockService.getScriptLock();
  kunci.waitLock(15000);
  try {
    var sh = lembar_(LEMBAR_UJIAN, KEPALA_UJIAN), ada = {};
    sh.getDataRange().getValues().slice(1).forEach(function (b) { ada[String(b[0])] = 1; });
    do { id = 'U'; for (var i = 0; i < 7; i++) id += huruf.charAt(Math.floor(Math.random() * huruf.length)); } while (ada[id]);
    sh.appendRow([id, k.kode, req.paket, new Date(mulai), new Date(mulai + durasi * 60000), durasi, new Date(), 'AKTIF', '', req.ketat ? 'YA' : '']);
  } finally { kunci.releaseLock(); }
  return { ok: true, ujian: dataUjian_(id), daftar: daftarUjian_(k.kode) };
}

function batalUjian_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  var sh = lembar_(LEMBAR_UJIAN, KEPALA_UJIAN), data = sh.getDataRange().getValues();
  for (var r = 1; r < data.length; r++) {
    if (String(data[r][0]) !== String(req.id) || rapikanKode_(data[r][1]) !== k.kode) continue;
    if (Date.now() >= waktu_(data[r][3])) return { ok: false, pesan: 'Ujian sudah dimulai sehingga tidak dapat dibatalkan.' };
    sh.getRange(r + 1, 8).setValue('BATAL');
    CacheService.getScriptCache().remove('uj_' + req.id);
    return { ok: true, daftar: daftarUjian_(k.kode) };
  }
  return { ok: false, pesan: 'Ujian tidak ditemukan.' };
}

/* ============================ ASESMEN AWAL ============================ */
/* Langkah 1 kelas baru (keputusan pemilik 31 Des 2026): semua siswa mengerjakan asesmen awal serentak, baru fitur lain terbuka.
 * Gratis untuk semua kelas. Kelas lama (dibuat sebelum AWAL_SEJAK) tidak pernah dikunci, hanya diingatkan bila belum.
 * Kelas Premium berbayar dan kelas yang sudah membuka latihan juga tidak dikunci. */
var PAKET_AWAL = { mat: 'sd-mat-13', bi: 'sd-bi-13' };
function paketAwal_(paket) { return paket === PAKET_AWAL.mat || paket === PAKET_AWAL.bi; }

/** Keadaan asesmen awal dari baris nilai ringkas kelas ([waktu, nama, paket, nilai, ...]). */
function hitungAwal_(dibuat, siswa, baris) {
  var daftar = {}, ada = { mat: {}, bi: {} }, lengkap = { mat: {}, bi: {} }, n = function (o) { return Object.keys(o).length; };
  siswa.forEach(function (x) { daftar[rapiNama_(x)] = 1; });
  baris.forEach(function (b) {
    var m = /^(?:sd|kls)-(mat|bi)-\d+$/.exec(b[2]); if (!m || !(b[3] > 0)) return;
    var nama = rapiNama_(b[1]);
    lengkap[m[1]][nama] = 1;
    if (b[2] === PAKET_AWAL[m[1]] && (!siswa.length || daftar[nama])) ada[m[1]][nama] = 1;
  });
  var baru = !!dibuat && dibuat >= waktu_(PENGATURAN.AWAL_SEJAK);
  var perlu = Math.max(1, Math.ceil(siswa.length * PENGATURAN.AWAL_BAGIAN_SISWA));
  var lama = siswa.length ? Math.min(PENGATURAN.AWAL_LAMA_MIN, Math.ceil(siswa.length / 2)) : PENGATURAN.AWAL_LAMA_MIN;
  var h = { baru: baru, siswa: siswa.length, perlu: perlu, mat: n(ada.mat), bi: n(ada.bi), paket: PAKET_AWAL, buka: baru ? dibuat + PENGATURAN.AWAL_HARI_BUKA * 864e5 : 0 };
  h.selesai = !!siswa.length && h.mat >= perlu && h.bi >= perlu;
  h.sudah = h.selesai || (!baru && n(lengkap.mat) >= lama && n(lengkap.bi) >= lama);
  return h;
}
/** Kelas yang mungkin terkunci (tanpa membaca lembar Nilai). */
function calonKunciAwal_(k) {
  return !!k.dibuat && k.dibuat >= waktu_(PENGATURAN.AWAL_SEJAK) && Date.now() < k.dibuat + PENGATURAN.AWAL_HARI_BUKA * 864e5 &&
    !(premiumAktif_(k) && !k.masaCoba) && !dataRilis_(k.kode).length;
}
function statusAwal_(k, baris) {
  var h = hitungAwal_(k.dibuat || 0, k.siswa || [], baris);
  h.terkunci = !h.sudah && calonKunciAwal_(k);
  return h;
}
/** null bila fitur terbuka; selain itu jawaban penolakan. */
function tolakAwal_(k) {
  if (!calonKunciAwal_(k) || !statusAwal_(k, barisNilaiKelas_(k.kode)).terkunci) return null;
  return { ok: false, asesmenAwal: true, pesan: 'Fitur ini terbuka setelah asesmen awal selesai. Jadwalkan asesmen awal di bagian atas dasbor.' };
}
/** Siswa ini sudah mengumpulkan asesmen awal mapel itu di jadwal mana pun (jadwal susulan tidak mengulang). */
function sudahAwal_(u, nama) {
  var id = {}, n = rapiNama_(nama);
  lembar_(LEMBAR_UJIAN, KEPALA_UJIAN).getDataRange().getValues().slice(1).forEach(function (b) { if (rapikanKode_(b[1]) === u.kode && String(b[2]) === u.paket) id[String(b[0])] = 1; });
  return lembar_(LEMBAR_PESERTA, KEPALA_PESERTA).getDataRange().getValues().slice(1).some(function (b) { return id[String(b[0])] && b[3] && Number(b[4]) > 0 && rapiNama_(b[1]) === n; });
}

/** Siswa membuka tautan ujian: jadwal, kelas, daftar nama, dan jam server (untuk hitung mundur yang tepat). */
function cekUjian_(req) {
  var u = dataUjian_(req.id);
  if (!u) return { ok: false, pesan: 'Ujian tidak ditemukan. Periksa kembali tautan dari gurumu.' };
  if (u.status === 'BATAL') return { ok: false, pesan: 'Ujian ini dibatalkan oleh guru.' };
  var k = dataKelas_(u.kode);
  if (!k) return { ok: false, pesan: 'Kelas ujian tidak ditemukan.' };
  var hasil = { ok: true, ujian: u, kelas: { kode: k.kode, guru: k.guru, sekolah: k.sekolah, kelas: k.kelas, siswa: k.siswa || [] }, sekarang: Date.now() };
  var bx = bankEksklusif_(u.paket);
  if (bx) hasil.eksklusif = { jenjang: bx.jenjang, mapel: bx.mapel, paket: bx.paket, durasi: bx.durasi, jumlah: bx.soal.length };
  return hasil;
}

function cariPeserta_(id, nama) {
  var sh = lembar_(LEMBAR_PESERTA, KEPALA_PESERTA), data = sh.getDataRange().getValues(), n = String(nama || '').replace(/\s+/g, ' ').trim().toLowerCase();
  for (var r = 1; r < data.length; r++) if (String(data[r][0]) === id && String(data[r][1]).replace(/\s+/g, ' ').trim().toLowerCase() === n) return { sh: sh, baris: r + 1, data: data[r] };
  return { sh: sh, baris: 0 };
}

function namaTerdaftar_(k, nama) {
  if (!k.siswa || !k.siswa.length) return true;
  var n = String(nama || '').replace(/\s+/g, ' ').trim().toLowerCase();
  return k.siswa.some(function (x) { return x.toLowerCase() === n; });
}

/** Siswa menekan "Mulai": dicatat sebagai sedang mengerjakan. Menolak bila sudah pernah mengumpulkan. */
function mulaiUjian_(req) {
  var u = dataUjian_(req.id);
  if (!u || u.status === 'BATAL') return { ok: false, pesan: 'Ujian tidak tersedia.' };
  var now = Date.now();
  if (now < u.mulai - 60000) return { ok: false, pesan: 'Ujian belum dimulai.', belum: true, sekarang: now };
  if (now > u.selesai) return { ok: false, pesan: 'Waktu ujian sudah berakhir.' };
  var k = dataKelas_(u.kode);
  if (!k || !namaTerdaftar_(k, req.nama)) return { ok: false, pesan: 'Namamu tidak ada di daftar kelas ujian ini.' };
  if (paketAwal_(u.paket) && sudahAwal_(u, req.nama)) return { ok: false, sudah: true, pesan: 'Kamu sudah mengerjakan asesmen awal ini. Nilaimu sudah tersimpan.' };
  var tolak = antreSiswa_(u.id + '|' + rapiNama_(req.nama), function () {
    var p = cariPeserta_(u.id, req.nama);
    if (p.baris && p.data[3]) return { ok: false, sudah: true, pesan: 'Kamu sudah mengumpulkan ujian ini. Ujian serentak hanya satu kali kesempatan.' };
    if (!p.baris) p.sh.appendRow([u.id, String(req.nama).slice(0, 60), new Date(), '', '']);
  });
  if (tolak) return tolak;
  var bx = bankEksklusif_(u.paket);
  return bx ? { ok: true, sekarang: now, bank: bx } : { ok: true, sekarang: now };
}

/** Paket eksklusif (soal hanya di server). */
function bankEksklusif_(paket) {
  if (typeof BANK_EKSKLUSIF !== 'undefined' || typeof BANK_KELAS !== 'undefined') {  // Kunci.gs lama (semua data di kode)
    if (typeof BANK_EKSKLUSIF !== 'undefined' && BANK_EKSKLUSIF[paket]) return BANK_EKSKLUSIF[paket];
    if (typeof BANK_KELAS !== 'undefined' && BANK_KELAS[paket]) return BANK_KELAS[paket];
    return null;
  }
  var berkas = typeof PAKET_BANK !== 'undefined' ? PAKET_BANK[paket] : null;  // daftar kecil: paket → berkas data
  if (!berkas) return null;
  var bank = dataBesar_(berkas);
  return (bank && bank[paket]) || null;
}

/** Pengaman soal eksklusif (keputusan pemilik 26 Des 2026): walau Kelas Premium aktif, soal, kunci, dan pembahasan paket
 *  try out eksklusif baru terbuka untuk guru setelah ada siswa kelasnya yang mengumpulkan ujian serentak paket itu.
 *  Kiriman bernilai 0 (jawaban kosong) tidak dihitung. Latihan V1–V4 dan tes akhir edisi kelas tidak terpengaruh.
 *  Mengembalikan null bila sudah terbuka. */
function soalMasihTerkunci_(k, paket) {
  paket = String(paket || '');
  if (infoItem_(paket) || !bankEksklusif_(paket)) return null;
  var c = CacheService.getScriptCache(), kunci = 'buka_' + k.kode + '_' + paket;
  if (c.get(kunci)) return null;
  var perlu = PENGATURAN.MIN_SISWA_BUKA_SOAL;
  if (siswaSelesaiUjian_(k.kode, paket) >= perlu) { c.put(kunci, '1', 21600); return null; }
  return { ok: false, belumDikerjakan: true, pesan: 'Soal dan kunci paket ini terbuka setelah ' + (perlu > 1 ? 'paling sedikit ' + perlu + ' siswa' : 'ada siswa') + ' di kelas Bapak/Ibu yang mengumpulkan ujian serentaknya.' };
}

/** Banyak siswa (nama berbeda) yang sudah mengumpulkan ujian serentak satu paket di kelas ini dengan nilai di atas 0. */
function siswaSelesaiUjian_(kode, paket) {
  var id = {}, nama = {}, ada = false;
  lembar_(LEMBAR_UJIAN, KEPALA_UJIAN).getDataRange().getValues().slice(1).forEach(function (b) {
    if (rapikanKode_(b[1]) === kode && String(b[2]) === paket) { id[String(b[0])] = 1; ada = true; }
  });
  if (!ada) return 0;
  lembar_(LEMBAR_PESERTA, KEPALA_PESERTA).getDataRange().getValues().slice(1).forEach(function (b) {
    if (id[String(b[0])] && b[3] && Number(b[4]) > 0) nama[rapiNama_(b[1])] = 1;
  });
  return Object.keys(nama).length;
}

/** Siswa ini sudah mengumpulkan ujian yang disebut (untuk membuka ulang hasil paket eksklusif). */
function sudahUjian_(req) {
  var u = dataUjian_(req.ujian);
  if (!u || u.paket !== req.paket) return false;
  var p = cariPeserta_(u.id, req.peserta && req.peserta.nama);
  return !!(p.baris && p.data[3]);
}

/** Soal paket eksklusif untuk dasbor guru Kelas Premium (analisis dan dokumen kunci). */
function bankGuru_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  if (!infoItem_(req.paket) && !paketAwal_(req.paket) && !premiumAktif_(k)) return { ok: false, pesan: 'Fitur ini tersedia untuk Kelas Premium.' };
  var tutup = soalMasihTerkunci_(k, req.paket);
  if (tutup) return tutup;
  var bx = bankEksklusif_(req.paket);
  return bx ? { ok: true, bank: bx } : { ok: false, pesan: 'Paket tidak ditemukan.' };
}

/** Pemeriksaan saat siswa mengumpulkan jawaban ujian serentak. */
function periksaKirimUjian_(req) {
  var u = dataUjian_(req.ujian), p = req.peserta || {};
  if (!u || u.status === 'BATAL') return { ok: false, pesan: 'Ujian tidak tersedia.' };
  if (u.paket !== req.paket || rapikanKode_(p.kodeKelas) !== u.kode) return { ok: false, pesan: 'Data ujian tidak cocok.' };
  var c = cariPeserta_(u.id, p.nama);
  if (c.baris && c.data[3]) return { ok: true, sudah: true, nilai: Number(c.data[4]) || 0, id: u.id };
  if (Date.now() > u.selesai + 15 * 60000) return { ok: false, pesan: 'Batas pengumpulan ujian sudah lewat.' };
  return { ok: true, id: u.id };
}

/** Ringkasan keluar halaman dari perangkat siswa (Mode Ujian Ketat): [banyak, catatan]. Kosong bila ujian tidak ketat. */
function ringkasKeluar_(keluar) {
  if (!keluar || typeof keluar !== 'object') return ['', ''];
  var n = Math.max(0, Math.min(99, Math.round(Number(keluar.n) || 0)));
  var menit = (Array.isArray(keluar.w) ? keluar.w : []).slice(0, 10).map(function (x) { return Math.max(0, Math.round(Number(x) || 0)); });
  var catatan = n ? 'menit ke-' + menit.join(', ') : '';
  if (keluar.otomatis) catatan += (catatan ? ' · ' : '') + 'dikumpulkan otomatis (keluar ' + BATAS_KELUAR + ' kali)';
  return [n, catatan];
}

/** Mencatat pengumpulan ujian: baris Peserta dan baris Nilai (lewat catat) dalam satu kali simpan.
 *  Bila siswa ternyata sudah mengumpulkan (kiriman ganda), tidak ada yang ditulis dan nilai lamanya dikembalikan.
 *  Bila gagal menyimpan, galat diteruskan: peramban mengirim ulang, nilai tidak hilang diam-diam. */
function catatPesertaUjian_(id, nama, nilai, keluar, catat) {
  return antreSiswa_(id + '|' + rapiNama_(nama), function () {
    var shNilai = lembar_(LEMBAR_NILAI, KEPALA_NILAI), p = cariPeserta_(id, nama), rk = ringkasKeluar_(keluar);
    if (p.baris && p.data[3]) return { nilai: Number(p.data[4]) || 0 };
    if (p.baris) p.sh.getRange(p.baris, 4, 1, 4).setValues([[new Date(), nilai, rk[0], rk[1]]]);
    else p.sh.appendRow([id, String(nama).slice(0, 60), '', new Date(), nilai, rk[0], rk[1]]);
    if (catat) catat(shNilai);
  });
}

/* ---------- Piagam hasil ujian serentak ----------
 * Guru merilis piagam setelah ujian selesai (kolom "Piagam dirilis" di lembar Ujian). Sesudah itu setiap siswa yang
 * mengumpulkan dapat membuka dan mengunduh piagamnya sendiri dari tautan ujian yang sama. Guru boleh menarik kembali. */
function rilisPiagam_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  var sh = lembar_(LEMBAR_UJIAN, KEPALA_UJIAN), data = sh.getDataRange().getValues();
  for (var r = 1; r < data.length; r++) {
    if (String(data[r][0]) !== String(req.id) || rapikanKode_(data[r][1]) !== k.kode) continue;
    if (String(data[r][7] || '') === 'BATAL') return { ok: false, pesan: 'Ujian ini dibatalkan.' };
    if (Date.now() < waktu_(data[r][4])) return { ok: false, pesan: 'Piagam dapat dirilis setelah waktu ujian selesai.' };
    sh.getRange(r + 1, 9).setValue(req.buka === false ? '' : new Date());
    CacheService.getScriptCache().remove('uj_' + req.id);
    return { ok: true, daftar: daftarUjian_(k.kode) };
  }
  return { ok: false, pesan: 'Ujian tidak ditemukan.' };
}

/** Siswa membuka piagamnya sendiri (hanya bila guru sudah merilis dan namanya tercatat mengumpulkan). */
function piagam_(req) {
  var u = dataUjian_(req.id);
  if (!u || u.status === 'BATAL') return { ok: false, pesan: 'Ujian tidak ditemukan.' };
  if (!u.piagam) return { ok: true, rilis: false, pesan: 'Piagam belum dirilis oleh gurumu. Coba lagi nanti, ya.' };
  var p = cariPeserta_(u.id, req.nama);
  if (!p.baris || !p.data[3]) return { ok: false, pesan: 'Namamu belum tercatat mengumpulkan ujian ini.' };
  var k = dataKelas_(u.kode) || {}, bx = bankEksklusif_(u.paket);
  return { ok: true, rilis: true, nama: String(p.data[1]), nilai: Number(p.data[4]) || 0, paket: u.paket, judul: bx ? bx.mapel + ' · ' + bx.paket : '',
    kelas: k.kelas || '', sekolah: k.sekolah || '', guru: k.guru || '', tanggal: u.mulai };
}

/** Pantauan guru: siapa yang sedang mengerjakan, sudah selesai, atau belum masuk. */
function statusUjian_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  var u = dataUjian_(req.id);
  if (!u || u.kode !== k.kode) return { ok: false, pesan: 'Ujian tidak ditemukan.' };
  var peserta = [];
  lembar_(LEMBAR_PESERTA, KEPALA_PESERTA).getDataRange().getValues().slice(1).forEach(function (b) {
    if (String(b[0]) === u.id) peserta.push({ nama: String(b[1]), mulai: waktu_(b[2]), selesai: waktu_(b[3]), nilai: b[3] ? Number(b[4]) : null,
      keluar: b[5] === '' || b[5] === undefined ? null : Number(b[5]) || 0, catatanKeluar: String(b[6] || '') });
  });
  return { ok: true, ujian: u, siswa: k.siswa || [], peserta: peserta, sekarang: Date.now() };
}


/* ============================ JALUR BELAJAR BERTAHAP ============================ */
/* Soal Kelas Intensif hanya ada di server dan baru terbuka setelah dirilis guru.
 *  - Latihan per indikator: jb-<mapel>-<NN>-v<1..4>. V1–V4 boleh diulang kapan saja (keputusan pemilik 25 Des 2026; nilai pertama tetap = nilai asli); V4 khusus Kelas Premium.
 *    Indikator baru versi Bolo Nulis (nomor 31 ke atas, keputusan pemilik 13 Des 2026): V1–V4 seluruhnya khusus Kelas Premium.
 *    Setelah selesai, siswa langsung melihat pembahasan.
 *  - Paket tes akhir edisi kelas: kls-<mapel>-<1|2>. Sekali kesempatan, siswa hanya melihat nilai.
 * Lembar "Rilis": soal yang dibuka guru per kelas. Lembar "Kemajuan": satu baris per siswa per kelas (data percobaan dalam JSON). */

/** Jenis dan aturan sebuah soal Jalur Belajar dari ID-nya; null bila bukan soal Jalur Belajar. */
function infoItem_(id) {
  id = String(id || '');
  var m = /^jb-(mat|bi)-(\d\d)-v([1-4])$/.exec(id);
  if (m) {
    var v = Number(m[3]);
    return { id: id, jenis: 'jb', mapel: m[1], no: Number(m[2]), versi: v, sekali: false, premium: v === 4 || Number(m[2]) > 30, durasi: v === 4 ? 30 : v === 3 ? 20 : 15 };
  }
  m = /^kls-(mat|bi)-([12])$/.exec(id);
  if (m) return { id: id, jenis: 'kls', mapel: m[1], paket: Number(m[2]), sekali: true, premium: false, durasi: 75 };
  return null;
}
function itemAda_(id) { return !!(infoItem_(id) && kunciTka_()[id] && bankEksklusif_(id)); }
function rapiNama_(n) { return String(n || '').replace(/\s+/g, ' ').trim().toLowerCase(); }

/** Daftar soal yang dibuka guru untuk kelas ini. */
function dataRilis_(kode) {
  var c = CacheService.getScriptCache(), s = c.get('rilis_' + kode);
  if (s !== null) return s ? s.split(',') : [];
  var dibuka = [];
  lembar_(LEMBAR_RILIS, KEPALA_RILIS).getDataRange().getValues().slice(1).some(function (b) {
    if (rapikanKode_(b[0]) !== kode) return false;
    dibuka = String(b[1] || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return !!infoItem_(x); });
    return true;
  });
  c.put('rilis_' + kode, dibuka.join(','), 300);
  return dibuka;
}

/** Guru menyimpan centang rilis (butuh PIN). V4 hanya untuk Kelas Premium. */
function simpanRilis_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  var tutup = tolakAwal_(k); if (tutup) return tutup;
  var premium = premiumAktif_(k), lihat = {}, dibuka = [];
  (Array.isArray(req.dibuka) ? req.dibuka : []).forEach(function (id) {
    id = String(id); var it = infoItem_(id);
    if (!it || lihat[id] || !itemAda_(id)) return;
    if (it.premium && !premium) return;
    lihat[id] = 1; dibuka.push(id);
  });
  var kunci = LockService.getScriptLock();
  kunci.waitLock(15000);
  try {
    var sh = lembar_(LEMBAR_RILIS, KEPALA_RILIS), data = sh.getDataRange().getValues(), baris = 0, lama = {};
    var sebelum = {}, waktuLalu = 0;
    for (var r = 1; r < data.length; r++) if (rapikanKode_(data[r][0]) === k.kode) {
      baris = r + 1; try { lama = JSON.parse(String(data[r][3] || '{}')) || {}; } catch (e) { lama = {}; }
      String(data[r][1] || '').split(',').forEach(function (x) { if (x) sebelum[x.trim()] = 1; }); waktuLalu = waktu_(data[r][2]);
      break;
    }
    var waktu = {}, now = Date.now();
    dibuka.forEach(function (id) { waktu[id] = Number(lama[id]) || (sebelum[id] ? (waktuLalu || now - 8 * 864e5) : now); });   // waktu pertama kali dibuka (tetap bila sudah dibuka sebelumnya)
    if (baris) sh.getRange(baris, 2, 1, 3).setValues([[dibuka.join(','), new Date(), JSON.stringify(waktu)]]);
    else sh.appendRow([k.kode, dibuka.join(','), new Date(), JSON.stringify(waktu)]);
    var c = CacheService.getScriptCache();
    c.put('rilis_' + k.kode, dibuka.join(','), 300); c.put('rilisw_' + k.kode, JSON.stringify(waktu), 300);
  } finally { kunci.releaseLock(); }
  return { ok: true, rilis: dibuka, rilisWaktu: waktu };
}

/** Waktu pertama kali setiap latihan dibuka guru: { id: waktuMs }. */
function rilisWaktu_(kode) {
  var c = CacheService.getScriptCache(), s = c.get('rilisw_' + kode);
  if (s !== null) { try { return JSON.parse(s || '{}'); } catch (e) { return {}; } }
  var w = {};
  lembar_(LEMBAR_RILIS, KEPALA_RILIS).getDataRange().getValues().slice(1).some(function (b) {
    if (rapikanKode_(b[0]) !== kode) return false;
    try { w = JSON.parse(String(b[3] || '{}')) || {}; } catch (e) { w = {}; }
    return true;
  });
  c.put('rilisw_' + kode, JSON.stringify(w), 300);
  return w;
}

/** Antrean per siswa. Dulu semua siswa dari semua sekolah mengantre di satu LockService, sehingga saat satu kelas
 *  menekan "Mulai" atau "Kumpulkan" bersamaan, sebagian menunggu lebih dari 20 detik dan mendapat pesan sibuk.
 *  Setiap siswa hanya menulis barisnya sendiri dan appendRow bersifat atomik, jadi yang perlu dicegah hanya dua
 *  permintaan bersamaan dari siswa yang SAMA (mis. kiriman ulang karena koneksi putus). */
function antreSiswa_(kunci, kerja) {
  var c = CacheService.getScriptCache(), nama = 'antre_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, String(kunci), Utilities.Charset.UTF_8));
  for (var i = 0; c.get(nama); i++) {
    if (i >= 40) throw new Error('kiriman sebelumnya masih diproses');
    Utilities.sleep(500);
  }
  c.put(nama, '1', 30);
  try {
    var hasil = kerja();
    SpreadsheetApp.flush();   // tersimpan dulu, baru kiriman berikutnya dari siswa ini dilayani
    return hasil;
  } finally { c.remove(nama); }
}

/** Baris kemajuan seorang siswa: { sh, baris, data }. */
function cariKemajuan_(kode, nama) {
  var sh = lembar_(LEMBAR_KEMAJUAN, KEPALA_KEMAJUAN), kunci = kode + '|' + rapiNama_(nama);
  var akhir = sh.getLastRow();
  if (akhir >= 2) {
    var kol = sh.getRange(2, 1, akhir - 1, 1).getValues();
    for (var i = 0; i < kol.length; i++) {
      if (String(kol[i][0]) !== kunci) continue;
      var d = {};
      try { d = JSON.parse(String(sh.getRange(i + 2, 4).getValue() || '{}')) || {}; } catch (err) { d = {}; }
      return { sh: sh, baris: i + 2, data: d, kunci: kunci };
    }
  }
  return { sh: sh, baris: 0, data: {}, kunci: kunci };
}
function simpanKemajuan_(p, kode, nama) {
  var isi = JSON.stringify(p.data);
  if (p.baris) p.sh.getRange(p.baris, 4, 1, 2).setValues([[isi, new Date()]]);
  else { p.sh.appendRow([p.kunci, kode, String(nama).replace(/\s+/g, ' ').trim().slice(0, 60), isi, new Date()]); }
}
/** Semua kemajuan siswa di satu kelas (untuk dasbor guru). */
function kemajuanKelas_(kode) {
  var hasil = [];
  lembar_(LEMBAR_KEMAJUAN, KEPALA_KEMAJUAN).getDataRange().getValues().slice(1).forEach(function (b) {
    if (rapikanKode_(b[1]) !== kode) return;
    var d = {}; try { d = JSON.parse(String(b[3] || '{}')) || {}; } catch (err) { d = {}; }
    var lh = d._lh;
    delete d._h; delete d._lh;   // catatan hari berlatih hanya untuk Peta Belajar siswa
    Object.keys(d).forEach(function (id) { if (d[id]) delete d[id].sl; });   // nomor soal yang keliru hanya untuk Latihan Hari Ini
    hasil.push(lh && lh.d ? { nama: String(b[2]), data: d, harian: { d: lh.d, n: lh.n, c: lh.c } } : { nama: String(b[2]), data: d });
  });
  return hasil;
}

/* Runtunan harian & Misi Kelas. Hari dihitung dalam WIB. data._h = nomor hari (sejak 1-1-1970) saat siswa
 * menyelesaikan latihan, maksimal 40 hari terakhir. Misi Kelas = latihan yang diselesaikan seluruh kelas sejak Senin. */
function hariWib_(t) { return Math.floor((t + 7 * 36e5) / 864e5); }
function catatHari_(data, now) {
  var h = Array.isArray(data._h) ? data._h : [], x = hariWib_(now);
  if (h[h.length - 1] !== x) h.push(x);
  data._h = h.slice(-40);
}
function awalPekanWib_(now) { var x = hariWib_(now); return (x - (x + 3) % 7) * 864e5 - 7 * 36e5; }   // Senin 00.00 WIB
function misiKelas_(k) {
  var c = CacheService.getScriptCache(), ada = c.get('misi_' + k.kode);
  if (ada) return JSON.parse(ada);
  var mulai = awalPekanWib_(Date.now()), selesai = 0;
  kemajuanKelas_(k.kode).forEach(function (x) {
    Object.keys(x.data).forEach(function (id) { var d = x.data[id]; if (d && d.j && d.w >= mulai && infoItem_(id)) selesai++; });
  });
  var hasil = { selesai: selesai, target: Math.max(10, (k.siswa || []).length * 2), mulai: mulai };
  c.put('misi_' + k.kode, JSON.stringify(hasil), 300);
  return hasil;
}

/** Status satu soal bagi siswa: bisa dikerjakan atau tidak, dan alasannya. */
function statusItem_(it, d, now) {
  if (!d) return { boleh: true, baru: true };
  if (!it.sekali) return { boleh: true, lanjut: d.s === 'mulai' && now < d.m + it.durasi * 60000 };
  if (d.s === 'izin') return { boleh: true, baru: true };
  if (d.s === 'mulai' && now < d.m + it.durasi * 60000) return { boleh: true, lanjut: true };
  if (d.s === 'mulai') return { boleh: false, habis: true, pesan: 'Waktu mengerjakan sudah habis dan jawaban tidak terkumpul. Minta gurumu menekan "Izinkan ulang" agar kamu bisa mengerjakan lagi.' };
  return { boleh: false, selesai: true, pesan: 'Kamu sudah mengerjakan soal ini. Kesempatannya hanya sekali, jadi nilaimu sudah tersimpan di dasbor guru.' };
}

/** Peta Belajar siswa: soal yang dibuka guru dan kemajuan siswa itu sendiri (tanpa PIN, hanya data milik siswa). */
function petaSiswa_(req) {
  var k = dataKelas_(req.kode);
  if (!k) return { ok: false, pesan: 'Kode kelas tidak ditemukan. Periksa kembali tautan dari gurumu.' };
  var info = { kode: k.kode, guru: k.guru, sekolah: k.sekolah, kelas: k.kelas, siswa: k.siswa || [], premium: premiumAktif_(k) };
  if (!req.nama) return { ok: true, kelas: info, rilis: dataRilis_(k.kode), rilisWaktu: rilisWaktu_(k.kode), misi: misiKelas_(k), sekarang: Date.now() };
  if (!namaTerdaftar_(k, req.nama)) return { ok: false, pesan: 'Namamu tidak ada di daftar kelas. Pilih namamu dari daftar.' };
  var p = cariKemajuan_(k.kode, req.nama), now = Date.now(), milik = {};
  Object.keys(p.data).forEach(function (id) {
    var it = infoItem_(id), d = p.data[id]; if (!it) return;
    var st = statusItem_(it, d, now);
    milik[id] = { s: d.s, j: d.j || 0, p: d.p, t: d.t, b: d.b, w: d.w || 0, iz: d.iz || 0, boleh: st.boleh, lanjut: !!st.lanjut, habis: !!st.habis };
  });
  return { ok: true, kelas: info, rilis: dataRilis_(k.kode), rilisWaktu: rilisWaktu_(k.kode), milik: milik, harian: infoHarian_(k, p.data, now), hari: Array.isArray(p.data._h) ? p.data._h : [], misi: misiKelas_(k), sekarang: now };
}

/** Siswa menekan "Mulai" pada soal Jalur Belajar: diperiksa, dicatat, lalu soal dikirim. */
function mulaiItem_(req) {
  var it = infoItem_(req.item), k = dataKelas_(req.kode);
  if (!it || !itemAda_(it.id)) return { ok: false, pesan: 'Soal tidak ditemukan.' };
  if (!k) return { ok: false, pesan: 'Kode kelas tidak ditemukan.' };
  if (!req.nama || !namaTerdaftar_(k, req.nama)) return { ok: false, pesan: 'Namamu tidak ada di daftar kelas. Pilih namamu dari daftar.' };
  if (dataRilis_(k.kode).indexOf(it.id) < 0) return { ok: false, terkunci: true, pesan: 'Soal ini belum dibuka oleh gurumu. Tunggu sampai gurumu merilisnya, ya.' };
  if (it.premium && !premiumAktif_(k)) return { ok: false, terkunci: true, pesan: 'Soal ini khusus Kelas Premium.' };
  var now = Date.now(), st, d;
  var tolak = antreSiswa_(k.kode + '|' + rapiNama_(req.nama), function () {
    var p = cariKemajuan_(k.kode, req.nama);
    d = p.data[it.id];
    st = statusItem_(it, d, now);
    if (!st.boleh) return { ok: false, sudah: !!st.selesai, habis: !!st.habis, pesan: st.pesan };
    if (!st.lanjut) {
      d = d || { j: 0, iz: 0 };
      d.s = 'mulai'; d.m = now;
      p.data[it.id] = d;
      simpanKemajuan_(p, k.kode, req.nama);
    }
  });
  if (tolak) return tolak;
  return { ok: true, bank: bankEksklusif_(it.id), mulai: d.m, batas: d.m + it.durasi * 60000, durasi: it.durasi, sekali: it.sekali, lanjut: !!st.lanjut, sekarang: now };
}

/** Mode Coba Guru (8 Des 2026): guru mencoba latihan Peta Belajar seperti siswa. Hanya MEMBACA:
 *  tidak menulis kemajuan siswa, nilai, rilis, atau catatan apa pun. Perlu kode kelas + PIN guru.
 *  Isi hasil sama dengan yang dilihat siswa (V1–V4: pembahasan; tes akhir: kunci & pembahasan hanya Kelas Premium). */
function cobaGuru_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  var it = infoItem_(req.paket);
  if (!it || !itemAda_(it.id)) return { ok: false, pesan: 'Soal tidak ditemukan.' };
  var premium = premiumAktif_(k);
  if (it.premium && !premium) return { ok: false, terkunci: true, pesan: 'Soal ini khusus Kelas Premium.' };
  var bank = kunciTka_()[it.id];
  if (!bank) return { ok: false, pesan: 'Soal tidak ditemukan.' };
  var h = hitung_(bank, (req.jawaban && typeof req.jawaban === 'object') ? req.jawaban : {});
  var hasil = { ok: true, coba: true, nilai: h.nilai, terjawab: h.terjawab, jumlah: h.jumlah, premium: false, item: it.id, sekali: it.sekali };
  if (it.jenis === 'jb' || premium) {
    hasil.rinci = {};
    Object.keys(bank).forEach(function (no) { hasil.rinci[no] = { skor: h.skor[no], kunci: bank[no].k, bahas: bank[no].b }; });
  }
  return hasil;
}

/** Penilaian soal Jalur Belajar. */
function nilaiItem_(req, bank, jawaban) {
  var it = infoItem_(req.paket), ps = req.peserta || {}, k = dataKelas_(ps.kodeKelas);
  if (!k || !ps.nama) return { ok: false, pesan: 'Data kelas atau nama tidak lengkap.' };
  var h = hitung_(bank, jawaban), now = Date.now(), d;
  if (req.lihatUlang) {
    var lihat = cariKemajuan_(k.kode, ps.nama).data[it.id];
    if (!lihat || !lihat.j) return { ok: false, pesan: 'Belum ada nilai untuk soal ini.' };
    return hasilItem_(it, bank, h, req, lihat);
  }
  var tolak = antreSiswa_(k.kode + '|' + rapiNama_(ps.nama), function () {
    var shNilai = lembar_(LEMBAR_NILAI, KEPALA_NILAI), p = cariKemajuan_(k.kode, ps.nama);
    d = p.data[it.id];
    if (!d) return { ok: false, pesan: 'Mulai soal ini dari Peta Belajar terlebih dahulu.' };
    if (d.s !== 'mulai') {
      // sudah dikumpulkan (mis. kiriman ulang karena koneksi putus): kembalikan nilai yang tersimpan
      if (d.j) return hasilItem_(it, bank, { nilai: d.t, terjawab: h.terjawab, jumlah: h.jumlah, skor: h.skor }, req, d, true);
      return { ok: false, pesan: 'Mulai soal ini dari Peta Belajar terlebih dahulu.' };
    }
    if (it.sekali && now > d.m + (it.durasi + PENGATURAN.JEDA_KUMPUL_MENIT) * 60000) return { ok: false, pesan: 'Batas waktu pengumpulan sudah lewat. Minta gurumu menekan "Izinkan ulang".' };
    d.j = (d.j || 0) + 1;
    if (d.p === undefined || d.p === null) d.p = h.nilai;
    d.t = h.nilai;
    d.b = Math.max(Number(d.b) || 0, h.nilai);
    d.s = 'selesai'; d.w = now;
    if (it.jenis === 'jb') catatKeliru_(d, h.skor);
    p.data[it.id] = d;
    catatHari_(p.data, now);
    simpanKemajuan_(p, k.kode, ps.nama);
    catatNilai_(req, h, '', shNilai);   // satu kali simpan bersama kemajuan
  });
  if (tolak) return tolak;
  return hasilItem_(it, bank, h, req, d);
}

/* ---------- Latihan Hari Ini (disetujui pemilik 27 Des 2026) ----------
 * Maksimal 10 soal sehari dari latihan V1–V4 yang SUDAH pernah dikumpulkan siswa: soal yang keliru dulu, lalu materi yang
 * nilainya di bawah 75, lalu yang paling lama tidak diulang. Soal dari latihan yang belum dikerjakan tidak pernah dipakai,
 * sehingga nilai asli (pengerjaan pertama) tetap murni. Nilai p/t/b/j latihan dan lembar Nilai tidak berubah.
 * d.sl = nomor soal yang masih keliru; data._lh = { d: hari WIB, n: nilai, c: berapa hari sudah mengerjakan, q: soal terakhir }. */
var HARIAN_JUMLAH = 10, HARIAN_KELIRU = 7, HARIAN_MINIMAL = 5;
function catatKeliru_(d, skor) {
  d.sl = Object.keys(skor).filter(function (no) { return skor[no] < 1; }).map(Number);
}
function itemHarian_(k, data) {
  var premium = premiumAktif_(k);
  return Object.keys(data).filter(function (id) { var it = infoItem_(id); return it && it.jenis === 'jb' && data[id] && data[id].j > 0 && (!it.premium || premium); });
}
function infoHarian_(k, data, now) {
  var lh = data._lh || {}, sudah = lh.d === hariWib_(now);
  return { siap: itemHarian_(k, data).length > 0, sudah: sudah, nilai: sudah ? lh.n : null, banyak: lh.c || 0 };
}
/** Memilih soal: urutannya acak tetapi tetap sama untuk siswa dan hari yang sama. */
function pilihHarian_(k, data, nama, hari) {
  var h = 2166136261, benih = k.kode + rapiNama_(nama) + hari, i;
  for (i = 0; i < benih.length; i++) h = Math.imul(h ^ benih.charCodeAt(i), 16777619);
  var acak = function () { h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909); return (h >>> 0) / 4294967296; };
  var kemarin = (data._lh || {}).q || [], semua = [];
  itemHarian_(k, data).forEach(function (id) {
    var d = data[id], bank = bankEksklusif_(id), sl = Array.isArray(d.sl) ? d.sl : [];
    if (!bank) return;
    bank.soal.forEach(function (q) {
      var ref = id + '#' + q.no;
      semua.push({ ref: ref, id: id, no: q.no, m: infoItem_(id).mapel, t: sl.indexOf(q.no) >= 0 ? 0 : (Number(d.b) || 0) < 75 ? 1 : 2, w: d.w || 0, l: kemarin.indexOf(ref) >= 0 ? 1 : 0, a: acak() });
    });
  });
  semua.sort(function (a, b) { return a.l - b.l || a.t - b.t || (a.t === 2 ? a.w - b.w : 0) || a.a - b.a; });
  var pilih = [], per = {}, mapel = { mat: 0, bi: 0 }, keliru = 0;
  // Putaran 1: seimbang antarmapel, maksimal 2 soal per latihan dan 7 soal keliru. Putaran 2–3 melonggarkan bila soalnya kurang.
  [[HARIAN_JUMLAH / 2, 2, HARIAN_KELIRU], [HARIAN_JUMLAH, 2, HARIAN_JUMLAH], [HARIAN_JUMLAH, HARIAN_JUMLAH, HARIAN_JUMLAH]].forEach(function (b) {
    semua.forEach(function (x) {
      if (pilih.length >= HARIAN_JUMLAH || x.pakai || mapel[x.m] >= b[0] || (per[x.id] || 0) >= b[1] || (x.t === 0 && keliru >= b[2])) return;
      x.pakai = true; pilih.push(x); per[x.id] = (per[x.id] || 0) + 1; mapel[x.m]++; if (x.t === 0) keliru++;
    });
  });
  return pilih.sort(function (a, b) { return a.m === b.m ? (a.id < b.id ? -1 : a.id > b.id ? 1 : a.no - b.no) : a.m === 'mat' ? -1 : 1; });
}
function latihanHarian_(req) {
  var k = dataKelas_(req.kode), now = Date.now(), hari = hariWib_(now);
  if (!k) return { ok: false, pesan: 'Kode kelas tidak ditemukan.' };
  if (!req.nama || !namaTerdaftar_(k, req.nama)) return { ok: false, pesan: 'Namamu tidak ada di daftar kelas. Pilih namamu dari daftar.' };
  if (!Array.isArray(req.soal)) {
    var data = cariKemajuan_(k.kode, req.nama).data, info = infoHarian_(k, data, now);
    if (info.sudah) return { ok: true, sudah: true, nilai: info.nilai, banyak: info.banyak };
    var pilih = pilihHarian_(k, data, req.nama, hari);
    if (pilih.length < HARIAN_MINIMAL) return { ok: true, kosong: true };
    var bank = { id: 'harian', jenjang: 'SD', mapel: 'Latihan Hari Ini', paket: pilih.length + ' soal', durasi: 0, stimulus: {}, soal: [] };
    pilih.forEach(function (x, i) {
      var b = bankEksklusif_(x.id), q = JSON.parse(JSON.stringify(b.soal.filter(function (y) { return y.no === x.no; })[0]));
      q.no = i + 1; q.asal = x.id;
      if (q.stimulus) { var s = x.id + '/' + q.stimulus; bank.stimulus[s] = b.stimulus[q.stimulus]; q.stimulus = s; }
      bank.soal.push(q);
    });
    return { ok: true, hari: hari, bank: bank, soal: pilih.map(function (x) { return x.ref; }), sekarang: now };
  }
  // Mengumpulkan jawaban. jawaban = { 1: …, 2: … } sesuai urutan req.soal.
  var refs = req.soal.map(String), lihat = {}, jawaban = (req.jawaban && typeof req.jawaban === 'object') ? req.jawaban : {}, salah = { ok: false, pesan: 'Data latihan tidak cocok. Buka lagi Latihan Hari Ini dari Peta Belajar.' };
  if (refs.length < HARIAN_MINIMAL || refs.length > HARIAN_JUMLAH) return salah;
  return antreSiswa_(k.kode + '|' + rapiNama_(req.nama), function () {
    var p = cariKemajuan_(k.kode, req.nama), boleh = itemHarian_(k, p.data), soal = {}, cocok = true;
    refs.forEach(function (ref, i) {
      var x = ref.split('#'), kunci = boleh.indexOf(x[0]) >= 0 ? kunciTka_()[x[0]] : null;
      if (!kunci || !kunci[x[1]] || lihat[ref]) { cocok = false; return; }
      lihat[ref] = 1; soal[i + 1] = kunci[x[1]];
    });
    if (!cocok) return salah;
    var h = hitung_(soal, jawaban), lh = p.data._lh || {};
    var untuk = Number(req.hari) === hari - 1 && (lh.d || 0) < hari - 1 ? hari - 1 : hari, sudah = (lh.d || 0) >= untuk;   // diambil sebelum tengah malam, dikumpulkan sesudahnya
    if (!sudah) {
      refs.forEach(function (ref, i) {
        var x = ref.split('#'), d = p.data[x[0]], no = Number(x[1]), sl = (Array.isArray(d.sl) ? d.sl : []).filter(function (n) { return n !== no; });
        if (h.skor[i + 1] < 1) sl.push(no);
        d.sl = sl;
      });
      lh = p.data._lh = { d: untuk, n: h.nilai, c: (lh.c || 0) + 1, q: refs };
      catatHari_(p.data, now);
      simpanKemajuan_(p, k.kode, req.nama);
    }
    var hasil = { ok: true, nilai: sudah ? lh.n : h.nilai, terjawab: h.terjawab, jumlah: h.jumlah, banyak: lh.c, rinci: {} };
    if (sudah) hasil.sudah = true;
    Object.keys(soal).forEach(function (no) { hasil.rinci[no] = { skor: h.skor[no], kunci: soal[no].k, bahas: soal[no].b }; });
    return hasil;
  });
}

function hasilItem_(it, bank, h, req, d, sudah) {
  var hasil = { ok: true, nilai: h.nilai, terjawab: h.terjawab, jumlah: h.jumlah, premium: false, item: it.id, sekali: it.sekali, jumlahCoba: d.j || 0, pertama: d.p, terbaik: d.b };
  if (sudah) hasil.sudah = true;
  if (it.jenis === 'jb') {
    hasil.rinci = {};
    Object.keys(bank).forEach(function (no) { hasil.rinci[no] = { skor: h.skor[no], kunci: bank[no].k, bahas: bank[no].b }; });
  } else {
    hasil.saranJalur = saranJalur_(it, bank, h.skor, rapikanKode_((req.peserta || {}).kodeKelas));
  }
  return hasil;
}

/** Setelah paket tes akhir: latihan yang sudah dibuka guru untuk indikator yang belum dikuasai (maksimal 5). */
function saranJalur_(it, bank, skor, kode) {
  var dibuka = dataRilis_(kode), hasil = [];
  Object.keys(skor).filter(function (no) { return skor[no] < 1 && bank[no] && bank[no].i; })
    .sort(function (a, b) { return skor[a] - skor[b] || a - b; })
    .forEach(function (no) {
      var dasar = 'jb-' + it.mapel + '-' + ('0' + bank[no].i).slice(-2) + '-v';
      for (var v = 1; v <= 3; v++) if (dibuka.indexOf(dasar + v) >= 0 && hasil.indexOf(dasar + v) < 0 && hasil.length < 5) { hasil.push(dasar + v); break; }
    });
  return hasil;
}

/** Guru memberi satu kesempatan lagi kepada siswa (mis. HP mati saat mengerjakan). */
function izinUlang_(req) {
  var k = dataKelas_(req.kode);
  if (!k || String(req.pin || '').trim() !== k.pin) return { ok: false, pesan: 'Kode kelas atau PIN guru salah.' };
  var it = infoItem_(req.item);
  if (!it || !req.nama) return { ok: false, pesan: 'Pilih siswa dan soal.' };
  var tolak = antreSiswa_(k.kode + '|' + rapiNama_(req.nama), function () {
    var p = cariKemajuan_(k.kode, req.nama), d = p.data[it.id];
    if (!d) return { ok: false, pesan: 'Siswa ini belum pernah membuka soal tersebut, jadi tidak perlu diizinkan ulang.' };
    d.s = 'izin'; d.iz = (d.iz || 0) + 1;
    p.data[it.id] = d;
    simpanKemajuan_(p, k.kode, req.nama);
  });
  if (tolak) return tolak;
  return { ok: true, kemajuan: kemajuanKelas_(k.kode) };
}

/* ============================ STATISTIK PUBLIK ============================ */

/** Angka gabungan untuk ditampilkan di situs (tanpa nama atau data pribadi apa pun).
 *  Baris uji (nama berawalan "UJI SISTEM") tidak dihitung. Hasil disimpan sementara 10 menit. */
function statistik_() {
  var cache = CacheService.getScriptCache(), simpanan = cache.get('statistik');
  if (simpanan) return JSON.parse(simpanan);
  var data = lembar_(LEMBAR_NILAI, KEPALA_NILAI).getDataRange().getValues().slice(1);
  var rapi = function (v) { return String(v || '').trim().toLowerCase().replace(/\s+/g, ' '); };
  var siswa = {}, sekolah = {}, kec = {}, kab = {}, prov = {}, pengerjaan = 0;
  data.forEach(function (b) {
    var nama = rapi(b[1]);
    if (!nama || nama.indexOf('uji sistem') === 0) return;
    pengerjaan++;
    siswa[nama + '|' + rapi(b[8])] = 1;
    var pv = rapi(b[9]), kb = rapi(b[10]), kc = rapi(b[11]), sk = rapi(b[2]);
    if (sk) sekolah[sk + '|' + kb] = 1;
    if (pv) prov[pv] = 1;
    if (kb) kab[pv + '|' + kb] = 1;
    if (kc) kec[kb + '|' + kc] = 1;
  });
  var n = function (o) { return Object.keys(o).length; };
  var hasil = { ok: true, pengerjaan: pengerjaan, siswa: n(siswa), sekolah: n(sekolah), kecamatan: n(kec), kabupaten: n(kab), provinsi: n(prov) };
  // Pemakai Kelas Intensif TKA (tanpa nama; baris uji tidak dihitung)
  var kelasSah = {}, guru = {}, sekolahKelas = {}, terdaftar = 0;
  lembar_(LEMBAR_KELAS, KEPALA_KELAS).getDataRange().getValues().slice(1).forEach(function (b) {
    var kode = rapikanKode_(b[0]), g = rapi(b[2]), sk = rapi(b[3]);
    if (!kode || g.indexOf('uji sistem') === 0 || sk.indexOf('uji sistem') === 0) return;
    kelasSah[kode] = 1; guru[g + '|' + sk] = 1; if (sk) sekolahKelas[sk] = 1;
    terdaftar += rapikanSiswa_(b[7]).length;
  });
  var aktif = {}, pengerjaanKelas = 0;
  data.forEach(function (b) {
    var kode = rapikanKode_(b[12]), nama = rapi(b[1]);
    if (!kode || !kelasSah[kode] || !nama || nama.indexOf('uji sistem') === 0) return;
    pengerjaanKelas++; aktif[kode + '|' + nama] = 1;
  });
  hasil.kelas = { kelas: n(kelasSah), guru: n(guru), sekolah: n(sekolahKelas), terdaftar: terdaftar, aktif: n(aktif), pengerjaan: pengerjaanKelas };
  cache.put('statistik', JSON.stringify(hasil), 600);
  return hasil;
}

/* ============================ MENU ADMIN DI SPREADSHEET ============================ */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Try Out TKA')
    .addItem('Buat kode akses baru…', 'menuBuatKode')
    .addItem('Aktifkan Kelas Premium…', 'menuAktifkanPremium')
    .addItem('Siapkan lembar Akses & Nilai', 'menuSiapkan')
    .addToUi();
}

function menuSiapkan() {
  lembar_(LEMBAR_AKSES, KEPALA_AKSES);
  lembar_(LEMBAR_NILAI, KEPALA_NILAI);
  SpreadsheetApp.getUi().alert('Lembar "Akses" dan "Nilai" sudah siap.');
}

/** Admin: setelah siswa/orang tua mengirim dukungan, buat kode akses lewat menu ini. */
function menuBuatKode() {
  var ui = SpreadsheetApp.getUi();
  var r1 = ui.prompt('Kode akses siswa baru (Rp20.000)', 'Nama siswa (dan sekolah):', ui.ButtonSet.OK_CANCEL);
  if (r1.getSelectedButton() !== ui.Button.OK || !r1.getResponseText().trim()) return;
  var r2 = ui.prompt('Kode akses baru', 'Nomor WhatsApp (contoh 08123456789):', ui.ButtonSet.OK_CANCEL);
  if (r2.getSelectedButton() !== ui.Button.OK) return;
  var kode = buatKode(r1.getResponseText().trim(), r2.getResponseText().trim());
  ui.alert('Kode akses: ' + kode,
    'Kirimkan pesan ini kepada siswa:\n\n' + pesanKode_(r1.getResponseText().trim(), kode), ui.ButtonSet.OK);
}

/** Membuat dan menyimpan kode akses unik, mis. TKA-7KQ4-M2XP. */
function buatKode(nama, wa) {
  var huruf = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // tanpa 0/O/1/I/L agar tidak tertukar
  var sh = lembar_(LEMBAR_AKSES, KEPALA_AKSES);
  var ada = {};
  sh.getDataRange().getValues().slice(1).forEach(function (b) { ada[rapikanKode_(b[0])] = true; });
  var kode;
  do {
    var s = '';
    for (var i = 0; i < 8; i++) s += huruf.charAt(Math.floor(Math.random() * huruf.length));
    kode = 'TKA-' + s.slice(0, 4) + '-' + s.slice(4);
  } while (ada[rapikanKode_(kode)]);
  sh.appendRow([kode, nama || '', "'" + String(wa || ''), new Date(), 'YA', '', 0, '', PENGATURAN.TANDA_KODE_SISWA]);
  lupakanAkses_(rapikanKode_(kode));
  return kode;
}

function pesanKode_(nama, kode) {
  return 'Terima kasih atas dukungannya, ' + nama + ' 🙏\n\n' +
    'Kode akses Pembahasan Try Out TKA (khusus siswa): ' + kode + '\n\n' +
    'Cara memakai:\n1. Buka https://bolonulis.github.io/tka/\n2. Masukkan kode di kotak "Kode akses Pembahasan"\n' +
    '3. Kerjakan soal; setelah selesai, kunci jawaban, pembahasan, dan analisis per elemen langsung tampil dan bisa diunduh.\n\n' +
    'Kode berlaku tanpa batas waktu untuk semua paket, dan dapat dipakai di ' + PENGATURAN.MAKS_PERANGKAT + ' perangkat.';
}

/* ============================ DASBOR ADMIN (pemilik aplikasi) ============================ */
/* Kunci admin (ADMIN_TKA_KUNCI) disimpan di Kunci.gs yang terenkripsi, tidak pernah di repositori dalam bentuk terbaca.
 * Percobaan kunci yang salah dibatasi: 20 kali per 15 menit. */
function cekAdmin_(req) {
  var c = CacheService.getScriptCache(), gagal = Number(c.get('admin_gagal') || 0);
  if (gagal >= 20) return { ok: false, pesan: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' };
  if (typeof ADMIN_TKA_KUNCI === 'undefined' || !ADMIN_TKA_KUNCI || String(req.kunci || '') !== ADMIN_TKA_KUNCI) {
    c.put('admin_gagal', String(gagal + 1), 900); Utilities.sleep(700);
    return { ok: false, pesan: 'Kunci admin salah.' };
  }
  return null;
}
function admin_(req) {
  var tolak = cekAdmin_(req); if (tolak) return tolak;
  var c = CacheService.getScriptCache();
  if (!req.segar) { var s = c.get('admin_data'); if (s) return JSON.parse(s); }
  var now = Date.now(), H = 864e5;
  var rapi = function (v) { return String(v || '').trim().toLowerCase().replace(/\s+/g, ' '); };
  var uji = function (v) { return rapi(v).indexOf('uji sistem') === 0; };
  // kelas
  var kelas = {}, daftar = [];
  lembar_(LEMBAR_KELAS, KEPALA_KELAS).getDataRange().getValues().slice(1).forEach(function (b) {
    var kode = rapikanKode_(b[0]); if (!kode || uji(b[2]) || uji(b[3])) return;
    var k = { kode: kode, guru: String(b[2]), sekolah: String(b[3]), kelas: String(b[4]), wa: String(b[5]).replace(/^'/, ''), dibuat: waktu_(b[6]),
      terdaftar: rapikanSiswa_(b[7]).length, sampai: waktu_(b[8]), coba: cobaDipakai_(b[9]), masaCoba: String(b[10] || '').indexOf('Coba') === 0,
      nama: rapikanSiswa_(b[7]), lengkap: [], siswa: 0, aktif7: 0, aktif30: 0, kerja: 0, kerja7: 0, terakhir: 0, rilis: 0 };
    kelas[kode] = k; daftar.push(k);
  });
  // kemajuan Jalur Belajar
  var populer = {}, siswaAktif7 = 0, siswaAktif30 = 0;
  lembar_(LEMBAR_KEMAJUAN, KEPALA_KEMAJUAN).getDataRange().getValues().slice(1).forEach(function (b) {
    var k = kelas[rapikanKode_(b[1])]; if (!k) return;
    var t = waktu_(b[4]); k.siswa++;
    if (t > now - 7 * H) { k.aktif7++; siswaAktif7++; }
    if (t > now - 30 * H) { k.aktif30++; siswaAktif30++; }
    if (t > k.terakhir) k.terakhir = t;
    var d = {}; try { d = JSON.parse(String(b[3] || '{}')) || {}; } catch (e) { d = {}; }
    Object.keys(d).forEach(function (id) { if (d[id] && d[id].j) populer[id] = (populer[id] || 0) + 1; });
  });
  // rilis
  lembar_(LEMBAR_RILIS, KEPALA_RILIS).getDataRange().getValues().slice(1).forEach(function (b) {
    var k = kelas[rapikanKode_(b[0])]; if (k) k.rilis = String(b[1] || '').split(',').filter(String).length;
  });
  // nilai (pengerjaan) per minggu, 8 minggu terakhir
  var minggu = []; for (var i = 7; i >= 0; i--) minggu.push({ mulai: now - (i + 1) * 7 * H, kelas: 0, umum: 0, kelasBaru: 0 });
  var kerja7 = 0, kerja30 = 0, umum7 = 0; var kerjaHarian = {};
  lembar_(LEMBAR_NILAI, KEPALA_NILAI).getDataRange().getValues().slice(1).forEach(function (b) {
    if (uji(b[1])) return;
    var t = waktu_(b[0]), kode = rapikanKode_(b[12]), k = kelas[kode];
    if (t > now - 7 * H) { kerja7++; if (!k) umum7++; }
    if (t > now - 30 * H) kerja30++;
    if (t > now - 15 * H) { var hk = Utilities.formatDate(new Date(t), 'Asia/Jakarta', 'yyyy-MM-dd'); kerjaHarian[hk] = (kerjaHarian[hk] || 0) + 1; }
    if (k) { if (/^(sd|kls)-/.test(String(b[4]))) k.lengkap.push([0, b[1], String(b[4]), Number(b[5]) || 0]);
      k.kerja++; if (t > now - 7 * H) k.kerja7++; if (t > k.terakhir) k.terakhir = t; }
    for (var w = 0; w < minggu.length; w++) if (t > minggu[w].mulai && t <= minggu[w].mulai + 7 * H) { if (k) minggu[w].kelas++; else minggu[w].umum++; }
  });
  daftar.forEach(function (k) {   // asesmen awal: hanya jumlah yang dikirim, nama siswa tidak ikut
    var a = hitungAwal_(k.dibuat, k.nama, k.lengkap); k.awal = a.sudah; k.awalMat = a.mat; k.awalBi = a.bi; delete k.nama; delete k.lengkap;
  });
  daftar.forEach(function (k) { for (var w = 0; w < minggu.length; w++) if (k.dibuat > minggu[w].mulai && k.dibuat <= minggu[w].mulai + 7 * H) minggu[w].kelasBaru++; });
  // ujian serentak per paket (jadwal dari lembar Ujian, peserta dari lembar Nilai kolom "Ujian serentak")
  var ujianPaket = {}, up = function (p) { return ujianPaket[p] || (ujianPaket[p] = { paket: p, jadwal: 0, kelas: {}, peserta: 0, jadwal30: 0 }); };
  lembar_(LEMBAR_UJIAN, KEPALA_UJIAN).getDataRange().getValues().slice(1).forEach(function (b) {
    var k = kelas[rapikanKode_(b[1])]; if (!k || !b[2] || String(b[7]).toLowerCase().indexOf('batal') >= 0) return;
    var u = up(String(b[2])); u.jadwal++; u.kelas[k.kode] = 1; if (waktu_(b[3]) > now - 30 * H) u.jadwal30++;
  });
  lembar_(LEMBAR_NILAI, KEPALA_NILAI).getDataRange().getValues().slice(1).forEach(function (b) {
    if (!String(b[14] || '').trim() || uji(b[1]) || !kelas[rapikanKode_(b[12])]) return; up(String(b[4])).peserta++;
  });
  // kunjungan Materi per Indikator
  var materi = { kunjungan7: 0, kunjungan30: 0, peran: {}, mapel: {}, teratas: [] }, perMateri = {};
  lembar_(LEMBAR_MATERI, KEPALA_MATERI).getDataRange().getValues().slice(1).forEach(function (b) {
    var t = Number(b[0]) || 0; if (t <= now - 30 * H) return;
    materi.kunjungan30++; if (t > now - 7 * H) materi.kunjungan7++;
    var pr = String(b[4] || 'umum'), mp = String(b[2]), key = mp + '-' + b[3];
    materi.peran[pr] = (materi.peran[pr] || 0) + 1; materi.mapel[mp] = (materi.mapel[mp] || 0) + 1; perMateri[key] = (perMateri[key] || 0) + 1;
  });
  materi.teratas = Object.keys(perMateri).map(function (k) { return { materi: k, n: perMateri[k] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 15);
  var guru = {}, sekolah = {}, terdaftar = 0, bayar = 0, coba = 0;
  daftar.forEach(function (k) {
    guru[rapi(k.guru) + '|' + rapi(k.sekolah)] = 1; if (k.sekolah) sekolah[rapi(k.sekolah)] = 1; terdaftar += k.terdaftar;
    k.premium = k.sampai > now; if (k.premium && k.masaCoba) coba++; else if (k.premium) bayar++;
  });
  var n = function (o) { return Object.keys(o).length; };
  var hasil = { ok: true, waktu: now,
    ringkas: { kelas: daftar.length, guru: n(guru), sekolah: n(sekolah), terdaftar: terdaftar,
      kelasBaru7: daftar.filter(function (k) { return k.dibuat > now - 7 * H; }).length, kelasBaru30: daftar.filter(function (k) { return k.dibuat > now - 30 * H; }).length,
      kelasAktif7: daftar.filter(function (k) { return k.terakhir > now - 7 * H; }).length, siswaAktif7: siswaAktif7, siswaAktif30: siswaAktif30,
      kerja7: kerja7, kerja30: kerja30, umum7: umum7, bayar: bayar, coba: coba },
    minggu: minggu,
    kelas: daftar.sort(function (a, b) { return b.terakhir - a.terakhir || b.dibuat - a.dibuat; }).slice(0, 400),
    populer: Object.keys(populer).map(function (id) { return { id: id, n: populer[id] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 20),
    kapasitas: kapasitas_(kerjaHarian),
    ujianPaket: Object.keys(ujianPaket).map(function (p) { var u = ujianPaket[p]; return { paket: p, jadwal: u.jadwal, jadwal30: u.jadwal30, kelas: Object.keys(u.kelas).length, peserta: u.peserta }; }).sort(function (a, b) { return b.jadwal - a.jadwal; }),
    materi: materi };
  try { c.put('admin_data', JSON.stringify(hasil), 300); } catch (e) { /* data terlalu besar untuk cache */ }
  return hasil;
}
/* ============================ LOKET & KAPASITAS ============================
 * Loket cadangan = proyek Apps Script yang SAMA, dipasang (Terapkan → Aplikasi web, "Jalankan sebagai: Saya") oleh
 * akun Google lain yang diberi akses Editor ke spreadsheet ini. Data, LockService, dan CacheService dipakai bersama;
 * batas proses serentak dihitung per akun. VERSI_PASANG ditulis otomatis oleh GitHub Actions (berkas Versi.gs);
 * peramban hanya memakai loket cadangan yang versinya sama persis dengan loket utama. */
function versiServer_() { return typeof VERSI_PASANG !== 'undefined' ? String(VERSI_PASANG) : 'lokal'; }
function loket_() { return { ok: true, layanan: 'Try Out TKA', versi: versiServer_() }; }

/** Laporan kejadian penuh/sibuk/lambat/putus dari perangkat (dikirim paling sering 10 menit sekali). */
function laporSibuk_(req) {
  var a = Array.isArray(req.kejadian) ? req.kejadian.slice(-60) : [];
  if (!a.length) return { ok: true, n: 0 };
  var pr = String(req.perangkat || '').replace(/[^a-z0-9]/gi, '').slice(0, 24) || 'anon';
  var c = CacheService.getScriptCache();
  if (c.get('ps_' + pr)) return { ok: true, n: 0, nanti: true };   // batasi 1 laporan per 8 menit per perangkat
  c.put('ps_' + pr, '1', 480);
  var JENIS = { penuh: 1, sibuk: 1, lambat: 1, putus: 1 }, kelompok = {};
  a.forEach(function (k) {
    if (!k || !JENIS[k.jenis]) return;
    var aksi = String(k.aksi || '').replace(/[^a-zA-Z]/g, '').slice(0, 24), jam = Math.max(0, Math.min(23, Math.floor(Number(k.jam) || 0)));
    var lk = Math.max(1, Math.min(9, Math.floor(Number(k.loket) || 1))), kunci = k.jenis + '|' + aksi + '|' + jam + '|' + lk;
    kelompok[kunci] = (kelompok[kunci] || 0) + 1;
  });
  var kini = new Date(), baris = Object.keys(kelompok).map(function (k) { var p = k.split('|'); return [kini, p[0], p[1], Number(p[2]), kelompok[k], Number(p[3]), pr]; });
  if (baris.length) { var sh = lembar_(LEMBAR_KAPASITAS, KEPALA_KAPASITAS); sh.getRange(sh.getLastRow() + 1, 1, baris.length, KEPALA_KAPASITAS.length).setValues(baris); }
  return { ok: true, n: baris.length };
}

/** Ringkasan kapasitas 14 hari untuk Dasbor Admin: kejadian per hari, per loket, per jam, dibandingkan banyak pengerjaan. */
function kapasitas_(kerjaHarian) {
  var now = Date.now(), H = 864e5, hari = {}, jam = {}, loket = {}, perangkat = {};
  var tglKey = function (t) { return Utilities.formatDate(new Date(t), 'Asia/Jakarta', 'yyyy-MM-dd'); };
  for (var i = 13; i >= 0; i--) { var kk = tglKey(now - i * H); hari[kk] = { tgl: kk, penuh: 0, sibuk: 0, lambat: 0, putus: 0, kerja: kerjaHarian[kk] || 0, perangkat: 0 }; }
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(LEMBAR_KAPASITAS);
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, KEPALA_KAPASITAS.length).getValues().forEach(function (b) {
    var t = waktu_(b[0]); if (t < now - 14 * H) return;
    var h = hari[tglKey(t)]; if (!h) return;
    var jenis = String(b[1]), n = Number(b[4]) || 0; if (h[jenis] === undefined) return;
    h[jenis] += n;
    var pk = h.tgl + '|' + b[6]; if (!perangkat[pk]) { perangkat[pk] = 1; h.perangkat++; }
    if (jenis === 'penuh' || jenis === 'sibuk') { jam[b[3]] = (jam[b[3]] || 0) + n; loket[b[5]] = (loket[b[5]] || 0) + n; }
  });
  return { hari: Object.keys(hari).map(function (k) { return hari[k]; }), jam: jam, loket: loket, versi: versiServer_() };
}

function adminPremium_(req) {
  var tolak = cekAdmin_(req); if (tolak) return tolak;
  var h = aktifkanPremium(req.kode);
  if (!h.ok) return h;
  CacheService.getScriptCache().remove('admin_data');
  return { ok: true, guru: h.guru, kelas: h.kelas, sekolah: h.sekolah, sampai: waktu_(h.sampai) };
}

/** Pusat Kendali: membuat kode siswa Rp20.000 (sama dengan menu Try Out TKA → Buat kode akses baru). */
function adminBuatKode_(req) {
  var tolak = cekAdmin_(req); if (tolak) return tolak;
  var nama = String(req.nama || '').trim().slice(0, 120), wa = String(req.wa || '').replace(/[^0-9+]/g, '').slice(0, 20);
  if (!nama) return { ok: false, pesan: 'Nama siswa wajib diisi.' };
  var kunci = LockService.getScriptLock();
  if (!kunci.tryLock(20000)) return { ok: false, pesan: 'Sedang sibuk. Coba lagi sebentar.' };
  try {
    var kode = buatKode(nama, wa);
    CacheService.getScriptCache().remove('admin_data');
    return { ok: true, kode: kode, nama: nama, wa: wa, pesan: pesanKode_(nama, kode) };
  } finally { kunci.releaseLock(); }
}

/** Pusat Kendali: daftar kode siswa Rp20.000 yang sudah dibuat (terbaru dulu, maks. 100). */
function adminKodeSiswa_(req) {
  var tolak = cekAdmin_(req); if (tolak) return tolak;
  var daftar = [];
  lembar_(LEMBAR_AKSES, KEPALA_AKSES).getDataRange().getValues().slice(1).forEach(function (b) {
    if (String(b[8] || '').indexOf(PENGATURAN.TANDA_KODE_SISWA) !== 0) return;
    var aktif = String(b[4] || '').trim().toUpperCase();
    daftar.push({ kode: String(b[0]), nama: String(b[1] || ''), wa: String(b[2] || '').replace(/^'/, ''),
      dibuat: waktu_(b[3]), aktif: !aktif || aktif === 'YA', perangkat: daftarPerangkat_(b[5]).length,
      dipakai: Number(b[6]) || 0, terakhir: waktu_(b[7]) });
  });
  daftar.sort(function (x, y) { return y.dibuat - x.dibuat; });
  return { ok: true, jumlah: daftar.length, daftar: daftar.slice(0, 100) };
}

/** Analisis butir soal untuk admin: per paket, per nomor soal → banyak pengerjaan, rata-rata skor, sebaran jawaban.
 *  req.batas = { idPaket: waktuMs } : pengerjaan sebelum waktu itu diabaikan (soal sudah diganti). */
function adminButir_(req) {
  var tolak = cekAdmin_(req); if (tolak) return tolak;
  var batas = (req.batas && typeof req.batas === 'object') ? req.batas : {}, hasil = {};
  var uji = function (v) { return String(v || '').trim().toLowerCase().indexOf('uji sistem') === 0; };
  lembar_(LEMBAR_NILAI, KEPALA_NILAI).getDataRange().getValues().slice(1).forEach(function (b) {
    var paket = String(b[4] || ''), t = waktu_(b[0]); if (!paket || uji(b[1])) return;
    if (batas[paket] && t < batas[paket]) return;
    var sk = String(b[13] || ''); if (!sk) return;
    var jw = String(b[15] || '').split(','), p = hasil[paket] || (hasil[paket] = { n: 0, soal: [] });
    p.n++;
    sk.split(',').forEach(function (v, i) {
      var x = p.soal[i] || (p.soal[i] = { n: 0, s: 0, j: {} }), nilai = Number(v);
      if (isNaN(nilai)) return;
      x.n++; x.s += nilai;
      if (jw[i] && jw.length > 1) x.j[jw[i]] = (x.j[jw[i]] || 0) + 1;
    });
  });
  return { ok: true, waktu: Date.now(), paket: hasil };
}
