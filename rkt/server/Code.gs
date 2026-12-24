// RKT Berbasis Data: server Apps Script (web app terikat pada spreadsheet).
// Logika murni ada di Inti.gs. Berkas ini memegang layanan Google dan daftar aksi.

var LAYANAN = 'RKT Berbasis Data';
var TOKENINFO = 'https://oauth2.googleapis.com/tokeninfo?id_token=';
var MASA_SESI_MS = 30 * 24 * 3600 * 1000;
var CACHE_SESI_DETIK = 600;
var RIWAYAT_MAKS = 5;   // versi lama yang disimpan per dokumen (keputusan pemilik 6 Des 2026: hemat ruang Drive)
var NAMA_FOLDER = 'RKT Proyek';
var NAMA_RIWAYAT = 'riwayat';
var UNDANGAN_TUNGGU = 'menunggu';
var SESI_MAKS = 10;              // sesi per email
var KODE_PINDAH_MAKS = 5;        // kode pindah per 24 jam per email
var UNDANGAN_MAKS = 50;          // undangan menunggu per sekolah
var SEKOLAH_PER_HARI = 3;        // tambahSekolah per hari per akun
var SEKOLAH_MAKS = 20;           // sekolah per akun

var SKEMA = {
  Pengguna: ['email', 'nama', 'belajarId', 'setujuPrivasi', 'dibuat', 'terakhirMasuk', 'status', 'sub'],
  Sekolah: ['npsn', 'nama', 'dibuat', 'olehEmail', 'status'],
  Anggota: ['npsn', 'email', 'peran', 'olehEmail', 'tanggal'],
  Undangan: ['id', 'jenis', 'npsn', 'email', 'peran', 'dari', 'dibuat', 'berlakuSampai', 'status'],
  Pindah: ['kode', 'emailLama', 'emailBaru', 'dibuat', 'berlakuSampai', 'status'],
  Sesi: ['hash', 'email', 'dibuat', 'berlakuSampai'],
  Dokumen: ['npsn', 'ta', 'fileId', 'versi', 'diubahOleh', 'diubah', 'langkah'],
  Log: ['waktu', 'email', 'aksi', 'npsn', 'rincian'],
  // Pemakai RKT (keputusan pemilik 7 Des 2026: dipantau per sekolah di Kendali). sekolah = NPSN teracak untuk hitungan publik;
  // npsn dan nama = identitas lembaga (data publik) untuk Kendali. Isi RKT, nama guru, dan data Rapor tidak pernah dikirim.
  Pakai: ['waktu', 'sekolah', 'kabupaten', 'npsn', 'nama', 'akun'],
  // Survei warga sekolah (keputusan pemilik 10 Des 2026): tanpa nama, NISN, nomor HP, email, atau alamat IP.
  SurveiKode: ['kode', 'npsn', 'ta', 'nama', 'dibuat', 'sampai', 'status', 'olehEmail'],
  Survei: ['waktu', 'kode', 'npsn', 'ta', 'peran', 'kelas', 'jawab', 'saran'],
  // Pengajuan serah terima ke Admin (keputusan pemilik 14 Des 2026): muncul di Kendali, Admin tinggal ACC atau tolak.
  Pengajuan: ['id', 'npsn', 'email', 'dibuat', 'status', 'diputus', 'catatan']
};

// ---------- Jam, galat, balasan ----------

function sekarang_() { return Date.now(); }  // tes boleh menimpa

function galat_(kode, pesan, tambahan) {
  var g = { ok: false, kode: kode, pesan: pesan };
  if (tambahan) for (var k in tambahan) if (Object.prototype.hasOwnProperty.call(tambahan, k)) g[k] = tambahan[k];
  throw { rkt: true, balasan: g };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function iso_(ms) { return ms ? new Date(Number(ms)).toISOString() : ''; }

// Batas laju per kunci lewat CacheService, dipanggil SEBELUM mengambil kunci skrip.
// Jendela tetap: n panggilan per `detik` sejak panggilan pertama; jam lewat sekarang_() agar bisa diuji.
function batasiLaju_(kunci, maks, detik) {
  var cache = CacheService.getScriptCache(), now = sekarang_(), k = 'laju:' + hashHex_(kunci), e = null, v = cache.get(k);
  if (v) { try { e = JSON.parse(v); } catch (x) { e = null; } }
  if (!e || !(Number(e.t0) + detik * 1000 > now)) e = { n: 0, t0: now };
  if (e.n >= maks) galat_('GAGAL', 'Terlalu sering. Coba lagi sebentar.');
  e.n++;
  cache.put(k, JSON.stringify(e), Math.max(1, Math.ceil((e.t0 + detik * 1000 - now) / 1000)));
}

function denganKunci_(fn) {
  var kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try { return fn(); } finally { kunci.releaseLock(); }
}

// ---------- Lembar ----------

// Teks dari pengguna yang diawali = + - @ TAB CR dibaca Sheets sebagai rumus: beri awalan apostrof.
function tulis_(v) {
  return (typeof v === 'string' && /^[=+\-@\t\r]/.test(v)) ? "'" + v : v;
}

function bersih_(v) {
  return typeof v === 'string' ? v.replace(/^'(?=[=+\-@\t\r])/, '') : v;
}

function lembar_(nama) {
  var l = SpreadsheetApp.getActive().getSheetByName(nama);
  if (!l) throw new Error('Lembar ' + nama + ' belum disiapkan');
  return l;
}

// Baris baru diberi format teks polos lebih dulu (NPSN berawalan 0, hash, TA tidak boleh jadi angka/tanggal).
// Perlu diperiksa di Sheets sungguhan saat pemasangan (lihat PANDUAN.md).
function tambahBaris_(nama, nilai) {
  var l = lembar_(nama), baris = l.getLastRow() + 1;
  // Sheets menolak menulis di luar getMaxRows(): tambah baris dulu bila lembar sudah penuh.
  if (baris > l.getMaxRows()) l.insertRowsAfter(l.getMaxRows(), baris - l.getMaxRows());
  l.getRange(baris, 1, 1, nilai.length).setNumberFormat('@').setValues([nilai.map(tulis_)]);
}

// Semua baris data sebagai objek berkunci nama kolom; _baris = nomor baris di lembar.
function baca_(nama) {
  var l = lembar_(nama), n = l.getLastRow(), kolom = SKEMA[nama], hasil = [];
  if (n < 2) return hasil;
  var nilai = l.getRange(2, 1, n - 1, kolom.length).getValues();
  for (var i = 0; i < nilai.length; i++) {
    var o = { _baris: i + 2 };
    for (var j = 0; j < kolom.length; j++) o[kolom[j]] = bersih_(nilai[i][j]);
    hasil.push(o);
  }
  return hasil;
}

function ubahSel_(nama, baris, kolom, nilai) {
  lembar_(nama).getRange(baris, SKEMA[nama].indexOf(kolom) + 1).setValue(tulis_(nilai));
}

function catat_(email, aksi, npsn, rincian) {
  tambahBaris_('Log', [sekarang_(), email, aksi, npsn || '', rincian || '']);
}

// ---------- Penyiapan (sekali, atau otomatis pada permintaan pertama) ----------

function siapkan_() {
  var ss = SpreadsheetApp.getActive();
  for (var nama in SKEMA) {
    if (!Object.prototype.hasOwnProperty.call(SKEMA, nama)) continue;
    var l = ss.getSheetByName(nama) || ss.insertSheet(nama);
    if (l.getLastRow() > 0) {
      // lembar lama: lengkapi judul kolom yang kurang (mis. `sub`), tanpa menyentuh yang sudah ada
      var kol = SKEMA[nama], h = l.getRange(1, 1, 1, kol.length).getValues()[0];
      for (var j = 0; j < kol.length; j++) if (h[j] === '') l.getRange(1, j + 1).setValue(kol[j]);
    }
    if (l.getLastRow() === 0) {
      l.getRange(1, 1, l.getMaxRows(), l.getMaxColumns()).setNumberFormat('@');  // teks polos: NPSN, hash, TA tidak diubah jadi angka/tanggal
      l.appendRow(SKEMA[nama]);
      l.setFrozenRows(1);
    }
  }
  var props = PropertiesService.getScriptProperties();
  var folder = null, id = props.getProperty('FOLDER_ID');
  if (id) { try { folder = DriveApp.getFolderById(id); } catch (e) { folder = null; } }
  if (!folder) {
    var it = DriveApp.getFoldersByName(NAMA_FOLDER);
    folder = it.hasNext() ? it.next() : DriveApp.createFolder(NAMA_FOLDER);
    props.setProperty('FOLDER_ID', folder.getId());
  }
  riwayat_(folder);
}

// Dapat dijalankan dari editor Apps Script.
function siapkan() { denganKunci_(siapkan_); }

// Naikkan SKEMA_VERSI setiap kali SKEMA mendapat lembar atau kolom baru: server yang sudah berjalan
// lalu menyiapkannya sendiri pada permintaan pertama setelah pemasangan.
var SKEMA_VERSI = '3';   // 2 = lembar SurveiKode dan Survei (10 Des 2026); 3 = lembar Pengajuan (14 Des 2026)
function pastikanSiap_() {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('FOLDER_ID') && props.getProperty('SKEMA_VERSI') === SKEMA_VERSI) return;
  denganKunci_(function () {
    if (props.getProperty('FOLDER_ID') && props.getProperty('SKEMA_VERSI') === SKEMA_VERSI) return;
    siapkan_();
    props.setProperty('SKEMA_VERSI', SKEMA_VERSI);
  });
}

function folderUtama_() {
  return DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER_ID'));
}

function riwayat_(folder) {
  folder = folder || folderUtama_();
  var it = folder.getFoldersByName(NAMA_RIWAYAT);
  return it.hasNext() ? it.next() : folder.createFolder(NAMA_RIWAYAT);
}

// ---------- Masuk dan sesi ----------

function hashHex_(teks) {
  var d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, teks), h = '';
  for (var i = 0; i < d.length; i++) h += ('0' + ((d[i] + 256) % 256).toString(16)).slice(-2);
  return h;
}

