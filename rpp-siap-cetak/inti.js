// DIBANGUN OTOMATIS oleh rencana/rpp-siap-cetak/bangun.js (repo privat). Pencetak paket siap cetak; isi bank TIDAK ada di berkas ini.
var PaketSiapCetak = (function () {
var mods = {};
function def(n, f) { var m = { exports: {} }; f(m); mods[n] = m.exports; }
def("mesin", function (module) {
// MESIN PAKET: jadwal + kalender + bank isi -> daftar pertemuan bertanggal (satu sumber untuk 6 dokumen). Tanpa AI.
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const kunci = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const tglDari = s => { const [d, m, y] = s.split('/').map(Number); return new Date(y, m - 1, d); };

/** Periksa jadwal: JP per minggu harus sama dengan aturan mapel. */
function periksaJadwal(jadwal, jpPerMinggu, hariSekolah) {
  const total = jadwal.reduce((a, j) => a + j.jp, 0), masalah = [];
  if (total !== jpPerMinggu) masalah.push('Jadwal berisi ' + total + ' JP per minggu; aturan mapel ini ' + jpPerMinggu + ' JP per minggu.');
  jadwal.forEach(j => {
    if (j.hari === 6 && hariSekolah === 5) masalah.push('Ada jadwal hari Sabtu, padahal sekolah 5 hari.');
    if (j.jp < 2 || j.jp > 3) masalah.push(HARI[j.hari] + ' ' + j.jp + ' JP: bank hanya punya pertemuan 2 JP dan 3 JP (perlu disesuaikan manual).');
  });
  return { total, masalah };
}

/** Semua tanggal pertemuan dalam jendela semester. */
function tanggalPertemuan(jendela, jadwal, libur) {
  const out = [];
  for (let d = tglDari(jendela.mulai); d <= tglDari(jendela.selesai); d.setDate(d.getDate() + 1)) {
    const j = jadwal.find(x => x.hari === d.getDay());
    if (j && !libur[kunci(d)]) out.push({ tanggal: new Date(d), jp: j.jp, jamKe: j.jamKe || '' });
  }
  return out;
}

/** Urutan kegiatan dari bank: setiap TP -> pertemuan; ulangan setelah TP terakhir materi; sisa = cadangan. */
function urutanKegiatan(materiList) {
  const u = [];
  materiList.forEach(m => {
    // PJOK gabung (22 Des 2026): TP teori + TP praktik dipadu dalam satu pertemuan (teori JP ke-1, praktik JP ke-2–3).
    if (m.gabung) {
      // Teori punya >1 pertemuan (PJOK 1 smt1, 22 Des 2026): pertemuan teori terakhir dipadu dengan pertemuan praktik pertama.
      const [a, b] = m.tp, nn = t => Array.isArray(t.pertemuan) ? t.pertemuan.length : t.pertemuan, ar = (t, i) => Array.isArray(t.pertemuan) ? t.pertemuan[i] : null;
      const na = nn(a), nb = nn(b);
      for (let k = 0; k < na - 1; k++) u.push({ jenis: 'Belajar', materi: m, tp: a, ke: k + 1, dari: na, p: ar(a, k) });
      u.push({ jenis: 'Belajar', materi: m, tp: a, tpGabung: b, ke: na, ke2: 1, dari: 1, p: ar(a, na - 1), p2: ar(b, 0) });
      for (let k = 1; k < nb; k++) u.push({ jenis: 'Belajar', materi: m, tp: b, ke: k + 1, dari: nb, p: ar(b, k) });
      u.push({ jenis: 'Ulangan', materi: m });
      return;
    }
    // Dua TP berurutan yang masing-masing 1 pertemuan dan memakai bahan yang sama dipadu satu pertemuan 2 JP (m.padu = [no, no]; Bahasa Inggris 6 Bab 5).
    m.tp.forEach((t, i) => {
      const n = Array.isArray(t.pertemuan) ? t.pertemuan.length : t.pertemuan, pd = (Array.isArray((m.padu || [])[0]) ? m.padu.find(x => x.includes(t.no)) : m.padu) || [], b = m.tp[i + 1];
      if (t.no === pd[1]) return;
      if (t.no === pd[0]) {
        const nb = b && (Array.isArray(b.pertemuan) ? b.pertemuan.length : b.pertemuan);
        if (!b || b.no !== pd[1] || n !== 1 || nb !== 1) throw new Error('padu ' + pd.join('+') + ': harus dua TP berurutan, masing-masing 1 pertemuan');
        u.push({ jenis: 'Belajar', materi: m, tp: t, tpGabung: b, ke: 1, ke2: 1, dari: 1, p: Array.isArray(t.pertemuan) ? t.pertemuan[0] : null, p2: Array.isArray(b.pertemuan) ? b.pertemuan[0] : null });
        return;
      }
      for (let k = 0; k < n; k++) u.push({ jenis: 'Belajar', materi: m, tp: t, ke: k + 1, dari: n, p: Array.isArray(t.pertemuan) ? t.pertemuan[k] : null });
    });
    u.push({ jenis: 'Ulangan', materi: m });
  });
  return u;
}

function susun(jendela, jadwal, libur, materiList) {
  const tgl = tanggalPertemuan(jendela, jadwal, libur), catatan = [];
  // PJOK kelas 1–3 (pemilik 22 Des 2026 "Setuju semua saran"): materi bertanda gabungBilaKurang dipadu (teori + praktik satu
  // pertemuan) HANYA bila pertemuan semester tidak cukup; dimulai dari materi terakhir. Bila cukup, Promes tetap utuh.
  let keg = urutanKegiatan(materiList);
  if (keg.length > tgl.length) {
    materiList = materiList.slice();
    for (let i = materiList.length - 1; i >= 0 && keg.length > tgl.length; i--) {
      if (!materiList[i].gabungBilaKurang || materiList[i].gabung) continue;
      materiList[i] = Object.assign({}, materiList[i], { gabung: true });
      keg = urutanKegiatan(materiList);
    }
  }
  if (keg.length > tgl.length) catatan.push('KURANG ' + (keg.length - tgl.length) + ' pertemuan: perlu menggabungkan pertemuan (dikerjakan Admin).');
  const awal = tglDari(jendela.mulai);
  const baris = tgl.map((t, i) => Object.assign({}, t, keg[i] || { jenis: 'Cadangan' },
    { minggu: Math.floor((t.tanggal - awal) / (7 * 864e5)) + 1, no: i + 1 }));
  return { baris, catatan, tersedia: tgl.length, terpakai: Math.min(keg.length, tgl.length) };
}

/**
 * Paskan jumlah JP setahun (TP + sumatif) ke aturan lewat baris Cadangan (pemilik 22 Des 2026 "Setuju, paskan JP").
 * Selisih 1 JP timbul karena libur jatuh di hari 2 JP atau 3 JP. Yang disentuh hanya sumatif TERAKHIR semester:
 *  lebih 1  -> JP ke-3 di hari sumatif itu menjadi Cadangan; kurang 1 -> JP ke-1 hari Cadangan berikutnya menjadi pembahasan sumatif.
 * Pertemuan belajar tidak berubah. Hasil: s.hitung (baris untuk menghitung JP); s.baris tetap = jadwal guru, hanya diberi catatanJurnal.
 */
function paskanJp(semester, target) {
  semester.forEach(s => { s.hitung = s.baris.slice(); });
  const isi = b => b.jenis !== 'Cadangan';
  const selisih = () => semester.reduce((a, s) => a + s.hitung.filter(isi).reduce((x, b) => x + b.jp, 0), 0) - target;
  const lepas = (s, i) => { const h = s.hitung, u = h[i];
    h.splice(i, 1, Object.assign({}, u, { jp: 2 }), Object.assign({}, u, { jenis: 'Cadangan', materi: undefined, jp: 1 }));
    s.baris[i].catatanJurnal = ', dilanjutkan pembahasan soal. JP ke-3: remedial dan pengayaan.'; };
  for (const s of semester.slice().reverse()) {
    const d = selisih(); if (!d) break;
    const h = s.hitung, i = h.map(isi).lastIndexOf(true), u = h[i], c = h[i + 1];
    if (!u || u.jenis !== 'Ulangan') continue;
    if (d > 0 && u.jp === 3) lepas(s, i);
    else if (d < 0 && u.jp === 2 && c) {
      h.splice(i + 1, 1, Object.assign({}, u, { tanggal: c.tanggal, minggu: c.minggu, no: c.no, jp: 1, lanjutan: true }), Object.assign({}, c, { jp: c.jp - 1 }));
      s.baris[i + 1].catatanJurnal = 'JP ke-1: pembahasan soal sumatif "' + u.materi.judul + '". JP berikutnya: ';
    }
  }
  // Bahasa Indonesia kelas 1 (3 + 2 + 2 JP): kedua sumatif terakhir bisa jatuh di hari 2 JP, maka dipakai sumatif 3 JP sebelumnya.
  for (const s of semester.slice().reverse()) { if (selisih() <= 0) break; const i = s.hitung.map(b => b.jenis === 'Ulangan' && b.jp === 3).lastIndexOf(true); if (i >= 0) lepas(s, i); }
  return selisih();
}

/** Pertemuan satu TP dibagi menjadi RPP berisi paling banyak 3 pertemuan (pola RPP SUPER). */
function bagiRata(n, maks) {
  const k = Math.ceil(n / maks), dasar = Math.floor(n / k), sisa = n % k, out = [];
  for (let i = 0; i < k; i++) out.push(dasar + (i < sisa ? 1 : 0));
  return out;
}

/** Kalender untuk satu kelas: jendela semester khusus kelas (K.jendelaKelas[kelas]) menimpa jendela umum. */
function kalenderKelas(K, kelas) {
  const k = (K.jendelaKelas || {})[kelas];
  return k ? Object.assign({}, K, { jendela: Object.assign({}, K.jendela, k), jendelaKelas: null }) : K;
}

/** Waktu remedial/pengayaan sesudah sumatif (pemilik 24 Des 2026): paling lambat sepekan; Cadangan yang jauh hanya untuk lanjutan. */
function waktuRemedial(sumatif, cadangan, selesai, teksCadangan) {
  const batas = new Date(sumatif.getFullYear(), sumatif.getMonth(), sumatif.getDate() + 7);
  if (cadangan && cadangan <= batas) return teksCadangan + ' (jam Cadangan)';
  if (batas > selesai) return 'sebelum pengolahan nilai rapor';
  return 'paling lambat sepekan sesudah sumatif, di luar jam pelajaran' + (cadangan ? '; yang belum tuntas dilanjutkan pada ' + teksCadangan : '');
}
module.exports = { waktuRemedial, kalenderKelas, HARI, kunci, tglDari, periksaJadwal, tanggalPertemuan, urutanKegiatan, susun, paskanJp, bagiRata };

});
def("bagian-rpp", function (module) {
// KOMPONEN 4: RPP format RPP FLASH (A Identifikasi, B Desain, C Pengalaman Belajar, D Asesmen, Lampiran, Tanda tangan).
// Isi dari bank (bank/*.js), tanggal & JP dari Promes, identitas & jumlah murid dari pesanan.

/** Jumlah soal Sumatif Akhir Materi per fase (pemilik 20 Des 2026: 1A 10/15/20; 2A model TKA bertahap; 3A PG kompleks 3 pilihan 2–3 benar).
 *  jodoh = jumlah pasangan menjodohkan (Fase A). */
const SOAL_FASE = {
  A: { pg: 5, jodoh: 3, isian: 1, uraian: 1 },
  B: { pg: 7, pgk: 1, kategori: 2, isian: 3, uraian: 2 },
  C: { pg: 9, pgk: 3, kategori: 3, isian: 3, uraian: 2 }
};
/** Nama unjuk kerja di tengah kalimat: huruf kecil, nama diri tetap berhuruf besar. */
const NAMA_DIRI = ['Allah', 'ciptaan-Nya', 'Nabi Adam', 'Rukun Iman', 'Rukun Islam', 'al-Fatihah', 'al-Ikhlas', 'an-Nas', 'al-Falaq', 'ar-Rahman', 'ar-Rahim', 'as-Salam', 'al-Mu\'min', 'Nabi Nuh', 'Jumat', 'Hudaibiyah', 'Fathu Makkah', 'al-Kausar', 'Swt', 'Nabi Muhammad', 'Alkitab', 'Sekolah Minggu', 'Tuhan', 'Jawa'];
/** Bank materi menulis "Lampiran 4" untuk soal dan bahan guru; sejak 25 Des 2026 bahan yang dibacakan guru (simakan, panduan, cara membacakan) ada di Lampiran 5
 *  bersama kisi-kisi dan kunci, supaya Lampiran 4 bersih untuk difotokopi. Unit praktik tidak berubah. */
const tunjukLampiran = t => String(t)
  .replace(/\b(simakan|Panduan Guru|cara membacakan)([^.;()]*\(?[^.;()]*)Lampiran 4/gi, '$1$2Lampiran 5')
  .replace(/(membagikan lembar soal \(Lampiran 4\), lalu membacakan [^."]*"[^"]*" dua kali)/g, '$1 (Lampiran 5)');
/** Kata terakhir tidak turun sendirian ke baris berikutnya (spasi tak putus di antara dua kata terakhir). */
const ikat = t => String(t).replace(/ (\S{1,24})$/, '\u00A0$1');
const kecilJudul = t => NAMA_DIRI.reduce((a, n) => a.replace(new RegExp('(^|[^a-z-])' + n.toLowerCase() + '(?![a-z])', 'g'), (_, x) => x + n), t.toLowerCase());
// Cakupan kompetensi TKA SD menurut Peraturan Kepala BSKAP 047/H/AN/2025 (salinan rencana/tka-kisi/peta-cakupan.json; disamakan oleh tes/tka.test.js).
const CAKUPAN_TKA = {
  "MAT-B1": "Pecahan senilai menggunakan gambar dan simbol matematika",
  "MAT-B2": "Perbandingan dan pengurutan bilangan pecahan",
  "MAT-B3": "Relasi berbagai bentuk pecahan (pecahan sederhana, desimal, persen)",
  "MAT-B4": "Operasi penjumlahan, pengurangan, perkalian, dan pembagian bilangan cacah",
  "MAT-B5": "Operasi penjumlahan dan pengurangan bilangan pecahan, serta perkalian dan pembagian pecahan dengan bilangan asli",
  "MAT-B6": "Kelipatan, faktor, KPK, dan FPB bilangan asli",
  "MAT-G1": "Bentuk bangun datar (segitiga, segiempat, segi banyak)",
  "MAT-G2": "Konstruksi bangun ruang dan visualisasi spasial (depan, atas, samping; kubus, balok, gabungannya)",
  "MAT-U1": "Panjang benda menggunakan satuan baku",
  "MAT-U2": "Hubungan antar-satuan baku panjang (mm, dm, cm, m, dam, hm, km)",
  "MAT-U3": "Volume benda menggunakan satuan baku",
  "MAT-U4": "Hubungan antar-satuan baku volume (ml, dl, cl, l, dal, hl, kl)",
  "MAT-U5": "Berat benda menggunakan satuan baku",
  "MAT-U6": "Hubungan antar-satuan baku berat (mg, dg, cg, g, dag, hg, kg)",
  "MAT-U7": "Waktu",
  "MAT-U8": "Hubungan antar-satuan waktu (detik, menit, jam, hari, pekan, bulan, tahun)",
  "MAT-U9": "Laju perubahan (kecepatan)",
  "MAT-U10": "Keliling dan luas bangun datar (segitiga, segiempat, segi banyak)",
  "MAT-U11": "Volume bangun ruang (kubus, balok, dan gabungannya)",
  "MAT-U12": "Besar sudut",
  "MAT-U13": "Penaksiran ukuran",
  "MAT-D1": "Penyajian data (gambar, piktogram, diagram batang, tabel frekuensi)",
  "MAT-D2": "Pengambilan informasi dan penggunaan data",
  "BI-T1": "Mengidentifikasi penggunaan kosakata umum dan khusus dalam berbagai bidang",
  "BI-T2": "Mengidentifikasi objek berdasarkan kosakata yang digunakan dalam teks fiksi atau nonfiksi",
  "BI-T3": "Menyusun kembali informasi dari teks dalam bentuk ikhtisar/bagan",
  "BI-T4": "Mengidentifikasi informasi tersurat dalam teks",
  "BI-I1": "Menyimpulkan ide pokok, gagasan pendukung, amanat, tokoh, peristiwa, dan/atau nilai-nilai dalam teks",
  "BI-I2": "Menyimpulkan perubahan sederhana pada objek, karakter, dan/atau latar dalam teks fiksi atau nonfiksi",
  "BI-I3": "Menjelaskan makna ungkapan yang digunakan dalam teks",
  "BI-E1": "Menilai relevansi peristiwa dalam teks dengan kehidupan sehari-hari berdasarkan pengalaman atau pengetahuan pribadi",
  "BI-E2": "Menilai kesesuaian antarunsur dan/atau antarinformasi dalam teks",
  "BI-E3": "Menyimpulkan respons emosional terhadap unsur teks fiksi"
};
const KOMPETENSI_BI = { T: 'Pemahaman Tekstual', I: 'Pemahaman Inferensial', E: 'Evaluasi dan Apresiasi' };
const NAMA_BENTUK = { pg: 'PG', pgk: 'PG kompleks', kategori: 'PG kompleks kategori', jodoh: 'menjodohkan', isian: 'isian', uraian: 'uraian' };
/** Semua butir sumatif berurutan: PG, PG kompleks, kategori, menjodohkan, isian, uraian; skor PG 1, PG kompleks 2, kategori 1 per pernyataan,
 *  menjodohkan 1 per pasangan, isian 1, uraian sesuai bank.
 *  Menjodohkan (Fase A, 21 Des 2026): bank s.jodoh = [[pernyataan kiri, jawaban kanan], ...]; setiap pasangan satu nomor soal.
 *  Jawaban kanan dicetak bergeser satu tempat (huruf jawaban pasangan ke-i = urutan (i+1) mod n) supaya tidak lurus sebaris. */
// LKPD dibagikan kepada murid: buang catatan pemeriksaan guru dan hasil hitungan yang tertulis di langkah RPP.
// Yang dibuang: kalimat "Guru memeriksa/mencocokkan/... " sampai akhir baris, "(hasilnya ...)", dan "Hasilnya <angka> ...".
function tanpaKunci(x) {
  return String(x)
    .replace(/(^|[.!?]\s+)(?:Catatan guru|Guru (?:memeriksa|mencocokkan|menegaskan|membahas|meluruskan|menyimpulkan))\b[\s\S]*$/, '$1')
    .replace(/[;,]\s+guru (?:memeriksa|mencocokkan)\b[\s\S]*$/, '.')
    .replace(/\s*\(hasilnya [^)]*\)/gi, '')
    .replace(/(^|[.!?]\s+)Hasilnya (?=[\d[])[\s\S]*$/, '$1')
    // Kalimat tugas guru (berkeliling, menilai, mendampingi, ...) dibuang dari lembar murid; kalimat lain di langkah itu tetap (24 Des 2026).
    .replace(/(^|[.!?]["”]?\s+)Guru (?:berkeliling|mulai menilai|mendampingi|menilai|mengamati|membantu|membetulkan|memantau|mencatat|memuji|melanjutkan penilaian)\b(?:[^.!?"]|\.(?!\s+[A-Z"“{]|\s*$)|"[^"]*")*[.!?]?/g, '$1')
    .replace(/[;,]\s+(?:sementara |sambil )?guru (?:berkeliling|mulai menilai|mendampingi|menilai|mengamati|membantu|membetulkan|memantau|mencatat|memuji|melanjutkan penilaian)\b(?![^.;]*\bmurid (?:mengisi|menebalkan))(?:[^.!?;"]|\.(?!\s+[A-Z"“{]|\s*$)|"[^"]*")*/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Bahasa Indonesia, TP berbicara (disetujui pemilik 23 Des 2026): Rubrik Asesmen Berbicara resmi, Panduan Guru Kelas V Edisi Revisi, Tabel 12 hlm. 36.
    Bunyi rubrik mengikuti buku (hanya salah ketik "dengan dengan" dan tanda garis miring yang dibetulkan). Dipakai kelas 4–6. */
const RUBRIK_BICARA = [
  ['Isi', 'Keseluruhan isi pembicaraan sesuai dengan topik, tujuan berbicara, dan instruksi soal.', 'Hampir seluruh isi pembicaraan sesuai topik, tujuan berbicara, dan instruksi soal.', 'Sebagian isi pembicaraan sesuai dengan topik, tujuan berbicara, dan instruksi soal.', 'Isi pembicaraan tidak sesuai dengan topik, tujuan berbicara, dan instruksi soal. Presentasi atau berbicara tidak selesai.'],
  ['Ketepatan berbahasa', 'Seluruh tata bahasa, pilihan kosakata, dan ungkapan yang digunakan sudah tepat dan bervariasi.', 'Sebagian besar tata bahasa, pilihan kosakata, dan ungkapan yang digunakan sudah tepat. Terdapat beberapa kesalahan, tetapi tidak membingungkan pendengar.', 'Sebagian tata bahasa, pilihan kosakata, dan ungkapan yang digunakan sudah tepat meskipun tidak bervariasi. Terdapat beberapa kesalahan yang membingungkan pendengar.', 'Sebagian besar tata bahasa, pilihan kosakata, dan ungkapan yang digunakan tidak tepat. Terdapat banyak kesalahan yang membingungkan pendengar.'],
  ['Kefasihan berbahasa', 'Seluruh teks dilafalkan dengan sangat baik dan lancar. Dapat dimengerti oleh pendengar.', 'Sebagian besar teks dilafalkan dengan baik dan lancar. Dapat dimengerti oleh pendengar.', 'Sebagian besar teks dilafalkan dengan baik meskipun kadang kurang lancar. Dapat dimengerti oleh pendengar.', 'Teks tidak dilafalkan dengan baik dan sering kurang lancar. Sulit dimengerti oleh pendengar.'],
  ['Ekspresi dan alat bantu', 'Penggunaan ekspresi dan alat bantu sudah tepat. Menunjang penyampaian pesan.', 'Penggunaan ekspresi dan alat bantu sudah tepat. Menunjang penyampaian pesan.', 'Penggunaan ekspresi dan alat bantu kadang tidak tepat. Menunjang sebagian penyampaian pesan.', 'Penggunaan ekspresi dan alat bantu tidak tepat (tidak ada). Menghambat penyampaian pesan.']];
/* ---------- PERKIRAAN TINGGI DAFTAR MURID (25 Des 2026) ----------
 * Supaya daftar murid tidak meninggalkan beberapa baris saja di halaman berikutnya. Satuan twip (1/20 pt), huruf Arial 11 pt.
 * Angka dicocokkan dengan PDF nyata: 102 rubrik Lampiran 6 yang berbeda (semua mapel) cocok semua. */
const LEBAR_HURUF = {};
[[191, "'"], [222, 'ijl’'], [260, '|'], [278, ' !,./:;I[\\]ft'], [333, '()-`r“”'], [334, '{}'], [355, '"'], [389, '*'], [469, '^'], [500, 'Jcksvxyz'], [584, '+<=>~'], [611, 'FTZ'],
  [667, '&ABEKPSVXY'], [722, 'CDHNRUw'], [750, '✓'], [778, 'GOQ'], [833, 'Mm'], [889, '%'], [944, 'W'], [1000, '—'], [1015, '@']].forEach(([w, h]) => [...h].forEach(c => { LEBAR_HURUF[c] = w; })); // lainnya 556
/** Jumlah baris satu tulisan pada lebar tertentu (tebal: ±3% lebih lebar). */
const barisTeks = (t, lebar, tebal) => {
  const w = k => [...k].reduce((a, c) => a + (LEBAR_HURUF[c] || 556), 0) * 0.22 * (tebal ? 1.03 : 1);
  let n = 1, x = 0;
  (String(t).match(/[^\s-]*-|[^\s-]+\s*|\s+/g) || []).forEach(k => { if (x && x + w(k.trimEnd()) > lebar) { n++; x = 0; } x += w(k); });
  return n;
};
const TINGGI = { isi: 14818, baris: 253, murid: 283, muridRapat: 263 };   // isi halaman tegak; satu baris tulisan; baris murid biasa dan rapat
const LEBAR_ISI = 9800, SISI_SEL = 216;
/** Tinggi satu paragraf 11 pt: garis = jarak baris (240 = satu spasi), sesudah = jarak di bawahnya. */
const tinggiP = (teks, geser, garis, sesudah) => barisTeks(teks, LEBAR_ISI - geser) * TINGGI.baris * garis / 240 + sesudah;
const barisKepala = (kolom, lebar) => { const tot = lebar.reduce((a, b) => a + b, 0); return Math.max(...kolom.map((k, j) => barisTeks(k, lebar[j] / tot * LEBAR_ISI - SISI_SEL, true))); };
/** Berapa baris murid yang muat di sisa halaman sesudah isi setinggi `atas` dan baris judul tabel. */
const muatMurid = (atas, kolom, lebar, rapat) => Math.floor((TINGGI.isi - atas - barisKepala(kolom, lebar) * TINGGI.baris - 30) / (rapat ? TINGGI.muridRapat : TINGGI.murid));
/** Lampiran 6: berapa murid yang muat sehalaman dengan rubriknya. rubrik = [[4 tulisan], ...]; keterangan = [tulisan]. */
const muatLampiran6 = (rubrik, lebarRubrik, keterangan, kolom, lebar, padat) => {
  const isi = rubrik.reduce((a, b) => a + 10 + TINGGI.baris * Math.max(...b.map((x, j) => barisTeks(x, lebarRubrik[j] / 100 * LEBAR_ISI - SISI_SEL))), 0);
  const ket = keterangan.reduce((a, x) => a + 304 * barisTeks(x, LEBAR_ISI), 0) + (padat ? 80 : 140);
  return muatMurid(353 + 283 + isi + ket, kolom, lebar, padat);
};
function butirSumatif(s) {
  const out = [];
  (s.pg || []).forEach(q => out.push({ bentuk: 'pg', teks: q[0], opsi: q[1], kunci: q[2], skor: 1 }));
  (s.pgk || []).forEach(q => out.push({ bentuk: 'pgk', teks: q[0], opsi: q[1], kunci: q[2], skor: 2 }));
  (s.kategori || []).forEach(q => out.push({ bentuk: 'kategori', teks: q[0], label: q[1], pernyataan: q[2], skor: q[2].length }));
  const jd = s.jodoh || [], nJ = jd.length;
  jd.forEach((q, i) => out.push({ bentuk: 'jodoh', teks: q[0], jawab: q[1], kunci: 'ABCDEFGH'[(i + 1) % nJ], skor: 1 }));
  (s.isian || []).forEach(q => out.push({ bentuk: 'isian', teks: q[0], kunci: q[1], skor: 1 }));
  (s.uraian || []).forEach(q => out.push({ bentuk: 'uraian', teks: q[0], kunci: q[1], skor: q[2], ruang: q[3] }));
  out.forEach((b, i) => { b.no = i + 1; });
  return out;
}
/** "9 PG, 3 PG kompleks, ..." untuk Program Evaluasi. */
function ringkasBentuk(s) {
  return ['pg', 'pgk', 'kategori', 'jodoh', 'isian', 'uraian'].filter(k => (s[k] || []).length).map(k => s[k].length + ' ' + NAMA_BENTUK[k]).join(', ');
}

/** Aturan kelas besar/kecil: menentukan cara mengelompokkan murid. */
function aturKelompok(n) {
  if (n <= 5) return {
    jenis: 'individu', kel: 'murid', kecil: true,
    bagi: 'Setiap murid bekerja sendiri; guru mendampingi bergiliran karena jumlah murid hanya ' + n + '.',
    dasar: 'Tidak dibentuk kelompok karena jumlah murid hanya ' + n + '. Setiap murid bekerja sendiri dengan pendampingan langsung guru. Murid berkategori Belum Mampu didampingi lebih dahulu; murid berkategori Sudah Mampu diberi tugas tantangan. Diskusi dilakukan bersama satu kelas.'
  };
  if (n <= 15) {
    const ganjil = n % 2 === 1, pas = Math.floor(n / 2) - (ganjil ? 1 : 0);
    const susun = ganjil ? pas + ' pasangan dan 1 kelompok bertiga' : pas + ' pasangan';
    return {
      jenis: 'pasangan', kel: 'pasangan', kecil: true, susun,
      bagi: 'Guru membentuk ' + susun + ' berdasarkan hasil asesmen awal (lihat D.1).',
      dasar: 'Kelas berisi ' + n + ' murid sehingga kerja kelompok besar tidak efektif. Murid bekerja berpasangan: ' + susun + '. Setiap pasangan memadukan satu murid berkategori Sudah Mampu atau Sebagian Mampu dengan satu murid berkategori Belum Mampu. ' + (ganjil ? 'Kelompok bertiga diisi murid yang paling memerlukan pendampingan. ' : '') + 'Guru mendampingi pasangan yang berisi murid Belum Mampu lebih dahulu.'
    };
  }
  const g = Math.ceil(n / 5), dasar = Math.floor(n / g), lebih = n % g;
  const susun = lebih ? (lebih + ' kelompok berisi ' + (dasar + 1) + ' murid dan ' + (g - lebih) + ' kelompok berisi ' + dasar + ' murid') : (g + ' kelompok berisi ' + dasar + ' murid');
  return {
    jenis: 'kelompok', kel: 'kelompok', kecil: false, g, susun,
    bagi: 'Guru membentuk ' + g + ' kelompok (' + susun + ') berdasarkan hasil asesmen awal (lihat D.1).',
    dasar: 'Kelas berisi ' + n + ' murid, dibagi menjadi ' + g + ' kelompok heterogen (' + susun + '). Setiap kelompok berisi campuran murid berkategori Sudah Mampu, Sebagian Mampu, dan Belum Mampu; murid Sudah Mampu berperan sebagai tutor sebaya. Murid Belum Mampu disebar agar tidak berkumpul di satu kelompok.'
  };
}

/** Sebaran kemampuan awal: dari pesanan bila ada, bila tidak diperkirakan 25%-50%-25%. */
function sebaran(n, dariPesanan) {
  if (dariPesanan) return Object.assign({ perkiraan: false }, dariPesanan);
  const bimbingan = Math.max(1, Math.round(n * 0.25)), mahir = Math.max(n >= 3 ? 1 : 0, Math.round(n * 0.25));
  return { bimbingan, cukup: n - bimbingan - mahir, mahir, perkiraan: true };
}

module.exports = function buatRPP(c) {
  const { D, T, P, H, BL, BR, tabel, info, I, M, B, id, PS, hariTgl, tgl, tanggalTtd } = c;
  /** Lampiran 11 Rangkuman Materi untuk murid (pemilik 20 Des 2026): satu halaman berwarna per bagian RPP, gambar dari bank.
   *  Spasi lebih rapat dari badan RPP supaya muat satu halaman; huruf minimal 11. */
  const BIRU = '1F4E9A', JINGGA = 'E0702A';
  const tanpaGaris = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const tanpaBingkai = { top: tanpaGaris, bottom: tanpaGaris, left: tanpaGaris, right: tanpaGaris, insideHorizontal: tanpaGaris, insideVertical: tanpaGaris };
  const PR = (anak, o = {}) => new D.Paragraph(Object.assign({ children: anak, spacing: { after: 50, line: 264 } }, o));
  const kaya = (t, o = {}) => t.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(b => b.startsWith('**') ? T(b.slice(2, -2), Object.assign({ bold: true, color: BIRU }, o)) : T(b, o));
  let LEBAR_SEL = 0;   // lebar kolom (persen) sel yang sedang diisi selA
  const gbr = (aset, berkas, maksL, maksT) => {
    const a = aset[berkas]; let skala = Math.min(maksL / a.lebar, maksT / a.tinggi);
    // Tulisan Arab (pemilik 24 Des 2026): dicetak menurut besar hurufnya (a.pt), bukan tinggi gambarnya. Rangkuman dan huruf lepas kali 1,25;
    // panel beberapa ayat kelas 1–2 kali 0,85. Lebar yang tersedia: kolom tabel, separuh halaman untuk pilihan jawaban, atau selebar halaman.
    if (a.huruf) { const hal = Math.round(c.lebar() / 15), sedia = maksL === 130 ? Math.round(hal / 2) - 74 : maksL === 200 ? Math.round(hal * (LEBAR_SEL || 40) / 100) - 16 : maksL === 440 ? hal - 60 : maksL;
      const kali = a.panel ? (a.pt > 22 ? 0.85 : 1) : a.lepas ? 1.25 : maksL >= 200 && maksL !== 200 && maksL !== 440 && maksL !== 560 ? 1.25 : 1;
      skala = Math.min(sedia / a.lebar, a.pt * kali / 0.75 / a.huruf); if (globalThis.UKUR_HURUF) globalThis.UKUR_HURUF({ berkas, sedia, kali, a, skala, maksL }); }
    return new D.ImageRun({ type: 'jpg', data: a.data, transformation: { width: Math.round(a.lebar * skala), height: Math.round(a.tinggi * skala) } });
  };
  /** Soal bergambar/bertabel (Matematika, 22 Des 2026): teks soal boleh memuat {{gbr:berkas.jpg}} atau {{gbr:berkas.jpg|tinggi}} dan
   *  {{tabel:Judul 1;Judul 2|isi;isi|isi;isi}}. Dicetak di bawah teks soal, sebelum pilihan jawaban. */
  const soalP = (m, no, teks, o = {}) => {
    if (I.perBab && (I.fase === 'A' || Number(I.kelas) === 3)) o = Object.assign({ size: I.fase === 'A' ? 28 : 24 }, o);
    o = Object.assign({ utuh: true }, o); // kalimat soal tidak terpotong ke halaman berikutnya (dilihat di Word asli, 24 Des 2026)
    const sisip = [], polos = String(teks).replace(/\s*\{\{(gbr|tabel):([^}]*)\}\}\s*/g, (_, j, x) => { sisip.push([j, x]); return ' '; }).trim();
    // Bahasa Inggris: percakapan dalam soal dicetak satu ucapan satu baris.
    if (DWI && !sisip.length && polos.includes('\n')) return polos.split('\n').map((x, i, a) => P(i ? x : no + '. ' + x, Object.assign({}, o, i ? { indent: { left: 360 } } : {}, i < a.length - 1 ? { after: 0, keepNext: true } : {})));
    if (!sisip.length) return [P(no + '. ' + teks, o)];
    const out = [P(no + '. ' + polos, Object.assign({}, o, { after: 40, keepNext: true }))];
    // Tanpa keepNext dari pemanggil (isian), gambar/tabel terakhir tidak menempel ke soal berikutnya.
    sisip.forEach(([j, x], ke) => {
      const tempel = ke < sisip.length - 1 || !!o.keepNext;
      if (j === 'gbr') { const [berkas, t] = x.split('|');
        out.push(PR([gbr(m.asetGambar, berkas, 440, Number(t) || 170)], { alignment: D.AlignmentType.CENTER, keepNext: tempel, spacing: { before: 20, after: 60 } })); }
      else { const br = x.split('|').map(b => b.split(';')), k = br[0].length;
        out.push(tabel(br[0], BESAR ? br.slice(1).map(r => r.map(x => selA(m, x, 100 / k))) : br.slice(1), br[0].map(() => Math.floor(100 / k)), undefined, (rapi && tempel && 'sambung') || undefined)); out.push(mtkC ? new D.Paragraph({ keepNext: tempel, spacing: { after: 0, line: 160, lineRule: D.LineRuleType.EXACT }, children: [] }) : P('', { after: 0, keepNext: tempel })); }
    });
    return out;
  };
  /** Bahasa Indonesia (22 Des 2026): I.perBab = satu materi satu bab buku; TP yang sama boleh muncul lagi di bab lain.
   *  garisTegak = garis tiga (atas, tengah putus-putus, dasar, bawah) untuk tulisan tegak bersambung; ruangJawab = tempat menjawab uraian;
   *  kotakTeks = teks bacaan soal (lembar murid) atau teks simakan (hanya lembar guru). */
  const BIN = !!I.perBab;
  // Bahasa Inggris (26 Des 2026, disetujui pemilik): judul bagian soal dua bahasa; ungkapan memakai arti dan perkiraan cara baca (tabel di Bahan Ajar dan rangkuman).
  // Koding dan KA (24 Des 2026): lembar soal rapat supaya tidak menyisakan halaman yang hampir kosong; petunjuk LKPD hanya kalimat untuk murid.
  const KKA = I.tanpaExcel || undefined;
  const DWI = !!I.dwibahasa, dwi = (ing, ind) => DWI ? ing + ' (' + ind + ')' : ind;
  const garisTegak = n => { const L = c.lebar(), g = { style: D.BorderStyle.SINGLE, size: 6, color: '6B7A99' }, tp = { style: D.BorderStyle.DASHED, size: 4, color: '9AA7C2' };
    const br = (t, atas, bawah) => new D.TableRow({ cantSplit: true, height: { value: t, rule: D.HeightRule.EXACT }, children: [new D.TableCell({ width: { size: L, type: D.WidthType.DXA }, borders: { top: atas, bottom: bawah, left: tanpaGaris, right: tanpaGaris }, margins: { top: 0, bottom: 0 },
      children: [new D.Paragraph({ spacing: { after: 0, line: 20, lineRule: D.LineRuleType.EXACT }, children: [] })] })] });
    return new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: [L], borders: tanpaBingkai, layout: D.TableLayoutType.FIXED,
      rows: Array.from({ length: n }, () => [br(240, g, tp), br(240, tp, g), br(200, g, tanpaGaris)]).flat() }); };
  const TITIK = '.'.repeat(130);
  // Jarak sesudah tabel: barisnya sendiri hampir tanpa tinggi, jadi tabel yang memenuhi halaman tidak menyisakan halaman kosong (Word membuang jarak sesudah di ujung halaman).
  const sela = twip => new D.Paragraph({ spacing: { before: 0, after: twip, line: 20, lineRule: D.LineRuleType.EXACT }, children: [] });
  const celah = twip => new D.Paragraph({ spacing: { before: 0, after: 0, line: twip, lineRule: D.LineRuleType.EXACT }, children: [] });
  const ruangJawab = (r, bawaan, geser = 360) => r && r.tegak ? [celah(120), garisTegak(r.tegak), celah(40)]
    : Array.from({ length: (r && r.garis) || bawaan }, (_, i, a) => P(TITIK, { indent: { left: geser }, keepNext: i < ((r && r.garis) || bawaan) - 1 }));
  const kotakTeks = (judul, x, warna, latar, uk) => { const L = c.lebar(), b = { style: D.BorderStyle.SINGLE, size: 8, color: warna };
    return new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: [L], rows: [new D.TableRow({ cantSplit: true, children: [new D.TableCell({ width: { size: L, type: D.WidthType.DXA },
      shading: { fill: latar, type: D.ShadingType.CLEAR, color: 'auto' }, margins: { top: 80, bottom: 80, left: 200, right: 200 }, borders: { top: b, bottom: b, left: b, right: b },
      children: [PR([T(judul, { bold: true, size: 20 })], { spacing: { after: 40 } }), PR([T(x.judul, { bold: true, size: uk })], { alignment: D.AlignmentType.CENTER, spacing: { after: 60 } })]
        .concat(x.paragraf.map(t => PR([T(t, { size: uk })], { indent: { firstLine: 360 }, spacing: { after: 60, line: 288 } })), x.istilah ? [PR([T('Daftar istilah: ', { bold: true, size: 20 }), T(x.istilah, { size: 20 })], { spacing: { before: 40, after: 40 } })] : []) })] })] }); };
  const simakanGuru = x => [P('', { after: 60 }), kotakTeks('Teks simakan untuk ' + (/semua/.test(x.nomor) ? x.nomor : 'soal nomor ' + x.nomor) + ' (dibacakan guru dua kali; tidak dibagikan kepada murid)', x, 'C0501A', 'FFF8E8'), sela(480)];
  const bacaanMurid = x => [kotakTeks('Bacalah teks berikut untuk menjawab ' + (/semua/.test(x.nomor) ? x.nomor : 'soal nomor ' + x.nomor) + '!', x, '1F4E9A', 'F5F8FD', BESAR), sela(480)];
  const rangkumanMurid = (m, u) => {
    const r = (m.rangkuman || {})[u.topik], aset = m.asetGambar || {};
    if (!r) return [];
    const L = c.lebar(), lpx = Math.round(L / 15) - 10, out = [];
    out.push(new D.Paragraph({ pageBreakBefore: true, keepNext: true, children: [T('Lampiran 11. Rangkuman Materi untuk Murid (dibagikan atau difotokopi sesudah pelajaran)', { bold: true, size: 22 })], spacing: { after: 100 } }));
    out.push(new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: [L], borders: tanpaBingkai, rows: [new D.TableRow({ children: [new D.TableCell({
      width: { size: L, type: D.WidthType.DXA }, shading: { fill: BIRU, type: D.ShadingType.CLEAR, color: 'auto' }, margins: { top: 80, bottom: 80, left: 200, right: 200 },
      children: [PR([T('RANGKUMAN MATERI · ' + I.namaMapel + ' Kelas\u00A0' + KLS, { bold: true, size: 26, color: 'FFFFFF' })], { spacing: { after: 0 } }),
        PR([T('TP\u00A0' + u.tp + ' · ' + ikat(u.topik), { bold: true, size: 22, color: 'FFE08A' })], { spacing: { after: 0 } })] })] })] }));
    out.push(PR([T('Nama: ........................................     Tanggal: ..................', { size: 22, color: '555555' })], { spacing: { before: 100, after: 80 } }));
    // Tinggi gambar × 0,92 (24 Des 2026): cadangan ruang, karena di Word asli kotak terakhir bisa meluber ke halaman kedua.
    out.push(PR([gbr(aset, r.utama[0], lpx, Math.round((r.tinggi || (r.pasangan ? 290 : 360)) * .92))], { alignment: D.AlignmentType.CENTER, spacing: { after: 20 } }));
    out.push(PR([T(r.utama[1], { size: 22, italics: true, color: '555555' })], { alignment: D.AlignmentType.CENTER, spacing: { after: 80 } }));
    r.poin.forEach((x, i) => out.push(PR([T((i + 1) + '. ', { bold: true, color: JINGGA })].concat(kaya(x)), { indent: { left: 360, hanging: 360 } })));
    if (r.pasangan) {
      const s2 = Math.round(L / 2);
      out.push(new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: [s2, L - s2], borders: tanpaBingkai, rows: [new D.TableRow({ cantSplit: true,
        children: r.pasangan.map(([g, ket], j) => new D.TableCell({ width: { size: j ? L - s2 : s2, type: D.WidthType.DXA },
          children: [PR([gbr(aset, g, Math.round(lpx / 2) - 20, Math.round((r.tinggiPasangan || 150) * .92))], { alignment: D.AlignmentType.CENTER, spacing: { before: 60, after: 20 } }),
            PR([T(ket, { size: 22, italics: true, color: '555555' })], { alignment: D.AlignmentType.CENTER, spacing: { after: 0 } })] })) })] }));
    }
    if (r.sumber) out.push(PR([T((I.namaMapel === 'Matematika' || BIN || I.karya ? 'Sumber gambar: ' : 'Sumber foto: ') + r.sumber, { size: 18, italics: true, color: '666666' })], { alignment: D.AlignmentType.CENTER, spacing: { before: 40, after: 0 } }));
    const garis = { style: D.BorderStyle.SINGLE, size: 18, color: JINGGA };
    out.push(PR([T('', { size: 22 })], { spacing: { after: 0, line: 200 } }));
    out.push(new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: [L], rows: [new D.TableRow({ cantSplit: true, children: [new D.TableCell({
      width: { size: L, type: D.WidthType.DXA }, shading: { fill: 'FFF4D6', type: D.ShadingType.CLEAR, color: 'auto' }, margins: { top: 60, bottom: 60, left: 200, right: 200 },
      borders: { top: garis, bottom: garis, left: garis, right: garis },
      children: [PR([T(I.karya ? '⭐ Yang harus kuingat' : '⭐ Yang harus kuingat untuk ulangan', { bold: true, color: 'C0501A', size: 22 })])].concat(r.ingat.map(x =>
        PR([T('☐ ', { color: 'C0501A' })].concat(kaya(x)), { indent: { left: 360, hanging: 360 }, spacing: { after: 30, line: 264 } }))) })] })] }));
    // Daftar lengkap (pemilik 21 Des 2026: Daftar Budaya Daerah 38 Provinsi) di halaman sendiri sesudah rangkuman.
    // r.daftar = { judul, kolom: [..], lebar: [% ..], baris: [[..], ..], catatan }
    if (r.daftar) {
      const d = r.daftar, uk = d.ukuran || 17, lebar = d.lebar.map(p => Math.round(L * p / 100));
      lebar[lebar.length - 1] = L - lebar.slice(0, -1).reduce((x, y) => x + y, 0);
      const sel = (t, o = {}) => new D.TableCell({ margins: DWI ? { top: 50, bottom: 50, left: 90, right: 60 } : { top: 15, bottom: 15, left: 60, right: 60 }, shading: o.isi ? { fill: o.isi, type: D.ShadingType.CLEAR, color: 'auto' } : undefined,
        children: [new D.Paragraph({ spacing: { after: 0, line: DWI ? 264 : 228 }, children: [T(t, { size: uk, bold: !!o.tebal, color: o.warna })] })] });
      // Baris dibagi per halaman (d.perHalaman) supaya tabel tidak terpotong di tengah halaman.
      const per = d.perHalaman || d.baris.length, nHal = Math.ceil(d.baris.length / per);
      for (let h = 0; h < nHal; h++) {
        out.push(new D.Paragraph({ pageBreakBefore: true, keepNext: true, children: [T('Lampiran 11 (lanjutan). ' + d.judul + (nHal > 1 ? ' (' + (h + 1) + ' dari ' + nHal + ')' : ''), { bold: true, size: 22 })], spacing: { after: 80 } }));
        out.push(new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: lebar, rows: [new D.TableRow({ tableHeader: true, children: d.kolom.map(k => sel(k, { tebal: true, warna: 'FFFFFF', isi: BIRU })) })]
          .concat(d.baris.slice(h * per, (h + 1) * per).map((b, i) => new D.TableRow({ cantSplit: true, children: b.map(t => sel(t, { isi: i % 2 ? 'EEF3FB' : undefined })) }))) }));
      }
      if (d.catatan) out.push(PR([T(d.catatan, { size: DWI ? 20 : 16, italics: true, color: '555555' })], { spacing: { before: 60, after: 0, line: 228 } }));
    }
    // Contoh soal dan cara cepat (Matematika, pemilik 22 Des 2026: "Beri contoh soal, cara menghitung cepat, atau menghafal,
    // seperti pada Kelas Intensif TKA Bolo Nulis"). r.cepat = { contoh: [{ soal, gambar?: [berkas, ket], langkah: [..], jawab }],
    // trik: [[judul, isi], ..], awas } → halaman sendiri sesudah rangkuman.
    if (r.cepat) {
      const q = r.cepat, HIJAU = '2E7D4F';
      const kotak = (isi, warna, latar) => new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: [L], rows: [new D.TableRow({ cantSplit: true, children: [new D.TableCell({
        width: { size: L, type: D.WidthType.DXA }, shading: { fill: latar, type: D.ShadingType.CLEAR, color: 'auto' }, margins: { top: 60, bottom: 60, left: 200, right: 200 },
        borders: ['top', 'bottom', 'left', 'right'].reduce((o, k) => Object.assign(o, { [k]: { style: D.BorderStyle.SINGLE, size: 12, color: warna } }), {}), children: isi })] })] });
      out.push(new D.Paragraph({ pageBreakBefore: !(DWI && r.daftar), keepNext: true, children: [T((DWI && r.daftar ? '' : 'Lampiran 11 (lanjutan). ') + 'Contoh Soal dan Cara Cepat · TP ' + u.tp + ' · ' + u.topik, { bold: true, size: 22 })], spacing: { before: DWI && r.daftar ? 240 : 0, after: 100 } }));
      (q.contoh || []).forEach((cs, i) => {
        const isi = [PR([T('✏️ Contoh ' + (i + 1) + '. ', { bold: true, color: BIRU })].concat(kaya(cs.soal)), { keepNext: true })];
        if (cs.gambar) isi.push(PR([gbr(aset, cs.gambar[0], lpx - 40, cs.tinggi || 170)], { alignment: D.AlignmentType.CENTER, spacing: { before: 40, after: 20 } }),
          PR([T(cs.gambar[1], { size: 20, italics: true, color: '555555' })], { alignment: D.AlignmentType.CENTER, spacing: { after: 40 } }));
        cs.langkah.forEach((x, j) => isi.push(PR([T('Langkah ' + (j + 1) + ': ', { bold: true, color: JINGGA })].concat(kaya(x)), { indent: { left: 360 } })));
        isi.push(PR([T('Jawaban: ', { bold: true, color: HIJAU })].concat(kaya(cs.jawab, { bold: true })), { indent: { left: 360 }, spacing: { after: 0 } }));
        out.push(kotak(isi, 'B7C7E6', 'F5F8FD'), PR([T('', { size: 22 })], { spacing: { after: 0, line: 160 } }));
      });
      if (q.trik && q.trik.length) {
        out.push(kotak([PR([T('💡 Cara cepat dan cara mengingat', { bold: true, color: HIJAU, size: 22 })])].concat(q.trik.map(([j, x]) =>
          PR([T('★ ' + j + (/[?!]$/.test(j) ? ' ' : ': '), { bold: true, color: HIJAU })].concat(kaya(x)), { indent: { left: 360, hanging: 360 }, spacing: { after: 40, line: 264 } }))), HIJAU, 'EAF6EE'));
        out.push(PR([T('', { size: 22 })], { spacing: { after: 0, line: 160 } }));
      }
      if (q.awas) out.push(kotak([PR([T('⚠️ Awas, jangan keliru! ', { bold: true, color: 'B3261E' })].concat(kaya(q.awas)), { spacing: { after: 0 } })], 'B3261E', 'FDECEA'));
    }
    // Seni (pemilik 24 Des 2026: "Kadang materi kelas atas tidak lengkap bisa dilengkapi kembali materi dari kelas bawahnya. Sehingga mereka ingat kembali dan makin paham"
    // dan istilah serta lagu di buku harus dikenal murid sebelum sumatif akhir semester). Isi: bank/ulang-seni.js.
    // r.ulang = { ingat: [[istilah, arti, 'Kelas 4'], ..], baru: [[istilah, arti], ..] } · r.lagu = { judul, gambar?: [berkas, ket], tinggi, info, lirik?: [..], arti, daftar: { kolom, lebar, baris }, sumber }
    const A = I.fase === 'A', ukT = A ? 28 : 24, HIJ = '2E7D4F';
    const tabelMurid = (kolom, persen, baris, warna, kosong) => {
      const w = persen.map(p => Math.round(L * p / 100)); w[w.length - 1] = L - w.slice(0, -1).reduce((x, y) => x + y, 0);
      const sel = (t, j, o = {}) => new D.TableCell({ width: { size: w[j], type: D.WidthType.DXA }, margins: { top: 70, bottom: 70, left: 100, right: 80 }, shading: o.isi ? { fill: o.isi, type: D.ShadingType.CLEAR, color: 'auto' } : undefined,
        children: [new D.Paragraph({ spacing: { after: 0, line: 264 }, children: [T(t, { size: ukT, bold: !!o.tebal, color: o.warna })] })].concat(o.kosong ? Array.from({ length: 2 }, () => new D.Paragraph({ spacing: { after: 0, line: 264 }, children: [T(' ', { size: ukT })] })) : []) });
      return new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: w, rows: [new D.TableRow({ tableHeader: true, cantSplit: true, children: kolom.map((k, j) => sel(k, j, { tebal: true, warna: 'FFFFFF', isi: warna })) })]
        .concat(baris.map((b, i) => new D.TableRow({ cantSplit: true, children: b.map((t, j) => sel(t, j, { tebal: !j, kosong, isi: i % 2 && !kosong ? 'F1F7F3' : undefined })) }))) });
    };
    const judulLanjut = t => new D.Paragraph({ pageBreakBefore: true, keepNext: true, children: [T('Lampiran 11 (lanjutan). ' + t, { bold: true, size: 22 })], spacing: { after: 100 } });
    const sub = t => PR([T(t, { bold: true, color: HIJ, size: 24 })], { keepNext: true, spacing: { before: 160, after: 60 } });
    if (r.ulang) {
      const g = r.ulang.ingat, br = r.ulang.baru || [], n = g.length + br.length, latih = g.slice(0, n > 10 ? 0 : n > 8 ? 2 : n > 6 ? 3 : 4);
      out.push(judulLanjut('Ingat Kembali · ' + u.topik));
      out.push(sub('Bekal dari kelas sebelumnya'), tabelMurid(['Istilah', 'Arti', 'Materi'], [28, 57, 15], g, HIJ));
      out.push(PR([T('Tutup kolom arti dengan kertas. Sebutkan artinya kepada temanmu, lalu periksa bersama.', { size: 24 })], { spacing: { before: 100, after: 40 } }));
      if (br.length) out.push(sub('Istilah di buku yang perlu kukenal'), tabelMurid(['Istilah', 'Arti'], [36, 64], br, BIRU));
      if (latih.length) out.push(sub('Coba ingat! Tulis atau gambarlah satu contohnya.'), tabelMurid(['Istilah', 'Contoh menurutku'], [28, 72], latih.map(x => [x[0], '']), JINGGA, true));
    }
    // Matematika (24 Des 2026): bekal hitung dari kelas bawah + latihan pendek. Isi: bank/ulang-mtk.js; kuncinya di Lampiran 5.
    if (r.ulangHitung) {
      const g = r.ulangHitung, w = [48, 38, 14].map(p => Math.round(L * p / 100)); w[2] = L - w[0] - w[1];
      const sel = (t, j, o = {}) => new D.TableCell({ width: { size: w[j], type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, margins: { top: 90, bottom: 90, left: 100, right: 80 }, shading: o.isi ? { fill: o.isi, type: D.ShadingType.CLEAR, color: 'auto' } : undefined,
        children: [new D.Paragraph({ spacing: { after: 0, line: 264 }, children: o.kepala ? [T(t, { size: 26, bold: true, color: 'FFFFFF' })] : kaya(t, { size: 26 }) })] });
      out.push(judulLanjut('Ingat Kembali · ' + u.topik));
      out.push(PR([T('Nama: ........................................     Tanggal: ..................', { size: 22, color: '555555' })], { spacing: { after: 60 } }));
      out.push(sub('Bekal dari kelas sebelumnya'));
      const n = g.gambar.length;
      out.push(PR(g.gambar.flatMap(([b, t], i) => (i ? [T('      ', { size: 26 })] : []).concat(gbr(aset, b, Math.round(lpx / n) - 20, t))), { alignment: D.AlignmentType.CENTER, keepNext: true, spacing: { before: 40, after: 60 } }));
      out.push(new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: w, rows: [new D.TableRow({ tableHeader: true, cantSplit: true, children: ['Yang kuingat', 'Contoh', 'Materi'].map((k, j) => sel(k, j, { kepala: true, isi: HIJ })) })]
        .concat(g.bekal.map((b, i) => new D.TableRow({ cantSplit: true, children: b.map((t, j) => sel(t, j, { isi: i % 2 ? 'F1F7F3' : undefined })) }))) }));
      if (g.sumber) out.push(PR([T('Sumber gambar: ' + g.sumber + '.', { size: 18, italics: true, color: '666666' })], { spacing: { before: 40, after: 0 } }));
      out.push(sub('Coba kerjakan! Boleh melihat tabel di atas.'));
      g.coba.forEach(([q], i) => out.push(PR([T((i + 1) + '. ', { bold: true, color: HIJ, size: 26 })].concat(kaya(q, { size: 26 })), { indent: { left: 360, hanging: 360 }, keepNext: true, spacing: { before: 60, after: 0 } }),
        PR([T('Jawab: ' + '.'.repeat(100), { size: 26, color: '777777' })], { indent: { left: 360 }, spacing: { before: 140, after: 100 } })));
      out.push(PR([T('Ada yang belum bisa? Berilah tanda ? pada nomornya, lalu tanyakan kepada guru atau teman.', { size: 26 })], { spacing: { before: 80, after: 0 } }));
    }
    if (r.lagu) {
      const g = r.lagu;
      out.push(judulLanjut('Lagu yang Perlu Kukenal'));
      if (g.judul) out.push(PR([T(g.judul, { bold: true, color: BIRU, size: 28 })], { alignment: D.AlignmentType.CENTER, keepNext: true, spacing: { after: 0 } }));
      if (g.info) out.push(PR([T(g.info, { size: 22, color: '555555' })], { alignment: D.AlignmentType.CENTER, keepNext: true, spacing: { after: 60 } }));
      (g.gambar || []).forEach(([b, t, ket]) => { out.push(PR([gbr(aset, b, lpx, t)], { alignment: D.AlignmentType.CENTER, keepNext: true, spacing: { after: 20 } }));
        if (ket) out.push(PR([T(ket, { size: 22, italics: true, color: '555555' })], { alignment: D.AlignmentType.CENTER, spacing: { after: 60 } })); });
      (g.lirik || []).forEach(x => out.push(PR([T(x, { size: A ? 28 : 24 })], { alignment: D.AlignmentType.CENTER, spacing: { after: 20 } })));
      if (g.arti) out.push(PR(kaya(g.arti), { spacing: { before: 80, after: 40 } }));
      if (g.daftar) out.push(sub(g.daftar.judul || 'Kenali judul lagu ini'), tabelMurid(g.daftar.kolom, g.daftar.lebar, g.daftar.baris, BIRU));
      if (g.sumber) out.push(PR([T(g.sumber, { size: 18, italics: true, color: '666666' })], { spacing: { before: 80, after: 0 } }));
    }
    return out;
  };
  /** Lampiran 12 Lembar Pengayaan (pemilik 21 Des 2026: gambar buku yang masih relevan dipakai untuk pengayaan murid).
   *  Hanya bila bank rangkuman memuat `pengayaan`: { pengantar, gambar: [[berkas, keterangan], …] (2 atau 4), sumber, tantangan: [[soal, kunci], …] }.
   *  Satu halaman untuk murid yang sudah tuntas; kuncinya di Lampiran 5 (lembar guru). */
  const hitungUlang = (m, u) => ((m.rangkuman || {})[u.topik] || {}).ulangHitung;
  const adaPengayaan = (m, u) => !!((m.rangkuman || {})[u.topik] || {}).pengayaan;
  const pengayaanMurid = (m, u) => {
    const r = ((m.rangkuman || {})[u.topik] || {}).pengayaan, aset = m.asetGambar || {};
    if (!r) return [];
    const L = c.lebar(), lpx = Math.round(L / 15) - 10, s2 = Math.round(L / 2), out = [];
    out.push(new D.Paragraph({ pageBreakBefore: true, keepNext: true, children: [T('Lampiran 12. Lembar Pengayaan (untuk murid yang sudah tuntas)', { bold: true, size: 22 })], spacing: { after: 100 } }));
    out.push(new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: [L], borders: tanpaBingkai, rows: [new D.TableRow({ children: [new D.TableCell({
      width: { size: L, type: D.WidthType.DXA }, shading: { fill: '2E7D4F', type: D.ShadingType.CLEAR, color: 'auto' }, margins: { top: 80, bottom: 80, left: 200, right: 200 },
      children: [PR([T('PENGAYAAN · ' + I.namaMapel + ' Kelas\u00A0' + KLS, { bold: true, size: 26, color: 'FFFFFF' })], { spacing: { after: 0 } }),
        PR([T('TP\u00A0' + u.tp + ' · ' + ikat(u.topik), { bold: true, size: 22, color: 'FFE08A' })], { spacing: { after: 0 } })] })] })] }));
    out.push(PR([T('Nama: ........................................     Tanggal: ..................', { size: 22, color: '555555' })], { spacing: { before: 100, after: 80 } }));
    if (r.pengantar) out.push(PR(kaya(r.pengantar), { spacing: { after: 80, line: 264 } }));
    const tinggi = r.tinggi || (r.gambar.length > 2 ? 215 : 230);
    // Dua gambar atau kurang: satu gambar selebar halaman per baris (gambar daur hidup biasanya lebar).
    if (r.gambar.length <= 2) r.gambar.forEach(([g, ket], i) => {
      out.push(PR([gbr(aset, g, lpx, tinggi)], { alignment: D.AlignmentType.CENTER, keepNext: true, spacing: { before: 60, after: 20 } }));
      out.push(PR([T((i + 1) + '. ' + ket, { size: 22, italics: true, color: '555555' })], { alignment: D.AlignmentType.CENTER, spacing: { after: 40 } }));
    });
    else for (let i = 0; i < r.gambar.length; i += 2) {
      const dua = r.gambar.slice(i, i + 2);
      out.push(new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: [s2, L - s2], borders: tanpaBingkai, rows: [new D.TableRow({ cantSplit: true,
        children: [0, 1].map(j => new D.TableCell({ width: { size: j ? L - s2 : s2, type: D.WidthType.DXA },
          children: dua[j] ? [PR([gbr(aset, dua[j][0], Math.round(lpx / 2) - 20, tinggi)], { alignment: D.AlignmentType.CENTER, spacing: { before: 60, after: 20 } }),
            PR([T((i + j + 1) + '. ' + dua[j][1], { size: 22, italics: true, color: '555555' })], { alignment: D.AlignmentType.CENTER, spacing: { after: 0 } })] : [PR([])] })) })] }));
    }
    if (r.sumber) out.push(PR([T('Sumber gambar: ' + r.sumber, { size: 18, italics: true, color: '666666' })], { alignment: D.AlignmentType.CENTER, spacing: { before: 40, after: 80 } }));
    out.push(PR([T(I.labelTantangan || 'Tantangan untuk kamu', { bold: true, color: '2E7D4F', size: 24 })], { spacing: { before: 80, after: 40 } }));
    if (I.karya && I.fase === 'A' && Number(I.kelas) === 1 && !/jawab|mainkan/i.test(r.pengantar || '')) out.push(PR([T('Jawablah dengan bercerita, bergerak, atau menggambar.', { italics: true })], { spacing: { after: 40 } }));
    r.tantangan.forEach(([q], i) => {
      out.push(PR([T((i + 1) + '. ', { bold: true, color: '2E7D4F' })].concat(kaya(q)), { indent: { left: 360, hanging: 360 }, spacing: { after: 20, line: 264 } }));
      // Seni Fase A (24 Des 2026): tantangan menggambar mendapat kotak gambar; kelas 1 menjawab lisan/gerak tanpa garis tulis; kelas 2 tanpa garis hanya untuk tantangan bermain musik.
      const seniA = I.karya && I.fase === 'A', gambar = seniA && /gambarlah|menjadi hewan!|tempat hidup/i.test(q);
      if (gambar) out.push(new D.Table({ width: { size: L - 360, type: D.WidthType.DXA }, indent: { size: 360, type: D.WidthType.DXA }, columnWidths: [L - 360], rows: [new D.TableRow({ cantSplit: true, height: { value: 1500, rule: D.HeightRule.ATLEAST }, children: [new D.TableCell({ width: { size: L - 360, type: D.WidthType.DXA }, children: [PR([])] })] })] }), PR([], { spacing: { after: 20 } }));
      else if (!seniA || (Number(I.kelas) > 1 && !/(mainkan|nyanyikan|tepuklah)[^?]*[!.]$/i.test(q))) [0, 1].forEach(() => out.push(PR([T('.'.repeat(150), { color: '999999' })], { indent: { left: 360 }, spacing: { before: 60, after: 40 } })));
    });
    return out;
  };
  /** Pilihan PG (pemilik 20 Des 2026): bergeser ke kanan sejajar teks soal, dua lajur — A dan B di kiri, C dan D di kanan. */
  const GESER = 720;
  // Judul tengah (seperti H tingkat 0) yang sekaligus memulai halaman baru.
  const HB = (t, baru) => new D.Paragraph({ pageBreakBefore: !!baru, keepNext: true, children: [T(t, { bold: true, size: 28 })], alignment: D.AlignmentType.CENTER, spacing: { before: 0, after: 100 } });
  // Matematika kelas 1–2: soal formatif dirapatkan supaya soal terakhir tidak pindah halaman sendirian.
  const mtkA = (I.namaMapel === 'Matematika' && I.fase === 'A') || BIN;
  // Matematika kelas 4–6 (24 Des 2026, pemilik: "rapikan halaman yang nyaris kosong"): jarak baris sedikit dirapatkan, soal uraian menyatu dengan garis jawabannya.
  const mtkC = (I.namaMapel === 'Matematika' && I.fase !== 'A' && Number(I.kelas) >= 4) || undefined;
  // Semua mapel selain Seni Musik (disetujui pemilik 24 Des 2026): bagian kecil tidak terlepas sendiri ke halaman baru. Seni Musik punya susunan sendiri; di sana cara ini justru menambah halaman kosong.
  const rapi = I.karya !== 'musik' || undefined;
  // Bahasa Indonesia Fase A (24 Des 2026): soal dibacakan guru, huruf soal dan LKPD murid 14 pt, menjodohkan boleh bergambar, praktik dinilai per TP (m.praktik).
  const binA = BIN && I.fase === 'A', BESAR = binA || (I.karya && I.fase === 'A') ? 28 : BIN && Number(I.kelas) === 3 ? 24 : undefined;   // kelas 3: soal dan LKPD murid 12 pt (24 Des 2026)
  // Kelas 1-2 menulis dengan huruf besar: titik-titik isian ±5 titik per huruf jawaban, paling sedikit 30.
  /* Lembar Latihan Model TKA (pemilik 24 Des 2026: soal Matematika dan Bahasa Indonesia kelas 4–6 bermodel TKA sesuai Perkaban).
     m.tka = { teks?: [{judul, nomor, paragraf, istilah}], soal: [{bentuk: pg|pgk|kategori, cakupan, tingkat P|A|N (hanya Matematika), teks, opsi, kunci, label, pernyataan, bahas, keliru}] }.
     Tidak masuk nilai dan tidak menambah JP; dipakai sesudah sumatif dibahas atau sebagai tugas di rumah. */
  const latihanTka = m => {
    const q = m.tka, TK = { P: 'Pengetahuan dan Pemahaman', A: 'Aplikasi', N: 'Penalaran' }, awal = {};
    (q.teks || []).forEach(x => { awal[Number(/\d+/.exec(x.nomor)[0])] = x; });
    out.push(tebalBaru('LEMBAR LATIHAN MODEL TKA · MATERI ' + m.no + ': ' + m.judul.toUpperCase().replace(/\(BAGIAN (.)\)/, '(BAGIAN\u00A0$1)'), { align: D.AlignmentType.CENTER, after: 60 }));
    out.push(P('Nama: ........................................     Kelas: ' + KLS + '     Tanggal: ....................', { size: 22, after: 60 }));
    out.push(P(q.teks ? 'Petunjuk: bacalah teks sampai selesai. Carilah bukti jawabanmu di dalam teks.' : 'Petunjuk: bacalah cerita sampai selesai. Garis bawahi data yang kamu perlukan. Tidak semua data harus dipakai.', { italics: true, size: 20, rapat: true, after: 80 }));
    q.soal.forEach((s, i) => { const no = i + 1, ket = { pg: 'Pilih satu jawaban.', pgk: 'Pilih semua jawaban yang benar. Jawaban benar lebih dari satu.', kategori: 'Beri tanda centang (✓) pada kolom yang tepat untuk setiap pernyataan.' }[s.bentuk];
      if (awal[no]) out.push(...bacaanMurid(awal[no]));
      out.push(...soalP(m, no, s.teks + ' ' + ket, { after: 40, keepNext: true, rapat: true }));
      if (s.bentuk === 'pg') { if (s.opsi.some(o => o.length > 34)) s.opsi.forEach((o, j) => out.push(P('ABCD'[j] + '. ' + o, { indent: { left: 720, hanging: 360 }, rapat: true, after: j < 3 ? 20 : 160, keepNext: j < 3 }))); else out.push(opsiPG(s.opsi, true, m)); }
      else if (s.bentuk === 'pgk') s.opsi.forEach((o, j) => out.push(P('☐  ' + 'ABC'[j] + '. ' + o, { indent: { left: 720, hanging: 360 }, rapat: true, after: j < 2 ? 20 : 160, keepNext: j < 2 })));
      else { out.push(tabel(['No', 'Pernyataan', s.label[0], s.label[1]], s.pernyataan.map((x, j) => [String(j + 1), x[0], '☐', '☐']), [7, 63, 15, 15], null, true)); out.push(sela(360)); }
    });
    out.push(tebalBaru('Kunci dan Pembahasan Latihan Model TKA Materi ' + m.no + ' (untuk guru)', { after: 60 }));
    out.push(P('Dipakai sesudah sumatif dibahas atau sebagai tugas di rumah. Hasilnya tidak masuk nilai.', { size: 20, after: 60 }));
    tabel.lega = true; out.push(tabel(['No', 'Kunci', 'Pembahasan', q.teks ? 'Kompetensi TKA' : 'Cakupan dan tingkat berpikir'], q.soal.map((s, i) => [String(i + 1),
      s.bentuk === 'pg' ? s.kunci : s.bentuk === 'pgk' ? (s.kunci.length > 2 ? s.kunci.slice(0, -1).join(', ') + ', dan ' + s.kunci.slice(-1) : s.kunci.join(' dan ')) : s.pernyataan.map((x, j) => P((j + 1) + ') ' + x[1], { size: 20, diTabel: true, after: 0, indent: { left: 240, hanging: 240 } })),
      [P(s.bahas, { size: 20, diTabel: true, after: 0 }), P([T('Kekeliruan yang mungkin: ', { bold: true, size: 20 }), T(s.keliru, { size: 20 })], { diTabel: true, after: 0 })],
      [P(CAKUPAN_TKA[s.cakupan], { size: 20, diTabel: true, after: 0 }), P(s.tingkat ? TK[s.tingkat] : KOMPETENSI_BI[s.cakupan[3]], { size: 20, diTabel: true, after: 0, bold: true })]]), [6, 17, 53, 24])); tabel.lega = false;
    out.push(P('Cakupan: Peraturan Kepala BSKAP Nomor 047/H/AN/2025 tentang Kerangka Asesmen TKA.', { size: 18, before: 60, after: 0, rapat: true }));
  };
  const titikIsian = (t, kunci) => BESAR || I.dwibahasa ? t.replace(/\.{8,}/g, () => '.'.repeat(Math.min(90, Math.max(30, String(kunci || '').replace(/\(.*?\)/g, '').trim().length * 5)))) : t;
  // Pilihan bergambar (kelas 1–2, 24 Des 2026): gambar dicetak langsung di samping hurufnya supaya murid melingkari gambarnya.
  // {{gbr:berkas|tinggi|nama}}: nama dipakai di kunci jawaban guru.
  const namaOpsi = x => { const g = /^\{\{gbr:[^|}]+\|?\d*\|?([^}]*)\}\}$/.exec(x); return g ? 'gambar ' + g[1] : x; };
  const opsiGbr = (m, j, x) => { const g = /^\{\{gbr:([^|}]+)\|?(\d*)/.exec(x); return PR([T('ABCD'[j] + '. ', { size: BESAR }), gbr(m.asetGambar, g[1], 130, Number(g[2]) || 62)], { spacing: { before: 0, after: 60 }, indent: { left: 360, hanging: 360 } }); };
  const opsiPG = (opsi, rapat, m) => {
    const w = c.lebar() - GESER, kiri = Math.round(w / 2), lajur = [kiri, w - kiri];
    const sel = (idx, lb) => new D.TableCell({ width: { size: lb, type: D.WidthType.DXA }, margins: { left: 0, right: 280, top: 0, bottom: 0 },
      children: idx.filter(j => j < opsi.length).map((j, k) => /^\{\{gbr:/.test(opsi[j]) ? opsiGbr(m, j, opsi[j]) : P('ABCD'[j] + '. ' + opsi[j], { size: BESAR, diTabel: true, after: k ? (rapat ? 100 : 200) : 40, indent: { left: 360, hanging: 360 } })) });
    return new D.Table({ width: { size: w, type: D.WidthType.DXA }, indent: { size: GESER, type: D.WidthType.DXA }, columnWidths: lajur,
      layout: D.TableLayoutType.FIXED, borders: D.TableBorders.NONE,
      rows: [new D.TableRow({ cantSplit: true, children: [sel([0, 1], lajur[0]), sel([2, 3], lajur[1])] })] });
  };
  const ROM = c.ROM || [], KLS = ROM[I.kelas] || String(I.kelas);
  // KKTP dari KKTP ATP (sama dengan isian Excel KKTP, awal 75); KKTP sumatif = rata-rata KKTP ATP TP asalnya (pemilik 20 Des 2026).
  // Seni (I.karya, 23 Des 2026): semua penilaian lewat karya dan lembar pengamatan dengan rubrik (Panduan Mata Pelajaran Seni Rupa 2025), tanpa tes tertulis.
  // Seni Musik (I.karya === 'musik', 23 Des 2026): yang dinilai penampilan (unjuk kerja), jadi kata "karya" pada judul dan pedoman diganti.
  const KRY = !!I.karya, MSK = I.karya === 'musik', sm = (musik, rupa) => MSK ? musik : rupa;
  const kr = (karya, lain) => !KRY ? lain : !MSK ? karya : karya.replace(/berkarya dan sesudah karya dikumpulkan/, 'berlatih dan tampil').replace(/hasil karya/, 'lembar pengamatan').replace(/berkarya/g, 'bermusik').replace(/BERKARYA/g, 'BERMUSIK').replace(/\bkarya/g, 'unjuk kerja').replace(/Karya/g, 'Unjuk Kerja').replace(/KARYA/g, 'UNJUK KERJA');
  const kktpTp = no => (PS.kktp && PS.kktp[no]) || 75;
  const atpTp = no => (c.atp || []).find(x => x.no === no);
  const bank = c.bank; // materi dengan unit format RPP FLASH
  const n = PS.murid.jumlah, KEL = aturKelompok(n), SB = sebaran(n, PS.murid.sebaran);
  const isi = s => String(s).replace(/\{bagi\}/g, KEL.bagi).replace(/\{kel\}/g, KEL.kel).replace(/\{Kel\}/g, KEL.kel.charAt(0).toUpperCase() + KEL.kel.slice(1));
  const metodeNama = m => KEL.jenis === 'kelompok' ? m : m.replace('Diskusi Kelompok', KEL.jenis === 'pasangan' ? 'Diskusi Berpasangan' : 'Kerja Mandiri Terbimbing');
  const negeri = (id.status || 'negeri') === 'negeri', label = negeri ? 'NIP' : 'NIY';
  const out = []; let nomorRPP = 0;
  const huruf = 'abcdefghijklmnopqrstuvwxyz';
  const varian = l => KEL.jenis === 'kelompok' && l.rKelompok ? Object.assign({}, l, { k: l.kKelompok || l.k, r: l.rKelompok }) : l;
  const tebal = (a, b, o) => P([T(a, { bold: true }), T(b)], o);
  const subjudul = t => H(t, 2, 140);
  // Halaman baru (pemilik 20 Des 2026): setiap Pertemuan, LKPD, lembar asesmen formatif, sumatif, dan lembar pengamatan
  // dimulai di halaman baru, supaya guru langsung mencetak tanpa menekan Enter atau menyalin ke berkas lain.
  const subjudulBaru = t => new D.Paragraph({ pageBreakBefore: true, keepNext: true, children: [T(t, { bold: true, size: 22 })], spacing: { before: 0, after: 100 } });
  const tebalBaru = (t, o = {}) => new D.Paragraph({ pageBreakBefore: true, keepNext: true, alignment: o.align, children: [T(t, { bold: true })], spacing: { after: o.after == null ? 80 : o.after } });
  // Pemilik 23 Des 2026: guru diberi tahu bahwa nilai praktik juga ada di Excel dan sudah terisi Baik.
  const kabarExcel = tambahan => DWI || I.tanpaExcel || !PS.excel ? sela(20) : P([T('Lebih cepat dengan Excel: ', { bold: true }), T('nilai praktik ini juga ada di berkas Excel Buku Nilai, tombol Praktik. Skor semua murid sudah terisi 3 (Baik). Bapak/Ibu cukup mengubah murid yang Sangat Baik (4), Cukup (2), atau Kurang (1) sesuai rubrik di atas' + tambahan + '. Bila memakai Excel, lembar kertas ini hanya untuk catatan saat mengamati.')], { size: 20, before: 60 });
  /** PJOK: rubrik unjuk kerja (aspek skor 4–1) lalu lembar penilaian satu kelas di halaman baru (kolom aspek, jumlah, nilai). */
  // Lebar kolom mengikuti panjang isi (24 Des 2026): kolom terpanjang lebih lebar supaya tabel tidak meninggi dan kata panjang tidak terpotong.
  const lebarRubrik = aspek => { const p = [1, 2, 3, 4].map(k => Math.max(...aspek.map(a => String(a[k] || '').length))), min = Math.min(...p), lebih = p.map(x => x - min), jml = lebih.reduce((a, b) => a + b, 0);
    return [6, 18].concat(lebih.map(x => 18 + (jml ? 4 * x / jml : 1))); };
  /** Baris daftar murid; rapat = tanpa jarak bawah, supaya 1–3 murid terakhir tidak sendirian di halaman berikutnya. */
  const barisMurid = (kosong, rapat) => Array.from({ length: n }, (_, i) => [String(i + 1), ''].concat(Array(kosong).fill('')).map(x => rapat ? [P(x, { size: 20, after: 0, diTabel: true, align: x ? D.AlignmentType.CENTER : undefined })] : x));
  /** Lembar penilaian satu halaman (judul + keterangan + daftar murid): rapat hanya bila susunan biasa lebih 1–3 murid. */
  const daftarMurid = (judul, keterangan, kolom, lebar) => {
    const atas = 293 + (barisTeks(judul, LEBAR_ISI, true) - 1) * TINGGI.baris + keterangan.reduce((a, x) => a + 380 * barisTeks(x, LEBAR_ISI) + 120, 0), lebih = n - muatMurid(atas, kolom, lebar);
    return tabel(kolom, barisMurid(kolom.length - 2, lebih >= 1 && lebih <= 3), lebar);
  };
  const lembarPraktik = (judulLembar, tugas, aspek, kktpL, excel) => {
    const r = [], mx = aspek.length * 4;
    r.push(P([T(kr('Tugas berkarya: ', 'Tugas gerak: '), { bold: true }), T(tugas)], { after: 60, before: 80 }));
    r.push(P('Rubrik penilaian:', { bold: true, after: 30, keepNext: true }));
    r.push(tabel(['No', 'Aspek yang dinilai', '4 (Sangat baik)', '3 (Baik)', '2 (Cukup)', '1 (Perlu bimbingan)'], aspek.map((a, i) => [String(i + 1), a[0], a[1], a[2], a[3], a[4]]), lebarRubrik(aspek), undefined, 'akhir'));
    r.push(P('Skor maksimal ' + mx + '. Nilai = jumlah skor ÷ ' + mx + ' × 100. Nilai minimal ' + kktpL + ' (jumlah skor minimal ' + Math.ceil(kktpL / 100 * mx) + ').', { size: 20, before: 40, rapat: true }));
    r.push(tebalBaru(judulLembar, { align: D.AlignmentType.CENTER, after: 40 }));
    const ket = ['Hari, tanggal: ........................................   Tempat: ........................................', aspek.map((a, i) => 'A' + (i + 1) + ' = ' + a[0]).join('; ') + '. Isi skor 1–4 sesuai rubrik.'];
    const ketExcel = ['Lebih cepat dengan Excel: ', 'buka berkas Buku Nilai, tombol Praktik. Skor semua murid sudah terisi 3 (Baik). Cukup ubah murid yang Sangat Baik (4), Cukup (2), atau Kurang (1).'];
    r.push(P(ket[0], { size: 20, align: D.AlignmentType.CENTER, after: 60 }));
    r.push(P(ket[1], { size: 18, after: 40 }));
    if (excel && PS.excel) { ket.push(ketExcel.join('')); r.push(P([T(ketExcel[0], { bold: true, size: 18 }), T(ketExcel[1], { size: 18 })], { size: 18, after: 40 })); }
    const lb = Math.max(7, Math.floor(36 / aspek.length));   // kolom No dan Jumlah cukup lebar supaya judulnya tidak terpotong (23 Des 2026)
    r.push(daftarMurid(judulLembar, ket, ['No', 'Nama Murid'].concat(aspek.map((_, i) => 'A' + (i + 1)), ['Jumlah', 'Nilai', 'Tuntas / Belum']), [6, 60 - lb * aspek.length].concat(aspek.map(() => lb), [13, 9, 12])));
    return r;
  };

  /** Isi sel tabel murid Fase A: huruf 14 pt; {{gbr:berkas|tinggi}} dicetak sebagai gambar. */
  const selA = (m, x, lb) => { LEBAR_SEL = lb; try { return selA0(m, x); } finally { LEBAR_SEL = 0; } };
  const selA0 = (m, x) => String(x).split(/(\{\{gbr:[^}]*\}\})/).filter((y, i, a) => y !== '' || a.length === 1).flatMap(y => { const g = /^\{\{gbr:([^|}]+)\|?(\d*)\}\}$/.exec(y);
    return g ? [PR([gbr(m.asetGambar, g[1], 200, Number(g[2]) || 80)], { alignment: D.AlignmentType.CENTER, spacing: { before: 20, after: 20 } })] : y.split('\n').map(z => P(z, { size: BESAR, diTabel: true, after: 20 })); });
  /** Panduan guru per nomor (pemilik 24 Des 2026: "Panduan untuk gurunya mana itu nomor 1"): tabel; lembar murid menunjuk letaknya. */
  const tunjukPanduan = (f, letak) => f.panduan ? ' (Panduan guru: ' + letak + '.)' : '';
  const panduanGuru = (f, kunci) => [P('PANDUAN GURU: yang diucapkan untuk setiap nomor', { bold: true, size: 22, before: 160, keepNext: true }), P(f.caraBaca, { size: 20, keepNext: true }),
    tabel(['Nomor', 'Guru mengucapkan', 'Perhatikan'], f.panduan, [10, 50, 40])].concat(kunci ? [P('Kunci jawaban:', { bold: true, size: 22, before: 160, keepNext: true })] : []);
  const berbicara = u => BIN && !/Agama/.test(I.namaMapel) && !binA && Number(I.kelas) !== 3 && /\.3$/.test(u.elemen);   // kelas 3 memakai m.praktik
  /** Fase A dan kelas 3 (membaca nyaring, berbicara): m.praktik = { '2': { nama: 'Membaca', tugas, aspek: [[nama, 4, 3, 2, 1], …], sumber } }; dicetak pada bagian terakhir TP itu. */
  const praktikA = (m, u) => BIN && (m.praktik || {})[u.tp] && m.unit.filter(x => x.tp === u.tp).slice(-1)[0] === u ? m.praktik[u.tp] : null;
  const rubrikA = (p, u, kktpL) => {
    const mx = p.aspek.length * 4, r = [subjudulBaru('Lampiran 6a. Rubrik dan Lembar Penilaian ' + p.nama + ' TP ' + u.tp)];
    r.push(P([T('Tugas murid: ', { bold: true }), T(p.tugas)], { after: 60 }));
    r.push(tabel(['Yang dinilai', 'Sangat Baik (4)', 'Baik (3)', 'Cukup (2)', 'Kurang (1)'], p.aspek, [16, 21, 21, 21, 21]));
    r.push(P('Sumber: ' + p.sumber, { size: 18, italics: true, before: 40 }));
    r.push(P('Skor maksimal ' + mx + '. Nilai praktik = jumlah skor ÷ ' + mx + ' × 100. Nilai TP ' + u.tp + ' = rata-rata nilai tes tertulis dan nilai praktik.', { size: 20 }));
    r.push(kabarExcel(''));
    const jdl = 'LEMBAR PENILAIAN ' + p.nama.toUpperCase() + ' TP ' + u.tp + ' · ' + I.namaMapel + ' Kelas ' + KLS;
    const ket = ['Tanggal: ........................................', 'Isi skor 1–4 sesuai rubrik. ' + p.aspek.map((a, i) => 'P' + (i + 1) + ' = ' + a[0]).join('; ') + '.'];
    r.push(tebalBaru(jdl, { align: D.AlignmentType.CENTER, after: 40 }));
    r.push(P(ket[0], { size: 20, align: D.AlignmentType.CENTER, after: 60 }));
    r.push(P(ket[1], { size: 18, after: 40 }));
    r.push(daftarMurid(jdl, ket, ['No', 'Nama Murid'].concat(p.aspek.map((_, i) => 'P' + (i + 1)), ['Jumlah', 'Nilai', 'Tuntas / Belum']), [6, 60 - 10 * p.aspek.length].concat(p.aspek.map(() => 10), [13, 9, 12])));
    return r;
  };
  const rubrikBicara = (u, kktpL) => {
    const mx = RUBRIK_BICARA.length * 4, r = [subjudulBaru('Lampiran 6a. Rubrik dan Lembar Penilaian Berbicara TP ' + u.tp)];
    r.push(P([T('Yang dinilai: ', { bold: true }), T('murid berbicara langsung pada kegiatan "' + u.topik + '". Guru boleh menilai bergiliran dalam beberapa pertemuan.')], { after: 60 }));
    r.push(tabel(['Kriteria Penilaian', 'Amat Baik (4)', 'Baik (3)', 'Cukup (2)', 'Kurang (1)'], RUBRIK_BICARA, [16, 21, 21, 21, 21]));
    r.push(P('Sumber: Panduan Guru Bahasa Indonesia: Bergerak Bersama untuk SD/MI Kelas V (Edisi Revisi), Tabel 12 Rubrik Asesmen Berbicara, hlm. 36.', { size: 18, italics: true, before: 40 }));
    r.push(P('Skor maksimal ' + mx + '. Nilai berbicara = jumlah skor ÷ ' + mx + ' × 100. Nilai minimal ' + kktpL + ' (jumlah skor minimal ' + Math.ceil(kktpL / 100 * mx) + ').', { size: 20 }));
    r.push(kabarExcel(', satu kali untuk setiap TP berbicara dalam satu bab'));
    const jdl = 'LEMBAR PENILAIAN BERBICARA TP ' + u.tp + ' · ' + I.namaMapel + ' Kelas ' + KLS;
    const ket = ['Kegiatan: ' + u.topik + '   Tanggal: ........................................', 'Isi skor 1–4 sesuai rubrik. ' + RUBRIK_BICARA.map((a, i) => 'B' + (i + 1) + ' = ' + a[0]).join('; ') + '.'];
    r.push(tebalBaru(jdl, { align: D.AlignmentType.CENTER, after: 40 }));
    r.push(P(ket[0], { size: 20, align: D.AlignmentType.CENTER, after: 60 }));
    r.push(P(ket[1], { size: 18, after: 40 }));
    r.push(daftarMurid(jdl, ket, ['No', 'Nama Murid'].concat(RUBRIK_BICARA.map((_, i) => 'B' + (i + 1)), ['Jumlah', 'Nilai', 'Tuntas / Belum']), [6, 28, 8, 8, 8, 8, 13, 9, 12]));
    return r;
  };

  /** Lembar isian murid (LKPD p.lembar, juga lembar tugas sumatif karya). */
  const cetakLembar = (m, daftar, rapat, tengah) => {
    daftar.forEach(b => {
      // Lembar baru (bank/lkpd-*.js): isi sel di tengah dan tidak menempel garis. "\n" di atas dan di bawah tulisan hanya menambah tinggi baris,
      // jadi dibuang dan tingginya dijaga; sel kosong untuk menulis dan tulisan yang dijawab di sel yang sama ("Alasanku:") tetap dari atas.
      let tinggi = null;
      if (tengah && b.kolom) {
        tinggi = [];
        b = Object.assign({}, b, { baris: b.baris.map((r, i) => { const kosong = r.some(x => typeof x === 'string' && !x.trim()), centang = r.some(x => typeof x === 'string' && x.trim() === '☐');
          // Tulisan yang jawabannya ditulis di sel yang sama; kolom pertama yang bersebelahan dengan sel kosong = nama baris.
          const isian = (x, k) => /:\s*$|\n\n$/.test(x) ? !kosong || k > 0 : /\?\s*$/.test(x) && !kosong && !centang;
          const rr = r.map((x, k) => typeof x !== 'string' ? x : !x.trim() ? '' : isian(x, k) ? x.replace(/\n$/, '') : x.replace(/\.{4}|Rp\s*$/.test(x) ? /^\n+(?=[\s\S]*\n$)|^\n(?=\n)/ : /^\n+/, '').replace(/\n+$/, ''));
          // Tinggi baris = tinggi semula, sehingga jarak ±2 pt di atas dan bawah sel tidak memanjangkan baris yang sudah lega.
          // Tanpa jarak tambahan: baris bergambar (gambar sudah punya jarak sendiri) dan, di LKPD yang sangat penuh (rapat: 'penuh'), baris yang tulisannya sudah setinggi barisnya.
          const ubah = rr.some((x, j) => x !== r[j]), nBaris = q => Math.max(...q.map(x => String(x).split('\n').length));
          if (r.some(x => /\{\{gbr:/.test(x)) || (rapat === 'penuh' && nBaris(rr) === nBaris(r))) tinggi.tetap = (tinggi.tetap || []).concat(i);
          if (ubah) tinggi[i] = nBaris(r) * (BESAR ? 342 : 273); return rr; }) });
      }
      if (b.baru) { out.push(tebalBaru(b.baru, { after: 40 })); return; }
      if (b.judul) out.push(P(b.judul, { bold: true, before: 60, after: 20, keepNext: true, size: BESAR, rapat }));
      if (b.gambar) { out.push(PR([gbr(m.asetGambar, b.gambar[0], 560, b.gambar[1] || 300)], { alignment: D.AlignmentType.CENTER, spacing: { before: 20, after: 80 } })); }
      else if (b.kotak) out.push(tabel([b.namaKotak || 'Tempat menggambar'], [[Array(b.kotak).fill('').join('\n')]], [100]), sela(480));
      else if (b.kolom) { tabel.lembar = tinggi; out.push(tabel(b.kolom, BESAR || JSON.stringify(b.baris).includes('{{gbr:') ? b.baris.map(r => r.map((x, j) => selA(m, x, (b.lebar || [])[j] || 100 / r.length))) : b.baris, b.lebar)); tabel.lembar = null; out.push(sela(rapat ? 160 : 280)); }
      else if (b.tegak) out.push(garisTegak(b.tegak), celah(120));
      else for (let i = 0; i < b.garis; i++) out.push(P(TITIK, { after: 40, keepNext: i < b.garis - 1 }));
    });
  };

  bank.forEach(m => {
    const mBank = I.materi.find(x => x.no === m.no);
    // nomor ke- per TP, untuk mencocokkan unit dengan baris Promes
    const posTP = {};
    m.unit.forEach(u => {
      nomorRPP++;
      const mulai = posTP[u.tp] || 0; posTP[u.tp] = mulai + u.pertemuan.length;
      const hari = u.pertemuan.map((p, k) => B.find(b => b.jenis === 'Belajar' && (!BIN || b.materi === mBank) && ((b.tp.no === u.tp && b.ke === mulai + k + 1) || (b.tpGabung && b.tpGabung.no === u.tp && (b.ke2 || b.ke) === mulai + k + 1))));
      // PJOK gabung (22 Des 2026): satu pertemuan untuk TP teori (JP ke-1) dan TP praktik (JP ke-2–3) pada hari yang sama.
      const gabung = hari.some(b => b && b.tpGabung);
      const jp = hari.map(b => !b ? 2 : b.tpGabung ? (b.tp.no === u.tp ? 1 : b.jp - 1) : b.jp);
      const totalJP = jp.reduce((a, b) => a + b, 0);
      const model = (u.model.kecil && KEL.kecil && n <= (u.model.pakaiKecilBila || 99)) ? u.model.kecil : u.model.besar;
      const cp = I.cp.find(x => x.kode === u.elemen);
      // PJOK (22 Des 2026, pemilik "Setuju semua usulan"): unit TP praktik (u.praktik) dinilai dengan lembar unjuk kerja
      // (aspek skor 1–4), bukan tes tertulis. u.praktik = { tugas, aspek: [[nama, skor4, skor3, skor2, skor1, indikator], …] }.
      const PRK = u.praktik, f0 = u.formatif || {}, f = { pg: f0.pg || [], pgk: f0.pgk || [], kategori: f0.kategori || [], isian: f0.isian || [], uraian: f0.uraian || [] };
      // Matematika (pemilik 22 Des 2026: "Model soal TKA jangan ditinggalkan untuk formatif maupun sumatif"):
      // formatif boleh memuat PG kompleks [teks, 3 opsi, [kunci], indikator] (skor 2) dan kategori [stimulus, [label], [[pernyataan, jawaban]], indikator] (skor 1 per pernyataan).
      const soal = PRK ? PRK.aspek.map(a => ({ bentuk: 'Unjuk kerja', teks: a[0], ind: a[5], skor: 4 }))
        : [].concat(f.pg.map(q => ({ bentuk: 'Pilihan ganda', teks: q[0], opsi: q[1], kunci: q[2], ind: q[3], skor: 1 })),
        f.pgk.map(q => ({ bentuk: 'PG kompleks', teks: q[0], opsiK: q[1], kunci: q[2].map(k => k + '. ' + String(q[1]['ABC'.indexOf(k)]).replace(/\.$/, '')).join('; '), ind: q[3], skor: 2 })),
        f.kategori.map(q => ({ bentuk: 'PG kompleks kategori', teks: q[0], label: q[1], pernyataan: q[2], kunci: q[2].map((x, j) => (j + 1) + ') ' + x[1]).join('   '), ind: q[3], skor: q[2].length })),
        f.isian.map(q => ({ bentuk: 'Isian singkat', teks: q[0], kunci: q[1], ind: q[2], skor: 1 })),
        f.uraian.map(q => ({ bentuk: 'Uraian', teks: q[0], kunci: q[1], skor: q[2], ind: q[3], ruang: q[4] })));
      const tunjuk = t => PRK ? t : tunjukLampiran(t);
      const kktp = kktpTp(u.tp), maks = soal.reduce((a, s) => a + s.skor, 0), minimal = Math.ceil(kktp / 100 * maks);
      const pakaiHalaman = u.pertemuan.some(p => p.langkah.some(l => (BIN ? /(ke|di|mengelilingi) (halaman|lingkungan) sekolah|luar kelas/i : /halaman/i).test(l.r.filter(x => !/["“].*halaman/i.test(x) || !BIN).join(" "))));

      // Satu berkas per materi (pemilik 25 Des 2026): penanda awal setiap RPP dan sumatif, dipakai paket.js untuk membagi berkas dan menyusun daftar isi.
      const noRPP = (c.nomorAwal || 0) + nomorRPP;
      if (c.pisah) out.push({ __potong: { jenis: 'rpp', no: noRPP, tp: u.tp, judul: u.topik, materi: m.no, judulMateri: m.judul, tanggal: hari.map(b => b ? hariTgl(b.tanggal) : '-') } });
      /* ---------- KEPALA ---------- */
      // Bagian atas seragam dengan dokumen lain (pemilik 20 Des 2026); baris khusus RPP menyusul.
      // Pindah halaman lewat judul (bukan paragraf pemisah sendiri) supaya tidak muncul halaman kosong (21 Des 2026).
      out.push(HB('RENCANA PELAKSANAAN PEMBELAJARAN' + (c.pisah ? ' (RPP ' + String(noRPP).padStart(2, '0') + ')' : ''), out.length > 0));
      out.push(P([T('TAHUN PELAJARAN ' + id.ta, { bold: true })], { align: D.AlignmentType.CENTER, after: 120 }));
      out.push(P('"' + u.judul + '"', { align: D.AlignmentType.CENTER, bold: true, italics: true, after: 200 }));
      out.push(info([
        ['Satuan Pendidikan', id.sekolah], ['NPSN', id.npsn || '-'], ['Mata Pelajaran', I.namaMapel], ['Kelas / Fase', KLS + ' / ' + I.fase],
        ['Semester', String(I.semester)], [id.labelGuru || 'Guru Kelas', id.guru], ['Materi', m.judul], ['Topik', u.topik + ' (TP ' + u.tp + ')'],
        ['Jumlah Pertemuan', u.pertemuan.length + ' pertemuan (' + jp.map((x, k) => 'Pertemuan ' + (k + 1) + ': ' + x + ' JP').join('; ') + ')'],
        ['Alokasi Waktu', totalJP + ' JP × ' + id.menit + ' menit = ' + totalJP * id.menit + ' menit'],
        ['Jumlah Murid', n + ' murid'],
        ['Hari / Tanggal', hari.map((b, k) => 'Pertemuan ' + (k + 1) + ': ' + (b ? hariTgl(b.tanggal) : '-')).join('\n')]
      ]));

      /* ---------- A. IDENTIFIKASI ---------- */
      tabel.lega = true;
      out.push(H('A. IDENTIFIKASI'));
      out.push(subjudul('A.1 Identifikasi Murid'));
      out.push(P('Kelas ' + KLS + ' berisi ' + n + ' murid. ' + 'Sebaran kemampuan awal' + ' pada materi ini: ' + SB.bimbingan + ' murid perlu bimbingan, ' + SB.cukup + ' murid cukup, dan ' + SB.mahir + ' murid mahir' + '. '
        + 'Murid yang perlu bimbingan umumnya ' + (u.kesulitan || m.kesulitan || 'masih memerlukan contoh nyata dan langkah yang dipecah kecil-kecil, sehingga dibantu peragaan benda nyata dan kartu bantuan') + '. '
        + 'Murid yang mahir diberi pertanyaan tantangan dan peran menjelaskan kepada teman. '
        + (KEL.jenis === 'kelompok' ? 'Jumlah murid memungkinkan kerja kelompok heterogen.' : KEL.jenis === 'pasangan' ? 'Karena kelas kecil, kegiatan dilakukan berpasangan agar setiap murid aktif.' : 'Karena jumlah murid sangat sedikit, setiap murid bekerja sendiri dengan pendampingan langsung guru.'), { rapat: true, after: 100 }));
      out.push(subjudul('A.2 Dimensi Profil Lulusan'));
      out.push(tabel(['No', 'Dimensi', 'Subdimensi'], m.dpl.map((d, i) => [String(i + 1), d.dimensi, d.sub]), [8, 40, 52]));
      out.push(P('Rujukan: Keputusan Kepala BSKAP Nomor 058/H/KR/2025.', { size: 18, italics: true, rapat: true, before: 40 }));

      /* ---------- B. DESAIN ---------- */
      out.push(H('B. DESAIN PEMBELAJARAN'));
      // Seni Musik dan Seni Rupa kelas 1–2 (24 Des 2026): bagian B dan langkah sedikit dirapatkan supaya tidak ada halaman berisi beberapa baris saja.
      const rpt = true; // semua mapel (24 Des 2026, diperiksa di Word asli): bagian A–B muat tanpa sisa beberapa baris di halaman baru
      out.push(subjudul('B.1 Tujuan Pembelajaran'));
      out.push(P(u.tujuan.replace(/kelas \d/, 'kelas ' + KLS), { rapat: true, after: 80 }));
      out.push(P('Indikator ketercapaian:', { bold: true, after: 30, rapat: true, keepNext: true }));
      u.indikator.forEach((x, i) => out.push(P((i + 1) + '. ' + x, { indent: { left: 360 }, after: 30, rapat: true })));
      // TP dan KP persis seperti ATP, ditambah TP e-Rapor (pemilik 20 Des 2026: guru tidak bolak-balik dokumen lain).
      const ra = atpTp(u.tp), kpTp = (ra && ra.kp) || [];
      out.push(P([T('TP ' + u.tp + ' (ATP): ', { bold: true }), T(ra ? (Array.isArray(ra.tp) ? ra.tp.join(' ') : ra.tp) : u.tpTeks)], { before: 80, after: rpt ? 80 : 30, rapat: rpt }));
      if (kpTp.length) {
        // Judul dan butir pertamanya satu paragraf: LibreOffice kadang mengabaikan "tetap bersama paragraf berikutnya", judul tertinggal di dasar halaman (25 Des 2026).
        out.push(P([T('Keterampilan proses:', { bold: true, size: 20 }), T(kpTp[0], { size: 20, break: 1 })], { indent: { left: 360, hanging: 360 }, after: 20, rapat: true, utuh: true }));
        kpTp.slice(1).forEach(x => out.push(P(x, { size: 20, indent: { left: 360 }, after: 20, rapat: true })));
      }
      out.push(P([T('TP e-Rapor: ', { bold: true }), T(u.tpRapor || m.tpRapor || '')], { rapat: true, after: 80 }));
      out.push(P([T('B.2 Praktik Pedagogis', { bold: true, size: 22 }), T('Model pembelajaran: ', { bold: true, break: 1 }), T(model.nama + '. ' + model.alasan)], { before: 140, rapat: true, after: 80, utuh: true })); // satu paragraf, alasannya sama dengan Keterampilan proses
      out.push(tabel(['No', 'Tahap Sintaks', 'Kegiatan pada Pembelajaran Ini'], model.sintaks.map((s, i) => [String(i + 1), s[0], isi(s[1])]), [6, 24, 70], undefined, KKA && 'kepala'));
      out.push(rpt ? P('', { rapat: true, after: 0, size: 12 }) : P(''));
      out.push(tabel(['No', 'Metode', 'Diterapkan pada'], u.metode.map((x, i) => [String(i + 1), metodeNama(x[0]), x[1]]), [6, 24, 70]));
      out.push(subjudul('B.3 Kemitraan Pembelajaran'));
      const tugas = u.pertemuan.find(p => p.tugas);
      const mitra = [['Orang tua / wali', tugas ? 'Mendampingi tugas: ' + tugas.tugas.bentuk.toLowerCase() + ' dan memberi paraf.' : 'Menanyakan kepada anak apa yang dipelajari hari ini dan mendengarkan penjelasannya.', tugas ? 'Antara Pertemuan ' + (u.pertemuan.indexOf(tugas) + 1) + ' dan ' + (u.pertemuan.indexOf(tugas) + 2) : 'Sesudah setiap pertemuan']];
      if (KEL.jenis !== 'individu') mitra.push(['Teman sebaya', 'Menjadi tutor sebaya bagi teman yang belum mampu.', 'Langkah mengaplikasi']);
      out.push(tabel(['Mitra', 'Peran', 'Dilibatkan pada'], mitra, [20, 54, 26]));
      out.push(subjudul('B.4 Lingkungan Pembelajaran'));
      // Dua kolom berdampingan (24 Des 2026): bagian B tidak lagi menyisakan B.4 sendirian di halaman baru.
      const butirSel = x => P('•\u00A0' + x, { size: 20, after: 20, diTabel: true, keepNext: true, indent: { left: 170, hanging: 170 } });
      const budaya = m.budaya || I.budaya || ['Murid berani bertanya dan menyampaikan pendapat tanpa takut salah.', 'Murid saling membantu dan menghargai jawaban teman.', 'Murid bekerja hati-hati dan merapikan kembali alat setelah dipakai.'];
      // Mapel lapangan (PJOK): ruang fisik dari bank (u.ruang atau I.ruangFisik), bukan ruang kelas.
      const ruang = u.ruang || I.ruangFisik || ['Ruang kelas dengan meja yang dapat ditata untuk ' + (KEL.jenis === 'kelompok' ? KEL.g + ' kelompok' : KEL.jenis === 'pasangan' ? 'kerja berpasangan' : 'kerja mandiri') + '.', 'Papan tulis dan dinding kelas untuk memajang hasil kerja.']
        .concat(pakaiHalaman ? [m.ruangLuar || 'Halaman sekolah untuk kegiatan di luar kelas.'] : []);
      tabel.atas = true; out.push(tabel(['Budaya belajar', 'Ruang fisik'], [[budaya.map(butirSel), ruang.map(butirSel)]], [52, 48], undefined, 'sambung')); tabel.atas = false;
      out.push(subjudul('B.5 Pemanfaatan Digital'));
      out.push(P(m.digital || I.digital || 'Tidak wajib. Bila sekolah memiliki proyektor atau PID, guru dapat menayangkan gambar atau video pendek yang sesuai materi sebagai pengganti poster.', { rapat: true }));

      /* ---------- C. PENGALAMAN BELAJAR ---------- */
      // Seni Musik: bagian C menyambung bagian B, karena sisa bagian B sering hanya beberapa baris di halaman baru.
      out.push(new D.Paragraph({ pageBreakBefore: !MSK, keepNext: true, children: [T('C. PENGALAMAN BELAJAR', { bold: true, size: 24 })], spacing: { before: MSK ? 200 : 0, after: 100 } }));
      const pembukaC = 'Pembelajaran berlangsung dalam ' + u.pertemuan.length + ' pertemuan. ' + u.pertemuan.map((p, k) => 'Pertemuan ' + (k + 1) + ': ' + (/^[A-Z][A-Z]/.test(p.fokus) ? p.fokus : p.fokus.charAt(0).toLowerCase() + p.fokus.slice(1))).join(' ') + ' Setiap pertemuan bergerak dari memahami, mengaplikasi, sampai merefleksi.';
      out.push(P(pembukaC, { sedang: true, after: 60 }));
      if (gabung) { const b0 = hari.find(b => b && b.tpGabung); out.push(P([T('Catatan: ', { bold: true }), T('pertemuan ini dipadu dengan TP ' + (b0.tp.no === u.tp ? b0.tpGabung.no : b0.tp.no) + ' pada hari yang sama. ' + (b0.materi.padu ? 'TP ' + b0.tp.no + ' dibelajarkan pada JP ke-1, lalu TP ' + b0.tpGabung.no + ' pada JP ke-2' + (I.jabatanGuru && b0.jp > 2 ? ' dan ke-3.' : ' dengan bahan yang sama.') : 'TP teori ' + b0.tp.no + ' dibelajarkan pada JP ke-1, lalu TP praktik ' + b0.tpGabung.no + ' pada JP ke-2 dan ke-3.'))], { after: 80 })); }
      let nomorLangkah = 0;
      u.pertemuan.forEach((p, k) => {
        const tigaJP = jp[k] === 3;
        const urut = p.langkah.map((l, i) => Object.assign({}, varian(l), { _i: i }));
        let langkah = urut.filter(l => !l.jp3);
        if (tigaJP) {
          const tambah = urut.find(l => l.jp3);
          let di = langkah.findIndex(l => l.akhir); if (di < 0) di = langkah.length - 1;
          langkah = langkah.slice(0, di).concat([tambah], langkah.slice(di));
        }
        const menitPertemuan = jp[k] * id.menit;
        // Dipadu hanya bila kurang (PJOK 1–3, pemilik 22 Des 2026): pertemuan teori 2 JP diringkas menjadi JP ke-1.
        let jumlah = langkah.reduce((a, l) => a + l.m, 0);
        if (hari[k] && hari[k].tpGabung && jumlah !== menitPertemuan && p.padu) {
          // menit tertulis di bank (p.padu, satu angka per langkah tanpa jam ke-3); menit di dalam teks langkah diganti "singkat".
          if (p.padu.length !== langkah.length) throw new Error('padu RPP ' + nomorRPP + ': ' + p.padu.length + ' angka untuk ' + langkah.length + ' langkah');
          const ringkas = x => String(x).replace(/(Pemanasan|Pendinginan) \d+ menit/g, '$1 singkat').replace(/ selama \d+ menit/g, '');
          langkah = langkah.map((l, i) => Object.assign({}, l, { m: p.padu[i], k: ringkas(l.k), r: (l.r || []).map(ringkas) }));
          jumlah = langkah.reduce((a, l) => a + l.m, 0);
        }
        if (jumlah !== menitPertemuan) throw new Error('Menit tidak pas: RPP ' + nomorRPP + ' pertemuan ' + (k + 1) + ' ' + jumlah + ' ≠ ' + menitPertemuan);
        // Jarak baris dirapatkan sedikit (±9%) HANYA bila itu menghapus halaman yang berisi sisa beberapa baris (25 Des 2026).
        const tulisPertemuan = padat => { let t = k ? 353 : 353 + 60 + tinggiP(pembukaC, 0, 336, 0) + 453;
        const baris = (x, geser) => tinggiP(x, geser, padat ? 302 : 336, padat ? 30 : 60);
        const judulC = 'C.' + (k + 1) + ' Pertemuan ' + (k + 1) + ' (' + jp[k] + ' JP — ' + menitPertemuan + ' menit)' + (hari[k] ? ' · ' + hariTgl(hari[k].tanggal) : '');
        if (k) out.push(subjudulBaru(judulC), tebal('Fokus: ', p.fokus, { sedang: true, padat }));
        else out.push(P([T(judulC, { bold: true, size: 22 }), new D.TextRun({ break: 1, text: '' }), T('Fokus: ', { bold: true }), T(p.fokus)].flat(), { sedang: true, padat, before: 140, utuh: true }));
        t += tinggiP('Fokus: ' + p.fokus, 0, padat ? 302 : 336, padat ? 30 : 60);
        let kelompokSebelum = null;
        langkah.forEach(l => {
          // Matematika 4–6: langkah terakhir pindah utuh bersama jumlah waktu, tidak menyisakan satu dua baris.
          const utuhC = (rapi && l === langkah[langkah.length - 1]) || undefined;
          const kunci = l.t + '|' + l.pr.join(',');
          if (l.t !== kelompokSebelum) {
            const pr = [...new Set(langkah.slice(langkah.indexOf(l)).filter((x, i, a) => a.slice(0, i + 1).every(y => y.t === l.t)).flatMap(x => x.pr))];
            out.push(new D.Paragraph({ keepNext: true, shading: { fill: 'E7EEF7', type: D.ShadingType.CLEAR, color: 'auto' }, spacing: { before: 120, after: 60 },
              children: [T('Pengalaman Belajar: ' + l.t, { bold: true, size: 21 }), T('  ·  Prinsip Pembelajaran: ' + pr.join(', '), { size: 20, italics: true })] }));
            t += 180 + 253 * barisTeks('Pengalaman Belajar: ' + l.t + '  ·  Prinsip Pembelajaran: ' + pr.join(', '), LEBAR_ISI, true); kelompokSebelum = l.t;
          }
          nomorLangkah++;
          // Judul langkah dan kalimatnya satu paragraf (ganti baris), supaya judul tidak pernah tertinggal di dasar halaman.
          out.push(P([T('Langkah ' + nomorLangkah + ' · ' + l.m + ' menit', { bold: true }), T(l.jp3 ? '  (JP ke-3)' : '', { italics: true, size: 20 }), new D.TextRun({ break: 1, text: '' }), T(tunjuk(isi(l.k)))].flat(), { keepNext: true, after: 30, sedang: rpt, padat, utuh: true }));
          t += baris('x', 0) + baris(tunjuk(isi(l.k)), 0) - (padat ? 30 : 60);
          const kpL = (m.kpLangkah || {})[u.topik + '|' + (k + 1) + '|' + l._i];
          if (kpL) out.push(P([T('Keterampilan proses: ', { bold: true, size: 20 }), T(kpL.join(', '), { size: 20 })], { indent: { left: 720 }, keepNext: true, after: 30, sedang: rpt, padat })), t += baris('Keterampilan proses: ' + kpL.join(', '), 720);
          l.r.forEach((x, i) => out.push(P(huruf[i] + ') ' + tunjuk(isi(x)), { indent: { left: 360 }, after: 20, sedang: rpt, padat, keepNext: utuhC })));
          l.r.forEach((x, i) => { t += baris(tunjuk(isi(x)), 720); });
          if (l.q && l.q.length) out.push(P([T('Pertanyaan pemantik: ', { italics: true }), T(l.q.map(q => '"' + isi(q) + '"').join(' '))], { indent: { left: 720 }, after: 20, sedang: rpt, padat, keepNext: I.karya || utuhC })), t += baris('Pertanyaan pemantik: ' + l.q.map(q => '"' + isi(q) + '"').join(' '), 720);
          if (l.alat && l.alat !== '-') out.push(P([T('Perangkat: ', { italics: true }), T(tunjuk(isi(l.alat)))], { indent: { left: 720 }, after: 20, sedang: rpt, padat, size: 20, keepNext: (I.karya && (l.akhir || (l.soal && l.soal.length))) ? true : utuhC })), t += baris('Perangkat: ' + l.alat, 720);
          if (l.akhir) out.push(P(PRK ? kr('Pelaksanaan Penilaian Karya', 'Pelaksanaan Penilaian Unjuk Kerja') + ' Akhir TP (lihat D.3 dan Lampiran 4), aspek 1–' + soal.length + '.' : 'Pelaksanaan Asesmen Formatif Akhir TP (lihat D.3), nomor 1–' + soal.length + '.', { indent: { left: 720 }, size: 20, italics: true, keepNext: utuhC, sedang: rpt, padat }));
          else if (l.soal && l.soal.length) out.push(P((PRK ? kr('Membekali murid untuk aspek penilaian karya nomor ', 'Membekali murid untuk aspek penilaian praktik nomor ') : 'Membekali murid untuk soal asesmen nomor ') + l.soal.join(', ') + '.', { indent: { left: 720 }, size: 20, italics: true, keepNext: (rpt && l.akhir !== undefined) || (rpt && l === langkah[langkah.length - 1]) || undefined, sedang: rpt, padat }));
          if (l.akhir || (l.soal && l.soal.length)) t += baris('x', 720);
        });
        out.push(P('Jumlah waktu Pertemuan ' + (k + 1) + ': ' + jumlah + ' menit dari ' + menitPertemuan + ' menit.', { bold: true, size: 20, after: 120, sedang: true, padat })); t += baris('x', 0);
        return t; };
        const awalP = out.length, awalL = nomorLangkah, tinggiBiasa = tulisPertemuan(undefined), hal = t => Math.ceil(t / TINGGI.isi);
        if (k || !MSK) { out.length = awalP; nomorLangkah = awalL; const tinggiPadat = tulisPertemuan(true);
          if (hal(tinggiPadat * 1.01) >= hal(tinggiBiasa)) { out.length = awalP; nomorLangkah = awalL; tulisPertemuan(undefined); } }
      });
      if (tugas) {
        out.push(P('Tugas antarpertemuan:', { bold: true, after: 40 }));
        out.push(tabel(['Bentuk', 'Hasil yang dibawa', 'Pendamping'], [[tugas.tugas.bentuk, tugas.tugas.produk, tugas.tugas.pendamping]], [35, 45, 20]));
      }

      /* ---------- D. ASESMEN ---------- */
      const aa = u.asesmenAwal;
      // Judul D dan D.1 satu paragraf dengan baris pertamanya, supaya tidak tertinggal di dasar halaman (alasannya sama dengan B.2).
      out.push(P([T('D. ASESMEN PEMBELAJARAN', { bold: true, size: 24 }), T('D.1 Asesmen Awal (Diagnostik)', { bold: true, size: 22, break: 1 }), T('Waktu: ', { bold: true, break: 1 }), T('Awal Pertemuan 1, Langkah 1')], { before: 200, after: 30, rapat: true, keepNext: true, utuh: true }));
      out.push(tebal('Teknik: ', aa.teknik, { after: 40, rapat: true, keepNext: true }));
      out.push(P([T('Instrumen:', { bold: true }), new D.TextRun({ break: 1, text: '' }), T('1. ' + aa.instrumen[0])].flat(), { indent: { left: 360, hanging: 360 }, before: 60, after: 40, rapat: true, utuh: true }));
      aa.instrumen.slice(1).forEach((x, i) => out.push(P((i + 2) + '. ' + x, { indent: { left: 360 }, after: 40, rapat: true, utuh: true })));
      out.push(tabel(['Kategori', 'Kriteria', 'Tindak lanjut'], [
        ['Sudah Mampu', aa.sudah, 'Diberi pertanyaan tantangan dan peran tutor sebaya.'],
        ['Sebagian Mampu', aa.sebagian, 'Mengikuti kegiatan biasa dengan pengecekan guru pada langkah mengaplikasi.'],
        ['Belum Mampu', aa.belum, 'Didampingi guru lebih dahulu dan diberi kartu bantuan.']], [20, 45, 35], undefined, !!m.sumatifKarya || rapi));
      out.push(tebal('Pemanfaatan hasil: ', 'hasil asesmen awal dipakai untuk menyusun pengelompokan dan menentukan murid yang didampingi lebih dahulu.', { before: 80, rapat: true, after: 60 }));
      out.push(tebal('Dasar pengelompokan murid: ', KEL.dasar, { rapat: true }));
      out.push(subjudul('D.2 Asesmen Formatif'));
      out.push(tabel(['Teknik', 'Instrumen', 'Umpan balik'], [
        ['Pengamatan kegiatan', 'Lembar Pengamatan Dimensi Profil Lulusan (Lampiran 6)', 'Pujian spesifik dan pertanyaan arahan saat murid bekerja.'],
        I.lapangan ? ['Pemeriksaan lembar periksa gerak', 'LKPD lembar periksa gerak (Lampiran 3)', 'Guru memberi contoh ulang gerakan yang belum tepat saat itu juga; kekeliruan umum diperagakan ulang pada pertemuan berikutnya.']
          : KRY ? ['Pemeriksaan LKPD', 'LKPD (Lampiran 3)', 'Catatan singkat; kekeliruan umum dibahas bersama.']
          : ['Pemeriksaan LKPD dan tiket keluar', 'LKPD dan tiket keluar (Lampiran 3)', 'Catatan singkat pada LKPD; kekeliruan umum dibahas pada pertemuan berikutnya.'],
        PRK && KRY ? [kr('Penilaian karya akhir TP'), kr('Rubrik dan Lembar Penilaian Karya (Lampiran 4)'), 'Satu pujian dan satu saran; murid boleh ' + sm('mengulang satu kali.', 'memperbaiki karyanya.')]
          : PRK ? ['Penilaian unjuk kerja akhir TP', 'Rubrik dan Lembar Penilaian Praktik (Lampiran 4)', 'Umpan balik langsung sesudah murid mencoba; murid boleh mengulang satu kali.']
          : ['Tes tertulis akhir TP', 'Soal Asesmen Formatif Akhir TP (Lampiran 4)', 'Pembahasan bersama sesudah soal dikumpulkan.']]
        .concat(berbicara(u) ? [['Unjuk kerja berbicara', 'Rubrik dan Lembar Penilaian Berbicara (Lampiran 6a)', 'Pujian spesifik dan satu saran sesudah murid berbicara; murid boleh mengulang satu kali.']] : [])
        .concat(praktikA(m, u) ? [['Unjuk kerja ' + kecilJudul(praktikA(m, u).nama), 'Rubrik dan Lembar Penilaian ' + praktikA(m, u).nama + ' (Lampiran 6a)', 'Pujian spesifik dan satu saran; murid boleh mengulang satu kali.']] : []), [25, 40, 35]));
      // Indikator yang hanya dinilai lewat unjuk kerja (membaca, hafalan) tidak punya nomor soal: tunjuk rubriknya.
      const nomorInd = i => soal.map((s, j) => s.ind === i + 1 ? j + 1 : 0).filter(Boolean).join(', ');
      out.push(P('Semua indikator (1–' + u.indikator.length + ') diukur oleh ' + (PRK ? kr('aspek penilaian karya', 'aspek penilaian praktik') : 'soal') + (u.indikator.every((_, i) => nomorInd(i)) ? '' : praktikA(m, u) ? ' atau unjuk kerja' : ' atau pengamatan kegiatan') + ': ' + u.indikator.map((x, i) => 'indikator ' + (i + 1) + ' → ' + (nomorInd(i) ? (PRK ? 'aspek ' : 'nomor ') + nomorInd(i) : praktikA(m, u) ? 'unjuk kerja (Lampiran 6a)' : 'pengamatan kegiatan atau lembar kerja (Lampiran 3)')).join('; ') + '.', { size: 20, before: 80, rapat: true }));
      out.push(subjudul('D.3 Asesmen Formatif Akhir TP'));
      out.push(tabel(['Teknik', PRK ? 'Bentuk Penilaian' : 'Bentuk Soal', PRK ? 'Jumlah Aspek' : 'Jumlah Nomor', 'Skor Maksimal', 'Rumus Nilai', 'Kriteria Ketuntasan'], [[
        PRK ? kr('Unjuk kerja dan hasil karya', 'Tes unjuk kerja (praktik)') : 'Tes tertulis', PRK ? soal.length + kr(' aspek', ' aspek gerak') + ', setiap aspek skor 1–4 (rubrik)' : [f.pg.length + ' pilihan ganda'].concat(f.pgk.length ? [f.pgk.length + ' PG kompleks'] : [], f.kategori.length ? [f.kategori.length + ' PG kompleks kategori'] : [], [f.isian.length + ' isian singkat', f.uraian.length + ' uraian'].filter(x => !BIN || !/^0 /.test(x))).join(', '), String(soal.length), String(maks),
        'Nilai = skor ÷ ' + maks + ' × 100', 'Nilai minimal ' + kktp + ' sesuai KKTP TP ' + u.tp + ' (skor minimal ' + minimal + ' dari ' + maks + ')']], MSK ? [17, 21, 11, 14, 17, 20] : [13, 21, 12, 15, 19, 20]));
      out.push(P((PRK ? kr('Tugas berkarya', 'Tugas gerak') + ', rubrik, dan lembar penilaian ada di Lampiran 4; pedoman penskoran di Lampiran 5.' : 'Soal ada di Lampiran 4; kisi-kisi, kunci jawaban, dan pedoman penskoran di Lampiran 5.') + ' Sumatif akhir materi "' + m.judul + '" dilaksanakan sesuai Program Evaluasi.', { size: 20, before: 80, rapat: true }));
      out.push(subjudul('D.4 Kriteria Ketercapaian Tujuan Pembelajaran'));
      out.push(tabel(['Kriteria', 'Memenuhi', 'Belum Memenuhi'], [
        ['Asesmen formatif (proses)', 'Murid mengerjakan LKPD dengan benar dan menunjukkan level Cakap pada dimensi profil lulusan.', 'LKPD belum lengkap atau masih keliru; dimensi profil masih level Berkembang.'],
        ['Asesmen formatif akhir TP', 'Nilai minimal ' + kktp + ' sesuai KKTP TP ' + u.tp + ' (skor minimal ' + minimal + ').', 'Nilai di bawah ' + kktp + '.'],
        ['Rencana tindak lanjut', 'Pengayaan: pertanyaan tantangan atau membantu teman.' + (adaPengayaan(m, u) ? ' Lembar Pengayaan ada di Lampiran 12.' : ''), (PRK ? (I.remedialPraktik || 'Remedial: contoh gerak diperagakan ulang dan dipecah per bagian, berlatih dengan bantuan teman, lalu dinilai ulang pada aspek yang belum tuntas.') : (m.remedial || I.remedial || 'Remedial: penjelasan ulang dengan benda nyata, lalu mengerjakan soal serupa.'))]], [25, 40, 35], undefined, !!I.karya || rapi));

      /* ---------- LAMPIRAN ---------- */
      out.push(HB('LAMPIRAN', true));
      tabel.lega = false;
      // Daftar lampiran: untuk siapa dan kapan dipakai, supaya Bahan Ajar (guru) dan Rangkuman (murid) tidak tertukar (pemilik 21 Des 2026, pilihan A).
      out.push(tabel(['No', 'Lampiran', 'Untuk', 'Kapan dipakai'], [
        ['1', 'Rujukan Capaian Pembelajaran', 'Guru', 'Saat menyiapkan pembelajaran'],
        ['2', 'Bahan Ajar untuk Guru', 'Guru', 'Bahan menjelaskan di kelas; tidak dibagikan kepada murid'],
        ['3', I.lapangan ? 'Lembar Kerja Murid (LKPD): lembar periksa gerak' : 'Lembar Kerja Murid (LKPD)', 'Murid', I.lapangan ? 'Diisi sesudah berlatih, pada langkah mengaplikasi setiap pertemuan' : 'Dikerjakan saat langkah mengaplikasi setiap pertemuan'],
        PRK ? ['4', kr('Rubrik dan Lembar Penilaian Karya', 'Rubrik dan Lembar Penilaian Praktik'), 'Guru', kr('Akhir TP, saat murid berkarya dan sesudah karya dikumpulkan', 'Akhir TP, saat murid mempraktikkan tugas gerak')] : ['4', 'Soal Asesmen Formatif Akhir TP', 'Murid', 'Akhir TP'],
        ['5', PRK ? kr('Pedoman Penskoran Karya', 'Pedoman Penskoran Praktik') : 'Kisi-kisi, Kunci Jawaban, dan Pedoman Penskoran', 'Guru', PRK ? 'Saat menilai' : 'Saat asesmen dan saat menilai'],
        ['6', 'Lembar Pengamatan Profil Lulusan', 'Guru', 'Selama kegiatan berlangsung'],
        ...(berbicara(u) ? [['6a', 'Rubrik dan Lembar Penilaian Berbicara', 'Guru', 'Saat murid berbicara di depan teman atau kelompok']] : []),
        ...(praktikA(m, u) ? [['6a', 'Rubrik dan Lembar Penilaian ' + praktikA(m, u).nama, 'Guru', 'Saat murid ' + kecilJudul(praktikA(m, u).nama) + ', bergiliran']] : []),
        ['7', 'Refleksi Pendidik', 'Guru', 'Sesudah pertemuan'],
        ['8', 'Media dan Alat', 'Guru', 'Disiapkan sebelum pertemuan'],
        ['9', 'Glosarium', 'Guru dan murid', 'Saat menjelaskan istilah baru'],
        ['10', 'Daftar Pustaka', 'Guru', 'Rujukan'],
        ['11', 'Rangkuman Materi untuk Murid', 'Murid', 'Dibagikan atau difotokopi sesudah pelajaran, untuk dibaca ulang di rumah']]
        .concat(hitungUlang(m, u) ? [['11', 'Lanjutan: Ingat Kembali', 'Murid', 'Dibagikan sehari sebelum pertemuan pertama; kuncinya di Lampiran 5']] : [])
        .concat(adaPengayaan(m, u) ? [['12', 'Lembar Pengayaan', 'Murid yang sudah tuntas', 'Sesudah asesmen formatif akhir TP; kuncinya di Lampiran 5']] : []), [6, 34, 20, 40]));
      out.push(subjudul('Lampiran 1. Rujukan Capaian Pembelajaran'));
      out.push(P([T('Elemen ' + cp.nama + ': ', { bold: true }), T(cp.cp, { size: 20 })]));
      out.push(P('Sumber: ' + (I.sumberCp || 'Keputusan Kepala BSKAP Nomor 046/H/KR/2025') + '.', { size: 18, italics: true }));
      out.push(subjudulBaru('Lampiran 2. Bahan Ajar untuk Guru (bahan menjelaskan, tidak dibagikan kepada murid)'));
      // 24 Des 2026 (pemilik: rapikan halaman yang hampir kosong): m.bahanRapat dan p.rapat merapatkan jarak hanya pada bagian yang sisanya beberapa baris.
      const bahanPadat = (m.bahanRapat || []).includes(String(u.bahan || u.tp));
      (m.bahanAjar[u.bahan || u.tp] || []).forEach(x => { if (typeof x === 'string') { out.push(P(x, bahanPadat ? { size: 21, rapat: true, after: 60 } : { size: 21, sedang: true, after: 60 })); return; }
        if (x.judul) out.push(P(x.judul, { bold: true, size: 21, before: 60, after: 30, keepNext: true, utuh: true }));
        out.push(tabel(x.kolom, x.baris.map(r => r.map((y, j) => /^\{\{gbr:/.test(y) ? selA(m, y, (x.lebar || [])[j] || 100 / r.length) : y)), x.lebar, undefined, x.utuh || 'kepala')); out.push(sela(320)); });
      out.push(subjudulBaru('Lampiran 3. Lembar Kerja Murid (LKPD)'));
      u.pertemuan.forEach((p, k) => {
        // Bahasa Indonesia (23 Des 2026): bila ada dua langkah Mengaplikasi, petunjuk LKPD memuat keduanya. Mapel lain tetap langkah pertama.
        const lkSemua = p.langkah.filter(l => !l.jp3 && l.t === 'Mengaplikasi' && !l.akhir).map(varian);
        const lk = BIN && lkSemua.length > 1 ? Object.assign({}, lkSemua[0], { r: [].concat(...lkSemua.map(l => l.r)) }) : lkSemua[0];
        out.push(k ? tebalBaru(p.lkpd, { after: 40 }) : P(p.lkpd, { bold: true, after: 40, keepNext: true }));
        out.push(info([[KEL.jenis === 'individu' || p.sendiri ? 'Nama' : KEL.jenis === 'pasangan' ? 'Nama pasangan' : 'Nama anggota kelompok', '........................................................................'], ['Tujuan', p.fokus]]));
        out.push(P(binA || ((KRY || p.petunjukLkpd) && I.fase === 'A') ? 'Petunjuk (dibacakan guru):' : 'Petunjuk:', { bold: true, after: 20, rapat: p.rapat }));
        // Petunjuk yang ditulis khusus untuk murid (bank/lkpd-muat.js, 25 Des 2026) menggantikan langkah guru.
        (p.petunjukLkpd ? p.petunjukLkpd : lk.r).filter(x => !/\{bagi\}/.test(x) && !(KKA && /^Guru /.test(x)) && !(BIN && /^(Murid (yang (belum|masih)|tidak menuliskan)|Hasil akhir|Buku ditutup|Guru (mengamati|mencatat|menilai|menjelaskan|mencontohkan|berkeliling|membahas|memeriksa)|Bila ada alat)/.test(x))).map(tanpaKunci).filter(Boolean).forEach((x, i) => out.push(P((i + 1) + '. ' + isi(x), { indent: { left: 360 }, after: p.rapat ? 40 : 20, rapat: p.rapat })));
        // Mapel lapangan (PJOK): lembar periksa gerak p.ceklis (murid memberi tanda ✓ sesudah mencoba), bukan baris tulisan.
        if (p.ceklis) {
          out.push(P('Berilah tanda centang (✓) sesudah kamu mencoba setiap gerakan:', { bold: true, after: 20 }));
          out.push(tabel(['No', 'Gerakan yang saya coba', 'Sudah bisa', 'Masih perlu berlatih'], p.ceklis.map((x, i) => [String(i + 1), x, '☐', '☐']), [7, 63, 13, 17]));
          out.push(P('Gerakan yang paling sulit bagiku: ..................................................................................', { before: 80, after: 40 }));
          out.push(P('Yang akan kulakukan supaya bisa: ..................................................................................', { after: 40 }));
        } else if (p.lembar) {
          // Bahasa Indonesia: lembar isian menurut kegiatan (tabel, baris menulis, garis tegak bersambung).
          cetakLembar(m, p.lembar, p.rapat, !!p.petunjukLkpd);
        } else {
          out.push(P('Hasil kerja:', { bold: true, after: 20 }));
          // Matematika Fase A: kotak kosong untuk menggambar dan menulis angka, bukan garis kalimat.
          if ((I.namaMapel === 'Matematika' && I.fase === 'A')) out.push(tabel(['Tempat menggambar dan menulis'], [['\n\n\n\n\n\n\n\n\n\n\n']], [100]));
          else for (let i = 0; i < 5; i++) out.push(P('..................................................................................................................................', { after: 40 }));
        }
      });
      if (tugas) {
        const tg = tugas.tugas;
        out.push(subjudulBaru('Lembar Tugas: ' + tg.bentuk));
        out.push(P(tg.petunjuk));
        tg.langkah.forEach((x, i) => out.push(P((i + 1) + '. ' + x, { indent: { left: 360 }, after: 20 })));
        out.push(tabel(tg.kolom, Array.from({ length: tg.baris }, () => tg.kolom.map(() => '\n\n')), tg.kolom.map((_, i) => i === 2 ? 40 : 20)));
      }
      if (PRK) {
        out.push((KRY ? subjudulBaru : subjudul)('Lampiran 4. Rubrik dan Lembar Penilaian ' + kr('Karya', 'Praktik') + ' Akhir TP ' + u.tp));
        out.push(tabel(['No', 'Aspek', 'Indikator yang diukur', 'Skor'], soal.map((s, i) => [String(i + 1), s.teks, u.indikator[s.ind - 1], '1–4']), [7, 28, 53, 12]));
        lembarPraktik('LEMBAR PENILAIAN ' + kr('KARYA', 'PRAKTIK') + ' TP ' + u.tp + ' · ' + I.namaMapel + ' Kelas ' + KLS, PRK.tugas, PRK.aspek, kktp).forEach(x => out.push(x));
        out.push(subjudulBaru('Lampiran 5. Pedoman Penskoran ' + kr('Karya', 'Praktik')));
        (MSK ? ['Guru mengamati murid saat berlatih dan tampil, lalu mencocokkannya dengan rubrik. Murid boleh tampil di tempat duduk atau bersama kelompok; skor tetap diberikan untuk setiap murid.',
          'Yang dinilai adalah pemahaman unsur musik, usaha, dan sikap murid, bukan merdu atau tidaknya suara bawaan dan bukan mahalnya alat musik.',
          'Murid yang sulit menulis boleh menjawab secara lisan atau dengan gerakan; guru mencatat jawabannya.',
          'Jumlah skor maksimal ' + maks + '. Nilai = jumlah skor ÷ ' + maks + ' × 100. Nilai minimal ' + kktp + ' sesuai KKTP TP ' + u.tp + ' (jumlah skor minimal ' + minimal + ').',
          'Murid yang belum tuntas berlatih lagi pada aspek yang skornya 1 atau 2, lalu dinilai ulang hanya pada aspek itu.',
          'Lembar pengamatan disimpan dalam map portofolio murid.']
          : KRY ? ['Guru mengamati murid saat berkarya, lalu mencocokkan lembar pengamatan dan karya murid dengan rubrik.',
          'Yang dinilai adalah pemahaman unsur rupa dan usaha murid berkarya, bukan bagus atau tidaknya gambar dan bukan mahalnya alat.',
          'Murid yang sulit menulis boleh menjelaskan karyanya secara lisan; guru mencatat jawabannya.',
          'Jumlah skor maksimal ' + maks + '. Nilai = jumlah skor ÷ ' + maks + ' × 100. Nilai minimal ' + kktp + ' sesuai KKTP TP ' + u.tp + ' (jumlah skor minimal ' + minimal + ').',
          'Murid yang belum tuntas memperbaiki atau melengkapi karyanya pada aspek yang skornya 1 atau 2, lalu dinilai ulang hanya pada aspek itu.',
          'Karya dan lembar pengamatan disimpan dalam map portofolio murid.'] : ['Murid mempraktikkan tugas gerak satu per satu atau bergiliran dalam kelompok kecil; guru mengamati dan langsung mengisi skor setiap aspek.',
          'Skor 4 bila gerakan sesuai semua ciri pada rubrik, 3 bila sebagian besar sesuai, 2 bila baru sebagian kecil sesuai, 1 bila belum sesuai dan masih perlu dibimbing.',
          'Murid boleh mencoba dua kali; yang dicatat adalah percobaan terbaik.',
          'Jumlah skor maksimal ' + maks + '. Nilai = jumlah skor ÷ ' + maks + ' × 100. Nilai minimal ' + kktp + ' sesuai KKTP TP ' + u.tp + ' (jumlah skor minimal ' + minimal + ').',
          'Murid yang belum tuntas berlatih lagi pada aspek yang skornya 1 atau 2, lalu dinilai ulang hanya pada aspek itu.'])
          .forEach((x, i) => out.push(P((i + 1) + '. ' + x, { indent: { left: 360, hanging: 360 }, after: 30, size: 21 })));
        if (adaPengayaan(m, u)) {
          out.push(P('Kunci Lembar Pengayaan (Lampiran 12, tidak dinilai):', { bold: true, size: 20 }));
          out.push(tabel(['No', 'Jawaban yang diharapkan'], m.rangkuman[u.topik].pengayaan.tantangan.map(([, k], i) => [String(i + 1), k]), [8, 92]));
        }
      } else {
      // 25 Des 2026: Lampiran 4 = lembar soal murid saja (difotokopi tanpa bahan guru); kisi-kisi dan bahan yang dibacakan guru pindah ke Lampiran 5.
      // Kepala lembar dirapatkan setinggi judul lampiran yang ditambahkan, supaya lembar satu halaman tidak menjadi dua.
      out.push(new D.Paragraph({ pageBreakBefore: true, keepNext: true, children: [T('Lampiran 4. Soal Asesmen Formatif Akhir TP', { bold: true, size: 22 })], spacing: { before: 0, after: 40 } }));
      out.push(P(id.sekolah, { bold: true, align: D.AlignmentType.CENTER, after: 0, diTabel: true, keepNext: true }));
      out.push(P('SOAL ASESMEN FORMATIF AKHIR TP ' + u.tp + ' · ' + I.namaMapel + ' Kelas\u00A0' + KLS, { bold: true, align: D.AlignmentType.CENTER, rapat: true, after: 20 }));
      // Satu TP Matematika sering terdiri atas beberapa bagian: nama bagian dicetak agar lembar tidak tertukar (disetujui pemilik 22 Des 2026).
      if (I.namaMapel === 'Matematika' || BIN) out.push(P('Bagian: ' + ikat(u.topik), { bold: true, align: D.AlignmentType.CENTER, rapat: true, after: 40 }));
      out.push(mtkC || KKA ? P('Nama: ..................................................     Nomor Absen: ..........     Nilai: ..........', { after: 40, rapat: true }) : info([['Nama', '........................................'], ['Nomor Absen', '..........'], ['Nilai', '..........']]));
      // Matematika Fase A (22 Des 2026): murid belum lancar membaca → petunjuk pendek, soal dibacakan guru.
      out.push(P((I.namaMapel === 'Matematika' || binA) && I.fase === 'A' ? 'Petunjuk: dengarkan guru membacakan soal, lalu kerjakan sendiri.' + tunjukPanduan(f0, 'Lampiran 5') : f0.simakan ? 'Petunjuk: simaklah teks "' + f0.simakan.judul + '" yang dibacakan guru dua kali, lalu kerjakan soal sendiri.' : 'Petunjuk: bacalah setiap soal dengan teliti, lalu kerjakan sendiri.' + tunjukPanduan(f0, 'Lampiran 5'), { italics: true, rapat: true, after: 40, size: 20 }));
      if (f0.bacaan) out.push(...bacaanMurid(f0.bacaan));
      let no = 0, bagF = 0;
      const kepF = t => out.push(P(['I', 'II', 'III', 'IV', 'V'][bagF++] + '. ' + t, { bold: true, keepNext: true, rapat: mtkC || KKA, after: mtkC || KKA ? 40 : undefined }));
      if (f.pg.length) kepF(binA ? 'Pilihan ganda: lingkarilah jawaban yang benar!' : dwi('Choose the correct answer!', 'Pilihan ganda: berilah tanda silang (X) pada jawaban yang benar!'));
      f.pg.forEach(q => { no++; out.push(...soalP(m, no, q[0], { after: 20, keepNext: true, rapat: mtkA || mtkC })); out.push(opsiPG(q[1], mtkA || mtkC, m)); });
      if (f.pgk.length) { kepF(dwi('Tick all the correct answers!', 'Pilihan ganda kompleks: berilah tanda centang (✓) pada SEMUA jawaban yang benar! Jawaban benar lebih dari satu.'));
        f.pgk.forEach(q => { no++; out.push(...soalP(m, no, q[0], { after: 20, keepNext: true, rapat: BIN || mtkC }));
          q[1].forEach((o, j) => out.push(P('☐  ' + 'ABC'[j] + '. ' + o, { size: BESAR, rapat: BIN || mtkC, indent: { left: GESER }, after: j < q[1].length - 1 ? 0 : 80, keepNext: j < q[1].length - 1 }))); }); }
      if (f.kategori.length) { kepF((I.namaMapel === 'Matematika' || binA) && I.fase === 'A' ? f.kategori[0][1][0] + ' atau ' + f.kategori[0][1][1] + ': berilah tanda centang (✓) pada kotak yang tepat!' : DWI ? 'Read and tick the correct column! (Pilihan ganda kompleks kategori: bacalah, lalu berilah tanda centang (✓) pada kolom yang tepat!)' : 'Pilihan ganda kompleks kategori: bacalah teks, lalu berilah tanda centang (✓) pada kolom yang tepat untuk setiap pernyataan!');
        f.kategori.forEach(q => { no++; out.push(...soalP(m, no, q[0], { after: 40, keepNext: true, rapat: mtkA || mtkC }));
          out.push(tabel(['No', 'Pernyataan', q[1][0], q[1][1]], q[2].map((x, j) => [String(j + 1), BESAR || String(x[0]).includes('{{gbr:') ? selA(m, x[0], 63) : x[0], '☐', '☐']), [7, 63, 15, 15], null, true)); out.push(mtkA || mtkC ? new D.Paragraph({ spacing: { after: 0, line: 160, lineRule: D.LineRuleType.EXACT }, children: [] }) : sela(480)); }); }
      if (f.isian.length) kepF(binA ? 'Isian: lengkapilah!' : dwi('Fill in the blanks!', 'Isian: lengkapilah titik-titik berikut!'));
      f.isian.forEach(q => { no++; out.push(...soalP(m, no, titikIsian(q[0], q[1]), { rapat: mtkA || mtkC })); });
      if (f.uraian.length) kepF(binA ? 'Tulislah jawabanmu!' : DWI ? 'Write your answer! (Uraian: tulislah jawabanmu!)' : 'Uraian: jawablah dengan jelas!');
      f.uraian.forEach(q => { no++; if (q[4]) { out.push(...soalP(m, no, q[0], { rapat: true, keepNext: true }), ...ruangJawab(q[4], 2)); return; } out.push(...soalP(m, no, q[0], { rapat: mtkA || mtkC, keepNext: rapi || mtkA })); out.push(P('..................................................................................................................................', { indent: { left: 360 }, keepNext: rapi, sedang: mtkC })); out.push(P('..................................................................................................................................', { indent: { left: 360 } })); });
      out.push(subjudulBaru('Lampiran 5. Kisi-kisi, Kunci Jawaban, dan Pedoman Penskoran'));
      out.push(P('Kisi-kisi:', { bold: true, after: 40, rapat: true, keepNext: true }));
      out.push(tabel(['No', 'Indikator', 'Bentuk', 'Skor'], soal.map((s, i) => [String(i + 1), u.indikator[s.ind - 1], s.bentuk, String(s.skor)]), [8, 60, 20, 12]));
      if (f0.simakan) out.push(...simakanGuru(f0.simakan));
      if (f0.panduan) out.push(...panduanGuru(f0));
      else if (binA && f0.caraBaca) out.push(P([T('Cara membacakan soal: ', { bold: true }), T(f0.caraBaca)], { size: 20, rapat: true, before: 80 }));
      out.push(P('Kunci jawaban:', { bold: true, before: 120, after: 40, rapat: true, keepNext: true }));
      out.push(tabel(['No', 'Kunci / jawaban yang diharapkan', 'Skor'], soal.map((s, i) => [String(i + 1), s.opsi ? s.kunci + '. ' + namaOpsi(s.opsi['ABCD'.indexOf(s.kunci)]) : s.kunci, String(s.skor)]), [8, 77, 15]));
      out.push(P((f.uraian.length ? 'Uraian: skor penuh bila jawaban lengkap dan benar; skor sebagian bila baru sebagian benar; 0 bila kosong atau salah. ' : '') + 'Skor maksimal ' + maks + '. Nilai = skor ÷ ' + maks + ' × 100.', { size: 20, before: 80 }));
      if (hitungUlang(m, u)) {
        out.push(P('Kunci Lembar Ingat Kembali (Lampiran 11 lanjutan, tidak dinilai):', { bold: true, size: 20, keepNext: true }));
        out.push(tabel(['No', 'Jawaban yang diharapkan'], hitungUlang(m, u).coba.map(([, k], i) => [String(i + 1), k]), [8, 92]));
      }
      if (adaPengayaan(m, u)) {
        out.push(P('Kunci Lembar Pengayaan (Lampiran 12, tidak dinilai):', { bold: true, size: 20 }));
        out.push(tabel(['No', 'Jawaban yang diharapkan'], m.rangkuman[u.topik].pengayaan.tantangan.map(([, k], i) => [String(i + 1), k]), [8, 92]));
      }
      }
      out.push(subjudulBaru('Lampiran 6. Lembar Pengamatan Dimensi Profil Lulusan'));
      // Deskripsi panjang (perkiraan baris per subdimensi): daftar murid sedikit lebih rapat supaya 28 murid tetap satu halaman di Word.
      const padat = m.dpl.reduce((a, d) => a + Math.max(...[d.berkembang, d.cakap, d.mahir].map(x => Math.ceil(String(x || '').length / 26))), 0) >= 13;
      const rubrik6 = m.dpl.map(d => [d.dimensi + ': ' + d.sub, d.berkembang, d.cakap, d.mahir]), lebar6 = padat ? [16, 28, 28, 28] : [19, 27, 27, 27];
      out.push(tabel(['Subdimensi', 'Berkembang', 'Cakap', 'Mahir'], rubrik6.map(b => b.map(x => [P(x, { size: 18, after: 0, diTabel: true })])), lebar6));
      const sandi = m.dpl.map((d, i) => 'S' + (i + 1) + ' = ' + d.sub).join('; ') + '. B = Berkembang, C = Cakap, M = Mahir.';
      const target = 'Target level: Cakap. Diamati saat langkah mengaplikasi dan merefleksi. Beri tanda ✓ pada level yang tampak.';
      if (padat) out.push(P(target + ' ' + sandi, { size: 18, rapat: true, before: 40, after: 40 }));
      else out.push(P(target, { size: 20, rapat: true, before: 60, after: 20 }), P(sandi, { size: 20, rapat: true, after: 60 }));
      const kolomAmat = ['No', 'Nama Murid'].concat(m.dpl.flatMap((d, i) => ['S' + (i + 1) + ' B', 'S' + (i + 1) + ' C', 'S' + (i + 1) + ' M'])), lebarAmat = [6, 40].concat(m.dpl.flatMap(() => [9, 9, 9]));
      // Kelas besar (25 Des 2026): bila daftar murid tidak muat di bawah rubrik tetapi muat utuh di satu halaman, daftar mulai di halaman baru
      // (bukan menyisakan 1–9 murid). Lebih dari satu halaman penuh (±49–60 murid): tetap mengalir, sisanya belasan murid.
      const muatBawah = muatLampiran6(rubrik6, lebar6, padat ? [target + ' ' + sandi] : [target, sandi], kolomAmat, lebarAmat, padat);
      const atas6 = 333 + 304 * barisTeks(sandi, LEBAR_ISI) + 60, pindah = n > muatBawah && n <= muatMurid(atas6, kolomAmat, lebarAmat, true);
      if (pindah) out.push(tebalBaru('Daftar Pengamatan Murid'), P(sandi, { size: 20, rapat: true, after: 60, keepNext: true }));
      out.push(tabel(kolomAmat, barisMurid(3 * m.dpl.length, pindah ? n > muatMurid(atas6, kolomAmat, lebarAmat) : padat), lebarAmat));
      if (berbicara(u)) out.push(...rubrikBicara(u, kktp));
      if (praktikA(m, u)) out.push(...rubrikA(praktikA(m, u), u, kktp));
      out.push(subjudul('Lampiran 7. Refleksi Pendidik'));
      ['Bagian kegiatan mana yang paling membantu murid memahami materi?', 'Murid mana yang belum mencapai tujuan, dan apa penyebabnya?', 'Apakah waktu setiap langkah cukup? Bagian mana yang perlu diubah?', 'Apa yang akan saya lakukan berbeda pada pertemuan berikutnya?']
        .forEach((x, i) => { out.push(P((i + 1) + '. ' + x, { after: 20, keepNext: true })); out.push(P('..................................................................................................................................')); });
      out.push(subjudul('Lampiran 8. Media dan Alat'));
      u.media.forEach(x => out.push(BL(PRK ? x : tunjukLampiran(x))));
      out.push(subjudul('Lampiran 9. Glosarium'));
      tabel.lega = true; out.push(tabel(['Istilah', 'Arti'], m.glosarium, [25, 75])); tabel.lega = false;
      out.push(subjudul('Lampiran 10. Daftar Pustaka')); const ekorPustaka = [];
      (m.pustaka || I.pustaka || ['Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi. Buku Siswa ' + (I.judulBuku || 'Ilmu Pengetahuan Alam dan Sosial') + ' untuk SD Kelas ' + KLS + '. Jakarta: Pusat Perbukuan.']).concat([
        I.pustakaCp || (I.sumberCp || 'Keputusan Kepala BSKAP Nomor 046/H/KR/2025') + ' tentang Capaian Pembelajaran.',
        'Keputusan Kepala BSKAP Nomor 058/H/KR/2025 tentang Dimensi, Subdimensi, dan Deskripsi Profil Lulusan.',
        'Panduan Pembelajaran dan Asesmen Edisi Revisi 2025.']).forEach((x, i, a) => (i >= a.length - 2 ? ekorPustaka : out).push(BL(x, { keepNext: i >= a.length - 6 }))); // daftar panjang: cukup 6 butir terakhir yang ikut pindah (bila semua diikat, lebih dari satu halaman dan ikatannya diabaikan)

      /* ---------- TANDA TANGAN ---------- */
      // Daftar Pustaka ikut pindah bersama tanda tangan supaya tanda tangan tidak sendirian di halaman (pemilik 21 Des 2026).
      // Dua butir terakhir dan tanda tangan berada dalam satu baris tabel tanpa garis yang tidak boleh terbelah: ikatan "ikut paragraf berikutnya" saja kadang diabaikan pencetak PDF (25 Des 2026).
      const L = c.lebar(), setengah = Math.round(L / 2);
      const blok = (atas, nama, nomor) => [P(atas[0], { align: D.AlignmentType.CENTER, diTabel: true, after: 0 }), P(atas[1], { align: D.AlignmentType.CENTER, diTabel: true, after: 900 }),
        P([T(nama, { bold: true, underline: {} })], { align: D.AlignmentType.CENTER, diTabel: true, after: 0 })].concat(nomor ? [P(label + '. ' + nomor, { align: D.AlignmentType.CENTER, diTabel: true })] : []);
      const ttd = new D.Table({ width: { size: L, type: D.WidthType.DXA }, borders: D.TableBorders.NONE, layout: D.TableLayoutType.FIXED, columnWidths: [setengah, setengah],
        rows: [new D.TableRow({ cantSplit: true, children: [
          new D.TableCell({ width: { size: setengah, type: D.WidthType.DXA }, children: blok(['Mengetahui,', 'Kepala Sekolah'], id.kepala, id.nipKepala) }),
          new D.TableCell({ width: { size: setengah, type: D.WidthType.DXA }, children: blok([id.tempat + ', ' + tanggalTtd, id.jabatanGuru], id.guru, id.nip) })] })] });
      const nol = { top: 0, bottom: 0, left: 0, right: 0, marginUnitType: D.WidthType.DXA };
      out.push(new D.Table({ width: { size: L, type: D.WidthType.DXA }, borders: D.TableBorders.NONE, layout: D.TableLayoutType.FIXED, columnWidths: [L], margins: nol,
        rows: [new D.TableRow({ cantSplit: true, children: [new D.TableCell({ width: { size: L, type: D.WidthType.DXA }, margins: nol, children: ekorPustaka.concat([P(''), ttd, new D.Paragraph({ spacing: { before: 0, after: 0, line: 20, lineRule: 'exact' }, children: [] })]) })] })] }));

      /* ---------- LAMPIRAN 11: RANGKUMAN MATERI (paling akhir, sesudah tanda tangan) ---------- */
      rangkumanMurid(m, u).forEach(x => out.push(x));
      pengayaanMurid(m, u).forEach(x => out.push(x));
    });

    /* ---------- SOAL SUMATIF AKHIR MATERI ---------- */
    const s = m.sumatif, ul = B.find(b => b.jenis === 'Ulangan' && b.materi === mBank);
    if (c.pisah) out.push({ __potong: { jenis: 'sumatif', no: m.no, judul: m.judul, materi: m.no, judulMateri: m.judul, tanggal: [ul ? hariTgl(ul.tanggal) : '-'] } });
    out.push(tebalBaru(id.sekolah, { align: D.AlignmentType.CENTER, after: 0 }));
    out.push(H(kr('TUGAS BERKARYA SUMATIF AKHIR MATERI ', 'SOAL SUMATIF AKHIR MATERI ') + m.no + ': ' + m.judul.toUpperCase().replace(/\(BAGIAN /, '(BAGIAN\u00a0'), 0));
    out.push(info([['Mata Pelajaran / Kelas', I.namaMapel + ' / ' + KLS], ['Hari, tanggal', ul ? hariTgl(ul.tanggal) : '................'], ['Nama', '........................................'], ['Nomor Absen', '..........'], ['Nilai', '..........']]));
    if (KRY) {   // m.sumatifKarya = { alat, langkah: [..], lembar: [{judul}|{kolom,baris,lebar}|{gambar}|{kotak,namaKotak}|{garis}|{baru}], tugas, aspek: [[nama, 4, 3, 2, 1], ..] }
      const sk = m.sumatifKarya, noTp = [...new Set(m.unit.map(x => x.tp))], kS = Math.round(noTp.reduce((a, no) => a + kktpTp(no), 0) / noTp.length);
      out.push(P([T('Alat dan bahan: ', { bold: true }), T(sk.alat)], { after: 40 }));
      out.push(P(I.fase === 'A' ? 'Petunjuk (dibacakan guru):' : 'Petunjuk:', { bold: true, after: 20, keepNext: true }));
      sk.langkah.forEach((x, i) => out.push(P((i + 1) + '. ' + x, { indent: { left: 360, hanging: 360 }, after: 20 })));
      cetakLembar(m, sk.lembar);
      out.push(new D.Paragraph({ pageBreakBefore: true, keepNext: true, children: [T('Rubrik dan Pedoman Penskoran Sumatif Akhir Materi ' + m.no, { bold: true, size: 24 })], spacing: { before: 0, after: 100 } }));
      lembarPraktik(kr('LEMBAR PENILAIAN KARYA') + ' SUMATIF MATERI ' + m.no + ' · TP ' + noTp.join(', ') + ' · ' + I.namaMapel + ' Kelas ' + KLS, sk.tugas, sk.aspek, kS).forEach(x => out.push(x));
      return;
    }
    out.push(P((I.namaMapel === 'Matematika' || binA) && I.fase === 'A' ? 'Petunjuk: berdoalah dahulu; dengarkan guru membacakan soal, lalu kerjakan sendiri.' + tunjukPanduan(s, 'lembar kunci') : 'Petunjuk: berdoalah sebelum mengerjakan; bacalah setiap soal dengan teliti.' + tunjukPanduan(s, 'lembar kunci'), { italics: true, size: 20 }));
    if (s.simakan && !binA) out.push(P('Soal nomor ' + s.simakan.nomor + ': simaklah teks "' + s.simakan.judul + '" yang dibacakan guru dua kali.', { italics: true, size: 20 }));
    if (s.bacaan) out.push(...bacaanMurid(s.bacaan));
    const butir = butirSumatif(s), ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI'];
    let bag = 0;
    // Fase A (ada menjodohkan, 10 butir): jarak dirapatkan supaya lembar soal muat satu halaman (21 Des 2026).
    const faseA = butir.some(b => b.bentuk === 'jodoh');
    const kepala = (k, t) => { if (butir.some(b => b.bentuk === k)) out.push(P(ROMAWI[bag++] + '. ' + t, { bold: true, keepNext: true })); };
    kepala('pg', binA ? 'Pilihan ganda: lingkarilah jawaban yang benar!' : dwi('Choose the correct answer!', 'Pilihan ganda: berilah tanda silang (X) pada jawaban yang benar!'));
    butir.filter(b => b.bentuk === 'pg').forEach(b => { out.push(...soalP(m, b.no, b.teks, { after: 20, keepNext: true, rapat: binA || KKA })); out.push(opsiPG(b.opsi, faseA, m)); });
    kepala('pgk', dwi('Tick all the correct answers!', 'Pilihan ganda kompleks: berilah tanda centang (✓) pada SEMUA jawaban yang benar! Jawaban benar lebih dari satu.'));
    butir.filter(b => b.bentuk === 'pgk').forEach(b => { out.push(...soalP(m, b.no, b.teks, { after: 20, keepNext: true, rapat: KKA }));
      b.opsi.forEach((o, j) => out.push(P('☐  ' + 'ABC'[j] + '. ' + o, { size: BESAR, rapat: KKA, indent: { left: GESER }, after: j < b.opsi.length - 1 ? 0 : 80, keepNext: j < b.opsi.length - 1 }))); });
    // Bahasa Jawa kelas 1–2: bagian II dan III bersama di halaman kedua, bukan masing-masing satu halaman pendek (25 Des 2026).
    if (binA && butir.some(b => b.bentuk === 'kategori') && butir.some(b => b.bentuk === 'jodoh')) out.push(new D.Paragraph({ pageBreakBefore: true, spacing: { before: 0, after: 0 }, children: [T('Nama: ........................................', { size: 20 })] }));
    kepala('kategori', DWI ? 'Read and tick the correct column! (Pilihan ganda kompleks kategori: bacalah, lalu berilah tanda centang (✓) pada kolom yang tepat!)' : 'Pilihan ganda kompleks kategori: bacalah teks, lalu berilah tanda centang (✓) pada kolom yang tepat untuk setiap pernyataan!');
    butir.filter(b => b.bentuk === 'kategori').forEach(b => {
      out.push(...soalP(m, b.no, b.teks, { after: 40, keepNext: true, rapat: KKA }));
      if (!DWI) out.push(P('Tentukan ' + b.label[0] + ' atau ' + b.label[1] + ' untuk setiap pernyataan berikut!', { size: BESAR, indent: { left: 360 }, keepNext: true }));
      out.push(tabel(['No', 'Pernyataan', b.label[0], b.label[1]], b.pernyataan.map((x, j) => [String(j + 1), BESAR || String(x[0]).includes('{{gbr:') ? selA(m, x[0], 63) : x[0], '☐', '☐']), [7, 63, 15, 15], null, true));
      out.push(sela(480));
    });
    if (binA && !butir.some(b => b.bentuk === 'kategori') && butir.some(b => b.bentuk === 'jodoh')) out.push(new D.Paragraph({ pageBreakBefore: true, spacing: { before: 0, after: 0 }, children: [T('Nama: ........................................', { size: 20 })] }));
    kepala('jodoh', binA ? 'Menjodohkan: tulislah huruf jawaban yang cocok di dalam kurung!' : 'Menjodohkan: pasangkan pernyataan di kiri dengan jawaban yang tepat di kanan! Tulislah huruf jawabannya di dalam kurung.');
    { const jb = butir.filter(b => b.bentuk === 'jodoh');
      if (jb.length) { const kanan = jb.slice().sort((a, b) => a.kunci.localeCompare(b.kunci));
        out.push(tabel(['No', binA ? 'Gambar atau kata' : 'Pernyataan', 'Jawaban', 'Pilihan jawaban'], jb.map((b, j) => [String(b.no), binA ? selA(m, b.teks, 46) : b.teks, '(  ....  )', binA ? selA(m, kanan[j].kunci + '. ' + kanan[j].jawab, 34) : kanan[j].kunci + '. ' + kanan[j].jawab]), [7, 46, 13, 34]));
        out.push(faseA ? new D.Paragraph({ spacing: { after: 0, line: 160, lineRule: D.LineRuleType.EXACT }, children: [] }) : sela(480)); } }
    kepala('isian', binA ? 'Isian: lengkapilah!' : dwi('Fill in the blanks!', 'Isian: lengkapilah titik-titik berikut!'));
    butir.filter(b => b.bentuk === 'isian').forEach(b => out.push(...soalP(m, b.no, titikIsian(b.teks, b.kunci))));
    kepala('uraian', binA ? 'Tulislah jawabanmu!' : DWI ? 'Write your answer! (Uraian: tulislah jawabanmu!)' : 'Uraian: jawablah dengan jelas!');
    // Fase A: 1 uraian, 2 baris jawaban, supaya lembar soal 10 butir muat satu halaman; soal uraian dan baris jawabannya tidak dipisah halaman (21 Des 2026).
    butir.filter(b => b.bentuk === 'uraian').forEach(b => { const n = faseA ? 2 : 3; out.push(...soalP(m, b.no, b.teks, { keepNext: true })); if (b.ruang) { out.push(...ruangJawab(b.ruang, n)); return; }
      for (let r = 0; r < n; r++) out.push(P('..................................................................................................................................', { indent: { left: 360 }, keepNext: r < n - 1 })); });
    // Pindah halaman lewat judul kunci (bukan paragraf pemisah sendiri) supaya tidak muncul halaman kosong bila lembar soal pas satu halaman.
    out.push(new D.Paragraph({ pageBreakBefore: true, keepNext: true, children: [T('Kunci Jawaban dan Pedoman Penskoran Sumatif Akhir Materi ' + m.no, { bold: true, size: 24 })], spacing: { before: 0, after: 100 } }));
    if (s.simakan) out.push(...simakanGuru(s.simakan));
    if (s.panduan) out.push(...panduanGuru(s, true));
      else if (binA && s.caraBaca) out.push(P([T('Cara membacakan soal: ', { bold: true }), T(s.caraBaca)], { size: 20 }));
    const maksS = butir.reduce((a, b) => a + b.skor, 0);
    const kunciTeks = b => b.bentuk === 'pg' ? b.kunci + '. ' + namaOpsi(b.opsi['ABCD'.indexOf(b.kunci)])
      : b.bentuk === 'pgk' ? b.kunci.map(k => k + '. ' + String(b.opsi['ABC'.indexOf(k)]).replace(/\.$/, '')).join('; ')
      : b.bentuk === 'kategori' ? b.pernyataan.map((x, j) => (j + 1) + ') ' + x[1]).join('   ')
      : b.bentuk === 'jodoh' ? b.kunci + '. ' + b.jawab : b.kunci;
    out.push(tabel(['No', 'Bentuk', 'Kunci / jawaban yang diharapkan', 'Skor'],
      butir.map(b => [String(b.no), { pg: 'PG', pgk: 'PG kompleks', kategori: 'Kategori', jodoh: 'Menjodohkan', isian: 'Isian', uraian: 'Uraian' }[b.bentuk], kunciTeks(b), String(b.skor)]), [6, 16, 66, 12]));
    // Hanya menyebut bentuk soal yang ada di lembar itu (25 Des 2026).
    const caraSkor = [['pgk', 'PG kompleks skor 2 bila semua jawaban benar dipilih tanpa pilihan salah, skor 1 bila sebagian jawaban benar dipilih tanpa pilihan salah, selain itu 0.'],
      ['kategori', 'Kategori skor 1 untuk setiap pernyataan yang tepat.']].filter(([k]) => butir.some(b => b.bentuk === k)).map(x => x[1]);
    if (caraSkor.length) out.push(P('Penskoran: ' + caraSkor.join(' ').replace(/^K/, 'k'), { size: 22, before: 80, rapat: true, after: 60 }));
    const asalRapor = s.tp ? [s.tp] : [...new Set(m.unit.map(x => x.tp))], kktpS = Math.round(asalRapor.reduce((a, no) => a + kktpTp(no), 0) / asalRapor.length);
    out.push(P('Skor maksimal ' + maksS + '. Nilai = skor ÷ ' + maksS + ' × 100. Kriteria ketuntasan: nilai minimal ' + kktpS + ' sesuai KKTP TP e-Rapor (skor minimal ' + Math.ceil(kktpS / 100 * maksS) + ').', { bold: true, rapat: true, before: caraSkor.length ? 0 : 80, after: 80 }));
    // Bahasa Indonesia per bab: satu lembar sumatif menilai beberapa TP; nilai setiap TP dihitung dari nomor soalnya sendiri.
    if (s.petaTp) {
      out.push(P('Nilai setiap TP (untuk diisikan ke e-Rapor):', { bold: true, keepNext: true, after: 40, rapat: true }));
      out.push(tabel(['TP', 'TP e-Rapor yang dinilai', 'Nomor soal', 'Skor maksimal', 'Skor minimal tuntas'], Object.keys(s.petaTp).map(no => {
        const mx = s.petaTp[no].reduce((a, x) => a + butir[x - 1].skor, 0), un = m.unit.find(x => x.tp === no);
        return [no, (un && un.tpRapor) || '', s.petaTp[no].join(', '), String(mx), String(Math.ceil(kktpTp(no) / 100 * mx)) + ' (KKTP ' + kktpTp(no) + ')'];
      }), DWI || KKA ? [9, 45, 16, 13, 17] : [6, 48, 16, 13, 17], null, 'sambung')); // kalimat "Nilai TP = …" tidak sendirian di halaman baru
      out.push(P('Nilai TP = skor pada nomor soal TP itu ÷ skor maksimal TP × 100. ' + (DWI || KKA ? 'Bila beberapa TP bergabung dalam satu TP e-Rapor, nilainya dirata-rata.' : (m.catatanNilai || 'Nilai TP yang dipelajari lagi di bab lain diolah bersama nilai bab itu.')) + (BIN && m.praktik ? ' Untuk TP ' + Object.keys(m.praktik).join(', ') + ', nilai tertulis ini dirata-rata dengan nilai praktik (Lampiran 6a).' : ''), { size: 20, before: 30, after: 0, rapat: true }));
    }
    if (m.tka) latihanTka(m);
    // PJOK: sumatif praktik (TP 4.x) dinilai terpisah dengan rubrik unjuk kerja; nilai teori dan praktik masuk e-Rapor sendiri-sendiri.
    if (m.sumatifPraktik) {
      const sp = m.sumatifPraktik, kp = kktpTp(sp.tp);
      out.push(new D.Paragraph({ pageBreakBefore: true, keepNext: true, children: [T('Sumatif Praktik Akhir Materi ' + m.no + ' (TP ' + sp.tp + '): Rubrik Penilaian', { bold: true, size: 24 })], spacing: { before: 0, after: 100 } }));
      out.push(P('Nilai tes tertulis di atas menjadi nilai TP ' + s.tp + ' (teori); nilai praktik ini menjadi nilai TP ' + sp.tp + ' (praktik). Keduanya diolah sendiri di e-Rapor.', { size: 20, italics: true }));
      lembarPraktik('LEMBAR PENILAIAN SUMATIF PRAKTIK MATERI ' + m.no + ' · TP ' + sp.tp + ' · ' + I.namaMapel + ' Kelas ' + KLS, sp.tugas, sp.aspek, kp, true).forEach(x => out.push(x));
    }
  });
  return { anak: out, jumlah: nomorRPP, kelompok: KEL, sebaran: SB };
};
module.exports.CAKUPAN_TKA = CAKUPAN_TKA;
module.exports.aturKelompok = aturKelompok;
module.exports.SOAL_FASE = SOAL_FASE;
module.exports.butirSumatif = butirSumatif;
module.exports.RUBRIK_BICARA = RUBRIK_BICARA;
module.exports.ringkasBentuk = ringkasBentuk;
module.exports.tanpaKunci = tanpaKunci;
module.exports.kecilJudul = kecilJudul;
module.exports.muatLampiran6 = muatLampiran6;
module.exports.tunjukLampiran = tunjukLampiran;
module.exports.ikat = ikat;

});
def("kartu", function (module) {
/** Lembar Kartu Siap Gunting (pemilik 22 Des 2026: "Lembar kartu dulu"). Satu berkas per semester: daftar kartu, lalu lembar kartu.
 *  Data dari bank isi.kartu[semester] = { aset, lembar: [{ judul, dipakai: [teks], cetak, catatan, ... }] }. Isi lembar salah satu dari:
 *  - kolom, tinggi (cm), ukuran (pt), isi: [kartu]; kartu = teks | { g: berkas, t: teks, u: pt, baris: perkiraan baris teks } | { warna: 'RRGGBB', t }  → kisi bergaris putus
 *  - pasang: true → setiap dua sel satu kartu (puluhan 4|0, domino); garis tengah tidak digunting
 *  - bagian: [{ kolom, tinggi, ukuran, isi, pasang }, ...] → beberapa kisi dalam satu lembar
 *  - kunci: teks jawaban kartu → tabel 'Kunci Kartu untuk Guru' di halaman akhir
 *  - penuh: berkas, lebar, tinggiCm → satu gambar; garis tepi bangun = garis gunting */
module.exports = (D, { T, P, H, tabel, kop, LEBAR }) => (K, smt, murid, kel) => {
  const CM = 567, PX = 37.795, garis = (style, color) => ({ style, size: 6, color });
  const PUTUS = garis(D.BorderStyle.DASHED, '7F7F7F'), UTUH = garis(D.BorderStyle.SINGLE, '404040'), TANPA = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, TIPIS = garis(D.BorderStyle.DOTTED, 'BFBFBF');
  const ganti = t => String(t).replace(/\{kel\}/g, kel);
  // cetak: teks, atau { murid: n } = satu lembar cukup untuk n murid → jumlah lembar dihitung dari jumlah murid pesanan.
  const cetak = l => typeof l.cetak === 'string' ? ganti(l.cetak) : Math.ceil(murid / l.cetak.murid) + (l.cetak.halaman ? ' set (satu set ' + l.cetak.halaman + ' halaman,' : ' lembar (satu lembar') + ' untuk ' + l.cetak.murid + ' murid)';
  const foto = (berkas, lebar, tinggi) => {
    const a = K.aset[berkas], s = Math.min(lebar * PX / a.lebar, tinggi * PX / a.tinggi);
    return new D.ImageRun({ type: 'jpg', data: a.data, transformation: { width: Math.round(a.lebar * s), height: Math.round(a.tinggi * s) } });
  };
  const par = anak => new D.Paragraph({ children: [].concat(anak).flat(), alignment: D.AlignmentType.CENTER, spacing: { before: 0, after: 0 } });
  const kisi = b => {
    const w = Math.floor(LEBAR / b.kolom), wCm = w / CM, ukuran = (b.ukuran || 40) * 2, rows = [];
    for (let i = 0; i < b.isi.length; i += b.kolom) {
      const sel = b.isi.slice(i, i + b.kolom); while (sel.length < b.kolom) sel.push(null);
      rows.push(new D.TableRow({ cantSplit: true, height: { value: Math.round(b.tinggi * CM), rule: D.HeightRule.EXACT }, children: sel.map((k, c) => {
        const o = k === null ? null : typeof k === 'object' ? k : { t: k }, anak = [], garisSel = b.utuh ? UTUH : PUTUS;
        const br = { top: garisSel, bottom: garisSel, left: garisSel, right: garisSel };
        if (b.pasang) br[c % 2 ? 'left' : 'right'] = b.tengah ? TIPIS : TANPA;
        if (!o) ['top', 'bottom', 'left', 'right'].forEach(s => { delete br[s]; br[s] = TANPA; });
        else {
          const teks = o.t == null || o.t === '' ? [] : String(o.t).split('\n'), u = (o.u ? o.u * 2 : o.g ? 28 : ukuran);
          if (o.g) anak.push(par(foto(o.g, wCm - .5, b.tinggi - .4 - (o.baris || teks.length) * u / 2 * .045)));
          // Angka 6 dan 9 yang berdiri sendiri diberi garis bawah supaya tidak terbaca terbalik.
          teks.forEach((t, n) => anak.push(par(T(ganti(t), { bold: !o.tipis, size: n && o.u2 ? o.u2 * 2 : u, underline: /^[69]$/.test(t) && !b.pasang && !b.utuh ? {} : undefined }))));
          if (!anak.length) anak.push(par(T('')));
        }
        return new D.TableCell({ width: { size: w, type: D.WidthType.DXA }, borders: br, verticalAlign: D.VerticalAlign.CENTER,
          shading: o && o.warna ? { fill: o.warna, type: D.ShadingType.CLEAR, color: 'auto' } : undefined,
          margins: { left: 60, right: 60, top: 0, bottom: 0 }, children: anak.length ? anak : [par(T(''))] });
      }) }));
    }
    return new D.Table({ width: { size: w * b.kolom, type: D.WidthType.DXA }, columnWidths: Array(b.kolom).fill(w), layout: D.TableLayoutType.FIXED, rows });
  };
  const petunjuk = ['Cetak dengan ukuran asli (100%), sebaiknya di kertas tebal. Lembar bergambar lebih baik dicetak berwarna.',
    'Gunting pada garis putus-putus. Untuk potongan bangun, gunting pada garis tepinya.',
    'Simpan setiap jenis kartu di amplop atau plastik sendiri. Kartu yang sama dipakai lagi pada pertemuan lain.',
    'Garis di bawah angka 6 dan 9 menunjukkan bagian bawah kartu.'];
  const out = [...kop('LEMBAR KARTU SIAP GUNTING', String(smt)), H('Daftar Kartu', 2),
    tabel(['No', 'Nama kartu', 'Dipakai pada RPP', 'Banyak cetakan'], K.lembar.map((l, i) => [String(i + 1), l.judul, l.dipakai.join('\n'), cetak(l)]), [6, 27, 45, 22]),
    H('Petunjuk', 2), ...petunjuk.map((t, i) => P((i + 1) + '. ' + t, { indent: { left: 360, hanging: 360 }, after: 40, size: 20 }))];
  K.lembar.forEach((l, i) => {
    out.push(new D.Paragraph({ pageBreakBefore: true, keepNext: true, spacing: { after: 40 }, children: [T('Lembar ' + (i + 1) + '. ' + l.judul, { bold: true, size: 24 })].flat() }));
    out.push(P('Cetak: ' + cetak(l) + (l.catatan ? '. ' + ganti(l.catatan) : ''), { size: 18, after: 100, keepNext: true }));
    if (l.penuh) out.push(par(foto(l.penuh, l.lebar, l.tinggiCm)));
    else (l.bagian || [l]).forEach((b, n) => { if (n) out.push(P('', { size: 8, after: 60 })); out.push(kisi(b)); });
  });
  // Kunci kartu untuk guru (lembar yang mempunyai kunci).
  const kunci = K.lembar.map((l, i) => [String(i + 1), l.judul, l.kunci]).filter(x => x[2]);
  if (kunci.length) out.push(new D.Paragraph({ pageBreakBefore: true, keepNext: true, spacing: { after: 40 }, children: [T('Kunci Kartu untuk Guru', { bold: true, size: 24 })].flat() }),
    P('Nomor mengikuti nomor lembar kartu. Halaman ini tidak dibagikan kepada murid.', { size: 18, after: 100, keepNext: true }), tabel(['No', 'Nama kartu', 'Kunci'], kunci, [6, 24, 70]));
  return out;
};

});
def("kaki", function (module) {
// Isi kaki halaman semua dokumen: kiri = nama guru dan sekolah pemesan, kanan = nama dokumen dan nomor halaman
// (pemilik 25 Des 2026: nama pemesan tercetak kecil di setiap halaman supaya berkas tidak enak dipakai orang lain).
// Harus tetap SATU baris supaya tata letak halaman tidak bergeser: nama sekolah, lalu nama guru, dipendekkan bila tidak muat.
const PT = 8; // ukuran huruf
/** Perkiraan lebar teks Arial 8pt dalam twip (dibulatkan ke atas). */
const lebar = t => [...String(t)].reduce((a, c) => a + (/[A-ZÀ-Þ@%–—MWmw&]/.test(c) ? .78 : /[ .,;:'’ijlI|()\-ft]/.test(c) ? .36 : .57), 0) * PT * 20;
const pendek = (t, batas) => { t = String(t || '').trim(); if (lebar(t) <= batas) return t; while (t && lebar(t + '…') > batas) t = t.slice(0, -1); return t.trim().replace(/[\s,.–-]+$/, '') + '…'; };
/** Teks kiri yang pasti muat di samping teks kanan. ruang = lebar isi halaman (twip). */
function teksKiri(id, kanan, ruang) {
  const sisa = ruang - lebar(kanan + ' 000') - 300, guru = pendek(id.guru, sisa * .6);
  return guru + ' – ' + pendek(id.sekolah, sisa - lebar(guru + ' – '));
}
/** Isi paragraf kaki: [teks kiri + tab + teks kanan, nomor halaman]. Paragrafnya memakai tab kanan di `ruang`. */
function isi(D, id, kaki, ruang) {
  const kanan = (kaki ? kaki + ', ' : '') + 'Halaman ', gaya = { font: 'Arial', size: PT * 2, color: '555555' };
  return [new D.TextRun(Object.assign({ children: [teksKiri(id, kanan, ruang), new D.Tab(), kanan] }, gaya)), new D.TextRun(Object.assign({ children: [D.PageNumber.CURRENT] }, gaya))];
}
/** Gaya paragraf kaki: tanpa ini angka nomor halaman tampil lebih besar daripada tulisannya di PDF. */
const GAYA = { id: 'Kaki', name: 'Kaki', basedOn: 'Normal', run: { font: 'Arial', size: PT * 2, color: '555555' } };
module.exports = { GAYA, isi, teksKiri, lebar };

});
def("paket", function (module) {
// PEMBUAT PAKET SIAP CETAK (inti, tanpa AI): 6 berkas Word untuk SATU mapel dari pesanan + bank isi + kalender.
// Dipakai di Node (uji) dan di peramban (halaman Admin). Keluaran: [{ nama, base64 }].
module.exports = function (D, M, buatRPP) {
// Pecahan bersusun (Matematika, pemilik 22 Des 2026: "penulisan pecahan gunakan per bukan garis miring"):
// di bank ditulis [[3/4]] atau [[2 1/4]] (pecahan campuran); di Word menjadi pembilang di atas garis, penyebut di bawah.
// T() lalu mengembalikan beberapa potong, jadi Paragraph meratakan anak-anaknya.
const D0 = D;
// Paragraf berisi pecahan bersusun (D.Math): jarak baris "paling sedikit" supaya baris ikut meninggi dan pecahan tidak terpotong/bertumpuk
// (jarak baris kelipatan < 1,5 membuat pecahan terpotong di LibreOffice; dilihat 22 Des 2026).
const rapikan = o => { const anak = o.children.flat(3); if (!anak.some(c => c instanceof D0.Math)) return Object.assign({}, o, { children: anak });
  const sp = Object.assign({}, o.spacing); if (!(sp.line >= 360 && (!sp.lineRule || sp.lineRule === 'auto'))) { sp.line = 300; sp.lineRule = D0.LineRuleType.AT_LEAST; }
  return Object.assign({}, o, { children: anak, spacing: sp }); };
D = Object.assign(Object.create(D0), { Paragraph: class extends D0.Paragraph { constructor(o) { super(o && Array.isArray(o.children) ? rapikan(o) : o); } },
  // Jarak tulisan dari garis tabel (24 Des 2026, dilihat di Microsoft Word asli: tanpa ini tulisan menempel ke garis kiri dan kanan). 108 = 0,19 cm, bawaan Word.
  Table: class extends D0.Table { constructor(o) { super(Object.assign({ margins: { left: 108, right: 108, top: 0, bottom: 0 } }, o)); } } });
return async function buatMapel(PS, I, bankRPP, K) {
K = M.kalenderKelas(K, I.kelas); // jendela semester bisa berbeda per kelas (kelas VI semester 2 lebih pendek)
const hasilBerkas = [];
const id = PS.identitas, HARI = M.HARI;
const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const tgl = d => d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear();
const tglP = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
const hariTgl = d => HARI[d.getDay()] + ', ' + tglP(d);
const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];

/* ---------- hitung (satu sumber) ---------- */
const cek = M.periksaJadwal(PS.jadwal, I.jpPerMinggu, PS.hariSekolah);
const s2 = M.susun(K.jendela[2], PS.jadwal, K.libur, I.materi);
// Semester 1: materi lengkap (I.materi1, bila bank semester 1 sudah ditulis) atau ringkasan TP + jumlah pertemuan (I.semester1).
const smt1Materi = I.materi1 || I.semester1.map(m => ({ judul: m.materi, tpRapor: m.tpRapor, gabung: m.gabung, padu: m.padu, gabungBilaKurang: m.gabungBilaKurang, tp: m.tp.map(([no, n]) => ({ no, pertemuan: n })) }));
const s1 = M.susun(K.jendela[1], PS.jadwal, K.libur, smt1Materi);
const B = s2.baris;
s1.hitung = s1.baris; s2.hitung = s2.baris;
if (I.cadanganTerpisah) M.paskanJp([s1, s2], I.jpPerTahun); // Matematika: jumlah JP setahun tepat = aturan
const jpOf = arr => arr.reduce((a, b) => a + b.jp, 0);
// Baris belajar satu TP. Pertemuan PJOK gabung (teori + praktik satu hari): TP teori dapat JP ke-1, TP praktik sisanya.
const barisTp = (baris, t) => baris.filter(b => b.jenis === 'Belajar' && (b.tp === t || b.tpGabung === t))
  .map(b => b.tpGabung ? { tanggal: b.tanggal, jp: b.tp === t ? 1 : b.jp - 1 } : b);
const kodeTp = b => b.tpGabung ? b.tp.no + ' dan ' + b.tpGabung.no : b.tp.no;
// Semester yang dibeli (pemilik 20 Des 2026, 1A): Jadwal, ATP, Prota utuh setahun; Promes, RPP, Jurnal, Program Evaluasi hanya semester dibeli.
const SMT = (PS.semester && PS.semester.length ? PS.semester : [1, 2]).map(Number).filter(x => x === 1 || x === 2).sort();
const dibeli = smt => SMT.includes(smt);
const teksSmt = SMT.join(' dan ');

/* ---------- pembantu docx ---------- */
const F = 'Arial';
// KETIK (RPP, pemilik 20 Des 2026): seperti ketikan di laptop — Arial minimal 11, spasi 1,5, tabel spasi 1,
// butir "a)" / "1." bertakuk gantung supaya baris lanjutan sejajar dengan teksnya.
let KETIK = false;
const PECAHAN = /(\[\[(?:\d+ )?\d+\/\d+\]\])/;
const T = (t, o = {}) => {
  const r = Object.assign({ text: String(t), font: F }, o); r.size = KETIK ? Math.max(o.size || 22, 22) : (o.size || 22);
  if (!PECAHAN.test(r.text)) return new D.TextRun(r);
  return r.text.split(PECAHAN).filter(Boolean).map(s => {
    const m = /^\[\[(?:(\d+) )?(\d+)\/(\d+)\]\]$/.exec(s);
    if (!m) return new D.TextRun(Object.assign({}, r, { text: s }));
    const run = x => new D.MathRun(x);
    return new D.Math({ children: (m[1] ? [run(m[1])] : []).concat(new D.MathFraction({ numerator: [run(m[2])], denominator: [run(m[3])] })) });
  });
};
const BUTIR = /^\s*(\d+\.|[a-z]\))\s/;
const P = (t, o = {}) => {
  let after = o.after == null ? 80 : o.after, indent = o.indent;
  const sp = { after }; if (o.before != null) sp.before = o.before;
  if (KETIK) {
    sp.line = o.diTabel ? 240 : 360; sp.lineRule = D.LineRuleType.AUTO;
    if (!o.diTabel) {
      sp.after = o.rapat ? after : Math.max(after, o.sedang ? 60 : 120); if (o.rapat) sp.line = 288; if (o.sedang) sp.line = 336; if (o.padat) { sp.line = 302; sp.after = Math.min(after, 30); }
      if (typeof t === 'string' && BUTIR.test(t)) indent = { left: Math.max((indent && indent.left) || 0, 360) + 360, hanging: 360 };
    }
  }
  return new D.Paragraph({ children: Array.isArray(t) ? t : [T(t, o)], alignment: o.align, style: o.tab ? 'Kaki' : undefined, tabStops: o.tab ? [{ type: D.TabStopType.RIGHT, position: o.tab }] : undefined, spacing: sp, indent, keepNext: o.keepNext, keepLines: o.utuh });
};
const H = (t, lv = 1, atas = 200) => new D.Paragraph({ keepNext: true, children: [T(t, { bold: true, size: lv === 0 ? 28 : lv === 1 ? 24 : 22 })], alignment: lv === 0 ? D.AlignmentType.CENTER : undefined, spacing: { before: lv === 0 ? 0 : atas, after: lv === 2 ? 60 : 100 } });
const BL = (t, o = {}) => new D.Paragraph({ children: [T(t)], bullet: { level: 0 }, keepNext: o.keepNext, spacing: KETIK ? { after: o.rapat ? 60 : 120, line: o.rapat ? 288 : 360, lineRule: D.LineRuleType.AUTO } : { after: 40 } });
const BR = () => new D.Paragraph({ children: [new D.PageBreak()] });
let LEBAR = 9800;
const sel = (t, o = {}) => new D.TableCell({
  children: (Array.isArray(t) ? t : String(t).split('\n')).map(x => x instanceof D.Paragraph ? x : P(x, { bold: o.bold, size: o.size || 20, after: 20, align: o.align, keepNext: o.lanjut, diTabel: true })),
  shading: o.isi ? { fill: o.isi, type: D.ShadingType.CLEAR, color: 'auto' } : undefined,
  width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined, verticalAlign: o.atas ? D.VerticalAlign.TOP : D.VerticalAlign.CENTER,
  margins: o.lembar ? { left: 108, right: 108, top: 40, bottom: 40 } : o.rapat ? { left: 15, right: 15, top: 0, bottom: 0 } : o.renggang ? { left: 108, right: 108, top: 30, bottom: 30 } : undefined
});
// utuh = true: semua baris menempel (tabel kecil Benar/Salah tidak terpotong halaman); 'sambung' = menempel juga ke paragraf sesudahnya. 'akhir' = hanya baris terakhir menempel ke paragraf sesudahnya.
const tabel = (kolom, isi, lebar, warna, utuh) => {
  // RPP: sedikit jarak di atas dan bawah tulisan, hanya bila tabel.lega dinyalakan (bagian A–D, kunci, glosarium). Lembar soal, LKPD, kisi-kisi, dan daftar murid tetap rapat supaya tidak bertambah halaman.
  const renggang = tabel.longgar || (KETIK && tabel.lega && isi.length <= 12); // longgar: Program Evaluasi (pemilik 24 Des 2026)
  // Kolom pendek (nomor, skor, kotak centang) rata tengah.
  const tengah = kolom.map(k => /^(No|Skor|Benar|Salah|Setuju|Tidak Setuju|Ya|Tidak|Sesuai|Tidak Sesuai)$/i.test(String(k).trim()) ? D.AlignmentType.CENTER : undefined);
  const pr = lebar || kolom.map(() => 1), tot = pr.reduce((a, b) => a + b, 0), w = pr.map(x => Math.round(x / tot * LEBAR));
  return new D.Table({
    width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED,
    // Semua judul kolom kosong (tabel gambar) = tanpa baris judul.
    rows: (kolom.some(k => String(k).trim()) ? [new D.TableRow({ tableHeader: true, children: kolom.map((k, i) => sel(k, { bold: true, renggang, isi: 'E7EEF7', w: w[i], align: D.AlignmentType.CENTER, lanjut: utuh && utuh !== 'akhir' ? true : undefined })) })] : [])
      .concat(isi.map((r, ri) => new D.TableRow({ cantSplit: true, height: tabel.lembar && tabel.lembar[ri] ? { value: tabel.lembar[ri], rule: D.HeightRule.ATLEAST } : undefined, children: r.map((c, i) => sel(c, { w: w[i], renggang, lembar: !!tabel.lembar && !(tabel.lembar.tetap || []).includes(ri), atas: tabel.atas, align: tengah[i] || (/^[☐✓]$/.test(String(c).trim()) ? D.AlignmentType.CENTER : undefined), lanjut: (utuh === 'kepala' ? false : utuh === 'akhir' ? ri === isi.length - 1 : utuh && (utuh === 'sambung' || ri < isi.length - 1)) || undefined, isi: warna ? warna(ri) : undefined })) })))
  });
};
// Identitas (pemilik 21 Des 2026): titik dua di kolom sendiri, jadi isian yang turun ke baris berikutnya mulai sejajar teks di atasnya
// (bukan di bawah titik dua), dan label sejajar baris pertama isian.
const info = rows => {
  const w = [Math.round(LEBAR * .28), Math.round(LEBAR * .025)]; w.push(LEBAR - w[0] - w[1]);
  return new D.Table({
    width: { size: LEBAR, type: D.WidthType.DXA }, margins: { left: 0, right: 108, top: 0, bottom: 0 }, borders: D.TableBorders.NONE, layout: D.TableLayoutType.FIXED, columnWidths: w,
    rows: rows.map(([a, b]) => new D.TableRow({ children: [sel(a, { w: w[0], atas: true }), sel(':', { w: w[1], atas: true, rapat: true }), sel(b, { w: w[2], atas: true })] }))
  });
};
const LBL = (id.status || 'negeri') === 'negeri' ? 'NIP' : 'NIY';
const blokTtd = (atas, nm, no) => [P(atas[0], { align: D.AlignmentType.CENTER, after: 0 }), P(atas[1], { align: D.AlignmentType.CENTER, after: 900 }),
  P([T(nm, { bold: true, underline: {} })], { align: D.AlignmentType.CENTER, after: 0 })].concat(no ? [P(LBL + '. ' + no, { align: D.AlignmentType.CENTER })] : []);
const ttd = tanggal => new D.Table({
  width: { size: LEBAR, type: D.WidthType.DXA }, borders: D.TableBorders.NONE, layout: D.TableLayoutType.FIXED, columnWidths: [Math.round(LEBAR / 2), Math.round(LEBAR / 2)],
  rows: [new D.TableRow({ cantSplit: true, children: [
    new D.TableCell({ width: { size: Math.round(LEBAR / 2), type: D.WidthType.DXA }, children: blokTtd(['Mengetahui,', 'Kepala Sekolah'], id.kepala, id.nipKepala) }),
    new D.TableCell({ width: { size: Math.round(LEBAR / 2), type: D.WidthType.DXA }, children: blokTtd([id.tempat + ', ' + tanggal, id.jabatanGuru], id.guru, id.nip) })] })]
});
// Bagian atas seragam untuk semua dokumen (pemilik 20 Des 2026: dokumen dibuat guru dan diperiksa KS/pengawas; tanpa kalimat penjelasan).
const kop = (judul, semester, tambahan) => [H(judul, 0), P([T('TAHUN PELAJARAN ' + id.ta, { bold: true })], { align: D.AlignmentType.CENTER, after: 200 }),
  info([['Satuan Pendidikan', id.sekolah], ['NPSN', id.npsn || '-'], ['Mata Pelajaran', I.namaMapel], ['Kelas / Fase', ROM[I.kelas] + ' / ' + I.fase],
    ['Semester', semester || '1 dan 2'], [id.labelGuru || 'Guru Kelas', id.guru]].concat(tambahan || [])), P('', { after: 120 })];
// Catatan kaki: nama dokumen, nomor halaman (pemilik 20 Des 2026: "ATP, Halaman 1").
const kakiIsi = require('./kaki').isi; // kiri: guru dan sekolah pemesan (pemilik 25 Des 2026)
let KAKI = '';
const halaman = (anak, mendatar, kaki = KAKI, mulai = 1) => ({
  properties: { page: { pageNumbers: { start: mulai }, size: mendatar ? { orientation: D.PageOrientation.LANDSCAPE, width: 11906, height: 16838 } : { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1100, right: 1000 } } },
  footers: { default: new D.Footer({ children: [P(kakiIsi(D, id, kaki, mendatar ? 14738 : 9806), { tab: mendatar ? 14738 : 9806 })] }) },
  children: anak
});
// Daftar isi berkas per materi (pemilik 25 Des 2026). Nomor halaman dihitung pembuka berkas (PAGEREF) dan judulnya bisa diketuk.
// Halaman bernomor sejak sampul (sampul = 1), jadi nomor di daftar isi sama dengan nomor yang diketik saat mencetak PDF.
const paragrafUjung = (x, akhir) => { if (x instanceof D.Paragraph) return x; const a = ((x && x.root) || []).slice(); if (akhir) a.reverse(); for (const y of a) { const h = paragrafUjung(y, akhir); if (h) return h; } return null; };
let nomorTanda = 0;
const tandai = (x, akhir, nama) => { const n = ++nomorTanda; paragrafUjung(x, akhir).root.push(new D.BookmarkStart(nama, n), new D.BookmarkEnd(n)); };
const daftarIsi = (m, smt) => {
  // Bidang berisi angka tersimpan (0 = belum diisi): PDF dihitung ulang LibreOffice, Word menampilkan angka yang ditulis alat/isi-daftar-isi.py.
  const hal = nm => new D.SimpleField('PAGEREF ' + nm, '0'), taut = (nm, t, o) => new D.InternalHyperlink({ anchor: nm, children: [T(t, o)] });
  const baris = m.bagian.map((b, i) => {
    const nm = 'bagian_' + smt + '_' + m.no + '_' + (i + 1), rpp = b.jenis === 'rpp'; tandai(b.anak[0], false, nm + 'a'); tandai(b.anak[b.anak.length - 1], true, nm + 'z');
    const p = (isi, o) => P(isi, Object.assign({ diTabel: true, after: 20 }, o));
    return [[p([taut(nm + 'a', rpp ? 'RPP ' + String(b.no).padStart(2, '0') : 'Sumatif', {})])],
      [p([taut(nm + 'a', rpp ? b.judul : (I.karya ? 'Tugas' : 'Soal') + ' Sumatif Akhir Materi, ' + (I.karya ? 'Rubrik' : 'Kunci Jawaban') + ', dan Pedoman Penskoran', { bold: true })])].concat(rpp ? [p('TP ' + b.tp)] : []),
      b.tanggal.map(t => p(t)), [p([hal(nm + 'a'), T('–'), hal(nm + 'z')], { align: D.AlignmentType.CENTER })]];
  });
  const dulu = tabel.longgar; tabel.longgar = true;
  const t = tabel(['Bagian', 'Judul', 'Hari, Tanggal', 'Halaman'], baris, [12, 47, 26, 15]); tabel.longgar = dulu;
  return [H('DAFTAR ISI', 0), P([T('Materi ' + m.no + ': ' + m.judul, { bold: true })], { align: D.AlignmentType.CENTER, after: 200 }), t];
};
// Sampul berhias (pemilik 22 Des 2026): hanya bila pesanan membawa PS.sampul = { tema, gambar(jenis) } (disiapkan alat Node).
const buatSampul = require('./sampul').buat(D);
// Seni (I.karya): sampulnya "dan Tugas Sumatif", sama dengan nama berkas dan isinya (25 Des 2026).
const JENIS_RPP = I.karya ? 'rpptugas' : 'rppsumatif';
const kepalaSampul = (jenis, smt, rinci) => {
  const g = PS.sampul && PS.sampul.gambar && PS.sampul.gambar(jenis);
  if (!g) return [];
  return [buatSampul({ tema: PS.sampul.tema, gambar: g, turun: jenis === JENIS_RPP, rinci: rinci || '', mapel: I.namaMapel, kelasSmt: 'Kelas ' + ROM[I.kelas] + '  \u2022  Semester ' + smt,
    ta: id.ta, guru: id.guru, nipLabel: LBL, nip: id.nip, sekolah: id.sekolah })];
};
const simpan = async (nama, sections, sp) => {
  if (!sp) sp = /^1 Jadwal/.test(nama) ? ['jadwal', '1 dan 2'] : /^2 Alur/.test(nama) ? ['atp', '1 dan 2']
    : /^5 Jurnal.*Semester (\d)/.test(nama) ? ['jurnal', nama.match(/Semester (\d)/)[1]] : /^6 Program Evaluasi/.test(nama) ? ['evaluasi', teksSmt] : null;
  if (sp) sections = kepalaSampul(sp[0], sp[1], sp[2]).concat(sections);
  const doc = new D.Document({ styles: { default: { document: { run: { font: F, size: 22 } } }, paragraphStyles: [require('./kaki').GAYA] }, sections });
  hasilBerkas.push({ nama: nama + '.docx', base64: await D.Packer.toBase64String(doc) });
  return nama;
};
const L_TEGAK = 9800, L_DATAR = 14700;
const tanggalTtd = tgl(M.tglDari(PS.tanggalTtd));
const jadwalTeks = PS.jadwal.map(j => HARI[j.hari] + ' ' + j.jp + ' JP').join(', ');
const warnaJenis = baris => ri => baris[ri].jenis === 'Ulangan' ? 'FFF2CC' : baris[ri].jenis === 'Cadangan' ? 'EEEEEE' : undefined;
const ketBaris = b => b.jenis === 'Belajar' ? 'TP ' + kodeTp(b) + (b.tpGabung ? ' (dipadu satu pertemuan)' : ' pertemuan ' + b.ke + ' dari ' + b.dari) + (b.p ? ': ' + b.p.judul + (b.p2 ? '; ' + b.p2.judul : '') : '')
  : b.jenis === 'Ulangan' ? 'Sumatif akhir materi: ' + b.materi.judul : 'Cadangan: remedial, pengayaan, atau penyesuaian';
const nama = n => n + ' ' + I.mapel + ' Kelas ' + ROM[I.kelas];

  const hasil = [];
  /* ===== 1. JADWAL PELAJARAN ===== */
  LEBAR = L_TEGAK;
  // Pesanan lewat formulir: Jadwal Pelajaran dibuat satu untuk kelas (inti/jurnal-kelas.js), bukan per mapel.
  KAKI = 'Jadwal Pelajaran';
  if (!PS.jurnalKelas) hasil.push(await simpan(nama('1 Jadwal Pelajaran'), [halaman([
    ...kop('JADWAL PELAJARAN', '', [['Jumlah Murid', PS.murid.jumlah + ' murid'], ['Hari Sekolah', PS.hariSekolah + ' hari'], ['Alokasi Waktu', I.jpPerMinggu + ' JP per minggu (1 JP = ' + id.menit + ' menit)']]),
    tabel(['Hari', 'Jam ke', 'Waktu', 'Mata Pelajaran', 'JP'], PS.jadwal.map(j => [HARI[j.hari], j.jamKe || '', j.waktu || '', I.namaMapel, String(j.jp)]).concat([['Jumlah', '', '', '', String(cek.total) + ' JP']]), [16, 12, 20, 40, 12]),
    P('', { keepNext: true }), ttd(tanggalTtd)
  ])]));

  /* ===== 2. ATP ===== */
  // Draf format ATP (pemilik 20 Des 2026): identitas, A. Capaian Pembelajaran per elemen, B. Alur TP per semester
  // (TP PEMBELAJARAN dari bank ATP, bukan TP ringkas e-Rapor), tanpa JP (pemilik: JP ada di Prota/Promes), kolom TP e-Rapor
  // (gabungan TP asal; TP Keterampilan Proses '-' karena sengaja tidak masuk rapor), tanda tangan KS dan guru.
  // Tanggal tanda tangan dokumen tahunan = hari pertama tahun pelajaran.
  const tanggalTahunan = tgl(M.tglDari(K.jendela[1].mulai));
  const atpSumber = (I.atp && I.atp.tp) || [], raporSumber = (I.atp && I.atp.rapor) || [];
  const raporDari = no => raporSumber.find(x => x.asal.includes(no));
  const atpTabel = tanggal => {
    const garis = { style: D.BorderStyle.SINGLE, size: 4, color: '000000' }, tanpa = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    const pr = I.karya ? [4, 11, 16, 5, 46, 18] : I.tanpaExcel ? [4, 14, 14, 6, 43, 19] : [4, 10, 12, 6, 48, 20], tot = pr.reduce((x, y) => x + y, 0), w = pr.map(x => Math.round(x / tot * LEBAR));
    const isiSel = (t, i, o = {}) => sel(t, Object.assign({ w: w[i] }, o));
    const kepala = new D.TableRow({ tableHeader: true, children: ['No', 'Elemen', 'Lingkup Materi', 'Kode TP', 'Tujuan Pembelajaran', 'TP e-Rapor']
      .map((k, i) => isiSel(k, i, { bold: true, isi: 'E7EEF7', align: D.AlignmentType.CENTER })) });
    const rows = [kepala];
    let no = 0;
    [1, 2].forEach(smt => {
      const daftar = atpSumber.filter(r => r.semester === smt);
      const judulSmt = () => new D.TableRow({ cantSplit: true, children: [new D.TableCell({ columnSpan: 6, shading: { fill: 'F2F2F2', type: D.ShadingType.CLEAR, color: 'auto' },
        children: [P([T('Semester ' + smt, { bold: true, size: 20 })], { after: 20 })] })] });
      let lingkupLalu = '';
      const isiBaris = (r, o) => {
        no++;
        // KP menyatu dengan TP Pemahaman (pemilik 20 Des 2026, Panduan IPAS hal. 8): KP ditulis di bawah TP yang disertainya.
        const kp = r.kp || [];
        const tp = !kp.length ? (Array.isArray(r.tp) ? r.tp.join('\n') : r.tp)
          : [P(r.tp, { size: 20, after: 40, keepNext: o().lanjut }), P([T('Keterampilan proses:', { size: 18, bold: true })], { after: 10, keepNext: o().lanjut })]
            .concat(kp.map(x => P(x, { size: 18, after: 10, keepNext: o().lanjut })));
        const c = [isiSel(String(no), 0, o({ align: D.AlignmentType.CENTER })), isiSel(kp.length ? r.elemen + '\nKeterampilan Proses' : r.elemen, 1, o()),
          isiSel(r.lingkup === lingkupLalu ? '' : r.lingkup, 2, o()), isiSel(r.no, 3, o({ align: D.AlignmentType.CENTER })), isiSel(tp, 4, o())];
        lingkupLalu = r.lingkup;
        return c;
      };
      const blok = [];
      // Perkiraan tinggi baris (twip) dari panjang teks: baris yang TIDAK boleh terbelah tetapi lebih tinggi dari satu halaman
      // disembunyikan sebagian oleh LibreOffice, jadi blok seperti itu dibiarkan boleh terbelah (batas jujur).
      const barisTeks = (t, lebar, ukuran) => String(t).split('\n').reduce((a, x) => a + Math.max(1, Math.ceil(x.length * ukuran * 5 / lebar)), 0);
      const tinggiTp = r => { const kp = r.kp || [], tp = Array.isArray(r.tp) ? r.tp.join('\n') : r.tp;
        return Math.max(barisTeks(tp, w[4], 20) * 240 + (kp.length ? 230 + kp.reduce((a, x) => a + barisTeks(x, w[4], 18) * 220, 0) : 0),
          barisTeks(r.lingkup, w[2], 20) * 240, 3 * 240) + 120; };
      const TINGGI_HALAMAN = 11906 - 2000 - 900; // A4 mendatar dikurangi margin dan baris judul tabel
      const tinggiRapor = rp => barisTeks(rp.teks, w[5] - 300, 20) * 240 + 600;
      const isiRapor = (rp, akhir) => new D.TableCell({ width: { size: w[5], type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER,
        children: [P(rp.teks, { size: 20, after: 40, keepNext: akhir }), P('(' + (rp.asal.length > 1 ? 'gabungan TP ' + rp.asal.join(', ') : 'berdiri sendiri, TP ' + rp.asal[0]) + ')', { size: 18, italics: true, after: 20, keepNext: akhir })] });
      for (let ri = 0; ri < daftar.length;) {
        const rp = raporDari(daftar[ri].no);
        let n = 1; while (rp && ri + n < daftar.length && raporDari(daftar[ri + n].no) === rp) n++;
        const akhir = smt === 2 && ri + n === daftar.length, o = x => Object.assign({ lanjut: akhir }, x || {});
        if (!rp) {
          // TP tanpa TP e-Rapor (mis. Keterampilan Proses): baris biasa, boleh terbelah bila sangat panjang.
          blok.push({ akhir, tinggi: tinggiTp(daftar[ri]), cantSplit: !Array.isArray(daftar[ri].tp), sel: isiBaris(daftar[ri], o).concat([isiSel('-', 5, o({ align: D.AlignmentType.CENTER }))]) });
        } else if (n === 1) {
          // Satu TP saja: baris biasa 6 kotak. Tabel di dalam sel membuat garis kolom kiri terputus bila kotak TP e-Rapor lebih tinggi (temuan pemilik 23 Des 2026).
          const selRapor = isiRapor(rp, akhir);
          const tinggi = Math.max(tinggiTp(daftar[ri]), barisTeks(rp.teks, w[5], 20) * 240 + 600);
          blok.push({ akhir, tinggi, cantSplit: true, sel: isiBaris(daftar[ri], o).concat([selRapor]) });
        } else {
          // Satu TP e-Rapor dan semua TP asalnya = SATU baris tabel yang tidak boleh terbelah (tabel di dalam sel),
          // supaya kotak TP e-Rapor tidak pernah terpotong ke halaman berikutnya, untuk mapel/kelas apa pun.
          const lebarKiri = w.slice(0, 5).reduce((x, y) => x + y, 0);
          const dalam = new D.Table({ width: { size: lebarKiri, type: D.WidthType.DXA }, columnWidths: w.slice(0, 5), layout: D.TableLayoutType.FIXED,
            borders: { top: tanpa, bottom: tanpa, left: tanpa, right: tanpa, insideHorizontal: garis, insideVertical: garis },
            // Tinggi paling sedikit: jumlah baris kiri tidak boleh lebih pendek dari kotak TP e-Rapor, supaya garisnya tidak terputus.
            rows: daftar.slice(ri, ri + n).map(r => new D.TableRow({ cantSplit: true, height: { value: Math.ceil(tinggiRapor(rp) / n), rule: D.HeightRule.ATLEAST }, children: isiBaris(r, o) })) });
          const selRapor = isiRapor(rp, akhir);
          const tinggi = Math.max(daftar.slice(ri, ri + n).reduce((a, r) => a + tinggiTp(r), 0), barisTeks(rp.teks, w[5], 20) * 240 + 600);
          blok.push({ akhir, tinggi, cantSplit: true, sel: [new D.TableCell({ columnSpan: 5, width: { size: lebarKiri, type: D.WidthType.DXA },
            margins: { top: 0, bottom: 0, left: 0, right: 0 }, children: [dalam, new D.Paragraph({ spacing: { before: 0, after: 0, line: 20, lineRule: D.LineRuleType.EXACT }, children: [] })] }), selRapor] });
        }
        ri += n;
      }
      const TINGGI_TTD = 2700, TINGGI_JUDUL = 400;
      blok.forEach((b, bi) => {
        const muat = b.tinggi + (bi === 0 ? TINGGI_JUDUL : 0) + (b.akhir ? TINGGI_TTD : 0) <= TINGGI_HALAMAN;
        if (!muat) {
          // Terlalu tinggi untuk satu halaman: boleh terbelah (isi tidak boleh hilang); judul dan tanda tangan berdiri sendiri.
          if (bi === 0) rows.push(judulSmt());
          rows.push(new D.TableRow({ cantSplit: b.tinggi <= TINGGI_HALAMAN, children: b.sel }));
          if (b.akhir) rows.push(new D.TableRow({ cantSplit: true, children: [new D.TableCell({ columnSpan: 6, borders: { left: tanpa, right: tanpa, bottom: tanpa }, children: [P('', { keepNext: true }), ttd(tanggal)] })] }));
          return;
        }
        if (bi > 0 && !b.akhir) { rows.push(new D.TableRow({ cantSplit: b.cantSplit, children: b.sel })); return; }
        // Judul "Semester N" + baris pertamanya = SATU baris yang tidak boleh terbelah (judul tidak tertinggal di bawah halaman);
        // baris terakhir + tanda tangan juga satu baris, supaya tanda tangan tidak pernah sendirian. Berlaku untuk mapel/kelas apa pun.
        rows.push(new D.TableRow({ cantSplit: true, children: [new D.TableCell({ columnSpan: 6, width: { size: LEBAR, type: D.WidthType.DXA },
          margins: { top: 0, bottom: 0, left: 0, right: 0 }, borders: { top: tanpa, left: tanpa, right: tanpa, bottom: tanpa },
          children: [new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED,
            borders: { top: tanpa, bottom: garis, left: garis, right: garis, insideHorizontal: garis, insideVertical: garis },
            rows: (bi === 0 ? [judulSmt()] : []).concat([new D.TableRow({ cantSplit: true, children: b.sel })]) })]
            .concat(b.akhir ? [P('', { keepNext: true }), ttd(tanggal)] : [new D.Paragraph({ spacing: { before: 0, after: 0, line: 20, lineRule: D.LineRuleType.EXACT }, children: [] })]) })] }));
      });
    });
    return new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED, rows });
  };
  LEBAR = L_DATAR; // ATP mendatar (pemilik 20 Des 2026)
  KAKI = 'ATP';
  hasil.push(await simpan(nama('2 Alur Tujuan Pembelajaran ATP'), [halaman([
    ...kop('ALUR TUJUAN PEMBELAJARAN (ATP)', '1 dan 2'),
    H('A. CAPAIAN PEMBELAJARAN'),
    P('Pada akhir Fase ' + I.fase + ', murid memiliki kemampuan sebagai berikut.'),
    tabel(['Elemen', 'Capaian Pembelajaran'], I.cp.map(c => [c.nama, c.cp]), [18, 82]),
    BR(), H('B. ALUR TUJUAN PEMBELAJARAN'),
    atpTabel(tanggalTahunan)
  ], true)]));

  /* ===== 3. PROTA + PROMES ===== */
  // Format (pemilik 20 Des 2026, satu per satu): Prota mendatar = TP pembelajaran dari ATP + JP per semester;
  // Promes mendatar per semester = matriks bulan × minggu berisi JP. Baris terakhir + tanda tangan tidak terbelah.
  const garis3 = { style: D.BorderStyle.SINGLE, size: 4, color: '000000' }, tanpa3 = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const lebarDari = pr => { const tot = pr.reduce((x, y) => x + y, 0); return pr.map(x => Math.round(x / tot * LEBAR)); };
  // kepala: daftar TableRow; baris: daftar { sel: [TableCell] }; baris terakhir dibungkus bersama tanda tangan.
  // ikut: berapa baris terakhir yang ikut bersama tanda tangan (Prota 4: jumlah JP tidak sendirian di halaman baru).
  const tabelTtd = (w, kepala, baris, tanggal, setelah = [], ikut = 1) => {
    const rows = kepala.slice(), batas = Math.max(0, baris.length - ikut);
    baris.forEach((b, i) => {
      if (i > batas) return;
      if (i < batas) { rows.push(new D.TableRow({ cantSplit: true, children: b.sel })); return; }
      rows.push(new D.TableRow({ cantSplit: true, children: [new D.TableCell({ columnSpan: w.length, width: { size: LEBAR, type: D.WidthType.DXA },
        margins: { top: 0, bottom: 0, left: 0, right: 0 }, borders: { top: tanpa3, left: tanpa3, right: tanpa3, bottom: tanpa3 },
        children: [new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED,
          borders: { top: tanpa3, bottom: garis3, left: garis3, right: garis3, insideHorizontal: garis3, insideVertical: garis3 },
          rows: baris.slice(batas).map(q => new D.TableRow({ cantSplit: true, children: q.sel })) }), ...setelah, ...(setelah.length ? [] : [P('')]), ttd(tanggal)] })] }));
    });
    return new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED, rows });
  };
  // Kalimat TP + KP lengkap dalam satu sel, sama dengan ATP (pemilik 20 Des 2026: "lengkap dalam 1 kolom, agar guru fokus tidak bolak-balik dokumen lain").
  // Kode TP pada baris sumatif: rentang bila TP berurutan; Bahasa Indonesia per bab bisa tidak urut, jadi ditulis satu per satu.
  const kodeSumatif = m => { const n = m.tp.map(t => t.no); if (I.dwibahasa || I.karya || I.tanpaExcel) return n.join(', ');
    // Kode bertitik (Agama, Bahasa Jawa: 1.10 sesudah 1.9) tidak boleh dibaca sebagai angka desimal.
    if (I.perBab && n.some(x => /\./.test(x))) return [...new Set(n)].sort((a, b) => a.localeCompare(b, 'id', { numeric: true })).join(', ');
    if (I.perBab) { const u = [...new Set(n)].map(Number).sort((a, b) => a - b);
    return u.length > 2 && u[u.length - 1] - u[0] === u.length - 1 ? u[0] + '–' + u[u.length - 1] : u.join(', '); } return n.length > 1 ? n[0] + '–' + n[n.length - 1] : n[0]; };
  // Bahasa Indonesia per bab: TP yang sama berulang di beberapa bab, jadi topiknya (t.lingkup) ditulis di setiap baris TP.
  const lingkupTp = (m, t, k) => [k ? '' : m.judul, t.lingkup || ''].filter((x, i, l) => x && l.indexOf(x) === i).join('\n');
  const kalimatTp = (no, besar, kecil) => { const r = atpSumber.find(x => x.no === no); if (!r) return [P('', { after: 0 })];
    const tp = Array.isArray(r.tp) ? r.tp : [r.tp], kp = r.kp || [];
    return tp.map(x => P(x, { size: besar, after: kp.length ? 40 : 20 }))
      .concat(kp.length ? [P([T('Keterampilan proses:', { size: kecil, bold: true })], { after: 10 })].concat(kp.map(x => P(x, { size: kecil, after: 10 }))) : []); };
  const TENGAH = D.AlignmentType.CENTER;
  const semesterData = [[1, s1, smt1Materi], [2, s2, I.materi]];
  // Matematika (pemilik 22 Des 2026 "Setuju, tulis terpisah"): Jumlah JP = TP + sumatif saja (Permendikdasmen 13/2025);
  // hari sisa sebelum minggu tes ditulis di baris tersendiri di bawah jumlah, dan tidak ditulis bila tidak ada.
  const pisahCad = !!I.cadanganTerpisah;
  const cadangan = s => s.hitung.filter(b => b.jenis === 'Cadangan');
  const jpResmi = s => jpOf(s.hitung) - (pisahCad ? jpOf(cadangan(s)) : 0);
  const JUDUL_CAD = 'Cadangan sebelum minggu tes (remedial dan pengayaan), di luar alokasi JP';
  const jpSetahun = jpResmi(s1) + jpResmi(s2);

  // --- Prota ---
  LEBAR = L_DATAR;
  const wP = lebarDari([4, 16, 6, 66, 8]);
  const sP = (t, i, o = {}) => sel(t, Object.assign({ w: wP[i] }, o));
  const barisRingkas = (judul, jp, isi) => ({ sel: [new D.TableCell({ columnSpan: 4, width: { size: wP[0] + wP[1] + wP[2] + wP[3], type: D.WidthType.DXA },
    shading: isi ? { fill: isi, type: D.ShadingType.CLEAR, color: 'auto' } : undefined, children: [P([T(judul, { bold: !!isi, size: 20 })], { after: 20 })] }),
    sP(String(jp), 4, { align: TENGAH, bold: !!isi, isi })] });
  const protaIsi = [];
  let noP = 0;
  semesterData.forEach(([smt, s, mats]) => {
    protaIsi.push({ sel: [new D.TableCell({ columnSpan: 5, shading: { fill: 'F2F2F2', type: D.ShadingType.CLEAR, color: 'auto' }, children: [P([T('Semester ' + smt, { bold: true, size: 20 })], { after: 20 })] })] });
    mats.forEach(m => {
      m.tp.forEach((t, k) => {
        const jp = jpOf(barisTp(s.hitung, t));
        protaIsi.push({ sel: [sP(String(++noP), 0, { align: TENGAH }), sP(lingkupTp(m, t, k), 1), sP(t.no, 2, { align: TENGAH }), sP(kalimatTp(t.no, 20, 18), 3), sP(String(jp), 4, { align: TENGAH })] });
      });
      // Sumatif akhir materi: kalimat TP e-Rapor yang dinilai, sama dengan Promes (pemilik 20 Des 2026).
      const kodeSum = kodeSumatif(m);
      protaIsi.push({ sel: [sP('', 0), sP('Sumatif akhir materi', 1, { bold: true }), sP(kodeSum, 2, { align: TENGAH }),
        sel([P([T('TP e-Rapor: ', { bold: true, size: 20 }), T(m.tpRapor || '', { size: 20 })], { after: 20 })], { w: wP[3] }),
        sP(String(jpOf(s.hitung.filter(b => b.jenis === 'Ulangan' && b.materi === m))), 4, { align: TENGAH })] });
    });
    if (!pisahCad) protaIsi.push(barisRingkas('Cadangan (remedial dan pengayaan)', jpOf(cadangan(s))));
    protaIsi.push(barisRingkas('Jumlah JP Semester ' + smt, jpResmi(s), 'E7EEF7'));
    if (pisahCad && cadangan(s).length) protaIsi.push(barisRingkas(JUDUL_CAD, jpOf(cadangan(s))));
  });
  protaIsi.push(barisRingkas('Jumlah JP Setahun', jpSetahun, 'E7EEF7'));
  const prota = [
    ...kop('PROGRAM TAHUNAN (PROTA)', '1 dan 2', [['Alokasi Waktu', I.jpPerMinggu + ' JP per minggu']]),
    tabelTtd(wP, [new D.TableRow({ tableHeader: true, children: ['No', 'Lingkup Materi', 'Kode TP', 'Tujuan Pembelajaran', 'Alokasi Waktu (JP)']
      .map((k, i) => sP(k, i, { bold: true, isi: 'E7EEF7', align: TENGAH })) })], protaIsi, tanggalTahunan, [], 4)
  ];

  // --- Promes (matriks bulan × minggu) ---
  const mingguDalamBulan = d => { const awal = new Date(d.getFullYear(), d.getMonth(), 1); return Math.floor((d.getDate() - 1 + (awal.getDay() + 6) % 7) / 7) + 1; };
  const promesSemester = (smt, s, mats, tanggal) => {
    const mulai = M.tglDari(K.jendela[smt].mulai), selesai = M.tglDari(K.jendela[smt].selesai);
    const bulan = [];
    for (let d = new Date(mulai.getFullYear(), mulai.getMonth(), 1); d <= selesai; d = new Date(d.getFullYear(), d.getMonth() + 1, 1))
      bulan.push({ th: d.getFullYear(), bl: d.getMonth(), mg: mingguDalamBulan(new Date(d.getFullYear(), d.getMonth() + 1, 0)) });
    const kolom = []; bulan.forEach(b => { for (let m = 1; m <= b.mg; m++) kolom.push(b.th + '-' + b.bl + '-' + m); });
    const kunciKol = d => d.getFullYear() + '-' + d.getMonth() + '-' + mingguDalamBulan(d);
    const jpKolom = arr => kolom.map(k => jpOf(arr.filter(b => kunciKol(b.tanggal) === k)));
    const kosong = jpKolom(s.hitung).map(x => !x), total = jpKolom(pisahCad ? s.hitung.filter(b => b.jenis !== 'Cadangan') : s.hitung);
    // Kolom TP melebar bila minggu sedikit, supaya kolom minggu tetap ±1,6% dan Promes muat satu halaman.
    const kiri = [3, 12, 5, 33 + Math.max(0, 28 - kolom.length), I.perBab ? 3.8 : 3], tot = 100, sisa = (tot - kiri.reduce((x, y) => x + y, 0)) / kolom.length;
    const w = lebarDari(kiri.concat(kolom.map(() => sisa)));
    const kecil = 16;
    const sM = (t, i, o = {}) => sel(t, Object.assign({ w: w[i], size: kecil }, o));
    const KM = kiri.length;
    const selMinggu = (jp, i) => sM(jp ? String(jp) : '', KM + i, { rapat: true, align: TENGAH, isi: kosong[i] ? 'D9D9D9' : undefined });
    const kepala = [
      new D.TableRow({ tableHeader: true, children: ['No', 'Lingkup Materi', 'Kode TP', 'Tujuan Pembelajaran (ATP) / TP e-Rapor', 'JP'].map((k, i) => new D.TableCell({ rowSpan: 2, width: { size: w[i], type: D.WidthType.DXA },
        shading: { fill: 'E7EEF7', type: D.ShadingType.CLEAR, color: 'auto' }, verticalAlign: D.VerticalAlign.CENTER, children: [P([T(k, { bold: true, size: kecil })], { align: TENGAH, after: 0 })] }))
        .concat(bulan.map((b, bi) => new D.TableCell({ columnSpan: b.mg, width: { size: w.slice(KM).slice(0, b.mg).reduce((x, y) => x + y, 0), type: D.WidthType.DXA },
          margins: { left: 15, right: 15, top: 0, bottom: 0 },
          shading: { fill: 'E7EEF7', type: D.ShadingType.CLEAR, color: 'auto' }, children: [P([T(BLN[b.bl], { bold: true, size: 14 })], { align: TENGAH, after: 0 })] }))) }),
      new D.TableRow({ tableHeader: true, children: kolom.map((k, i) => sM(k.split('-')[2], KM + i, { rapat: true, bold: true, isi: 'E7EEF7', align: TENGAH })) })
    ];
    const isi = [];
    let no = 0;
    mats.forEach(m => {
      m.tp.forEach((t, k) => {
        const bs = barisTp(s.hitung, t);
        isi.push({ sel: [sM(String(++no), 0, { align: TENGAH }), sM(lingkupTp(m, t, k), 1), sM(t.no, 2, { align: TENGAH }), sM(kalimatTp(t.no, kecil, 15), 3), sM(String(jpOf(bs)), 4, { align: TENGAH })].concat(jpKolom(bs).map(selMinggu)) });
      });
      const ul = s.hitung.filter(b => b.jenis === 'Ulangan' && b.materi === m);
      // Sumatif akhir materi menilai TP e-Rapor; kalimatnya ditampilkan supaya guru tahu dasar penilaiannya.
      const kode = kodeSumatif(m);
      isi.push({ sel: [sM(String(++no), 0, { align: TENGAH }), sM('Sumatif akhir materi', 1, { bold: true }), sM(kode, 2, { align: TENGAH }),
        sel([P([T('TP e-Rapor: ', { bold: true, size: kecil }), T(m.tpRapor || '', { size: kecil })], { after: 20 })], { w: w[3] }), sM(String(jpOf(ul)), 4, { align: TENGAH })].concat(jpKolom(ul).map(selMinggu)) });
    });
    const cad = cadangan(s);
    if (!pisahCad) isi.push({ sel: [sM(String(++no), 0, { align: TENGAH }), sM('Cadangan', 1), sM('', 2), sM('Remedial dan pengayaan.', 3), sM(String(jpOf(cad)), 4, { align: TENGAH })].concat(jpKolom(cad).map(selMinggu)) });
    isi.push({ sel: [new D.TableCell({ columnSpan: 4, width: { size: w[0] + w[1] + w[2] + w[3], type: D.WidthType.DXA }, shading: { fill: 'E7EEF7', type: D.ShadingType.CLEAR, color: 'auto' },
      children: [P([T('Jumlah JP', { bold: true, size: kecil })], { after: 0 })] }), sM(String(jpResmi(s)), 4, { align: TENGAH, bold: true, isi: 'E7EEF7' })]
      .concat(total.map((x, i) => sM(x ? String(x) : '', KM + i, { rapat: true, align: TENGAH, bold: true, isi: kosong[i] ? 'D9D9D9' : 'E7EEF7' }))) });
    if (pisahCad && cad.length) isi.push({ sel: [new D.TableCell({ columnSpan: 4, width: { size: w[0] + w[1] + w[2] + w[3], type: D.WidthType.DXA },
      children: [P([T(JUDUL_CAD, { size: kecil })], { after: 0 })] }), sM(String(jpOf(cad)), 4, { align: TENGAH })].concat(jpKolom(cad).map(selMinggu)) });
    const ket = P([T('Keterangan: kolom abu-abu = tidak ada pembelajaran (libur atau di luar kalender semester).', { size: 16, italics: true })], { after: 160 });
    return [
      ...kop('PROGRAM SEMESTER (PROMES)', smt + ' (' + tgl(mulai) + ' s.d. ' + tgl(selesai) + ')', [['Alokasi Waktu', I.jpPerMinggu + ' JP per minggu']]),
      tabelTtd(w, kepala, isi, tanggal, [ket])
    ];
  };
  LEBAR = L_DATAR;
  const bagian3 = [halaman(prota, true, 'Prota')];
  if (dibeli(1)) bagian3.push(halaman(promesSemester(1, s1, smt1Materi, tanggalTahunan), true, 'Promes Semester 1'));
  if (dibeli(2)) bagian3.push(halaman(promesSemester(2, s2, I.materi, tanggalTtd), true, 'Promes Semester 2'));
  hasil.push(await simpan(nama('3 Prota dan Promes'), bagian3, ['prota', '1 dan 2']));

  /* ===== 4. RPP + SUMATIF (format RPP FLASH) ===== */
  LEBAR = L_TEGAK;
  KETIK = true;
  // Satu berkas RPP per semester yang dibeli dan punya bank RPP (bank.semester; bank lama tanpa semester = I.semester).
  const smtBank = r => Number(r.semester || I.semester || 2);
  let nomorRPP = 0, R = null;
  for (const smt of [1, 2]) {
    const bankSmt = bankRPP.filter(r => smtBank(r) === smt);
    if (!dibeli(smt) || !bankSmt.length) continue;
    KETIK = true; LEBAR = L_TEGAK;
    R = buatRPP({ D, T, P, H, BL, BR, tabel, info, I: Object.assign({}, I, { materi: smt === 1 ? smt1Materi : I.materi, semester: smt }), M, B: smt === 1 ? s1.baris : B,
      id, PS, hariTgl, tgl, tanggalTtd: smt === 1 ? tanggalTahunan : tanggalTtd, bank: bankSmt, lebar: () => LEBAR, atp: atpSumber, ROM, pisah: !!PS.pisah, nomorAwal: nomorRPP });
    KETIK = false;
    nomorRPP += R.jumlah;
    KAKI = 'RPP';
    if (!PS.pisah) { hasil.push(await simpan(nama('4 RPP dan ' + (I.karya ? 'Tugas' : 'Soal') + ' Sumatif Semester ' + smt), [halaman(R.anak)], [JENIS_RPP, smt])); continue; }
    // Satu berkas per materi: sampul, daftar isi, semua RPP berurutan, lalu sumatif (pemilik 25 Des 2026, menggantikan satu berkas per RPP).
    // Garis miring menjadi tanda hubung; nama panjang dipotong di batas kata dan tidak berakhir dengan kata sambung (25 Des 2026).
    const potong = t => t.length <= 70 ? t : t.slice(0, 71).replace(/\s+\S*$/, '').replace(/(?:[\s,;.–-]+(?:dan|atau|di|ke|dari|dengan|serta|yang|untuk|pada|dalam|sebagai|sampai))*[\s,;.–-]*$/, '');
    const aman = t => potong(String(t).replace(/\s*[\\/]\s*/g, '-').replace(/[:*?"<>|]/g, '').replace(/\s+/g, ' ').trim()), per = [];
    R.anak.forEach(x => {
      if (!(x && x.__potong)) { per[per.length - 1].bagian.slice(-1)[0].anak.push(x); return; }
      const t = x.__potong; if (!per.length || per[per.length - 1].no !== t.materi) per.push({ no: t.materi, judul: t.judulMateri, bagian: [] });
      per[per.length - 1].bagian.push(Object.assign({ anak: [] }, t));
    });
    const sebutan = 'RPP dan ' + (I.karya ? 'Tugas' : 'Soal') + ' Sumatif';
    for (const m of per) {
      KAKI = sebutan + ' Materi ' + m.no;
      const isi = daftarIsi(m, smt).concat(...m.bagian.map(b => b.anak));
      hasil.push(await simpan('4 ' + sebutan + '/RPP Smt ' + smt + ' Materi ' + m.no + ' ' + aman(m.judul), [halaman(isi, false, KAKI, kepalaSampul(JENIS_RPP, smt).length ? 2 : 1)], [JENIS_RPP, smt, 'Materi ' + m.no + '  \u2022  ' + m.judul]));
    }
  }

  /* ===== 5. JURNAL ===== */
  LEBAR = L_DATAR;
  // Jurnal (pemilik 20 Des 2026): sumatif menyebut TP e-Rapor yang dinilai; pertemuan IPAS smt 2 menyebut KP yang dilatih (dari RPP).
  const kpPertemuan = {};
  bankRPP.forEach(m => { const pos = {}; m.unit.forEach(u => { const mulai = pos[u.tp] || 0; pos[u.tp] = mulai + u.pertemuan.length;
    u.pertemuan.forEach((p, k) => { kpPertemuan[u.tp + '|' + (mulai + k + 1)] = p.langkah.map((l, i) => ({ jp3: !!l.jp3, kp: (m.kpLangkah || {})[u.topik + '|' + (k + 1) + '|' + i] || [] })); }); }); });
  const kpJurnal = b => { const ls = kpPertemuan[b.tp.no + '|' + b.ke]; if (!ls) return '';
    const kp = [...new Set(ls.filter(x => !x.jp3 || b.jp === 3).flatMap(x => x.kp))].sort();
    return kp.length ? ' Keterampilan proses: ' + kp.join(', ') + '.' : ''; };
  const sumatifJurnal = b => 'Sumatif akhir materi "' + b.materi.judul + '"' + (b.materi.tpRapor ? ' (TP e-Rapor: ' + b.materi.tpRapor + ')' : '');
  const uraian = b => b.jenis === 'Belajar'
    ? (b.tpGabung ? 'TP ' + kodeTp(b) + ' (dipadu satu pertemuan): ' + b.p.judul + '. ' + b.p.mengaplikasi[0] + (b.materi.padu ? ' Lalu ' : ' Praktik: ') + b.p2.judul + '. ' + b.p2.mengaplikasi[0]
      : 'TP ' + b.tp.no + ' pertemuan ' + b.ke + '/' + b.dari + ': ' + b.p.judul + '. ' + b.p.mengaplikasi[0] + (b.jp === 3 ? ' ' + b.p.tambahan[0] : '') + kpJurnal(b))
    : b.jenis === 'Ulangan' ? sumatifJurnal(b) + (I.karya ? (I.karya === 'musik' ? ', dilanjutkan apresiasi penampilan' : ', dilanjutkan pajangan karya') : ', dilanjutkan pembahasan soal') + (b.jp === 3 ? ' dan tindak lanjut (JP ke-3).' : '.')
    : 'Penguatan materi, remedial bagi murid yang belum tuntas, pengayaan bagi yang sudah tuntas.';
  // Pesanan lewat formulir memakai satu Jurnal Mengajar Harian KELAS (inti/jurnal-kelas.js); di sini hanya uraiannya yang diserahkan.
  // Semester 1 belum punya bank RPP rinci: uraian berisi TP, pertemuan ke-, dan materi.
  // Semester 1 (belum ada RPP): kalimat TP lengkap seperti ATP (pemilik 20 Des 2026).
  const tpAtp = no => { const r = atpSumber.find(x => x.no === no); return r ? (Array.isArray(r.tp) ? r.tp.join(' ') : r.tp) : ''; };
  const uraian1 = b => b.jenis === 'Belajar' ? (b.tpGabung
      ? 'TP ' + b.tp.no + ': ' + (tpAtp(b.tp.no) || b.materi.judul + '.') + ' TP ' + b.tpGabung.no + ': ' + (tpAtp(b.tpGabung.no) || '') + ' (dipadu satu pertemuan)'
      : 'TP ' + b.tp.no + ': ' + (tpAtp(b.tp.no) || b.materi.judul + '.') + ' (pertemuan ' + b.ke + ' dari ' + b.dari + ')')
    : b.jenis === 'Ulangan' ? sumatifJurnal(b) + (b.catatanJurnal || (I.karya ? (I.karya === 'musik' ? ', dilanjutkan apresiasi penampilan.' : ', dilanjutkan pajangan karya.') : ', dilanjutkan pembahasan soal.'))
    : (b.catatanJurnal || '') + 'Penguatan materi, remedial bagi murid yang belum tuntas, pengayaan bagi yang sudah tuntas.';
  const jurnalTerisi = { 1: {}, 2: {} };
  s1.baris.forEach(b => { jurnalTerisi[1][M.kunci(b.tanggal)] = b.p ? uraian(b) : uraian1(b); });
  B.forEach(b => { jurnalTerisi[2][M.kunci(b.tanggal)] = b.p ? uraian(b) : uraian1(b); }); // smt 2 tanpa bank RPP (contoh mapel baru): sama dengan smt 1
  KAKI = 'Jurnal Mengajar Harian';
  if (!PS.jurnalKelas && dibeli(2)) hasil.push(await simpan(nama('5 Jurnal Mengajar Harian Semester 2'), [halaman([
    ...kop('JURNAL MENGAJAR HARIAN', '2', [['Periode', tgl(B[0].tanggal) + ' s.d. ' + tgl(B[B.length - 1].tanggal)]]),
    tabel(['No', 'Hari, Tanggal', 'Jam ke', 'JP', 'Uraian Kegiatan', 'Hadir / Tidak', 'Terlaksana', 'Catatan / Paraf'],
      B.map(b => [String(b.no), hariTgl(b.tanggal), b.jamKe, String(b.jp), uraian(b), '..... / .....', '', '']), [4, 12, 6, 4, 46, 10, 8, 10], warnaJenis(B)),
    P('', { keepNext: true }), ttd(tgl(B[B.length - 1].tanggal))
  ], true)]));

  /* ===== 6. PROGRAM EVALUASI ===== */
  // Pemilik 20 Des 2026 (1A 2A 3A): bentuk soal mengikuti fase untuk semua materi; kolom jumlah soal/skor maksimal dan KKTP;
  // B. Sumatif Akhir Semester (tanggal dari sekolah, tidak ditebak); C. Ketentuan.
  // Mapel dengan jumlah soal sendiri (PJOK 22 Des 2026: Fase B 10 soal, Fase C 15 soal): I.soalFase menggantikan bawaan.
  const ev = [], rencanaFase = (I.soalFase && I.soalFase[I.fase]) || buatRPP.SOAL_FASE[I.fase] || buatRPP.SOAL_FASE.C;
  const kosong = Object.fromEntries(Object.entries(rencanaFase).map(([k, n]) => [k, new Array(n).fill(0)]));
  const kktpMateri = m => { const no = m.tp.map(t => t.no); return Math.round(no.reduce((a, x) => a + ((PS.kktp && PS.kktp[x]) || 75), 0) / no.length); };
  [[1, s1, smt1Materi], [2, s2, I.materi]].filter(([smt]) => dibeli(smt)).forEach(([smt, s, mats]) => {
    mats.forEach(m => {
      const ul = s.baris.find(b => b.jenis === 'Ulangan' && b.materi === m);
      const ulHitung = s.hitung.filter(b => b.jenis === 'Ulangan' && b.materi === m), sambung = ulHitung.find(b => b.lanjutan);
      const lanjut = ul ? s.baris.find(b => b.no > ul.no && b.jenis === 'Cadangan') : null;
      const butir = m.sumatif ? buatRPP.butirSumatif(m.sumatif) : null;
      const bentuk = I.karya ? (I.karya === 'musik' ? 'Unjuk kerja: penampilan dan lembar pengamatan, dinilai dengan rubrik' : 'Unjuk kerja: karya dan lembar pengamatan, dinilai dengan rubrik') : buatRPP.ringkasBentuk(m.sumatif || kosong) + (I.praktik ? '; praktik: unjuk kerja ' + (m.sumatifPraktik ? m.sumatifPraktik.aspek.length + ' aspek' : 'dengan rubrik') + ' (TP ' + m.tp.filter(t => /^4\./.test(t.no)).map(t => t.no).join(', ') + ')' : '');
      const jumlah = I.karya ? (m.sumatifKarya ? m.sumatifKarya.aspek.length + ' aspek / skor ' + m.sumatifKarya.aspek.length * 4 : 'sesuai rubrik') : butir ? butir.length + ' soal / skor ' + butir.reduce((a, b) => a + b.skor, 0)
        : Object.values(rencanaFase).reduce((a, n) => a + n, 0) + ' soal / skor sesuai kunci';
      ev.push([String(smt), ul ? String(ul.minggu) : '-', ul ? hariTgl(ul.tanggal) + (sambung ? '; pembahasan 1 JP ' + hariTgl(sambung.tanggal) : '') : 'tidak muat', ul ? String(jpOf(ulHitung)) : '', m.judul, m.tpRapor, m.tp.map(t => t.no).join(', '), bentuk,
        jumlah, String(kktpMateri(m)), 'Remedial/pengayaan: ' + (ul ? M.waktuRemedial((ulHitung[ulHitung.length - 1] || ul).tanggal, lanjut && lanjut.tanggal, M.tglDari(K.jendela[smt].selesai), lanjut && hariTgl(lanjut.tanggal)) : 'sesudah sumatif')]);
    });
  });
  const sas = [[1, smt1Materi], [2, I.materi]].filter(([smt]) => dibeli(smt)).map(([smt, mats]) => [String(smt), 'Sesuai jadwal sekolah, sesudah ' + K.jendela[smt].selesai,
    mats.map(m => m.judul).join('; '), I.karya ? (I.karya === 'musik' ? 'Pentas musik kelas' : 'Pameran karya kelas') + ' atau portofolio satu semester; jadwal mengikuti ketentuan sekolah.' : 'Jadwal, bentuk, dan jumlah soal mengikuti ketentuan sekolah.']);
  const bentukAda = new Set([[1, smt1Materi], [2, I.materi]].filter(([smt]) => dibeli(smt)).flatMap(([, mats]) => mats.flatMap(m => Object.entries(m.sumatif || kosong).filter(([, x]) => Array.isArray(x) && x.length).map(([k]) => k))));
  const ketentuan = [
    'Sumatif akhir materi dilaksanakan sesudah semua TP dalam materi itu selesai dipelajari.',
    'Nilai = skor ÷ skor maksimal × 100.',
    ...(I.praktik ? ['Setiap materi dinilai dua kali: tes tertulis untuk TP teori (3.x) dan tes unjuk kerja dengan rubrik skor 1–4 untuk TP praktik (4.x). Kedua nilai diolah sendiri di e-Rapor.'] : []),
    I.karya ? 'Murid dengan nilai di bawah KKTP mengikuti remedial (' + (I.karya === 'musik' ? 'berlatih lagi' : 'memperbaiki atau melengkapi karya') + ' pada aspek yang belum tuntas, lalu dinilai ulang) pada waktu di kolom Tindak lanjut; murid yang mencapai KKTP mengikuti pengayaan.' : 'Murid dengan nilai di bawah KKTP mengikuti remedial (pembelajaran ulang pada TP yang belum tuntas, lalu tes ulang) pada waktu di kolom Tindak lanjut; murid yang mencapai KKTP mengikuti pengayaan.',
    I.karya ? 'Penskoran: setiap aspek rubrik diberi skor 1 sampai 4. ' + (I.karya === 'musik' ? 'Lembar' : 'Karya dan lembar') + ' pengamatan disimpan dalam map portofolio murid.'  : 'Penskoran: ' + [['pg', 'PG 1'], ['pgk', 'PG kompleks 2 bila semua jawaban benar, 1 bila sebagian benar tanpa pilihan salah, selain itu 0'], ['kategori', 'kategori 1 per pernyataan'],
      ['jodoh', 'menjodohkan 1 per pasangan yang tepat'], ['isian', 'isian 1'], ['uraian', 'uraian sesuai pedoman penskoran']].filter(([k]) => bentukAda.has(k)).map(x => x[1]).join('; ') + '.', // hanya bentuk yang ada (25 Des 2026)
    bankRPP.some(r => dibeli(smtBank(r))) ? (I.karya ? 'Tugas ' + (I.karya === 'musik' ? 'bermusik' : 'berkarya') + ', rubrik, dan lembar penilaian tersedia di berkas 4 RPP dan Tugas Sumatif untuk materi yang RPP-nya ada dalam paket.' : 'Kisi-kisi, soal, kunci, dan pedoman penskoran tersedia di berkas 4 RPP dan Soal Sumatif untuk materi yang RPP-nya ada dalam paket; soal materi lain disusun mengikuti bentuk soal di tabel A.')
      : 'Soal disusun mengikuti bentuk soal di tabel A.'];
  KAKI = 'Program Evaluasi'; tabel.longgar = true;
  hasil.push(await simpan(nama('6 Program Evaluasi'), [halaman([
    ...kop('PROGRAM EVALUASI', teksSmt, [['Jadwal', jadwalTeks]]),
    H('A. Sumatif Akhir Materi', 2),
    tabel(['Smt', 'Mg', 'Hari, Tanggal', 'JP', 'Materi', 'TP Rapor', I.karya ? 'TP dinilai' : 'TP diujikan', I.karya ? 'Bentuk penilaian' : 'Bentuk soal', I.karya ? 'Jumlah aspek / skor maks.' : 'Jumlah soal / skor maks.', 'KKTP (nilai minimal)', 'Tindak lanjut'], ev, [5, 4, 10, 4, 12, 16, 7, 11, 7, 8, 16]),
    H('B. Sumatif Akhir Semester', 2),
    tabel(['Smt', 'Waktu', 'Cakupan materi', 'Keterangan'], sas, [5, 30, 40, 25]),
    H('C. Ketentuan', 2),
    ...ketentuan.map((x, i) => P((i + 1) + '. ' + x, { indent: { left: 360, hanging: 360 }, after: 40, size: 20, keepNext: true })),
    P('', { keepNext: true }), ttd(dibeli(1) ? tanggalTahunan : tanggalTtd) // memuat semester 1: sama dengan ATP dan Prota (25 Des 2026)
  ], true)]));
  tabel.longgar = false;

  // Lembar kartu siap gunting (Matematika kelas awal, pemilik 22 Des 2026): satu berkas per semester yang dibeli, tanpa sampul berhias.
  if (I.kartu) {
    const buatKartu = require('./kartu')(D, { T, P, H, tabel, kop, LEBAR: L_TEGAK });
    for (const smt of SMT) if (I.kartu[smt]) {
      LEBAR = L_TEGAK;
      hasil.push(await simpan(nama('7 Lembar Kartu Siap Gunting Semester ' + smt), [halaman(buatKartu(I.kartu[smt], smt, PS.murid.jumlah, buatRPP.aturKelompok(PS.murid.jumlah).kel), false, 'Lembar Kartu')]));
    }
  }

  return { berkas: hasilBerkas, jurnal: jurnalTerisi, ringkas: { cek, smt1: { pertemuan: s1.baris.length, padu: s1.baris.filter(x => x.tpGabung).length, belajar: s1.baris.filter(x => x.jenis === 'Belajar').length, jp: jpOf(s1.baris), jpResmi: jpResmi(s1), catatan: s1.catatan }, smt2: { pertemuan: B.length, padu: B.filter(x => x.tpGabung).length, belajar: B.filter(x => x.jenis === 'Belajar').length, jp: jpOf(B), jpResmi: jpResmi(s2), catatan: s2.catatan }, jpSetahun, rpp: nomorRPP, kelompok: R ? R.kelompok.bagi : '' } };
};
};

});
def("pesanan", function (module) {
// Pesanan (data formulir) -> semua berkas Word, satu folder per mapel. Tanpa AI.
// pesanan: { id, sekolah, npsn, status: 'negeri'|'swasta', kota, guru, nipGuru, kepala, nipKepala, jumlahMurid, hariSekolah: 5|6,
//            paket: [{ kode: 'ipas-6', jadwal: [{ hari: 1..6, jp, jamKe, waktu }] }] }
const ROMAWI = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];

/** Periksa kelengkapan pesanan sebelum dicetak. Kembalikan daftar masalah (kosong = siap). */
function periksaPesanan(p, BANK, periksaJadwal, A) {
  const m = [];
  [['sekolah', 'Nama satuan pendidikan'], ['kota', 'Kota/kabupaten'], ['guru', 'Nama guru'], ['kepala', 'Nama kepala sekolah']]
    .forEach(([k, l]) => { if (!String(p[k] || '').trim()) m.push(l + ' belum diisi.'); });
  if (p.status === 'negeri') {
    if (!/^\d{18}$/.test(String(p.nipGuru || '').replace(/\s/g, ''))) m.push('NIP guru harus 18 angka (sekolah negeri).');
    if (!/^\d{18}$/.test(String(p.nipKepala || '').replace(/\s/g, ''))) m.push('NIP kepala sekolah harus 18 angka (sekolah negeri).');
  }
  if (p.npsn && !/^\d{8}$/.test(String(p.npsn))) m.push('NPSN harus 8 angka.');
  const n = Number(p.jumlahMurid);
  if (!A.banyakKelas(p.jadwalKelas) && !(n >= 1 && n <= 60)) m.push('Jumlah murid harus 1–60.');
  if (!(p.paket || []).length) m.push('Belum memilih mapel.');
  if (!p.jadwalKelas) m.push('Jadwal pelajaran kelas belum diisi.');
  else A.periksa(p.jadwalKelas, Number(p.hariSekolah)).forEach(x => m.push(x));
  if (p.jenisGuru) A.masalahJenisGuru(p.jenisGuru, (p.paket || []).map(it => infoPaket(BANK.mapel[it.kode])), p.jadwalKelas).forEach(x => m.push(x));
  const smt = semesterPesanan(p);
  if (p.semester != null && !smt.length) m.push('Belum memilih semester.');
  (p.paket || []).forEach(it => {
    const b = BANK.mapel[it.kode];
    if (!b) { m.push('Mapel ' + it.kode + ' belum tersedia.'); return; }
    // Pesanan formulir baru menyebut semester; hanya semester yang sudah siap boleh dipesan.
    if (p.semester != null) smt.filter(x => !semesterSiap(b).includes(x)).forEach(x => m.push(b.judul + ': semester ' + x + ' belum tersedia.'));
    const jk = p.jadwalKelas && A.untukKelas(p.jadwalKelas, b.isi.kelas);
    if (p.jadwalKelas && !jk) { m.push(b.judul + ': paket ini untuk kelas ' + b.isi.kelas + '.'); return; }
    if (p.jadwalKelas && b.struktur) A.masalahPola(jk, b.struktur, it.kode).forEach(x => m.push(b.judul + ': ' + x));
    else periksaJadwal(jadwalPaket(p, it, b, A), b.isi.jpPerMinggu, Number(p.hariSekolah)).masalah.forEach(x => m.push(b.judul + ': ' + x));
  });
  return m;
}

/** Keterangan paket untuk pemeriksaan jenis guru. */
function infoPaket(b) { return b ? { struktur: b.struktur, agama: b.agama, kelas: b.isi.kelas } : {}; }

/** Semester yang dibeli: [1], [2], atau [1, 2]. Pesanan lama tanpa semester = setahun. */
function semesterPesanan(p) {
  if (p.semester == null) return [1, 2];
  const a = (Array.isArray(p.semester) ? p.semester : [p.semester]).map(Number);
  return [1, 2].filter(x => a.includes(x));
}

/** Semester yang sudah siap dijual untuk satu mapel: yang punya bank RPP. */
function semesterSiap(b) {
  if (!b || !b.rpp || !b.rpp.length) return [];
  const ada = b.rpp.map(r => Number(r.semester || b.isi.semester || 2));
  return [1, 2].filter(x => ada.includes(x));
}

/** Jadwal satu paket selalu dari kisi jadwal kelas (jam ke- ikut). */
function jadwalPaket(p, it, b, A) {
  return p.jadwalKelas && b.struktur ? A.jadwalMapel(p.jadwalKelas, b.struktur) : (it.jadwal || []);
}

/** Nama folder mapel di paket pesanan, mis. 'IPAS Kelas VI'. */
function folderMapel(b) { return (b.isi.mapel || b.isi.namaMapel || b.judul) + ' Kelas ' + ROMAWI[b.isi.kelas]; }

/** Ubah pesanan menjadi bentuk masukan pencetak satu mapel. */
function keMasukan(p, it, b, K, A) {
  const bersih = s => String(s || '').trim();
  return {
    semester: semesterPesanan(p), pisah: !!p.pisah, excel: !!p.excel, sampul: p.sampul || null, hariSekolah: Number(p.hariSekolah), tanggalTtd: K.tanggalTtd, jurnalKelas: !!p.jadwalKelas, jadwal: jadwalPaket(p, it, b, A).map(j => ({ hari: Number(j.hari), jp: Number(j.jp), jamKe: bersih(j.jamKe), waktu: bersih(j.waktu) })),
    murid: { jumlah: Number(p.jumlahMurid) },
    identitas: { sekolah: bersih(p.sekolah).toUpperCase(), npsn: bersih(p.npsn), status: p.status === 'swasta' ? 'swasta' : 'negeri', ta: '2026/2027', tempat: bersih(p.kota),
      jabatanGuru: b.isi.jabatanGuru || 'Guru Kelas ' + ROMAWI[b.isi.kelas], labelGuru: b.isi.jabatanGuru ? 'Guru' : 'Guru Kelas', menit: 35, guru: bersih(p.guru), nip: bersih(p.nipGuru).replace(/\s/g, ''), kepala: bersih(p.kepala), nipKepala: bersih(p.nipKepala).replace(/\s/g, '') }
  };
}

// olah = { nama: async (berkas, bank, semester) => berkas }: pengolah hasil Word mapel tertentu (b.isi.olah), mis. petunjuk soal berbahasa Jawa.
module.exports = function (buatMapel, periksaJadwal, A, jurnalKelas, olah) {
  return {
    periksa: (p, BANK) => periksaPesanan(p, BANK, periksaJadwal, A),
    semesterPesanan, semesterSiap, folderMapel,
    /** Semua berkas pesanan, urut 1–6: [{ nama: '<no> <dokumen> <Mapel> Kelas <romawi>.docx', base64 }] */
    buat: async function (p, BANK) {
      const masalah = periksaPesanan(p, BANK, periksaJadwal, A);
      if (masalah.length) throw new Error('Pesanan belum lengkap: ' + masalah.join(' '));
      // Guru Pendidikan Agama (pemilik 25 Des 2026): beberapa kelas dalam satu pesanan. Setiap kelas dicetak seperti pesanan satu kelas;
      // Jadwal di setiap folder memuat seluruh jam mengajar guru itu.
      if (A.banyakKelas(p.jadwalKelas)) {
        const jk = p.jadwalKelas, hasil = [], ring = [];
        for (const it of p.paket) {
          const b = BANK.mapel[it.kode], k = b.isi.kelas;
          const h = await this.buat(Object.assign({}, p, { paket: [it], kelas: k, jumlahMurid: Number(jk.murid[k]),
            jadwalGuru: jk.kelas.length > 1 ? Object.assign({}, jk, { agama: b.agama }) : null, jadwalKelas: A.untukKelas(jk, k) }), BANK);
          h.berkas.forEach(f => { if (!hasil.some(x => x.nama === f.nama)) hasil.push(f); }); ring.push(...h.ringkas);
        }
        return { berkas: hasil, ringkas: ring };
      }
      const semua = [], ringkas = [], terisi = {};
      let K, identitas;
      for (const it of p.paket) {
        const b = BANK.mapel[it.kode]; K = BANK.kalender[b.kalender];
        // Jendela semester khusus kelas (kelas VI semester 2 lebih pendek): dipakai juga oleh Jurnal kelas.
        const jk = (K.jendelaKelas || {})[b.isi.kelas];
        if (jk) K = Object.assign({}, K, { jendela: Object.assign({}, K.jendela, jk), jendelaKelas: null });
        const PS = keMasukan(p, it, b, K, A);
        // Jadwal dan Jurnal berlaku untuk satu kelas: bila guru kelas memesan beberapa mapel, tanda tangannya guru kelas.
        if (!identitas || !b.isi.jabatanGuru) identitas = PS.identitas;
        const h = await buatMapel(PS, b.isi, b.rpp, K);
        if (b.isi.olah) { if (!(olah || {})[b.isi.olah]) throw new Error(b.judul + ': pengolah Word "' + b.isi.olah + '" tidak ada di pencetak ini.'); h.berkas = await olah[b.isi.olah](h.berkas, b, semesterPesanan(p)); }
        // Pesanan yang disiapkan Admin (pemilik 21 Des 2026): satu folder per mapel.
        h.berkas.forEach(f => semua.push({ nama: p.pisah ? folderMapel(b) + '/' + f.nama : f.nama, base64: f.base64 }));
        ringkas.push(Object.assign({ mapel: b.judul }, h.ringkas));
        if (b.struktur) terisi[b.struktur === 'jawa' ? A.slotJawa(p.jadwalKelas) : b.struktur] = h.jurnal;
      }
      // Satu Jurnal Mengajar Harian untuk kelas: semua jam, semua mapel (keputusan pemilik 20 Des 2026).
      if (p.jadwalKelas) {
        // Guru Pendidikan Agama: Jadwal dan Jurnal menyebut agamanya.
        const ag = p.jadwalKelas.hanya === 'agama' && BANK.mapel[p.paket[0].kode].agama;
        if (ag) p = Object.assign({}, p, { jadwalKelas: Object.assign({}, p.jadwalKelas, { agama: ag }) });
        const jd = await jurnalKelas.buatJadwal(Object.assign({}, p, { identitas }, p.jadwalGuru ? { jadwalKelas: p.jadwalGuru } : {}), K.jendela[1].mulai); // dokumen tahunan: bertanggal hari pertama tahun pelajaran
        semua.push({ nama: jd.nama, base64: jd.base64 });
        for (const smt of semesterPesanan(p)) {
          const isi = {}; Object.keys(terisi).forEach(k => { isi[k] = terisi[k][smt] || {}; });
          const j = await jurnalKelas.buat(Object.assign({}, p, { identitas }), K, isi, smt);
          semua.push({ nama: j.nama, base64: j.base64 });
          ringkas.push({ jurnalKelas: { semester: smt, baris: j.baris, hari: j.hari } });
        }
      }
      if (p.pisah) {
        // Jadwal dan Jurnal kelas ikut di setiap folder mapel, supaya setiap ZIP mapel lengkap.
        const kelasan = semua.filter(f => !f.nama.includes('/')), mapelan = semua.filter(f => f.nama.includes('/'));
        const folder = [...new Set(mapelan.map(f => f.nama.split('/')[0]))], hasil = mapelan.slice();
        folder.forEach(fd => kelasan.forEach(f => hasil.push({ nama: fd + '/' + f.nama, base64: f.base64 })));
        hasil.sort((a, b) => a.nama.localeCompare(b.nama, 'id', { numeric: true }));
        return { berkas: hasil, ringkas };
      }
      // Urut nomor dokumen 1–6 (nama berkas diawali nomornya), stabil untuk beberapa mapel.
      semua.sort((a, b) => parseInt(a.nama) - parseInt(b.nama));
      return { berkas: semua, ringkas };
    }
  };
};

});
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
//   kisi: { '1': ['pp','pp','bin',...], ..., '6': [...] } // hari 1=Senin; isi per jam ke-1..10; '' = kosong
// }
'use strict';
module.exports = function (S) {
  var AGAMA = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Khonghucu'];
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

  var ROMAWI = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  function mapelAgama(k) { return S.mapelKelas(k).filter(function (m) { return m.kode === 'agama'; })[0]; }
  /** Jadwal guru agama untuk beberapa kelas? */
  function banyakKelas(jk) { return !!jk && jk.hanya === 'agama' && Array.isArray(jk.kelas); }
  /** Jadwal satu kelas dari jadwal mana pun; null bila kelas itu tidak ada di jadwal. */
  function untukKelas(jk, k) {
    k = Number(k);
    if (!banyakKelas(jk)) return jk && Number(jk.kelas) === k ? jk : null;
    if (jk.kelas.map(Number).indexOf(k) < 0) return null;
    var kisi = {};
    Object.keys(jk.kisi || {}).forEach(function (h) { kisi[h] = (jk.kisi[h] || []).map(function (x) { return x === 'agama' + k ? 'agama' : ''; }); });
    return { kelas: k, hanya: 'agama', kisi: kisi };
  }

  /** Semua isian kisi untuk kelas ini: [{ kode, nama, singkat, jp }] (jp = yang harus terisi seminggu). */
  function isianKisi(jk) {
    var kelas = bulat(jk && jk.kelas), out = [];
    if (banyakKelas(jk)) {
      return jk.kelas.filter(function (k) { return S.KELAS[k]; }).map(function (k) {
        return { kode: 'agama' + k, singkat: 'Kelas ' + ROMAWI[k], nama: (jk.agama ? 'Pendidikan Agama ' + jk.agama + ' dan Budi Pekerti ' : '') + 'Kelas ' + ROMAWI[k], jp: mapelAgama(k).jpMinggu, jenis: 'mapel' };
      });
    }
    if (!S.KELAS[kelas]) return out;
    // Guru Pendidikan Agama (25 Des 2026): hanya jam pelajaran agama; jk.agama = nama agama untuk Jadwal dan Jurnal.
    if (jk.hanya === 'agama') {
      var ag = mapelAgama(kelas);
      return [{ kode: 'agama', nama: jk.agama ? 'Pendidikan Agama ' + jk.agama + ' dan Budi Pekerti' : ag.nama, jp: ag.jpMinggu, jenis: 'mapel' }];
    }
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
    if (banyakKelas(jk)) {
      var kl = jk.kelas;
      if (!kl.length || kl.length > 6 || kl.some(function (k, i) { return !S.KELAS[k] || typeof k !== 'number' || kl.indexOf(k) !== i; })) return ['Pilih kelas yang diajar.'];
      kl.forEach(function (k) { var n = bulat((jk.murid || {})[k]); if (!(n >= 1 && n <= 60)) m.push('Jumlah murid Kelas ' + ROMAWI[k] + ' harus 1–60.'); });
    } else if (!S.KELAS[kelas]) return ['Pilih kelas I sampai VI.'];
    if (hariSekolah !== 5 && hariSekolah !== 6) return ['Pilih 5 atau 6 hari sekolah.'];
    if (jk.hanya != null && jk.hanya !== 'agama') return ['Jenis jadwal tidak dikenal.'];
    if (jk.hanya !== 'agama') {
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
   *  (6 JP = 3 hari, 7 JP = 3 hari, 8 JP = 4 hari). Jadwal 3 + 3 JP kurang hari, jadi ditolak sejak formulir. */
  function masalahPola(jk, kode, kodePaket) {
    // Paket Seni hanya untuk jenis seni yang diajarkan (23 Des 2026): paket srupa-n menuntut pilihan Seni Rupa.
    if (/^srupa-/.test(kodePaket || '') && jk.seni !== 'Seni Rupa') return ['paket ini berisi Seni Rupa. Pilih "Seni Rupa" pada jenis seni yang diajarkan.'];
    if (/^smusik-/.test(kodePaket || '') && jk.seni !== 'Seni Musik') return ['paket ini berisi Seni Musik. Pilih "Seni Musik" pada jenis seni yang diajarkan.'];
    if (/^kka-/.test(kodePaket || '') && jk.kka !== true) return ['pilih "Diadakan" pada Koding dan Kecerdasan Artifisial, lalu isi jamnya di jadwal, atau batalkan paket ini.'];
    if (kode === 'jawa') {
      var s = slotJawa(jk), x = s && jk.mulok[Number(s.slice(5)) - 1];
      if (!s) return ['isi Muatan Lokal dengan nama "Bahasa Jawa" (2 JP seminggu), atau batalkan paket ini.'];
      if (Number(x.jp) !== 2) return ['paket ini untuk 2 JP seminggu (sekarang ' + (Number(x.jp) || 0) + ' JP).'];
      // Semester 2 kelas VI TA 2026/2027 hanya punya 13 hari Sabtu, paketnya 14 pertemuan (25 Des 2026).
      if (kodePaket === 'jawa-6' && jadwalMapel(jk, kode).some(function (j) { return j.hari === 6; })) return ['hari Sabtu di semester 2 kurang satu pertemuan untuk paket ini. Taruh Bahasa Jawa pada hari Senin sampai Jumat.'];
    }
    var t = jadwalMapel(jk, kode), jp = t.reduce(function (a, p) { return a + p.jp; }, 0), m = [], perlu = Math.floor(jp / 2);
    t.forEach(function (j) { if (j.jp !== 2 && j.jp !== 3) m.push('untuk paket ini setiap pertemuan harus 2 atau 3 JP (hari ' + HARI[j.hari] + ' ' + j.jp + ' JP).'); });
    if (!m.length && t.length && t.length !== perlu) m.push('untuk paket ini ' + jp + ' JP seminggu harus dibagi dalam ' + perlu + ' hari (sekarang ' + t.length + ' hari).');
    return m;
  }

  /** Kecocokan jenis guru dengan paketnya (25 Des 2026). paket = [{ struktur, agama, kelas }].
   *  Guru kelas: jadwal lengkap, tanpa paket agama. Guru Pendidikan Agama: satu agama, satu paket untuk setiap kelas di jadwalnya. */
  function masalahJenisGuru(jenis, paket, jk) {
    var agama = paket.filter(function (p) { return p.struktur === 'agama'; }).length, hanya = !!(jk && jk.hanya);
    if (jenis === 'agama') {
      if (!agama || agama !== paket.length || paket.some(function (p) { return p.agama !== paket[0].agama; })) return ['Pesanan guru Pendidikan Agama berisi paket satu agama saja.'];
      var ada = paket.map(function (p) { return Number(p.kelas); }).sort().join(), minta = hanya ? [].concat(jk.kelas).map(Number).sort().join() : ada;
      if (ada !== minta) return ['Paket dan jadwal guru Pendidikan Agama harus untuk kelas yang sama, satu paket setiap kelas.'];
      return hanya ? [] : ['Jadwal untuk guru Pendidikan Agama hanya berisi jam pelajaran agama.'];
    }
    if (jenis !== 'kelas') return ['Paket untuk guru mata pelajaran ini segera hadir.'];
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

  return { AGAMA: AGAMA, banyakKelas: banyakKelas, untukKelas: untukKelas, masalahJenisGuru: masalahJenisGuru, HARI: HARI, SENI: SENI, MAKS_MULOK: MAKS_MULOK, MAKS_TAMBAHAN: MAKS_TAMBAHAN, MAKS_JP_TAMBAHAN: MAKS_JP_TAMBAHAN, CATATAN_TAMBAHAN: CATATAN_TAMBAHAN, MAKS_JP_KOK: MAKS_JP_KOK, JAM: JAM, struktur: S,
    daftarMapel: daftarMapel, isianKisi: isianKisi, pertemuanKisi: pertemuanKisi, periksa: periksa, jadwalMapel: jadwalMapel, masalahPola: masalahPola, slotJawa: slotJawa, rekapHari: rekapHari };
};

});
def("jurnal-kelas", function (module) {
// DOKUMEN TINGKAT KELAS (keputusan pemilik 20 Des 2026), dari kisi jadwal Langkah 1:
//  - 1 Jadwal Pelajaran Kelas <romawi>: kisi Senin–Sabtu × jam ke-, plus alokasi JP per mapel;
//  - 5 Jurnal Mengajar Harian Kelas <romawi> Semester 1 dan Semester 2: setiap hari sekolah, jam ke-1 sampai terakhir.
// Dokumen dibuat atas nama guru dan diperiksa KS/pengawas: bagian atas seragam, tanpa kalimat penjelasan.
// Mapel yang dipesan paketnya: uraian kegiatan di jurnal terisi dari Promes/RPP. Mapel lain dikosongkan untuk ditulis guru.
module.exports = function (D, M, A) {
  // Pecahan [[a/b]] / [[c a/b]] dicetak bersusun (OMML), sama dengan inti/paket.js (Matematika, 22 Des 2026).
  const D0 = D;
  D = Object.assign(Object.create(D0), { Paragraph: class extends D0.Paragraph { constructor(o) {
    if (!(o && Array.isArray(o.children))) return super(o);
    const anak = o.children.flat(3), sp = Object.assign({}, o.spacing);
    if (anak.some(c => c instanceof D0.Math) && !(sp.line >= 360 && (!sp.lineRule || sp.lineRule === 'auto'))) { sp.line = 300; sp.lineRule = D0.LineRuleType.AT_LEAST; }
    super(Object.assign({}, o, { children: anak }, anak.some(c => c instanceof D0.Math) ? { spacing: sp } : {})); } } ,
    // Jarak tulisan dari garis tabel, sama dengan inti/paket.js (24 Des 2026).
    Table: class extends D0.Table { constructor(o) { super(Object.assign({ margins: { left: 108, right: 108, top: 0, bottom: 0 } }, o)); } } });
  const PECAHAN = /(\[\[(?:\d+ )?\d+\/\d+\]\])/;
  const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const tgl = d => d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear();
  const tglP = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  const SINGKAT = { agama: 'Pendidikan Agama', pp: 'Pend. Pancasila', bin: 'B. Indonesia', mtk: 'Matematika', ipas: 'IPAS', pjok: 'PJOK', bing: 'B. Inggris', kka: 'KKA' };
  const F = 'Arial', LEBAR = 14700;

  /** 'I' atau, untuk jadwal guru agama beberapa kelas, 'I–VI' / 'I, III, IV'. */
  const NK = k => !Array.isArray(k) ? ROM[k] : k.length > 2 && k[k.length - 1] - k[0] === k.length - 1 ? ROM[k[0]] + '–' + ROM[k[k.length - 1]] : k.map(x => ROM[x]).join(', ');
  /** Nama tampilan setiap isian kisi. */
  function namaIsian(jk) {
    const out = {};
    A.isianKisi(jk).forEach(x => {
      let nama = x.nama, pendek = x.singkat || SINGKAT[x.kode] || x.nama;
      if (x.kode === 'seni') { nama = 'Seni dan Budaya' + (jk.seni ? ' (' + jk.seni + ')' : ''); pendek = jk.seni || 'Seni'; }
      if (x.jenis === 'kok') { nama = 'Kokurikuler'; pendek = 'Kokurikuler'; }
      if (x.jenis === 'mulok') { nama = 'Muatan Lokal: ' + x.nama; pendek = x.nama; }
      out[x.kode] = { nama, pendek, jp: x.jp, jenis: x.jenis };
    });
    return out;
  }

  /** Baris jurnal (tanpa docx), supaya bisa diuji: [{ tanggal, hari, jamKe, nama, uraian, jenis }]. */
  function barisJurnal(jk, hariSekolah, K, terisi, smt) {
    smt = smt || 2;
    const isian = namaIsian(jk), out = [];
    const pk = A.pertemuanKisi(jk).per, perHari = {};
    Object.keys(pk).forEach(kode => pk[kode].forEach(p => { (perHari[p.hari] = perHari[p.hari] || []).push(Object.assign({ kode }, p)); }));
    Object.keys(perHari).forEach(h => perHari[h].sort((a, b) => a.mulai - b.mulai));
    const jendela = K.jendela[smt];
    for (let d = M.tglDari(jendela.mulai); d <= M.tglDari(jendela.selesai); d.setDate(d.getDate() + 1)) {
      const h = d.getDay();
      if (h < 1 || h > hariSekolah || K.libur[M.kunci(d)] || !perHari[h]) continue;
      perHari[h].forEach(p => {
        const x = isian[p.kode] || { nama: p.kode, jenis: '' };
        const isi = terisi[p.kode] && terisi[p.kode][M.kunci(d)];
        out.push({ tanggal: new Date(d), hari: h, jamKe: p.jamKe, jp: p.jp, nama: x.nama, uraian: isi || '', jenis: x.jenis });
      });
    }
    return out;
  }

  /* ---------- pembantu docx ---------- */
  const T = (t, o = {}) => { const r = Object.assign({ text: String(t), font: F, size: o.size || 20 }, o);
    if (!PECAHAN.test(r.text)) return new D.TextRun(r);
    return r.text.split(PECAHAN).filter(Boolean).map(x => { const m = /^\[\[(?:(\d+) )?(\d+)\/(\d+)\]\]$/.exec(x);
      if (!m) return new D.TextRun(Object.assign({}, r, { text: x }));
      const run = y => new D.MathRun(y);
      return new D.Math({ children: (m[1] ? [run(m[1])] : []).concat(new D.MathFraction({ numerator: [run(m[2])], denominator: [run(m[3])] })) }); }); };
  const P = (t, o = {}) => new D.Paragraph({ children: Array.isArray(t) ? t : [T(t, o)], alignment: o.align, style: o.tab ? 'Kaki' : undefined, tabStops: o.tab ? [{ type: D.TabStopType.RIGHT, position: o.tab }] : undefined, spacing: { after: o.after == null ? 60 : o.after }, keepNext: o.keepNext, keepLines: o.keepNext });
  const sel = (t, w, o = {}) => new D.TableCell({ children: String(t).split('\n').map(x => P(x, { size: o.size || 18, after: 0, bold: o.bold, align: o.align, keepNext: o.lanjut })),
    width: { size: w, type: D.WidthType.DXA }, verticalAlign: o.atas ? D.VerticalAlign.TOP : D.VerticalAlign.CENTER, shading: o.isi ? { fill: o.isi, type: D.ShadingType.CLEAR, color: 'auto' } : undefined });
  const lebarKolom = (pr, lebar) => { const tot = pr.reduce((a, b) => a + b, 0); return pr.map(x => Math.round(x / tot * (lebar || LEBAR))); };
  const tabelBiasa = (kepala, isi, pr, o = {}) => {
    const L = o.lebar || LEBAR, w = lebarKolom(pr, L);
    return new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED,
      rows: [new D.TableRow({ tableHeader: true, children: kepala.map((k, i) => sel(k, w[i], { bold: true, isi: 'E7EEF7', align: D.AlignmentType.CENTER, size: o.size })) })]
        .concat(isi.map(r => new D.TableRow({ cantSplit: true, height: o.tinggi ? { value: o.tinggi, rule: D.HeightRule.ATLEAST } : undefined,
          children: r.map((c, i) => sel(c, w[i], { size: o.size, align: (o.tengah || []).includes(i) ? D.AlignmentType.CENTER : undefined, bold: r.tebal })) }))) });
  };
  const LBL = id => (id.status || 'negeri') === 'negeri' ? 'NIP' : 'NIY';
  const ttd = (id, tanggal) => {
    const blok = (atas, nm, no) => [P(atas[0], { align: D.AlignmentType.CENTER, after: 0 }), P(atas[1], { align: D.AlignmentType.CENTER, after: 900 }),
      P([T(nm, { bold: true, underline: {} })], { align: D.AlignmentType.CENTER, after: 0 })].concat(no ? [P(LBL(id) + '. ' + no, { align: D.AlignmentType.CENTER })] : []);
    return new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, borders: D.TableBorders.NONE, layout: D.TableLayoutType.FIXED, columnWidths: [LEBAR / 2, LEBAR / 2],
      rows: [new D.TableRow({ cantSplit: true, children: [
        new D.TableCell({ width: { size: LEBAR / 2, type: D.WidthType.DXA }, children: blok(['Mengetahui,', 'Kepala Sekolah'], id.kepala, id.nipKepala) }),
        new D.TableCell({ width: { size: LEBAR / 2, type: D.WidthType.DXA }, children: blok([id.tempat + ', ' + tanggal, id.jabatanGuru], id.guru, id.nip) })] })] });
  };
  /** Bagian atas seragam (sama susunannya dengan dokumen mapel). */
  // kanan: isi di sebelah kanan identitas (mis. tabel alokasi JP di Jadwal), supaya dokumen muat satu halaman.
  const kop = (judul, id, kelas, semester, tambahan, kanan) => {
    const LI = kanan ? Math.round(LEBAR * .45) : LEBAR, w0 = kanan ? Math.round(LI * .4) : Math.round(LEBAR * .2), w1 = Math.round(LI * .025), w = [w0, w1, LI - w0 - w1];
    // Jurnal: "Kelas / Fase" seperti dokumen lain (pemilik 20 Des 2026); Jadwal tetap "Kelas" (sudah disetujui).
    const kls = kanan ? ['Kelas', NK(kelas)] : ['Kelas / Fase', ROM[kelas] + ' / ' + (kelas <= 2 ? 'A' : kelas <= 4 ? 'B' : 'C')];
    const rows = [['Satuan Pendidikan', id.sekolah], ['NPSN', id.npsn || '-'], kls, ['Semester', semester], [id.labelGuru || 'Guru Kelas', id.guru]].concat(tambahan || []);
    const info = new D.Table({ width: { size: LI, type: D.WidthType.DXA }, margins: { left: 0, right: 108, top: 0, bottom: 0 }, borders: D.TableBorders.NONE, layout: D.TableLayoutType.FIXED, columnWidths: w,
      rows: rows.map(([a, b]) => new D.TableRow({ children: [sel(a, w[0], { size: 20, atas: true }), sel(':', w[1], { size: 20, atas: true }), sel(b, w[2], { size: 20, atas: true })] })) });
    const judulP = [P([T(judul, { bold: true, size: 28 })], { align: D.AlignmentType.CENTER, after: 0 }), P([T('TAHUN PELAJARAN ' + id.ta, { bold: true })], { align: D.AlignmentType.CENTER, after: 200 })];
    if (!kanan) return judulP.concat([info, P('', { after: 120 })]);
    const LK = LEBAR - LI;
    return judulP.concat([new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, borders: D.TableBorders.NONE, layout: D.TableLayoutType.FIXED, columnWidths: [LI, LK],
      rows: [new D.TableRow({ children: [new D.TableCell({ width: { size: LI, type: D.WidthType.DXA }, children: [info] }),
        new D.TableCell({ width: { size: LK, type: D.WidthType.DXA }, children: kanan(LK) })] })] }), P('', { after: 120 })]);
  };
  // Sampul berhias (pemilik 22 Des 2026): bila pesanan membawa p.sampul = { tema, gambar(jenis) }.
  const buatSampul = require('./sampul').buat(D);
  let sampulKini = null; // { p, jenis, smt, kelas } diisi tepat sebelum dokumen() dipanggil
  const kepala = () => {
    const k = sampulKini; sampulKini = null;
    const g = k && k.p.sampul && k.p.sampul.gambar && k.p.sampul.gambar(k.jenis);
    if (!g) return [];
    const id = k.p.identitas;
    return [buatSampul({ tema: k.p.sampul.tema, gambar: g, mapel: 'Kelas ' + NK(k.kelas), kelasSmt: 'Semester ' + k.smt, ta: id.ta,
      guru: id.guru, nipLabel: LBL(id), nip: id.nip, sekolah: id.sekolah })];
  };
  const kakiIsi = require('./kaki').isi;
  const dokumen = async (nama, anak, kaki, id) => {
    const doc = new D.Document({ styles: { default: { document: { run: { font: F, size: 20 } } }, paragraphStyles: [require('./kaki').GAYA] }, sections: [...kepala(), {
      properties: { page: { size: { orientation: D.PageOrientation.LANDSCAPE, width: 11906, height: 16838 }, margin: { top: 900, bottom: 900, left: 1000, right: 900 }, pageNumbers: { start: 1 } } },
      footers: { default: new D.Footer({ children: [P(kakiIsi(D, id, kaki, 14938), { tab: 14938 })] }) },
      children: anak }] });
    return { nama, base64: await D.Packer.toBase64String(doc) };
  };

  /** 1 Jadwal Pelajaran Kelas: kisi jam ke- × hari, lalu alokasi JP per minggu. tanggalTtd = 'yyyy-mm-dd'. */
  async function buatJadwal(p, tanggalTtd) {
    const id = p.identitas, jk = p.jadwalKelas, kelas = Array.isArray(jk.kelas) ? jk.kelas.slice().sort() : Number(jk.kelas), hari = Number(p.hariSekolah);
    const isian = namaIsian(jk), kisi = jk.kisi || {};
    let jamAkhir = 0;
    for (let h = 1; h <= hari; h++) (kisi[h] || []).forEach((k, j) => { if (k) jamAkhir = Math.max(jamAkhir, j + 1); });
    const baris = [];
    for (let j = 1; j <= jamAkhir; j++) {
      const r = [String(j)];
      for (let h = 1; h <= hari; h++) { const k = (kisi[h] || [])[j - 1]; r.push(k && isian[k] ? isian[k].pendek : ''); }
      baris.push(r);
    }
    const jumlahHari = ['Jumlah JP'];
    A.rekapHari(jk, hari).forEach(r => jumlahHari.push(String(r.jp)));
    jumlahHari.tebal = true; baris.push(jumlahHari);
    const kepala = ['Jam ke'].concat(A.HARI.slice(1, hari + 1));
    const pk = A.pertemuanKisi(jk).per, alokasi = [];
    let total = 0;
    A.isianKisi(jk).forEach((x, i) => {
      const t = (pk[x.kode] || []).reduce((a, q) => a + q.jp, 0); total += t;
      alokasi.push([String(i + 1), isian[x.kode].nama, String(t)]);
    });
    const jml = ['', 'Jumlah', String(total)]; jml.tebal = true; alokasi.push(jml);
    // Muat satu halaman bersama tanda tangan (23 Des 2026): tinggi baris kisi mengikuti sisa ruang; jadwal 9–10 jam sedikit lebih rapat.
    const sisa = 10106 - 1000 - Math.max(7 * 235, 300 + (alokasi.length + 1) * 200) - 700 - 2100;
    const tinggi = Math.max(210, Math.min(360, Math.floor(sisa / (jamAkhir + 2)))), hurufKisi = tinggi >= 290 ? 20 : tinggi >= 250 ? 18 : 16;
    sampulKini = { p, jenis: 'jadwal', smt: '1 dan 2', kelas };
    return dokumen('1 Jadwal Pelajaran ' + (jk.agama && Array.isArray(jk.kelas) ? 'Pendidikan Agama ' + jk.agama + ' ' : '') + 'Kelas ' + NK(kelas) + '.docx', [
      // Satu halaman: identitas kiri, alokasi JP per minggu kanan, lalu kisi jadwal, lalu tanda tangan.
      ...kop('JADWAL PELAJARAN', id, kelas, '1 dan 2', [['Hari Sekolah', hari + ' hari (Senin–' + A.HARI[hari] + ')'], ['Alokasi 1 JP', id.menit + ' menit']],
        L => [P([T('Alokasi Waktu per Minggu', { bold: true, size: 18 })], { after: 40 }),
          tabelBiasa(['No', 'Mata Pelajaran / Kegiatan', 'JP'], alokasi, [6, 70, 10], { tengah: [0, 2], lebar: L - 240, size: 16 })]),
      tabelBiasa(kepala, baris, [11].concat(Array(hari).fill(15)), { tengah: [0, 1, 2, 3, 4, 5, 6], size: hurufKisi, tinggi }),
      P('', { keepNext: true }), ttd(id, tgl(M.tglDari(tanggalTtd)))
    ], 'Jadwal Pelajaran', id);
  }

  /** 5 Jurnal Mengajar Harian Kelas, satu semester. terisi = { kode: { 'yyyy-mm-dd': 'uraian' } }. */
  async function buat(p, K, terisi, smt) {
    smt = smt || 2;
    const id = p.identitas, jk = p.jadwalKelas, kelas = Number(jk.kelas);
    const w = lebarKolom([12, 6, 19, 34, 9, 9, 11]);
    const kepala = ['Hari, Tanggal', 'Jam ke', 'Mata Pelajaran', 'Materi / Uraian Kegiatan', 'Murid Hadir / Tidak Hadir', 'Terlaksana', 'Catatan / Paraf'];
    const B = barisJurnal(jk, Number(p.hariSekolah), K, terisi, smt);
    let hariKe = -1, kunciLama = '';
    const rows = [new D.TableRow({ tableHeader: true, children: kepala.map((k, i) => sel(k, w[i], { bold: true, isi: 'E7EEF7', align: D.AlignmentType.CENTER })) })];
    // Satu hari tidak terpotong ke halaman berikutnya; baris cukup tinggi untuk ditulis tangan (±1 cm).
    B.forEach((b, i) => {
      const k = M.kunci(b.tanggal), awal = k !== kunciLama;
      if (awal) { hariKe++; kunciLama = k; }
      // Hari terakhir juga dirantai ke tanda tangan supaya tanda tangan tidak terlempar sendirian ke halaman baru.
      const lanjut = i + 1 === B.length || M.kunci(B[i + 1].tanggal) === k;
      const o = x => Object.assign({ isi: hariKe % 2 ? 'F7F9FC' : undefined, lanjut }, x || {});
      rows.push(new D.TableRow({ cantSplit: true, height: { value: 560, rule: D.HeightRule.ATLEAST }, children: [
        sel(awal ? M.HARI[b.tanggal.getDay()] + ',\n' + tglP(b.tanggal) : '', w[0], o({ bold: awal })), sel(b.jamKe, w[1], o({ align: D.AlignmentType.CENTER })),
        sel(b.nama, w[2], o()), sel(b.uraian, w[3], o()), sel(awal ? '..... / .....' : '', w[4], o({ align: D.AlignmentType.CENTER })), sel('☐\u00A0Ya  ☐\u00A0Tidak', w[5], o({ align: D.AlignmentType.CENTER })), sel('', w[6], o())] }));
    });
    const akhir = B.length ? B[B.length - 1].tanggal : M.tglDari(K.jendela[smt].selesai);
    // Tanda tangan = baris terakhir tabel tanpa garis, jadi selalu satu halaman dengan hari terakhir.
    const tanpa = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    rows.push(new D.TableRow({ cantSplit: true, children: [new D.TableCell({ columnSpan: kepala.length, width: { size: LEBAR, type: D.WidthType.DXA },
      borders: { left: tanpa, right: tanpa, bottom: tanpa }, children: [P('', { after: 0 }), ttd(id, tgl(akhir)), P('', { after: 0 })] })] }));
    const hariBelajar = new Set(B.map(b => M.kunci(b.tanggal))).size;
    sampulKini = { p, jenis: 'jurnal', smt, kelas };
    const j = await dokumen('5 Jurnal Mengajar Harian Kelas ' + ROM[kelas] + ' Semester ' + smt + '.docx', [
      ...kop('JURNAL MENGAJAR HARIAN', id, kelas, String(smt), [['Jumlah Murid', p.jumlahMurid + ' murid'],
        ['Periode', (B.length ? tgl(B[0].tanggal) + ' s.d. ' + tgl(akhir) : '-') + ' (' + hariBelajar + ' hari efektif)']]),
      new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED, rows })
    ], 'Jurnal Mengajar Harian Semester ' + smt, id);
    return Object.assign(j, { baris: B.length, hari: hariBelajar });
  }
  return { buat, buatJadwal, barisJurnal, namaIsian };
};

});
var buatMapel = mods.paket(window.docx, mods.mesin, mods["bagian-rpp"]);
var A = mods["jadwal-kelas"](mods["struktur-sd"]);
var J = mods["jurnal-kelas"](window.docx, mods.mesin, A);
return { buatMapel: buatMapel, jurnalKelas: J, pesanan: mods.pesanan(buatMapel, mods.mesin.periksaJadwal, A, J), periksaJadwal: mods.mesin.periksaJadwal, aturKelompok: mods["bagian-rpp"].aturKelompok };
})();
