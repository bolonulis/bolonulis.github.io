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

function periksaSimpanPeran(lama, baru, peran) {
  if (peran === 'pemilik') return { ok: true };
  if (peran !== 'penyusun') return { ok: false, alasan: 'Peran tidak boleh menyimpan.' };
  lama = lama || {}; baru = baru || {};
  var i, id;
  // kandidat: acc baru tidak boleh bertambah
  var lamaAcc = new Map();
  var kl = Array.isArray(lama.kandidat) ? lama.kandidat : [];
  for (i = 0; i < kl.length; i++) if (kl[i] && kl[i].acc === true) lamaAcc.set(kl[i].id, true);
  var kb = Array.isArray(baru.kandidat) ? baru.kandidat : [];
  for (i = 0; i < kb.length; i++) {
    if (kb[i] && kb[i].acc === true && !lamaAcc.has(kb[i].id)) return { ok: false, alasan: 'Penyusun tidak boleh menyetujui kandidat.' };
  }
  // rencana: acc baru tidak boleh bertambah
  var rb = baru.rencana || {}, rl = lama.rencana || {};
  for (id in rb) {
    if (Object.prototype.hasOwnProperty.call(rb, id) && rb[id] && rb[id].acc === true &&
        !(Object.prototype.hasOwnProperty.call(rl, id) && rl[id] && rl[id].acc === true)) {
      return { ok: false, alasan: 'Penyusun tidak boleh menyetujui rencana.' };
    }
  }
  // urutPrioritas: harus subsekuens dari yang lama
  var ul = Array.isArray(lama.urutPrioritas) ? lama.urutPrioritas : [];
  var ub = Array.isArray(baru.urutPrioritas) ? baru.urutPrioritas : [];
  var j = 0;
  for (i = 0; i < ub.length; i++) {
    while (j < ul.length && ul[j] !== ub[i]) j++;
    if (j >= ul.length) return { ok: false, alasan: 'Penyusun tidak boleh mengubah urutan prioritas.' };
    j++;
  }
  return { ok: true };
}