function periksaToken_(idToken) {
  var klien = PropertiesService.getScriptProperties().getProperty('GOOGLE_CLIENT_ID');
  if (!klien) galat_('GAGAL', 'Layanan masuk belum disiapkan. Hubungi Admin, WA 0811-9693-9694.');
  var info = null;
  try {
    var r = UrlFetchApp.fetch(TOKENINFO + encodeURIComponent(idToken), { muteHttpExceptions: true });
    if (r.getResponseCode() === 200) info = JSON.parse(r.getContentText());
  } catch (e) { info = null; }
  var sah = info && info.aud === klien && (info.email_verified === 'true' || info.email_verified === true) &&
    Number(info.exp) * 1000 > sekarang_() &&
    (info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com') &&
    typeof info.email === 'string' && info.email;
  if (!sah) galat_('TIDAK_VALID', 'Masuk dengan Google gagal. Coba masuk lagi.');
  // sub = identitas akun Google yang tetap; email bisa diberikan ulang oleh admin domain
  if (typeof info.sub !== 'string' || !info.sub || info.sub.length > 255) galat_('TIDAK_VALID', 'Masuk dengan Google gagal. Coba masuk lagi.');
  return { email: normalEmail(info.email), nama: String(info.name || '').slice(0, 120), sub: info.sub, iat: Number(info.iat) };
}

function aksiMasuk_(b) {
  if (typeof b.idToken !== 'string' || !b.idToken || b.idToken.length > 8192) galat_('TIDAK_VALID', 'Token masuk tidak ada.');
  var akun = periksaToken_(b.idToken);
  batasiLaju_('masuk:' + akun.email, 10, 3600);
  return denganKunci_(function () {
    var now = sekarang_(), p = null, baris = baca_('Pengguna');
    for (var i = 0; i < baris.length; i++) if (normalEmail(baris[i].email) === akun.email) { p = baris[i]; break; }
    if (p) {
      if (String(p.status).indexOf('pindah:') === 0) galat_('TIDAK_BOLEH', 'Akun ini sudah dipindahkan ke akun lain.');
      if (p.sub && String(p.sub) !== akun.sub) galat_('TIDAK_BOLEH', 'Email ini terdaftar atas akun Google yang berbeda. Hubungi Admin, WA 0811-9693-9694.');
      if (!p.sub) ubahSel_('Pengguna', p._baris, 'sub', akun.sub);
      ubahSel_('Pengguna', p._baris, 'terakhirMasuk', now);
      if (akun.nama) ubahSel_('Pengguna', p._baris, 'nama', akun.nama);
    } else {
      p = { email: akun.email, nama: akun.nama, setujuPrivasi: '' };
      tambahBaris_('Pengguna', [akun.email, akun.nama, adalahBelajarId(akun.email) ? 'ya' : 'tidak', '', now, now, 'aktif', akun.sub]);
    }
    // buang sesi kedaluwarsa agar lembar tidak membengkak
    var sesi = baca_('Sesi');
    for (var k = sesi.length - 1; k >= 0; k--) if (Number(sesi[k].berlakuSampai) <= now) lembar_('Sesi').deleteRow(sesi[k]._baris);
    // paling banyak SESI_MAKS sesi per email: buang yang tertua
    for (;;) {
      var milik = baca_('Sesi').filter(function (x) { return normalEmail(x.email) === akun.email; });
      if (milik.length < SESI_MAKS) break;
      var tua = milik[0];
      for (var m = 1; m < milik.length; m++) if (Number(milik[m].dibuat) < Number(tua.dibuat)) tua = milik[m];
      matikanCache_(tua.hash);
      lembar_('Sesi').deleteRow(tua._baris);
    }
    var token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
    tambahBaris_('Sesi', [hashHex_(token), akun.email, now, now + MASA_SESI_MS]);
    return {
      sesi: token,
      pengguna: { email: akun.email, nama: akun.nama || String(p.nama || ''), belajarId: adalahBelajarId(akun.email), setujuPrivasi: !!p.setujuPrivasi }
    };
  });
}

// Mengembalikan {email, hash}; melempar SESI_HABIS bila sesi tidak sah.
function sesiOleh_(b) {
  var habis = function () { galat_('SESI_HABIS', 'Sesi habis. Silakan masuk lagi.'); };
  if (typeof b.sesi !== 'string' || !/^[0-9a-f]{64}$/.test(b.sesi)) habis();
  var hash = hashHex_(b.sesi), cache = CacheService.getScriptCache();
  var email = cache.get('sesi:' + hash);
  if (email && !cache.get('mati:' + hash)) return { email: email, hash: hash };
  var now = sekarang_(), baris = baca_('Sesi');
  for (var i = 0; i < baris.length; i++) {
    if (baris[i].hash === hash && Number(baris[i].berlakuSampai) > now) { email = normalEmail(baris[i].email); break; }
  }
  if (!email) habis();
  var u = penggunaDi_(email);
  if (!u || String(u.status).indexOf('pindah:') === 0) habis();
  if (cache.get('mati:' + hash)) habis();  // dicabut (keluar/pindah) selagi sheet dibaca
  cache.put('sesi:' + hash, email, CACHE_SESI_DETIK);
  return { email: email, hash: hash };
}

function penggunaDi_(email) {
  var baris = baca_('Pengguna');
  for (var i = 0; i < baris.length; i++) if (normalEmail(baris[i].email) === email) return baris[i];
  return null;
}

// Cabut sesi dari cache dan taruh nisan agar put yang terlambat tidak menghidupkannya kembali.
function matikanCache_(hash) {
  var cache = CacheService.getScriptCache();
  cache.remove('sesi:' + hash);
  cache.put('mati:' + hash, '1', CACHE_SESI_DETIK);
}

function aksiSetujuPrivasi_(b, s) {
  var u = penggunaDi_(s.email);
  if (u) ubahSel_('Pengguna', u._baris, 'setujuPrivasi', sekarang_());
  return {};
}

function aksiKeluar_(b, s) {
  denganKunci_(function () {
    var baris = baca_('Sesi');
    for (var i = baris.length - 1; i >= 0; i--) if (baris[i].hash === s.hash) lembar_('Sesi').deleteRow(baris[i]._baris);
  });
  matikanCache_(s.hash);
  return {};
}

// ---------- Sekolah ----------

function sekolahDi_(npsn) {
  var baris = baca_('Sekolah');
  for (var i = 0; i < baris.length; i++) if (String(baris[i].npsn) === npsn) return baris[i];
  return null;
}

function peranDi_(npsn, email) {
  var baris = baca_('Anggota');
  for (var i = 0; i < baris.length; i++) {
    if (String(baris[i].npsn) === npsn && normalEmail(baris[i].email) === email) return String(baris[i].peran);
  }
  return null;
}

function pemilikDi_(npsn) {
  var baris = baca_('Anggota');
  for (var i = 0; i < baris.length; i++) if (String(baris[i].npsn) === npsn && baris[i].peran === 'pemilik') return normalEmail(baris[i].email);
  var s = sekolahDi_(npsn);
  return s ? normalEmail(s.olehEmail) : '';
}

// Aksi tulis butuh persetujuan pemberitahuan privasi (spec 6.9).
function wajibSetuju_(email) {
  var u = penggunaDi_(email);
  if (!u || !u.setujuPrivasi) galat_('TIDAK_BOLEH', 'Setujui pemberitahuan privasi dulu sebelum menyimpan.');
}

function wajibAktif_(npsn) {
  var sk = sekolahDi_(npsn);
  if (!sk || sk.status !== 'aktif') galat_('TIDAK_BOLEH', 'Sekolah ini tidak aktif. Hubungi Admin, WA 0811-9693-9694.');
}

function aksiTambahSekolah_(b, s) {
  if (typeof b.npsn !== 'string' || !npsnSah(b.npsn)) galat_('TIDAK_VALID', 'NPSN harus 8 angka.');
  var nama = typeof b.nama === 'string' ? b.nama.trim() : '';
  if (!nama || nama.length > 120) galat_('TIDAK_VALID', 'Nama sekolah harus diisi (paling banyak 120 huruf).');
  wajibSetuju_(s.email);
  return denganKunci_(function () {
    if (sekolahDi_(b.npsn)) {
      var pemilik = pemilikDi_(b.npsn);
      galat_('SUDAH_ADA', 'Sekolah dengan NPSN ini sudah terdaftar.', { pemilikSamar: pemilik ? samarkanEmail(pemilik) : '' });
    }
    var now = sekarang_(), semua = baca_('Sekolah'), milik = 0, hariIni = 0;
    for (var q = 0; q < semua.length; q++) {
      if (normalEmail(semua[q].olehEmail) !== s.email) continue;
      milik++;
      if (Number(semua[q].dibuat) > now - 24 * 3600 * 1000) hariIni++;
    }
    if (milik >= SEKOLAH_MAKS || hariIni >= SEKOLAH_PER_HARI) {
      galat_('TIDAK_BOLEH', 'Batas pendaftaran sekolah per akun tercapai. Untuk menambah, hubungi Admin, WA 0811-9693-9694.');
    }
    tambahBaris_('Sekolah', [b.npsn, nama, now, s.email, 'aktif']);
    tambahBaris_('Anggota', [b.npsn, s.email, 'pemilik', s.email, now]);
    catat_(s.email, 'tambahSekolah', b.npsn, nama);
    return { sekolah: { npsn: b.npsn, nama: nama, peran: 'pemilik' } };
  });
}

function aksiDaftarSekolah_(b, s) {
  var anggota = baca_('Anggota'), dokumen = baca_('Dokumen'), sekolah = [], i, j;
  for (i = 0; i < anggota.length; i++) {
    if (normalEmail(anggota[i].email) !== s.email) continue;
    var npsn = String(anggota[i].npsn), sk = sekolahDi_(npsn);
    if (!sk || sk.status === 'arsip') continue;
    var daftarTa = [], terakhir = null;
    for (j = 0; j < dokumen.length; j++) {
      if (String(dokumen[j].npsn) !== npsn) continue;
      daftarTa.push(String(dokumen[j].ta));
      if (!terakhir || String(dokumen[j].ta) > String(terakhir.ta)) terakhir = dokumen[j];
    }
    daftarTa.sort();
    sekolah.push({
      npsn: npsn, nama: String(sk.nama), peran: String(anggota[i].peran), ta: daftarTa,
      taTerakhir: terakhir ? String(terakhir.ta) : '', diubah: terakhir ? iso_(terakhir.diubah) : '',
      langkah: terakhir ? String(terakhir.langkah) : ''
    });
  }
  var undangan = [], now = sekarang_(), u = baca_('Undangan');
  for (i = 0; i < u.length; i++) {
    if (normalEmail(u[i].email) !== s.email || u[i].status !== UNDANGAN_TUNGGU || Number(u[i].berlakuSampai) <= now) continue;
    var sk2 = sekolahDi_(String(u[i].npsn));
    undangan.push({ id: String(u[i].id), jenis: String(u[i].jenis), npsn: String(u[i].npsn), nama: sk2 ? String(sk2.nama) : '', peran: String(u[i].peran), dari: String(u[i].dari) });
  }
  return { sekolah: sekolah, undangan: undangan, pengajuan: pengajuanSaya_(s.email) };
}

// ---------- Dokumen ----------

function periksaNpsnTa_(b) {
  if (typeof b.npsn !== 'string' || typeof b.ta !== 'string') galat_('TIDAK_VALID', 'NPSN dan tahun ajaran harus berupa teks.');
  if (!npsnSah(b.npsn)) galat_('TIDAK_VALID', 'NPSN harus 8 angka.');
  if (!taSah(b.ta)) galat_('TIDAK_VALID', 'Tahun ajaran tidak sah (contoh 2026/2027).');
  // hanya tahun berjalan -2 .. +1 (menurut tahun mulai), agar tidak ada dokumen sembarang tahun
  var mulai = Number(b.ta.slice(0, 4)), tahun = new Date(sekarang_()).getUTCFullYear();
  if (mulai < tahun - 2 || mulai > tahun + 1) galat_('TIDAK_VALID', 'Tahun ajaran di luar rentang yang bisa dipakai.');
}

function namaDasar_(npsn, ta) { return npsn + '_' + ta.replace('/', '-'); }

function dokumenDi_(npsn, ta) {
  var baris = baca_('Dokumen');
  for (var i = 0; i < baris.length; i++) if (String(baris[i].npsn) === npsn && String(baris[i].ta) === ta) return baris[i];
  return null;
}

// Isi dokumen disimpan padat: 'GZ1:' + base64(gzip(JSON)). Ukurannya sekitar seperlima JSON biasa,
// sehingga akun Drive Admin yang kecil cukup untuk ratusan sekolah. Berkas lama tanpa 'GZ1:' tetap terbaca.
var AWALAN_PADAT = 'GZ1:';
function padat_(teks) {
  return AWALAN_PADAT + Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(teks, 'application/json')).getBytes());
}
function urai_(s) {
  s = String(s);
  if (s.indexOf(AWALAN_PADAT) !== 0) return s;
  return Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(s.slice(AWALAN_PADAT.length)), 'application/x-gzip')).getDataAsString();
}

