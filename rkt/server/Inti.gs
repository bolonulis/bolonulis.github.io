// Logika inti RKT server: murni, tanpa layanan Apps Script (diuji di Node).
var PERAN = ['pemilik', 'penyusun', 'pembaca'];
var ALFABET_KODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
var BATAS_ISI = 2097152;

function normalEmail(s) { return String(s == null ? '' : s).trim().toLowerCase(); }

function npsnSah(s) { return /^\d{8}$/.test(String(s == null ? '' : s)); }

function taSah(s) {
  var m = /^(\d{4})\/(\d{4})$/.exec(String(s == null ? '' : s));
  return !!m && Number(m[2]) === Number(m[1]) + 1;
}

function adalahBelajarId(email) {
  var d = normalEmail(email).split('@')[1] || '';
  return /(^|\.)belajar\.id$/.test(d);
}

function samarkanEmail(email) {
  var e = normalEmail(email), i = e.lastIndexOf('@');
  var lokal = e.slice(0, i), domain = e.slice(i + 1);
  // domain dengan lebih dari dua label hanya menampakkan dua label terakhir, diawali elipsis
  var label = domain.split('.');
  if (label.length > 2) domain = '…' + label.slice(-2).join('.');
  return lokal.slice(0, lokal.length <= 2 ? 1 : 2) + '***@' + domain;
}

function buatKode(acak) {
  var k = '';
  for (var i = 0; i < 8; i++) k += ALFABET_KODE.charAt(Math.floor(acak() * ALFABET_KODE.length));
  return k;
}

function periksaIsi(isi) {
  if (Object.prototype.toString.call(isi) !== '[object Object]') return { ok: false, kode: 'TIDAK_VALID' };
  if (isi.demo === true) return { ok: false, kode: 'DATA_CONTOH' };
  if (JSON.stringify(isi).length > BATAS_ISI) return { ok: false, kode: 'TERLALU_BESAR' };
  return { ok: true };
}

// Putusan 6 Des 2026: pemilik dan penyusun boleh menyimpan apa pun (ACC, urutan prioritas, isi
// yang sudah disetujui); pembaca tidak pernah boleh. Argumen lama/baru dipertahankan untuk antarmuka.
function periksaSimpanPeran(lama, baru, peran) {
  if (peran === 'pemilik' || peran === 'penyusun') return { ok: true };
  return { ok: false, alasan: 'Peran tidak boleh menyimpan.' };
}
