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

// ---------- Survei warga sekolah (keputusan pemilik 10 Des 2026) ----------
// Harus sama dengan rkt/isi/butir.js (diperiksa rkt/uji/survei.test.js).
var SURVEI = {
  murid: { skala: 3, butir: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11'], balik: { M2: true, M11: true }, saran: false, kelas: ['4', '5', '6'] },
  ortu: { skala: 4, butir: ['O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O7', 'O8', 'O9', 'O10'], balik: {}, saran: true, kelas: ['1', '2', '3', '4', '5', '6'] },
  guru: { skala: 3, butir: ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9', 'G10'], balik: {}, saran: true, kelas: [] }
};
var SURVEI_AMBANG = 5;      // hasil baru tampil bila pengisi >= 5
var SURVEI_SARAN_MAKS = 300;

function buatKodeSurvei(acak) {
  var k = '';
  for (var i = 0; i < 6; i++) k += ALFABET_KODE.charAt(Math.floor(acak() * ALFABET_KODE.length));
  return k;
}
function kodeSurveiSah(k) { return typeof k === 'string' && /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(k); }

function surveiBaik(peran, kunci, v) {
  if (peran === 'ortu') return v >= 3;
  return SURVEI[peran].balik[kunci] ? v === 1 : v === 3;
}

// Memeriksa satu isian. Mengembalikan { ok, jawab (objek rapi), kelas, saran } atau { ok:false, pesan }.
function periksaIsianSurvei(b) {
  var peran = b && b.peran, d = SURVEI[peran];
  if (typeof peran !== 'string' || !d || !Object.prototype.hasOwnProperty.call(SURVEI, peran)) return { ok: false, pesan: 'Jenis pengisi tidak dikenal.' };
  var j = b.jawab;
  if (Object.prototype.toString.call(j) !== '[object Object]') return { ok: false, pesan: 'Jawaban tidak sah.' };
  var rapi = {}, n = 0;
  for (var k in j) if (Object.prototype.hasOwnProperty.call(j, k) && d.butir.indexOf(k) < 0) return { ok: false, pesan: 'Butir tidak dikenal.' };
  for (var i = 0; i < d.butir.length; i++) {
    var v = j[d.butir[i]];
    if (v === undefined || v === null) continue;
    if (typeof v !== 'number' || Math.floor(v) !== v || v < 1 || v > d.skala) return { ok: false, pesan: 'Nilai jawaban tidak sah.' };
    rapi[d.butir[i]] = v; n++;
  }
  if (n < d.butir.length - 1) return { ok: false, pesan: 'Jawaban belum lengkap.' };   // boleh melewatkan paling banyak satu butir
  var kelas = b.kelas === undefined || b.kelas === null ? '' : String(b.kelas);
  if (kelas && d.kelas.indexOf(kelas) < 0) return { ok: false, pesan: 'Kelas tidak sah.' };
  var saran = '';
  if (d.saran && typeof b.saran === 'string') saran = b.saran.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, SURVEI_SARAN_MAKS);
  return { ok: true, peran: peran, jawab: rapi, kelas: kelas, saran: saran };
}

// Rekap dari baris { peran, kelas, jawab (teks JSON atau objek), saran, waktu }. Butir dan saran per peran
// hanya disertakan bila pengisinya >= ambang; jumlah selalu disertakan.
function rekapSurvei(baris, ambang) {
  ambang = ambang || SURVEI_AMBANG;
  var hasil = {};
  for (var p in SURVEI) {
    if (!Object.prototype.hasOwnProperty.call(SURVEI, p)) continue;
    var d = SURVEI[p], milik = [], i, j;
    for (i = 0; i < baris.length; i++) if (String(baris[i].peran) === p) milik.push(baris[i]);
    var r = { n: milik.length, tampil: milik.length >= ambang, kelas: {}, butir: {}, saran: [] };
    for (i = 0; i < milik.length; i++) { var kl = String(milik[i].kelas || ''); if (kl) r.kelas[kl] = (r.kelas[kl] || 0) + 1; }
    if (r.tampil) {
      for (j = 0; j < d.butir.length; j++) r.butir[d.butir[j]] = { n: 0, baik: 0, sebaran: [] };
      for (j = 0; j < d.butir.length; j++) for (var s = 0; s < d.skala; s++) r.butir[d.butir[j]].sebaran.push(0);
      for (i = 0; i < milik.length; i++) {
        var jw = milik[i].jawab;
        if (typeof jw === 'string') { try { jw = JSON.parse(jw); } catch (x) { jw = {}; } }
        for (j = 0; j < d.butir.length; j++) {
          var k = d.butir[j], v = Number(jw && jw[k]);
          if (!(v >= 1 && v <= d.skala)) continue;
          var o = r.butir[k]; o.n++; o.sebaran[v - 1]++; if (surveiBaik(p, k, v)) o.baik++;
        }
      }
      for (j = 0; j < d.butir.length; j++) { var b2 = r.butir[d.butir[j]]; b2.persen = b2.n ? Math.round(b2.baik * 100 / b2.n) : null; }
      if (d.saran) {
        var urut = milik.filter(function (x) { return x.saran; }).sort(function (a, b) { return Number(b.waktu) - Number(a.waktu); });
        r.saran = urut.slice(0, 50).map(function (x) { return String(x.saran); });
      }
    }
    hasil[p] = r;
  }
  return hasil;
}