function bacaIsi_(fileId) {
  return JSON.parse(urai_(DriveApp.getFileById(fileId).getBlob().getDataAsString()));
}

function aksiBukaDokumen_(b, s) {
  periksaNpsnTa_(b);
  var peran = peranDi_(b.npsn, s.email);
  if (!peran) galat_('TIDAK_BOLEH', 'Anda bukan anggota sekolah ini.');
  wajibAktif_(b.npsn);
  var d = dokumenDi_(b.npsn, b.ta);
  if (!d) return { versi: 0, isi: null, peran: peran, diubahOleh: '', diubah: '' };
  return { versi: Number(d.versi), isi: bacaIsi_(String(d.fileId)), peran: peran, diubahOleh: String(d.diubahOleh), diubah: iso_(d.diubah) };
}

function adalahObjek_(x) { return Object.prototype.toString.call(x) === '[object Object]'; }

// Salin isi lama ke riwayat/ dan buang versi yang lebih tua dari RIWAYAT_MAKS terakhir.
function arsipkanVersi_(d, npsn, ta) {
  var folder = riwayat_(), dasar = namaDasar_(npsn, ta), n = Number(d.versi);
  var lama = DriveApp.getFileById(String(d.fileId)).getBlob().getDataAsString();
  folder.createFile(dasar + '_v' + n + '.json', lama);
  var buang = n - RIWAYAT_MAKS;
  if (buang >= 1) {
    var it = folder.getFilesByName(dasar + '_v' + buang + '.json');
    while (it.hasNext()) it.next().setTrashed(true);
  }
}

function peranBoleh_(peran) { return peran === 'pemilik' || peran === 'penyusun'; }

function aksiSimpanDokumen_(b, s) {
  periksaNpsnTa_(b);
  if (typeof b.versiDasar !== 'number' || b.versiDasar < 0 || Math.floor(b.versiDasar) !== b.versiDasar) galat_('TIDAK_VALID', 'Nomor versi dasar tidak sah.');
  if (!peranBoleh_(peranDi_(b.npsn, s.email))) galat_('TIDAK_BOLEH', 'Peran Anda tidak boleh menyimpan.');
  wajibSetuju_(s.email);
  var isi = b.isi;
  if (adalahObjek_(isi)) {
    if ((isi.kandidat !== undefined && !Array.isArray(isi.kandidat)) ||
        (isi.urutPrioritas !== undefined && !Array.isArray(isi.urutPrioritas)) ||
        (isi.rencana !== undefined && !adalahObjek_(isi.rencana))) galat_('TIDAK_VALID', 'Isi dokumen tidak sah.');
  }
  var teks, cek;
  try {
    cek = periksaIsi(isi);
    if (cek.ok) teks = JSON.stringify(isi);
  } catch (e) { galat_('TIDAK_VALID', 'Isi dokumen tidak sah.'); }
  if (!cek.ok) {
    galat_(cek.kode, cek.kode === 'DATA_CONTOH' ? 'Data contoh tidak disimpan ke akun.' :
      cek.kode === 'TERLALU_BESAR' ? 'Dokumen terlalu besar. Perkecil logo lalu coba lagi.' : 'Isi dokumen tidak sah.');
  }
  batasiLaju_('simpan:' + s.email + ':' + b.npsn + ':' + b.ta, 1, 3);  // per dokumen: satu orang bisa membuka dua sekolah
  return denganKunci_(function () {
    // Peran dan status sekolah dibaca ulang di dalam kunci: pemeriksaan di luar bisa sudah basi.
    var peran = peranDi_(b.npsn, s.email);
    if (!peranBoleh_(peran)) galat_('TIDAK_BOLEH', 'Peran Anda tidak boleh menyimpan.');
    wajibAktif_(b.npsn);
    var d = dokumenDi_(b.npsn, b.ta), versi = d ? Number(d.versi) : 0, now = sekarang_();
    if (b.versiDasar !== versi && !(b.timpa === true && peran === 'pemilik')) {
      galat_('BENTROK', 'Dokumen sudah diubah orang lain.', { versi: versi, diubahOleh: d ? String(d.diubahOleh) : '', diubah: d ? iso_(d.diubah) : '' });
    }
    var p = periksaSimpanPeran(null, isi, peran);
    if (!p.ok) galat_('TIDAK_BOLEH', p.alasan || 'Peran Anda tidak boleh menyimpan.');
    var langkah = /^p[1-5]$/.test(isi.aktif) ? isi.aktif : '';  // jangan salin teks bebas ke sel (batas 50.000 huruf)
    if (d) {
      arsipkanVersi_(d, b.npsn, b.ta);
      DriveApp.getFileById(String(d.fileId)).setContent(padat_(teks));
      // kolom versi..langkah bersebelahan: satu setValues agar baris tidak setengah jadi
      var k = SKEMA.Dokumen.indexOf('versi') + 1;
      lembar_('Dokumen').getRange(d._baris, k, 1, 4).setValues([[versi + 1, tulis_(s.email), now, langkah]]);
    } else {
      var berkas = folderUtama_().createFile(namaDasar_(b.npsn, b.ta) + '.json', padat_(teks));
      tambahBaris_('Dokumen', [b.npsn, b.ta, berkas.getId(), 1, s.email, now, langkah]);
    }
    if (b.timpa === true && b.versiDasar !== versi) catat_(s.email, 'timpaDokumen', b.npsn, b.ta + ' v' + versi);
    return { versi: versi + 1 };
  });
}

// ---------- Anggota, berbagi, serah terima ----------

var MASA_UNDANGAN_MS = 30 * 24 * 3600 * 1000;
var MASA_KODE_PINDAH_MS = 14 * 24 * 3600 * 1000;
var URUTAN_PERAN = { pembaca: 1, penyusun: 2, pemilik: 3 };

function npsnDari_(b) {
  if (typeof b.npsn !== 'string' || !npsnSah(b.npsn)) galat_('TIDAK_VALID', 'NPSN harus 8 angka.');
  return b.npsn;
}

