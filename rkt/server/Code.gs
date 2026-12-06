// RKT Berbasis Data: server Apps Script (web app terikat pada spreadsheet).
// Logika murni ada di Inti.gs. Berkas ini memegang layanan Google dan daftar aksi.

var LAYANAN = 'RKT Berbasis Data';
var TOKENINFO = 'https://oauth2.googleapis.com/tokeninfo?id_token=';
var MASA_SESI_MS = 30 * 24 * 3600 * 1000;
var CACHE_SESI_DETIK = 600;
var RIWAYAT_MAKS = 20;
var NAMA_FOLDER = 'RKT Proyek';
var NAMA_RIWAYAT = 'riwayat';
var UNDANGAN_TUNGGU = 'menunggu';

var SKEMA = {
  Pengguna: ['email', 'nama', 'belajarId', 'setujuPrivasi', 'dibuat', 'terakhirMasuk', 'status'],
  Sekolah: ['npsn', 'nama', 'dibuat', 'olehEmail', 'status'],
  Anggota: ['npsn', 'email', 'peran', 'olehEmail', 'tanggal'],
  Undangan: ['id', 'jenis', 'npsn', 'email', 'peran', 'dari', 'dibuat', 'berlakuSampai', 'status'],
  Pindah: ['kode', 'emailLama', 'emailBaru', 'dibuat', 'berlakuSampai', 'status'],
  Sesi: ['hash', 'email', 'dibuat', 'berlakuSampai'],
  Dokumen: ['npsn', 'ta', 'fileId', 'versi', 'diubahOleh', 'diubah', 'langkah'],
  Log: ['waktu', 'email', 'aksi', 'npsn', 'rincian']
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

function denganKunci_(fn) {
  var kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try { return fn(); } finally { kunci.releaseLock(); }
}

// ---------- Lembar ----------

// Teks dari pengguna yang diawali = + - @ dibaca Sheets sebagai rumus: beri awalan apostrof.
function tulis_(v) {
  return (typeof v === 'string' && /^[=+\-@]/.test(v)) ? "'" + v : v;
}

function bersih_(v) {
  return typeof v === 'string' ? v.replace(/^'(?=[=+\-@])/, '') : v;
}

function lembar_(nama) {
  var l = SpreadsheetApp.getActive().getSheetByName(nama);
  if (!l) throw new Error('Lembar ' + nama + ' belum disiapkan');
  return l;
}

function tambahBaris_(nama, nilai) {
  lembar_(nama).appendRow(nilai.map(tulis_));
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

function pastikanSiap_() {
  if (!PropertiesService.getScriptProperties().getProperty('FOLDER_ID')) denganKunci_(siapkan_);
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
  return { email: normalEmail(info.email), nama: String(info.name || '').slice(0, 120) };
}

function aksiMasuk_(b) {
  if (typeof b.idToken !== 'string' || !b.idToken || b.idToken.length > 8192) galat_('TIDAK_VALID', 'Token masuk tidak ada.');
  var akun = periksaToken_(b.idToken);
  return denganKunci_(function () {
    var now = sekarang_(), p = null, baris = baca_('Pengguna');
    for (var i = 0; i < baris.length; i++) if (normalEmail(baris[i].email) === akun.email) { p = baris[i]; break; }
    if (p) {
      if (String(p.status).indexOf('pindah:') === 0) galat_('TIDAK_BOLEH', 'Akun ini sudah dipindahkan ke akun lain.');
      ubahSel_('Pengguna', p._baris, 'terakhirMasuk', now);
      if (akun.nama) ubahSel_('Pengguna', p._baris, 'nama', akun.nama);
    } else {
      p = { email: akun.email, nama: akun.nama, setujuPrivasi: '' };
      tambahBaris_('Pengguna', [akun.email, akun.nama, adalahBelajarId(akun.email) ? 'ya' : 'tidak', '', now, now, 'aktif']);
    }
    // buang sesi kedaluwarsa agar lembar tidak membengkak
    var sesi = baca_('Sesi');
    for (var k = sesi.length - 1; k >= 0; k--) if (Number(sesi[k].berlakuSampai) <= now) lembar_('Sesi').deleteRow(sesi[k]._baris);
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
  if (email) return { email: email, hash: hash };
  var now = sekarang_(), baris = baca_('Sesi');
  for (var i = 0; i < baris.length; i++) {
    if (baris[i].hash === hash && Number(baris[i].berlakuSampai) > now) { email = normalEmail(baris[i].email); break; }
  }
  if (!email) habis();
  var u = penggunaDi_(email);
  if (!u || String(u.status).indexOf('pindah:') === 0) habis();
  cache.put('sesi:' + hash, email, CACHE_SESI_DETIK);
  return { email: email, hash: hash };
}

function penggunaDi_(email) {
  var baris = baca_('Pengguna');
  for (var i = 0; i < baris.length; i++) if (normalEmail(baris[i].email) === email) return baris[i];
  return null;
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
  CacheService.getScriptCache().remove('sesi:' + s.hash);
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

function aksiTambahSekolah_(b, s) {
  if (typeof b.npsn !== 'string' || !npsnSah(b.npsn)) galat_('TIDAK_VALID', 'NPSN harus 8 angka.');
  var nama = typeof b.nama === 'string' ? b.nama.trim() : '';
  if (!nama || nama.length > 120) galat_('TIDAK_VALID', 'Nama sekolah harus diisi (paling banyak 120 huruf).');
  return denganKunci_(function () {
    if (sekolahDi_(b.npsn)) {
      var pemilik = pemilikDi_(b.npsn);
      galat_('SUDAH_ADA', 'Sekolah dengan NPSN ini sudah terdaftar.', { pemilikSamar: pemilik ? samarkanEmail(pemilik) : '' });
    }
    var now = sekarang_();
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
  return { sekolah: sekolah, undangan: undangan };
}

// ---------- Dokumen ----------

function periksaNpsnTa_(b) {
  if (typeof b.npsn !== 'string' || typeof b.ta !== 'string') galat_('TIDAK_VALID', 'NPSN dan tahun ajaran harus berupa teks.');
  if (!npsnSah(b.npsn)) galat_('TIDAK_VALID', 'NPSN harus 8 angka.');
  if (!taSah(b.ta)) galat_('TIDAK_VALID', 'Tahun ajaran tidak sah (contoh 2026/2027).');
}

function namaDasar_(npsn, ta) { return npsn + '_' + ta.replace('/', '-'); }

function dokumenDi_(npsn, ta) {
  var baris = baca_('Dokumen');
  for (var i = 0; i < baris.length; i++) if (String(baris[i].npsn) === npsn && String(baris[i].ta) === ta) return baris[i];
  return null;
}

function bacaIsi_(fileId) {
  return JSON.parse(DriveApp.getFileById(fileId).getBlob().getDataAsString());
}

function aksiBukaDokumen_(b, s) {
  periksaNpsnTa_(b);
  var peran = peranDi_(b.npsn, s.email);
  if (!peran) galat_('TIDAK_BOLEH', 'Anda bukan anggota sekolah ini.');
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

function aksiSimpanDokumen_(b, s) {
  periksaNpsnTa_(b);
  if (typeof b.versiDasar !== 'number' || b.versiDasar < 0 || Math.floor(b.versiDasar) !== b.versiDasar) galat_('TIDAK_VALID', 'Nomor versi dasar tidak sah.');
  var peran = peranDi_(b.npsn, s.email);
  if (!peran || peran === 'pembaca') galat_('TIDAK_BOLEH', 'Peran Anda tidak boleh menyimpan.');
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
  return denganKunci_(function () {
    var d = dokumenDi_(b.npsn, b.ta), versi = d ? Number(d.versi) : 0, now = sekarang_();
    if (b.versiDasar !== versi && !(b.timpa === true && peran === 'pemilik')) {
      galat_('BENTROK', 'Dokumen sudah diubah orang lain.', { versi: versi, diubahOleh: d ? String(d.diubahOleh) : '', diubah: d ? iso_(d.diubah) : '' });
    }
    if (peran === 'penyusun') {
      var lama = {};
      if (d) { try { lama = bacaIsi_(String(d.fileId)); } catch (e) { lama = {}; } }
      var p = periksaSimpanPeran(lama, isi, peran);
      if (!p.ok) galat_('DITOLAK_PERAN', p.alasan || 'Peran Anda tidak boleh menyimpan perubahan ini.');
    }
    var langkah = (typeof isi.aktif === 'string' || typeof isi.aktif === 'number') ? String(isi.aktif) : '';
    if (d) {
      arsipkanVersi_(d, b.npsn, b.ta);
      DriveApp.getFileById(String(d.fileId)).setContent(teks);
      ubahSel_('Dokumen', d._baris, 'versi', versi + 1);
      ubahSel_('Dokumen', d._baris, 'diubahOleh', s.email);
      ubahSel_('Dokumen', d._baris, 'diubah', now);
      ubahSel_('Dokumen', d._baris, 'langkah', langkah);
    } else {
      var berkas = folderUtama_().createFile(namaDasar_(b.npsn, b.ta) + '.json', teks);
      tambahBaris_('Dokumen', [b.npsn, b.ta, berkas.getId(), 1, s.email, now, langkah]);
    }
    if (b.timpa === true && b.versiDasar !== versi) catat_(s.email, 'timpaDokumen', b.npsn, b.ta + ' v' + versi);
    return { versi: versi + 1 };
  });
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
  simpanDokumen: aksiSimpanDokumen_
};
var AKSI_TANPA_SESI = { masuk: true };

function doGet() {
  return json_({ ok: true, layanan: LAYANAN });
}

function doPost(e) {
  try {
    var b;
    try { b = JSON.parse(e && e.postData && e.postData.contents); } catch (x) { b = null; }
    if (!adalahObjek_(b)) galat_('TIDAK_VALID', 'Permintaan tidak sah.');
    var nama = b.aksi;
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