// Email dari permintaan: harus teks, bentuk wajar, tanpa apostrof/tanda kutip di depan bagian lokal.
function emailDari_(v) {
  var e = typeof v === 'string' ? normalEmail(v) : '';
  if (!e || e.length > 254 || !/^[^\s@'"]+@[^\s@]+\.[^\s@]+$/.test(e)) galat_('TIDAK_VALID', 'Alamat email tidak sah.');
  return e;
}

function peranDari_(v) {
  if (v !== 'penyusun' && v !== 'pembaca') galat_('TIDAK_VALID', 'Peran harus Penyusun atau Pembaca.');
  return v;
}

function idDari_(v) {
  if (typeof v !== 'string' || !/^[0-9a-f]{32}$/.test(v)) galat_('TIDAK_VALID', 'Kode undangan tidak sah.');
  return v;
}

function idBaru_() { return Utilities.getUuid().replace(/-/g, ''); }

// Dipanggil di dalam kunci: sekolah harus ada dan pelaku adalah pemilik.
function wajibPemilik_(npsn, email) {
  if (!sekolahDi_(npsn) || peranDi_(npsn, email) !== 'pemilik') galat_('TIDAK_BOLEH', 'Hanya pemilik sekolah yang boleh melakukan ini.');
}

function barisAnggota_(npsn, email) {
  var baris = baca_('Anggota');
  for (var i = 0; i < baris.length; i++) {
    if (String(baris[i].npsn) === npsn && normalEmail(baris[i].email) === email) return baris[i];
  }
  return null;
}

// Tambah anggota, atau naikkan perannya bila sudah ada dan yang baru lebih kuat (tanpa baris ganda).
function jadikanAnggota_(npsn, email, peran, oleh) {
  var ada = barisAnggota_(npsn, email);
  if (!ada) { tambahBaris_('Anggota', [npsn, email, peran, oleh, sekarang_()]); return; }
  if (URUTAN_PERAN[peran] > (URUTAN_PERAN[ada.peran] || 0)) ubahSel_('Anggota', ada._baris, 'peran', peran);
}

function undanganTunggu_(npsn, email, jenis) {
  var now = sekarang_(), u = baca_('Undangan'), hasil = [];
  for (var i = 0; i < u.length; i++) {
    if (String(u[i].npsn) !== npsn || u[i].status !== UNDANGAN_TUNGGU || Number(u[i].berlakuSampai) <= now) continue;
    if (email && normalEmail(u[i].email) !== email) continue;
    if (jenis && u[i].jenis !== jenis) continue;
    hasil.push(u[i]);
  }
  return hasil;
}

function aksiAnggota_(b, s) {
  var npsn = npsnDari_(b);
  if (!sekolahDi_(npsn) || peranDi_(npsn, s.email) !== 'pemilik') galat_('TIDAK_BOLEH', 'Hanya pemilik sekolah yang boleh melihat anggota.');
  var anggota = [], a = baca_('Anggota'), i;
  for (i = 0; i < a.length; i++) if (String(a[i].npsn) === npsn) anggota.push({ email: normalEmail(a[i].email), peran: String(a[i].peran) });
  var tertunda = undanganTunggu_(npsn).map(function (u) {
    return { id: String(u.id), jenis: String(u.jenis), email: normalEmail(u.email), peran: String(u.peran) };
  });
  return { anggota: anggota, tertunda: tertunda };
}

function aksiBagikan_(b, s) {
  var npsn = npsnDari_(b), email = emailDari_(b.email), peran = peranDari_(b.peran);
  wajibSetuju_(s.email);
  return denganKunci_(function () {
    wajibPemilik_(npsn, s.email);
    if (barisAnggota_(npsn, email)) galat_('SUDAH_ADA', 'Email ini sudah menjadi anggota sekolah.');
    if (undanganTunggu_(npsn, email).length) galat_('SUDAH_ADA', 'Email ini sudah diundang dan belum menjawab. Batalkan undangan lama bila ingin mengubahnya.');
    if (undanganTunggu_(npsn).length >= UNDANGAN_MAKS) galat_('TIDAK_BOLEH', 'Terlalu banyak undangan yang belum dijawab. Batalkan sebagian dulu.');
    var now = sekarang_(), id = idBaru_();
    tambahBaris_('Undangan', [id, 'berbagi', npsn, email, peran, s.email, now, now + MASA_UNDANGAN_MS, UNDANGAN_TUNGGU]);
    catat_(s.email, 'bagikan', npsn, email + ' ' + peran);
    return { undanganId: id };
  });
}

function aksiUbahPeran_(b, s) {
  var npsn = npsnDari_(b), email = emailDari_(b.email), peran = peranDari_(b.peran);
  return denganKunci_(function () {
    wajibPemilik_(npsn, s.email);
    if (email === s.email) galat_('TIDAK_BOLEH', 'Peran pemilik hanya berubah lewat serah terima.');
    var m = barisAnggota_(npsn, email);
    if (!m) galat_('TIDAK_ADA', 'Email ini bukan anggota sekolah.');
    if (m.peran === 'pemilik') galat_('TIDAK_BOLEH', 'Peran pemilik hanya berubah lewat serah terima.');
    ubahSel_('Anggota', m._baris, 'peran', peran);
    catat_(s.email, 'ubahPeran', npsn, email + ' ' + m.peran + '>' + peran);
    return {};
  });
}

function aksiCabut_(b, s) {
  var npsn = npsnDari_(b), email = emailDari_(b.email);
  return denganKunci_(function () {
    wajibPemilik_(npsn, s.email);
    if (email === s.email) galat_('TIDAK_BOLEH', 'Pemilik tidak bisa mencabut dirinya sendiri.');
    var m = barisAnggota_(npsn, email);
    if (!m) galat_('TIDAK_ADA', 'Email ini bukan anggota sekolah.');
    if (m.peran === 'pemilik') galat_('TIDAK_BOLEH', 'Pemilik tidak bisa dicabut.');
    lembar_('Anggota').deleteRow(m._baris);
    catat_(s.email, 'cabut', npsn, email);
    return {};
  });
}

function aksiSerahkan_(b, s) {
  var npsn = npsnDari_(b), email = emailDari_(b.email);
  wajibSetuju_(s.email);
  return denganKunci_(function () {
    wajibPemilik_(npsn, s.email);
    if (email === s.email) galat_('TIDAK_VALID', 'Pilih email penerus yang berbeda dari email Anda.');
    var lama = undanganTunggu_(npsn, null, 'serah');
    for (var i = 0; i < lama.length; i++) ubahSel_('Undangan', lama[i]._baris, 'status', 'batal');
    var now = sekarang_(), id = idBaru_();
    tambahBaris_('Undangan', [id, 'serah', npsn, email, 'pemilik', s.email, now, now + MASA_UNDANGAN_MS, UNDANGAN_TUNGGU]);
    catat_(s.email, 'serahkan', npsn, email);
    return { undanganId: id };
  });
}

function aksiBatalUndangan_(b, s) {
  var id = idDari_(b.id);
  return denganKunci_(function () {
    var u = baca_('Undangan'), x = null;
    for (var i = 0; i < u.length; i++) if (u[i].id === id && u[i].status === UNDANGAN_TUNGGU) { x = u[i]; break; }
    if (!x) galat_('TIDAK_ADA', 'Undangan tidak ditemukan.');
    wajibPemilik_(String(x.npsn), s.email);
    ubahSel_('Undangan', x._baris, 'status', 'batal');
    catat_(s.email, 'batalUndangan', String(x.npsn), normalEmail(x.email));
    return {};
  });
}

function aksiJawabUndangan_(b, s) {
  var id = idDari_(b.id);
  if (typeof b.terima !== 'boolean') galat_('TIDAK_VALID', 'Jawaban undangan tidak sah.');
  if (b.terima) wajibSetuju_(s.email);
  return denganKunci_(function () {
    var u = baca_('Undangan'), x = null, now = sekarang_();
    for (var i = 0; i < u.length; i++) {
      if (u[i].id === id && u[i].status === UNDANGAN_TUNGGU && normalEmail(u[i].email) === s.email) { x = u[i]; break; }
    }
    if (!x) galat_('TIDAK_ADA', 'Undangan tidak ditemukan.');
    var npsn = String(x.npsn);
    if (Number(x.berlakuSampai) <= now) {
      ubahSel_('Undangan', x._baris, 'status', 'kedaluwarsa');
      galat_('KEDALUWARSA', 'Undangan sudah kedaluwarsa. Minta pemilik mengirim ulang.');
    }
    if (!b.terima) {
      ubahSel_('Undangan', x._baris, 'status', 'ditolak');
      catat_(s.email, 'jawabUndangan', npsn, 'tolak ' + x.jenis);
      return {};
    }
    // Undangan hanya berlaku bila pengundang masih pemilik sekolah yang masih ada.
    if (!sekolahDi_(npsn) || peranDi_(npsn, normalEmail(x.dari)) !== 'pemilik') {
      ubahSel_('Undangan', x._baris, 'status', 'batal');
      galat_('TIDAK_ADA', 'Undangan ini sudah tidak berlaku.');
    }
    if (x.jenis === 'serah') {
      var lama = barisAnggota_(npsn, normalEmail(x.dari));
      ubahSel_('Anggota', lama._baris, 'peran', 'pembaca');
      var sudah = barisAnggota_(npsn, s.email);
      if (sudah) { ubahSel_('Anggota', sudah._baris, 'peran', 'pemilik'); ubahSel_('Anggota', sudah._baris, 'olehEmail', normalEmail(x.dari)); }
      else tambahBaris_('Anggota', [npsn, s.email, 'pemilik', normalEmail(x.dari), now]);
    } else {
      jadikanAnggota_(npsn, s.email, String(x.peran), normalEmail(x.dari));
    }
    ubahSel_('Undangan', x._baris, 'status', 'diterima');
    catat_(s.email, 'jawabUndangan', npsn, 'terima ' + x.jenis);
    return {};
  });
}

// ---------- Pengajuan serah terima ke Admin ----------
// Untuk kepala sekolah baru yang tidak bisa menghubungi pemilik lama. Admin memeriksa bukti (SK) di luar aplikasi,
// lalu ACC atau tolak di Kendali. Tidak ada pengambilalihan otomatis.
var PENGAJUAN_TUNGGU = 'menunggu';
var PENGAJUAN_MAKS = 3;                         // pengajuan menunggu per email
var PENGAJUAN_TAMPIL_MS = 14 * 24 * 3600 * 1000; // pengajuan yang ditolak masih terlihat pemohon 14 hari

function pengajuanSaya_(email) {
  var now = sekarang_(), p = baca_('Pengajuan'), hasil = [];
  for (var i = 0; i < p.length; i++) {
    if (normalEmail(p[i].email) !== email) continue;
    var st = String(p[i].status);
    if (st !== PENGAJUAN_TUNGGU && !(st === 'tolak' && Number(p[i].diputus) > now - PENGAJUAN_TAMPIL_MS)) continue;
    var sk = sekolahDi_(String(p[i].npsn));
    hasil.push({ id: String(p[i].id), npsn: String(p[i].npsn), nama: sk ? String(sk.nama) : '', status: st, dibuat: iso_(p[i].dibuat), catatan: String(p[i].catatan || '') });
  }
  return hasil;
}

function aksiAjukanSerah_(b, s) {
  var npsn = npsnDari_(b);
  wajibSetuju_(s.email);
  batasiLaju_('ajukan:' + s.email, 10, 3600);
  return denganKunci_(function () {
    if (!sekolahDi_(npsn)) galat_('TIDAK_ADA', 'NPSN ini belum terdaftar di RKT. Tidak perlu serah terima: tambahkan sekolahnya sendiri lewat + Tambah sekolah.');
    if (peranDi_(npsn, s.email) === 'pemilik') galat_('TIDAK_VALID', 'Anda sudah menjadi pemilik sekolah ini.');
    var p = baca_('Pengajuan'), milik = 0;
    for (var i = 0; i < p.length; i++) {
      if (normalEmail(p[i].email) !== s.email || p[i].status !== PENGAJUAN_TUNGGU) continue;
      if (String(p[i].npsn) === npsn) return { id: String(p[i].id), sudah: true };
      milik++;
    }
    if (milik >= PENGAJUAN_MAKS) galat_('TIDAK_BOLEH', 'Masih ada ' + milik + ' pengajuan yang menunggu Admin. Tunggu dulu, atau hubungi Admin, WA 0811-9693-9694.');
    var id = idBaru_();
    tambahBaris_('Pengajuan', [id, npsn, s.email, sekarang_(), PENGAJUAN_TUNGGU, '', '']);
    catat_(s.email, 'ajukanSerah', npsn, '');
    return { id: id };
  });
}

// ---------- Pindah akun ----------

// Pindahkan semua anggota, undangan tertunda, dan sesi dari lama ke baru. Dipanggil di dalam kunci.
// Mengembalikan jumlah sekolah yang dipindahkan.
function pindahkanAkun_(lama, baru) {
  var jumlah = 0, m, ada;
  while ((m = (function () {
    var a = baca_('Anggota');
    for (var i = 0; i < a.length; i++) if (normalEmail(a[i].email) === lama) return a[i];
    return null;
  })())) {
    jumlah++;
    ada = barisAnggota_(String(m.npsn), baru);
    if (ada) {
      if ((URUTAN_PERAN[m.peran] || 0) > (URUTAN_PERAN[ada.peran] || 0)) ubahSel_('Anggota', ada._baris, 'peran', m.peran);
      lembar_('Anggota').deleteRow(m._baris);
    } else {
      ubahSel_('Anggota', m._baris, 'email', baru);
    }
  }
  var u = baca_('Undangan');
  for (var j = 0; j < u.length; j++) {
    if (u[j].status !== UNDANGAN_TUNGGU) continue;
    if (normalEmail(u[j].email) === lama) ubahSel_('Undangan', u[j]._baris, 'email', baru);
    if (normalEmail(u[j].dari) === lama) ubahSel_('Undangan', u[j]._baris, 'dari', baru);
  }
  var p = baca_('Pindah');
  for (var q = 0; q < p.length; q++) {
    if (p[q].status === UNDANGAN_TUNGGU && normalEmail(p[q].emailLama) === lama) ubahSel_('Pindah', p[q]._baris, 'status', 'batal');
  }
  var pg = penggunaDi_(lama);
  if (pg) ubahSel_('Pengguna', pg._baris, 'status', 'pindah:' + baru);
  hapusSesiEmail_(lama);
  return jumlah;
}

// Hapus semua sesi suatu email dari lembar dan dari cache (agar langsung SESI_HABIS).
function hapusSesiEmail_(email) {
  var sesi = baca_('Sesi');
  for (var i = sesi.length - 1; i >= 0; i--) {
    if (normalEmail(sesi[i].email) !== email) continue;
    matikanCache_(sesi[i].hash);
    lembar_('Sesi').deleteRow(sesi[i]._baris);
  }
}

var IAT_MAKS_MS = 300 * 1000;

// Pembangkit acak dari SHA-256 atas UUID v4 (bukan Math.random): satu byte per pemanggilan, 256 = 8 x 32 jadi seragam.
function acakAman_() {
  var d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid()), i = 0;
  return function () { return ((d[i++ % d.length] + 256) % 256) / 256; };
}

function aksiBuatKodePindah_(b, s) {
  var baru = emailDari_(b.emailBaru);
  if (baru === s.email) galat_('TIDAK_VALID', 'Pilih email baru yang berbeda dari email Anda.');
  // Autentikasi ulang: sesi curian tidak cukup untuk mengambil alih akun.
  if (typeof b.idToken !== 'string' || !b.idToken || b.idToken.length > 8192) galat_('TIDAK_VALID', 'Masuk ulang dengan Google dulu untuk membuat kode pindah.');
  var akun = periksaToken_(b.idToken);
  if (akun.email !== s.email) galat_('TIDAK_BOLEH', 'Masuk ulang harus dengan akun Google yang sama.');
  if (!(akun.iat * 1000 >= sekarang_() - IAT_MAKS_MS)) galat_('SESI_HABIS', 'Masuk ulang dengan Google, lalu buat kodenya segera.');
  return denganKunci_(function () {
    var p = baca_('Pindah'), kode, i, dipakai = {}, awal = sekarang_() - 24 * 3600 * 1000, baruDibuat = 0;
    for (i = 0; i < p.length; i++) if (normalEmail(p[i].emailLama) === s.email && Number(p[i].dibuat) > awal) baruDibuat++;
    if (baruDibuat >= KODE_PINDAH_MAKS) galat_('TIDAK_BOLEH', 'Terlalu banyak kode pindah hari ini. Coba lagi besok atau hubungi Admin, WA 0811-9693-9694.');
    for (i = 0; i < p.length; i++) {
      dipakai[String(p[i].kode)] = true;
      if (p[i].status === UNDANGAN_TUNGGU && normalEmail(p[i].emailLama) === s.email) ubahSel_('Pindah', p[i]._baris, 'status', 'batal');
    }
    do { kode = buatKode(acakAman_()); } while (dipakai[kode]);
    var now = sekarang_(), sampai = now + MASA_KODE_PINDAH_MS;
    tambahBaris_('Pindah', [kode, s.email, baru, now, sampai, UNDANGAN_TUNGGU]);
    catat_(s.email, 'buatKodePindah', '', baru);
    return { kode: kode, berlakuSampai: iso_(sampai) };
  });
}

function aksiPakaiKodePindah_(b, s) {
  var kode = typeof b.kode === 'string' ? b.kode.trim().toUpperCase() : '';
  if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/.test(kode)) galat_('TIDAK_VALID', 'Kode pindah harus 8 huruf/angka.');
  batasiLaju_('pakai:' + s.email, 10, 3600);
  return denganKunci_(function () {
    var p = baca_('Pindah'), x = null, now = sekarang_();
    for (var i = 0; i < p.length; i++) if (String(p[i].kode) === kode && p[i].status === UNDANGAN_TUNGGU) { x = p[i]; break; }
    // kode milik orang lain dijawab sama dengan kode yang tidak ada (tidak membocorkan keberadaan kode)
    if (!x || normalEmail(x.emailBaru) !== s.email) galat_('TIDAK_ADA', 'Kode pindah tidak ditemukan atau sudah dipakai.');
    if (Number(x.berlakuSampai) <= now) {
      ubahSel_('Pindah', x._baris, 'status', 'kedaluwarsa');
      galat_('KEDALUWARSA', 'Kode pindah sudah kedaluwarsa. Buat kode baru dari akun lama.');
    }
    var lama = normalEmail(x.emailLama);
    if (lama === s.email) galat_('TIDAK_VALID', 'Akun lama dan baru sama.');
    var jumlah = pindahkanAkun_(lama, s.email);
    ubahSel_('Pindah', x._baris, 'status', 'dipakai');
    catat_(s.email, 'pakaiKodePindah', '', lama + ' > ' + s.email + ' (' + jumlah + ' sekolah)');
    return { jumlahSekolah: jumlah };
  });
}

// ---------- Menu Admin ----------
// Fungsi berakhiran _ tidak muncul di menu Run; pembungkus tanpa _ memanggil Browser lalu fungsi _-nya.

function onOpen() {
  SpreadsheetApp.getUi().createMenu('RKT')
    .addItem('Cari sekolah…', 'adminCari')
    .addItem('Pindahkan pemilik…', 'adminPindahPemilik')
    .addItem('Pindahkan akun…', 'adminPindahAkun')
    .addItem('Hapus sekolah…', 'adminHapusSekolah')
    .addItem('Siapkan', 'siapkan')
    .addToUi();
}

function wajibNpsnAdmin_(npsn) {
  if (typeof npsn !== 'string' || !npsnSah(npsn)) throw new Error('NPSN harus 8 angka.');
  return npsn;
}

function wajibEmailAdmin_(email) {
  var e = typeof email === 'string' ? normalEmail(email) : '';
  if (!e || e.length > 254 || !/^[^\s@'"]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Error('Alamat email tidak sah.');
  return e;
}

function adminCari_(kata) {
  if (typeof kata !== 'string' || !kata.trim()) throw new Error('Kata kunci kosong.');
  var q = kata.trim().toLowerCase(), hasil = [], s = baca_('Sekolah');
  for (var i = 0; i < s.length; i++) {
    var npsn = String(s[i].npsn), nama = String(s[i].nama);
    if (npsn.indexOf(q) < 0 && nama.toLowerCase().indexOf(q) < 0) continue;
    hasil.push({ npsn: npsn, nama: nama, pemilik: pemilikDi_(npsn), status: String(s[i].status) });
    if (hasil.length >= 50) break;
  }
  denganKunci_(function () { catat_('ADMIN', 'cari', '', q.slice(0, 60) + ' (' + hasil.length + ')'); });
  return hasil;
}

function adminPindahPemilik_(npsn, email) {
  wajibNpsnAdmin_(npsn);
  var baru = wajibEmailAdmin_(email);
  return denganKunci_(function () {
    if (!sekolahDi_(npsn)) throw new Error('Sekolah dengan NPSN ini tidak ada.');
    var lama = pemilikDi_(npsn);
    if (lama === baru) throw new Error('Email itu sudah menjadi pemilik.');
    var a = baca_('Anggota'), i;
    for (i = 0; i < a.length; i++) if (String(a[i].npsn) === npsn && a[i].peran === 'pemilik') ubahSel_('Anggota', a[i]._baris, 'peran', 'pembaca');
    var ada = barisAnggota_(npsn, baru);
    if (ada) ubahSel_('Anggota', ada._baris, 'peran', 'pemilik');
    else tambahBaris_('Anggota', [npsn, baru, 'pemilik', 'ADMIN', sekarang_()]);
    var t = undanganTunggu_(npsn, null, 'serah');
    for (i = 0; i < t.length; i++) ubahSel_('Undangan', t[i]._baris, 'status', 'batal');
    catat_('ADMIN', 'pindahPemilik', npsn, (lama || '-') + ' > ' + baru);
    return { npsn: npsn, lama: lama, baru: baru };
  });
}

function adminPindahAkun_(lama, baru) {
  var l = wajibEmailAdmin_(lama), n = wajibEmailAdmin_(baru);
  if (l === n) throw new Error('Akun lama dan baru sama.');
  return denganKunci_(function () {
    var pb = penggunaDi_(n);
    if (pb && String(pb.status).indexOf('pindah:') === 0) throw new Error('Akun baru sendiri sudah dipindahkan.');
    var jumlah = pindahkanAkun_(l, n);
    catat_('ADMIN', 'pindahAkun', '', l + ' > ' + n + ' (' + jumlah + ' sekolah)');
    return jumlah;
  });
}

function pengajuanDi_(id) {
  if (typeof id !== 'string' || !/^[0-9a-f]{32}$/.test(id)) throw new Error('Kode pengajuan tidak sah.');
  var p = baca_('Pengajuan');
  for (var i = 0; i < p.length; i++) if (p[i].id === id) return p[i];
  throw new Error('Pengajuan tidak ditemukan.');
}

function adminDaftarPengajuan_() {
  return baca_('Pengajuan').filter(function (p) { return p.status === PENGAJUAN_TUNGGU; }).map(function (p) {
    var npsn = String(p.npsn), sk = sekolahDi_(npsn);
    return Object.assign({ id: String(p.id), npsn: npsn, email: normalEmail(p.email), dibuat: iso_(p.dibuat), nama: sk ? String(sk.nama) : '(sekolah sudah dihapus)', pemilik: pemilikDi_(npsn) }, kendaliRinci_(npsn));
  });
}

// ACC: pemohon menjadi pemilik (pemilik lama menjadi pembaca). Pengajuan lain untuk sekolah yang sama dibatalkan.
function adminAccPengajuan_(id) {
  var x = denganKunci_(function () {
    var p = pengajuanDi_(id);
    if (p.status !== PENGAJUAN_TUNGGU) throw new Error('Pengajuan ini sudah diputus (' + p.status + ').');
    return { npsn: String(p.npsn), email: normalEmail(p.email) };
  });
  var h = pemilikDi_(x.npsn) === x.email ? { npsn: x.npsn, lama: x.email, baru: x.email } : adminPindahPemilik_(x.npsn, x.email);
  denganKunci_(function () {
    var p = baca_('Pengajuan'), now = sekarang_();
    for (var i = 0; i < p.length; i++) {
      if (p[i].status !== PENGAJUAN_TUNGGU || String(p[i].npsn) !== x.npsn) continue;
      var ini = p[i].id === id;
      ubahSel_('Pengajuan', p[i]._baris, 'status', ini ? 'acc' : 'batal');
      ubahSel_('Pengajuan', p[i]._baris, 'diputus', now);
      if (!ini) ubahSel_('Pengajuan', p[i]._baris, 'catatan', 'Sekolah sudah diserahkan ke pemohon lain.');
    }
    catat_('ADMIN', 'accPengajuan', x.npsn, x.email);
  });
  return h;
}

function adminTolakPengajuan_(id, alasan) {
  var c = typeof alasan === 'string' ? alasan.trim().slice(0, 200) : '';
  return denganKunci_(function () {
    var p = pengajuanDi_(id);
    if (p.status !== PENGAJUAN_TUNGGU) throw new Error('Pengajuan ini sudah diputus (' + p.status + ').');
    ubahSel_('Pengajuan', p._baris, 'status', 'tolak');
    ubahSel_('Pengajuan', p._baris, 'diputus', sekarang_());
    ubahSel_('Pengajuan', p._baris, 'catatan', c);
    catat_('ADMIN', 'tolakPengajuan', String(p.npsn), normalEmail(p.email));
    return { npsn: String(p.npsn), email: normalEmail(p.email) };
  });
}

function adminHapusSekolah_(npsn) {
  wajibNpsnAdmin_(npsn);
  return denganKunci_(function () {
    if (!sekolahDi_(npsn)) throw new Error('Sekolah dengan NPSN ini tidak ada.');
    var i, ada = 0;
    var d = baca_('Dokumen');
    for (i = 0; i < d.length; i++) {
      if (String(d[i].npsn) !== npsn) continue;
      try { DriveApp.getFileById(String(d[i].fileId)).setTrashed(true); } catch (e) { /* berkas sudah hilang */ }
      ada++;
    }
    var it = riwayat_().getFiles();
    while (it.hasNext()) {
      var f = it.next();
      if (f.getName().indexOf(npsn + '_') === 0) f.setTrashed(true);
    }
    var hapus = function (nama, sah) {
      var b = baca_(nama);
      for (var k = b.length - 1; k >= 0; k--) if (sah(b[k])) lembar_(nama).deleteRow(b[k]._baris);
    };
    hapus('Dokumen', function (r) { return String(r.npsn) === npsn; });
    hapus('Undangan', function (r) { return String(r.npsn) === npsn; });  // terbuka maupun sudah dijawab
    hapus('Pengajuan', function (r) { return String(r.npsn) === npsn; });
    hapus('Anggota', function (r) { return String(r.npsn) === npsn; });
    hapus('Sekolah', function (r) { return String(r.npsn) === npsn; });
    catat_('ADMIN', 'hapusSekolah', npsn, ada + ' dokumen');
    return ada;
  });
}

function tanyaAdmin_(label) {
  var j = Browser.inputBox(label);
  return (j === 'cancel' || j === null || j === undefined) ? null : String(j).trim();
}

function jalankanMenu_(fn) {
  try { fn(); } catch (e) { Browser.msgBox('Gagal: ' + (e && e.message ? e.message : e)); }
}

function adminCari() {
  jalankanMenu_(function () {
    var k = tanyaAdmin_('Cari sekolah (NPSN atau sebagian nama):');
    if (k === null) return;
    var h = adminCari_(k);
    Browser.msgBox(h.length ? h.map(function (x) { return x.npsn + ' | ' + x.nama + ' | ' + (x.pemilik || '-'); }).join('\\n') : 'Tidak ada hasil.');
  });
}

function adminPindahPemilik() {
  jalankanMenu_(function () {
    var n = tanyaAdmin_('NPSN sekolah:'); if (n === null) return;
    var e = tanyaAdmin_('Email pemilik baru:'); if (e === null) return;
    var h = adminPindahPemilik_(n, e);
    Browser.msgBox('Selesai. Pemilik ' + h.npsn + ' kini ' + h.baru + '.');
  });
}

function adminPindahAkun() {
  jalankanMenu_(function () {
    var l = tanyaAdmin_('Email akun lama:'); if (l === null) return;
    var n = tanyaAdmin_('Email akun baru:'); if (n === null) return;
    Browser.msgBox('Selesai. ' + adminPindahAkun_(l, n) + ' sekolah dipindahkan.');
  });
}

function adminHapusSekolah() {
  jalankanMenu_(function () {
    var n = tanyaAdmin_('NPSN sekolah yang dihapus:'); if (n === null) return;
    var y = tanyaAdmin_('Menghapus sekolah ' + n + ' beserta dokumen dan riwayatnya. Ketik HAPUS untuk melanjutkan:');
    if (y !== 'HAPUS') { Browser.msgBox('Dibatalkan.'); return; }
    Browser.msgBox('Selesai. ' + adminHapusSekolah_(n) + ' dokumen dihapus.');
  });
}

// ---------- Kendali Pusat (halaman /kendali/) ----------
// Admin memakai PIN Kendali yang sama dengan aplikasi lain. PIN disimpan di Properti skrip PIN_KENDALI
// (Apps Script → Setelan proyek → Properti skrip). Kosong = Kendali untuk RKT mati.
var KENDALI_SALAH_MAKS = 5, KENDALI_KUNCI_DETIK = 900;

function kendaliPeriksaPin_(pin) {
  var benar = String(PropertiesService.getScriptProperties().getProperty('PIN_KENDALI') || '');
  if (!benar) galat_('BELUM_DIATUR', 'PIN Kendali untuk RKT belum diisi. Buka Apps Script server RKT → Setelan proyek → Properti skrip, tambahkan PIN_KENDALI berisi PIN Kendali.');
  var cache = CacheService.getScriptCache(), k = 'kendali:gagal', n = Number(cache.get(k) || 0);
  if (n >= KENDALI_SALAH_MAKS) galat_('TERKUNCI', 'Terlalu banyak PIN salah. Kendali RKT dikunci 15 menit.', { terkunci: true });
  if (typeof pin !== 'string' || hashHex_('kendali:' + pin) !== hashHex_('kendali:' + benar)) {
    cache.put(k, String(n + 1), KENDALI_KUNCI_DETIK);
    galat_('PIN_SALAH', 'PIN Kendali salah' + (n + 1 >= KENDALI_SALAH_MAKS ? '. Kendali RKT dikunci 15 menit.' : '.'), { pinSalah: true });
  }
}

// Galat biasa dari fungsi admin_ (throw new Error) dijadikan balasan yang bisa dibaca Admin.
function kendaliJalan_(fn) {
  try { return fn(); } catch (e) { if (e && e.rkt) throw e; galat_('GAGAL', e && e.message ? String(e.message) : 'Gagal.'); }
}

function kendaliRinci_(npsn) {
  var anggota = baca_('Anggota').filter(function (a) { return String(a.npsn) === npsn; })
    .map(function (a) { return { email: String(a.email), peran: String(a.peran) }; });
  var dok = baca_('Dokumen').filter(function (d) { return String(d.npsn) === npsn; })
    .map(function (d) { return { ta: String(d.ta), versi: Number(d.versi) || 0, langkah: String(d.langkah || ''), diubah: iso_(d.diubah), diubahOleh: String(d.diubahOleh || '') }; });
  var undangan = baca_('Undangan').filter(function (u) { return String(u.npsn) === npsn && u.status === UNDANGAN_TUNGGU; })
    .map(function (u) { return { email: String(u.email), jenis: String(u.jenis), peran: String(u.peran || '') }; });
  return { anggota: anggota, dokumen: dok, undangan: undangan };
}

function kendaliRingkas_() {
  var now = sekarang_(), sekolah = baca_('Sekolah'), pengguna = baca_('Pengguna'), dok = baca_('Dokumen'), log = baca_('Log');
  var minggu = now - 7 * 24 * 3600 * 1000, aktifDok = {}, pakai = hitungPakai_();
  dok.forEach(function (d) { var n = String(d.npsn); if (!aktifDok[n] || Number(d.diubah) > aktifDok[n]) aktifDok[n] = Number(d.diubah) || 0; });
  var terbaru = sekolah.slice().sort(function (a, b) { return (Number(b.dibuat) || 0) - (Number(a.dibuat) || 0); }).slice(0, 15).map(function (x) {
    var n = String(x.npsn);
    return { npsn: n, nama: String(x.nama), pemilik: pemilikDi_(n), dibuat: iso_(x.dibuat), diubah: iso_(aktifDok[n]) };
  });
  return {
    hitung: {
      sekolah: sekolah.length,
      akun: pengguna.filter(function (u) { return String(u.status).indexOf('pindah:') !== 0; }).length,
      dokumen: dok.length,
      sekolahBaru: sekolah.filter(function (x) { return Number(x.dibuat) >= minggu; }).length,
      aktif7: Object.keys(aktifDok).filter(function (n) { return aktifDok[n] >= minggu; }).length,
      pemakai: pakai.sekolah, pemakaiKab: pakai.kabupaten, pemakai7: pakai.aktif7
    },
    terbaru: terbaru,
    pemakaiDaftar: daftarPemakai_(300),
    pengajuan: adminDaftarPengajuan_(),
    log: log.slice(-20).reverse().map(function (l) { return { waktu: iso_(l.waktu), email: String(l.email), aksi: String(l.aksi), npsn: String(l.npsn || ''), rincian: String(l.rincian || '').slice(0, 120) }; })
  };
}

function aksiKendali_(b) {
  batasiLaju_('kendali', 30, 60);
  kendaliPeriksaPin_(b.pin);
  CacheService.getScriptCache().remove('kendali:gagal');
  var op = b.op;
  if (op === 'masuk') return {};
  if (op === 'ringkas') return kendaliRingkas_();
  if (op === 'cari') return kendaliJalan_(function () {
    return { hasil: adminCari_(b.kata).map(function (x) { return Object.assign(x, kendaliRinci_(x.npsn)); }) };
  });
  if (op === 'pindahPemilik') return kendaliJalan_(function () { return adminPindahPemilik_(b.npsn, b.email); });
  if (op === 'accPengajuan') return kendaliJalan_(function () { return adminAccPengajuan_(b.id); });
  if (op === 'tolakPengajuan') return kendaliJalan_(function () { return adminTolakPengajuan_(b.id, b.alasan); });
  if (op === 'pindahAkun') return kendaliJalan_(function () { return { jumlah: adminPindahAkun_(b.lama, b.baru) }; });
  if (op === 'hapusSekolah') return kendaliJalan_(function () {
    if (b.konfirmasi !== 'HAPUS') throw new Error('Ketik HAPUS untuk menghapus sekolah.');
    return { dokumen: adminHapusSekolah_(b.npsn) };
  });
  galat_('TIDAK_VALID', 'Perintah Kendali tidak dikenal.');
}

// ---------- Hitungan pemakai (tanpa akun pun terhitung; keputusan pemilik 6 Des 2026) ----------
// Saat RKT Word diunduh, aplikasi mengirim NPSN, nama sekolah, kabupaten/kota, dan apakah memakai akun.
// Hitungan publik memakai NPSN teracak; daftar sekolah hanya terlihat di Kendali (ber-PIN).
var PAKAI_JEDA_DETIK = 6 * 3600;   // satu sekolah dicatat paling banyak sekali per 6 jam
var STATISTIK_CACHE_DETIK = 600;

function garamPakai_() {
  var props = PropertiesService.getScriptProperties(), g = props.getProperty('GARAM_PAKAI');
  if (!g) { g = Utilities.getUuid() + Utilities.getUuid(); props.setProperty('GARAM_PAKAI', g); }
  return g;
}
function acakNpsn_(npsn) { return hashHex_(garamPakai_() + ':' + String(npsn)).slice(0, 32); }

function rapikanKab_(v) {
  var t = String(v || '').toUpperCase().replace(/^\s*PEMERINTAH\s+/, '').replace(/\s+/g, ' ').trim();
  return /^(KABUPATEN|KOTA) [A-Z][A-Z .'-]{1,40}$/.test(t) ? t : '';
}

function aksiCatatPakai_(b) {
  var npsn = String(b.npsn || '');
  if (!/^\d{8}$/.test(npsn) || /^(0{8}|12345678)$/.test(npsn)) return {};   // contoh/isian kosong: abaikan diam-diam
  batasiLaju_('pakai', 120, 60);
  // kab baru (mis. baru dipilih di langkah 1) tetap tercatat walau sekolah ini tercatat kurang dari 6 jam lalu
  var kab = rapikanKab_(b.kab), cache = CacheService.getScriptCache(), h = acakNpsn_(npsn), kc = 'pakai:' + h + ':' + kab;
  if (cache.get(kc)) return {};
  cache.put(kc, '1', PAKAI_JEDA_DETIK);
  var lp = SpreadsheetApp.getActive().getSheetByName('Pakai');
  if (!lp || String(lp.getRange(1, 4).getValue()) !== 'npsn') denganKunci_(siapkan_);   // lembar baru atau kolom baru
  var nama = String(b.nama || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
  tambahBaris_('Pakai', [sekarang_(), h, kab, npsn, nama, b.akun === true ? 'ya' : '']);
  return {};
}

function hitungPakai_() {
  var sekolah = {}, kab = {}, minggu = sekarang_() - 7 * 24 * 3600 * 1000, aktif = {};
  if (SpreadsheetApp.getActive().getSheetByName('Pakai')) baca_('Pakai').forEach(function (r) {
    var h = String(r.sekolah); if (!h) return;
    sekolah[h] = true; if (r.kabupaten) kab[String(r.kabupaten)] = true;
    if (Number(r.waktu) >= minggu) aktif[h] = true;
  });
  baca_('Sekolah').forEach(function (x) { sekolah[acakNpsn_(x.npsn)] = true; });
  return { sekolah: Object.keys(sekolah).length, kabupaten: Object.keys(kab).length, aktif7: Object.keys(aktif).length };
}

// Daftar sekolah pembuat RKT untuk Kendali: satu baris per NPSN, terbaru dulu.
function daftarPemakai_(maks) {
  if (!SpreadsheetApp.getActive().getSheetByName('Pakai')) return [];
  var per = {}, berakun = {};
  baca_('Sekolah').forEach(function (x) { berakun[String(x.npsn)] = true; });
  baca_('Pakai').forEach(function (r) {
    var n = String(r.npsn || ''); if (!n) return;
    var w = Number(r.waktu) || 0, o = per[n] || (per[n] = { npsn: n, nama: '', kabupaten: '', pertama: w, terakhir: 0, kali: 0, akun: !!berakun[n] });
    o.kali++; if (w < o.pertama) o.pertama = w;
    if (w >= o.terakhir) { o.terakhir = w; if (r.nama) o.nama = String(r.nama); if (r.kabupaten) o.kabupaten = String(r.kabupaten); }
    if (r.akun === 'ya') o.akun = true;
  });
  return Object.keys(per).map(function (n) { return per[n]; }).sort(function (a, b) { return b.terakhir - a.terakhir; }).slice(0, maks || 300)
    .map(function (o) { return { npsn: o.npsn, nama: o.nama, kabupaten: o.kabupaten, pertama: iso_(o.pertama), terakhir: iso_(o.terakhir), kali: o.kali, akun: o.akun }; });
}

// Sebaran publik: jumlah sekolah per kabupaten/kota (kab terakhir yang tercatat tiap sekolah). Tanpa nama sekolah atau NPSN.
function sebaranPakai_() {
  if (!SpreadsheetApp.getActive().getSheetByName('Pakai')) return [];
  var per = {}, kab = {};
  baca_('Pakai').forEach(function (r) {
    var h = String(r.sekolah || ''), k = String(r.kabupaten || ''), w = Number(r.waktu) || 0;
    if (!h || !k) return;
    if (!per[h] || w >= per[h].w) per[h] = { kab: k, w: w };
  });
  Object.keys(per).forEach(function (h) { kab[per[h].kab] = (kab[per[h].kab] || 0) + 1; });
  return Object.keys(kab).map(function (k) { return { kab: k, sekolah: kab[k] }; })
    .sort(function (a, b) { return b.sekolah - a.sekolah || (a.kab < b.kab ? -1 : 1); });
}

function aksiStatistik_() {
  batasiLaju_('statistik', 300, 60);
  var cache = CacheService.getScriptCache(), v = cache.get('statistik');
  if (v) { try { return JSON.parse(v); } catch (x) { /* hitung ulang */ } }
  var h = hitungPakai_(), hasil = { sekolah: h.sekolah, kabupaten: h.kabupaten, sebaran: sebaranPakai_() };
  cache.put('statistik', JSON.stringify(hasil), STATISTIK_CACHE_DETIK);
  return hasil;
}

// ---------- Survei warga sekolah (keputusan pemilik 10 Des 2026) ----------
// Kepala sekolah (pemilik/penyusun) membuat kode acak 6 huruf; murid, orang tua, dan guru mengisi tanpa akun
// lewat rkt/isi/?k=KODE&u=murid|ortu|guru. Rekap dihitung di server dan hanya tampil bila pengisi >= 5.
var SURVEI_HARI_BAWAAN = 7;
var SURVEI_SIMPAN_MS = 730 * 24 * 3600 * 1000;   // jawaban mentah dihapus 24 bulan setelah survei berakhir
var SURVEI_CACHE_DETIK = 120;

function kodeSurveiDi_(kode) {
  var cache = CacheService.getScriptCache(), v = cache.get('svk:' + kode);
  if (v) { try { return JSON.parse(v); } catch (x) { /* baca ulang */ } }
  var semua = baca_('SurveiKode'), r = null;
  for (var i = 0; i < semua.length; i++) if (String(semua[i].kode) === kode) { r = semua[i]; break; }
  if (!r) return null;
  var o = { kode: kode, npsn: String(r.npsn), ta: String(r.ta), nama: String(r.nama), sampai: Number(r.sampai), status: String(r.status) };
  cache.put('svk:' + kode, JSON.stringify(o), SURVEI_CACHE_DETIK);
  return o;
}
function surveiBuka_(o) { return !!o && o.status === 'buka' && o.sampai > sekarang_(); }
function surveiInfoKode_(o) { return { kode: o.kode, sampai: iso_(o.sampai), status: surveiBuka_(o) ? 'buka' : 'tutup' }; }

function kodeAktif_(npsn, ta) {
  var semua = baca_('SurveiKode'), akhir = null;
  for (var i = 0; i < semua.length; i++) {
    var r = semua[i];
    if (String(r.npsn) !== npsn || String(r.ta) !== ta) continue;
    if (!akhir || Number(r.dibuat) >= Number(akhir.dibuat)) akhir = r;
  }
  return akhir;
}

function wajibPenyusun_(npsn, email) {
  var peran = peranDi_(npsn, email);
  if (!peranBoleh_(peran)) galat_('TIDAK_BOLEH', 'Hanya pemilik atau penyusun sekolah ini yang bisa mengatur survei.');
  wajibSetuju_(email);
  wajibAktif_(npsn);
}

function bersihkanSurvei_() {
  var cache = CacheService.getScriptCache();
  if (cache.get('svbersih')) return 0;
  cache.put('svbersih', '1', 21600);
  var batas = sekarang_() - SURVEI_SIMPAN_MS, lama = {};
  baca_('SurveiKode').forEach(function (r) { if (Number(r.sampai) < batas) lama[String(r.kode)] = true; });
  if (!Object.keys(lama).length) return 0;
  var l = lembar_('Survei'), n = l.getLastRow(), kol = SKEMA.Survei.length;
  if (n < 2) return 0;
  var nilai = l.getRange(2, 1, n - 1, kol).getValues(), sisa = nilai.filter(function (v) { return !lama[String(v[1])]; });
  if (sisa.length === nilai.length) return 0;
  l.getRange(2, 1, n - 1, kol).clearContent();
  if (sisa.length) l.getRange(2, 1, sisa.length, kol).setNumberFormat('@').setValues(sisa);
  return nilai.length - sisa.length;
}

function aksiSurveiBuat_(b, s) {
  periksaNpsnTa_(b);
  wajibPenyusun_(b.npsn, s.email);
  var hari = b.hari === undefined ? SURVEI_HARI_BAWAAN : b.hari;
  if (typeof hari !== 'number' || Math.floor(hari) !== hari || hari < 1 || hari > 30) galat_('TIDAK_VALID', 'Masa pengisian 1 sampai 30 hari.');
  batasiLaju_('surveiBuat:' + s.email, 20, 3600);
  return denganKunci_(function () {
    bersihkanSurvei_();
    var now = sekarang_(), akhir = kodeAktif_(b.npsn, b.ta);
    if (akhir && b.baru !== true && akhir.status === 'buka' && Number(akhir.sampai) > now) {
      return { survei: surveiInfoKode_({ kode: String(akhir.kode), status: 'buka', sampai: Number(akhir.sampai) }) };
    }
    if (akhir && akhir.status === 'buka') { ubahSel_('SurveiKode', akhir._baris, 'status', 'tutup'); CacheService.getScriptCache().remove('svk:' + akhir.kode); }
    var ada = {}; baca_('SurveiKode').forEach(function (r) { ada[String(r.kode)] = true; });
    var acak = acakAman_(), kode = buatKodeSurvei(acak), coba = 0;
    while (ada[kode] && coba++ < 20) kode = buatKodeSurvei(acak);
    var sk = sekolahDi_(b.npsn), sampai = now + hari * 24 * 3600 * 1000;
    tambahBaris_('SurveiKode', [kode, b.npsn, b.ta, sk ? String(sk.nama) : '', now, sampai, 'buka', s.email]);
    catat_(s.email, 'surveiBuat', b.npsn, kode + ' ' + hari + ' hari');
    return { survei: surveiInfoKode_({ kode: kode, status: 'buka', sampai: sampai }) };
  });
}

function aksiSurveiTutup_(b, s) {
  periksaNpsnTa_(b);
  wajibPenyusun_(b.npsn, s.email);
  return denganKunci_(function () {
    var akhir = kodeAktif_(b.npsn, b.ta);
    if (!akhir) galat_('TIDAK_ADA', 'Belum ada survei untuk sekolah ini.');
    if (akhir.status === 'buka') { ubahSel_('SurveiKode', akhir._baris, 'status', 'tutup'); CacheService.getScriptCache().remove('svk:' + akhir.kode); }
    catat_(s.email, 'surveiTutup', b.npsn, String(akhir.kode));
    return { survei: surveiInfoKode_({ kode: String(akhir.kode), status: 'tutup', sampai: Number(akhir.sampai) }) };
  });
}

// Publik: nama sekolah dan masa pengisian, supaya pengisi yakin tautannya benar.
function aksiSurveiInfo_(b) {
  batasiLaju_('surveiInfo', 900, 60);
  if (!kodeSurveiSah(b.kode)) galat_('TIDAK_ADA', 'Tautan survei tidak dikenal. Periksa kembali tautan dari sekolah.');
  var o = kodeSurveiDi_(b.kode);
  if (!o) galat_('TIDAK_ADA', 'Tautan survei tidak dikenal. Periksa kembali tautan dari sekolah.');
  return { nama: o.nama, sampai: iso_(o.sampai), buka: surveiBuka_(o) };
}

// Publik: menyimpan satu isian. id = penanda acak dari perangkat pengisi agar kirim ulang tidak tercatat dua kali.
function aksiSurveiKirim_(b) {
  batasiLaju_('surveiKirim', 600, 60);
  if (!kodeSurveiSah(b.kode)) galat_('TIDAK_ADA', 'Tautan survei tidak dikenal.');
  batasiLaju_('surveiKirim:' + b.kode, 120, 60);            // satu kelas mengisi bersamaan masih longgar
  batasiLaju_('surveiKirimHari:' + b.kode, 2000, 86400);    // satu SD ±100–400 isian; batas ini mencegah banjir kiriman
  var o = kodeSurveiDi_(b.kode);
  if (!o) galat_('TIDAK_ADA', 'Tautan survei tidak dikenal.');
  if (!surveiBuka_(o)) galat_('DITUTUP', 'Survei ini sudah ditutup. Terima kasih.');
  var id = typeof b.id === 'string' && /^[A-Za-z0-9]{12,40}$/.test(b.id) ? b.id : '';
  if (!id) galat_('TIDAK_VALID', 'Permintaan tidak sah.');
  var isi = periksaIsianSurvei(b);
  if (!isi.ok) galat_('TIDAK_VALID', isi.pesan);
  var cache = CacheService.getScriptCache();
  if (cache.get('svid:' + id)) return { sudah: true };
  denganKunci_(function () {
    tambahBaris_('Survei', [sekarang_(), o.kode, o.npsn, o.ta, isi.peran, isi.kelas, JSON.stringify(isi.jawab), isi.saran]);
  });
  cache.put('svid:' + id, '1', 21600);
  return {};
}

// Akun sekolah (semua peran): kode yang berlaku dan rekap untuk tahun ajaran itu, gabungan semua kode.
function aksiSurveiRekap_(b, s) {
  periksaNpsnTa_(b);
  if (!peranDi_(b.npsn, s.email)) galat_('TIDAK_BOLEH', 'Anda bukan anggota sekolah ini.');
  var akhir = kodeAktif_(b.npsn, b.ta);
  var baris = baca_('Survei').filter(function (r) { return String(r.npsn) === b.npsn && String(r.ta) === b.ta; });
  return {
    survei: akhir ? surveiInfoKode_({ kode: String(akhir.kode), status: String(akhir.status), sampai: Number(akhir.sampai) }) : null,
    rekap: rekapSurvei(baris, SURVEI_AMBANG)
  };
}

// ---------- Pintu masuk ----------

// Tugas berikutnya menambah aksi di sini. Tiap fungsi menerima (badan, sesi) dan
// mengembalikan objek isi balasan; tanpa sesi bila bernilai true di AKSI_TANPA_SESI.
var AKSI = {
  masuk: aksiMasuk_,
  setujuPrivasi: aksiSetujuPrivasi_,
  keluar: aksiKeluar_,
  daftarSekolah: aksiDaftarSekolah_,
  tambahSekolah: aksiTambahSekolah_,
  bukaDokumen: aksiBukaDokumen_,
  simpanDokumen: aksiSimpanDokumen_,
  anggota: aksiAnggota_,
  bagikan: aksiBagikan_,
  ubahPeran: aksiUbahPeran_,
  cabut: aksiCabut_,
  serahkan: aksiSerahkan_,
  batalUndangan: aksiBatalUndangan_,
  jawabUndangan: aksiJawabUndangan_,
  buatKodePindah: aksiBuatKodePindah_,
  pakaiKodePindah: aksiPakaiKodePindah_,
  ajukanSerah: aksiAjukanSerah_,
  catatPakai: aksiCatatPakai_,
  statistik: aksiStatistik_,
  surveiBuat: aksiSurveiBuat_,
  surveiTutup: aksiSurveiTutup_,
  surveiInfo: aksiSurveiInfo_,
  surveiKirim: aksiSurveiKirim_,
  surveiRekap: aksiSurveiRekap_
};
var AKSI_TANPA_SESI = { masuk: true, catatPakai: true, statistik: true, surveiInfo: true, surveiKirim: true };

function doGet() {
  return json_({ ok: true, layanan: LAYANAN });
}

function doPost(e) {
  try {
    var b;
    try { b = JSON.parse(e && e.postData && e.postData.contents); } catch (x) { b = null; }
    if (!adalahObjek_(b)) galat_('TIDAK_VALID', 'Permintaan tidak sah.');
    var nama = b.aksi;
    if (nama === 'kendali') { pastikanSiap_(); return json_(Object.assign({ ok: true }, aksiKendali_(b))); }
    if (typeof nama !== 'string' || !Object.prototype.hasOwnProperty.call(AKSI, nama)) galat_('TIDAK_VALID', 'Aksi tidak dikenal.');
    pastikanSiap_();
    var s = AKSI_TANPA_SESI[nama] === true ? null : sesiOleh_(b);
    var hasil = AKSI[nama](b, s) || {};
    return json_(Object.assign({ ok: true }, hasil));
  } catch (err) {
    if (err && err.rkt) return json_(err.balasan);
    try { console.error(String(err && err.stack || err)); } catch (x) { /* abaikan */ }
    return json_({ ok: false, kode: 'GAGAL', pesan: 'Terjadi gangguan di server. Coba lagi sebentar lagi.' });
  }
}
