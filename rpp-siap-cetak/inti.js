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
    m.tp.forEach(t => {
      const n = Array.isArray(t.pertemuan) ? t.pertemuan.length : t.pertemuan;
      for (let k = 0; k < n; k++) u.push({ jenis: 'Belajar', materi: m, tp: t, ke: k + 1, dari: n, p: Array.isArray(t.pertemuan) ? t.pertemuan[k] : null });
    });
    u.push({ jenis: 'Ulangan', materi: m });
  });
  return u;
}

function susun(jendela, jadwal, libur, materiList) {
  const tgl = tanggalPertemuan(jendela, jadwal, libur), keg = urutanKegiatan(materiList);
  const catatan = [];
  if (keg.length > tgl.length) catatan.push('KURANG ' + (keg.length - tgl.length) + ' pertemuan: perlu menggabungkan pertemuan (dikerjakan Admin).');
  const awal = tglDari(jendela.mulai);
  const baris = tgl.map((t, i) => Object.assign({}, t, keg[i] || { jenis: 'Cadangan' },
    { minggu: Math.floor((t.tanggal - awal) / (7 * 864e5)) + 1, no: i + 1 }));
  return { baris, catatan, tersedia: tgl.length, terpakai: Math.min(keg.length, tgl.length) };
}

/** Pertemuan satu TP dibagi menjadi RPP berisi paling banyak 3 pertemuan (pola RPP SUPER). */
function bagiRata(n, maks) {
  const k = Math.ceil(n / maks), dasar = Math.floor(n / k), sisa = n % k, out = [];
  for (let i = 0; i < k; i++) out.push(dasar + (i < sisa ? 1 : 0));
  return out;
}

module.exports = { HARI, kunci, tglDari, periksaJadwal, tanggalPertemuan, urutanKegiatan, susun, bagiRata };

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
const NAMA_BENTUK = { pg: 'PG', pgk: 'PG kompleks', kategori: 'PG kompleks kategori', jodoh: 'menjodohkan', isian: 'isian', uraian: 'uraian' };
/** Semua butir sumatif berurutan: PG, PG kompleks, kategori, isian, uraian; skor PG 1, PG kompleks 2, kategori 1 per pernyataan, isian 1, uraian sesuai bank. */
function butirSumatif(s) {
  const out = [];
  (s.pg || []).forEach(q => out.push({ bentuk: 'pg', teks: q[0], opsi: q[1], kunci: q[2], skor: 1 }));
  (s.pgk || []).forEach(q => out.push({ bentuk: 'pgk', teks: q[0], opsi: q[1], kunci: q[2], skor: 2 }));
  (s.kategori || []).forEach(q => out.push({ bentuk: 'kategori', teks: q[0], label: q[1], pernyataan: q[2], skor: q[2].length }));
  (s.isian || []).forEach(q => out.push({ bentuk: 'isian', teks: q[0], kunci: q[1], skor: 1 }));
  (s.uraian || []).forEach(q => out.push({ bentuk: 'uraian', teks: q[0], kunci: q[1], skor: q[2] }));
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
  const gbr = (aset, berkas, maksL, maksT) => {
    const a = aset[berkas], skala = Math.min(maksL / a.lebar, maksT / a.tinggi);
    return new D.ImageRun({ type: 'jpg', data: a.data, transformation: { width: Math.round(a.lebar * skala), height: Math.round(a.tinggi * skala) } });
  };
  const rangkumanMurid = (m, u) => {
    const r = (m.rangkuman || {})[u.topik], aset = m.asetGambar || {};
    if (!r) return [];
    const L = c.lebar(), lpx = Math.round(L / 15) - 10, out = [];
    out.push(new D.Paragraph({ pageBreakBefore: true, keepNext: true, children: [T('Lampiran 11. Rangkuman Materi (dibagikan kepada murid)', { bold: true, size: 22 })], spacing: { after: 100 } }));
    out.push(new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: [L], borders: tanpaBingkai, rows: [new D.TableRow({ children: [new D.TableCell({
      width: { size: L, type: D.WidthType.DXA }, shading: { fill: BIRU, type: D.ShadingType.CLEAR, color: 'auto' }, margins: { top: 80, bottom: 80, left: 200, right: 200 },
      children: [PR([T('RANGKUMAN MATERI · ' + I.namaMapel + ' Kelas ' + KLS, { bold: true, size: 26, color: 'FFFFFF' })], { spacing: { after: 0 } }),
        PR([T('TP ' + u.tp + ' · ' + u.topik, { bold: true, size: 22, color: 'FFE08A' })], { spacing: { after: 0 } })] })] })] }));
    out.push(PR([T('Nama: ........................................     Tanggal: ..................', { size: 22, color: '555555' })], { spacing: { before: 100, after: 80 } }));
    out.push(PR([gbr(aset, r.utama[0], lpx, r.pasangan ? 290 : 360)], { alignment: D.AlignmentType.CENTER, spacing: { after: 20 } }));
    out.push(PR([T(r.utama[1], { size: 22, italics: true, color: '555555' })], { alignment: D.AlignmentType.CENTER, spacing: { after: 80 } }));
    r.poin.forEach((x, i) => out.push(PR([T((i + 1) + '. ', { bold: true, color: JINGGA })].concat(kaya(x)), { indent: { left: 360, hanging: 360 } })));
    if (r.pasangan) {
      const s2 = Math.round(L / 2);
      out.push(new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: [s2, L - s2], borders: tanpaBingkai, rows: [new D.TableRow({ cantSplit: true,
        children: r.pasangan.map(([g, ket], j) => new D.TableCell({ width: { size: j ? L - s2 : s2, type: D.WidthType.DXA },
          children: [PR([gbr(aset, g, Math.round(lpx / 2) - 20, 150)], { alignment: D.AlignmentType.CENTER, spacing: { before: 60, after: 20 } }),
            PR([T(ket, { size: 22, italics: true, color: '555555' })], { alignment: D.AlignmentType.CENTER, spacing: { after: 0 } })] })) })] }));
    }
    const garis = { style: D.BorderStyle.SINGLE, size: 18, color: JINGGA };
    out.push(PR([T('', { size: 22 })], { spacing: { after: 0, line: 200 } }));
    out.push(new D.Table({ width: { size: L, type: D.WidthType.DXA }, columnWidths: [L], rows: [new D.TableRow({ cantSplit: true, children: [new D.TableCell({
      width: { size: L, type: D.WidthType.DXA }, shading: { fill: 'FFF4D6', type: D.ShadingType.CLEAR, color: 'auto' }, margins: { top: 60, bottom: 60, left: 200, right: 200 },
      borders: { top: garis, bottom: garis, left: garis, right: garis },
      children: [PR([T('⭐ Yang harus kuingat untuk ulangan', { bold: true, color: 'C0501A', size: 22 })])].concat(r.ingat.map(x =>
        PR([T('☐ ', { color: 'C0501A' })].concat(kaya(x)), { indent: { left: 360, hanging: 360 }, spacing: { after: 30, line: 264 } }))) })] })] }));
    return out;
  };
  /** Pilihan PG (pemilik 20 Des 2026): bergeser ke kanan sejajar teks soal, dua lajur — A dan B di kiri, C dan D di kanan. */
  const GESER = 720;
  const opsiPG = opsi => {
    const w = c.lebar() - GESER, kiri = Math.round(w / 2), lajur = [kiri, w - kiri];
    const sel = (idx, lb) => new D.TableCell({ width: { size: lb, type: D.WidthType.DXA }, margins: { left: 0, right: 280, top: 0, bottom: 0 },
      children: idx.filter(j => j < opsi.length).map((j, k) => P('ABCD'[j] + '. ' + opsi[j], { diTabel: true, after: k ? 200 : 40, indent: { left: 360, hanging: 360 } })) });
    return new D.Table({ width: { size: w, type: D.WidthType.DXA }, indent: { size: GESER, type: D.WidthType.DXA }, columnWidths: lajur,
      layout: D.TableLayoutType.FIXED, borders: D.TableBorders.NONE,
      rows: [new D.TableRow({ cantSplit: true, children: [sel([0, 1], lajur[0]), sel([2, 3], lajur[1])] })] });
  };
  const ROM = c.ROM || [], KLS = ROM[I.kelas] || String(I.kelas);
  // KKTP dari KKTP ATP (sama dengan isian Excel KKTP, awal 75); KKTP sumatif = rata-rata KKTP ATP TP asalnya (pemilik 20 Des 2026).
  const kktpTp = no => (PS.kktp && PS.kktp[no]) || 75;
  const atpTp = no => (c.atp || []).find(x => x.no === no);
  const bank = c.bank; // materi dengan unit format RPP FLASH
  const n = PS.murid.jumlah, KEL = aturKelompok(n), SB = sebaran(n, PS.murid.sebaran);
  const isi = s => String(s).replace(/\{bagi\}/g, KEL.bagi).replace(/\{kel\}/g, KEL.kel);
  const metodeNama = m => KEL.jenis === 'kelompok' ? m : m.replace('Diskusi Kelompok', KEL.jenis === 'pasangan' ? 'Diskusi Berpasangan' : 'Kerja Mandiri Terbimbing');
  const negeri = (id.status || 'negeri') === 'negeri', label = negeri ? 'NIP' : 'NIY';
  const out = []; let nomorRPP = 0;
  const huruf = 'abcdefghij';
  const varian = l => KEL.jenis === 'kelompok' && l.rKelompok ? Object.assign({}, l, { k: l.kKelompok || l.k, r: l.rKelompok }) : l;
  const tebal = (a, b) => P([T(a, { bold: true }), T(b)]);
  const subjudul = t => H(t, 2);
  // Halaman baru (pemilik 20 Des 2026): setiap Pertemuan, LKPD, lembar asesmen formatif, sumatif, dan lembar pengamatan
  // dimulai di halaman baru, supaya guru langsung mencetak tanpa menekan Enter atau menyalin ke berkas lain.
  const subjudulBaru = t => new D.Paragraph({ pageBreakBefore: true, keepNext: true, children: [T(t, { bold: true, size: 22 })], spacing: { before: 0, after: 100 } });
  const tebalBaru = (t, o = {}) => new D.Paragraph({ pageBreakBefore: true, keepNext: true, alignment: o.align, children: [T(t, { bold: true })], spacing: { after: o.after == null ? 80 : o.after } });

  bank.forEach(m => {
    const mBank = I.materi.find(x => x.no === m.no);
    // nomor ke- per TP, untuk mencocokkan unit dengan baris Promes
    const posTP = {};
    m.unit.forEach(u => {
      nomorRPP++;
      const mulai = posTP[u.tp] || 0; posTP[u.tp] = mulai + u.pertemuan.length;
      const hari = u.pertemuan.map((p, k) => B.find(b => b.jenis === 'Belajar' && b.tp.no === u.tp && b.ke === mulai + k + 1));
      const jp = hari.map(b => b ? b.jp : 2);
      const totalJP = jp.reduce((a, b) => a + b, 0);
      const model = (u.model.kecil && KEL.kecil && n <= (u.model.pakaiKecilBila || 99)) ? u.model.kecil : u.model.besar;
      const cp = I.cp.find(x => x.kode === u.elemen);
      const f = u.formatif;
      const soal = [].concat(f.pg.map(q => ({ bentuk: 'Pilihan ganda', teks: q[0], opsi: q[1], kunci: q[2], ind: q[3], skor: 1 })),
        f.isian.map(q => ({ bentuk: 'Isian singkat', teks: q[0], kunci: q[1], ind: q[2], skor: 1 })),
        f.uraian.map(q => ({ bentuk: 'Uraian', teks: q[0], kunci: q[1], skor: q[2], ind: q[3] })));
      const kktp = kktpTp(u.tp), maks = soal.reduce((a, s) => a + s.skor, 0), minimal = Math.ceil(kktp / 100 * maks);
      const pakaiHalaman = u.pertemuan.some(p => p.langkah.some(l => /halaman/i.test(l.r.join(' '))));

      if (out.length) out.push(BR());
      /* ---------- KEPALA ---------- */
      // Bagian atas seragam dengan dokumen lain (pemilik 20 Des 2026); baris khusus RPP menyusul.
      out.push(H('RENCANA PELAKSANAAN PEMBELAJARAN', 0));
      out.push(P([T('TAHUN PELAJARAN ' + id.ta, { bold: true })], { align: D.AlignmentType.CENTER, after: 120 }));
      out.push(P('"' + u.judul + '"', { align: D.AlignmentType.CENTER, bold: true, italics: true, after: 200 }));
      out.push(info([
        ['Satuan Pendidikan', id.sekolah], ['NPSN', id.npsn || '-'], ['Mata Pelajaran', I.namaMapel], ['Kelas / Fase', KLS + ' / ' + I.fase],
        ['Semester', String(I.semester)], ['Guru Kelas', id.guru], ['Materi', m.judul], ['Topik', u.topik + ' (TP ' + u.tp + ')'],
        ['Jumlah Pertemuan', u.pertemuan.length + ' pertemuan (' + jp.map((x, k) => 'Pertemuan ' + (k + 1) + ': ' + x + ' JP').join('; ') + ')'],
        ['Alokasi Waktu', totalJP + ' JP × ' + id.menit + ' menit = ' + totalJP * id.menit + ' menit'],
        ['Jumlah Murid', n + ' murid'],
        ['Hari / Tanggal', hari.map((b, k) => 'Pertemuan ' + (k + 1) + ': ' + (b ? hariTgl(b.tanggal) : '-')).join('\n')]
      ]));

      /* ---------- A. IDENTIFIKASI ---------- */
      out.push(H('A. IDENTIFIKASI'));
      out.push(subjudul('A.1 Identifikasi Murid'));
      out.push(P('Kelas ' + KLS + ' berisi ' + n + ' murid. ' + 'Sebaran kemampuan awal' + ' pada materi ini: ' + SB.bimbingan + ' murid perlu bimbingan, ' + SB.cukup + ' murid cukup, dan ' + SB.mahir + ' murid mahir' + '. '
        + 'Murid yang perlu bimbingan umumnya masih sulit membayangkan benda langit yang tidak dapat dilihat langsung, sehingga dibantu peragaan benda nyata dan kartu bantuan. '
        + 'Murid yang mahir diberi pertanyaan tantangan dan peran menjelaskan kepada teman. '
        + (KEL.jenis === 'kelompok' ? 'Jumlah murid memungkinkan kerja kelompok heterogen.' : KEL.jenis === 'pasangan' ? 'Karena kelas kecil, kegiatan dilakukan berpasangan agar setiap murid aktif.' : 'Karena jumlah murid sangat sedikit, setiap murid bekerja sendiri dengan pendampingan langsung guru.')));
      out.push(subjudul('A.2 Dimensi Profil Lulusan'));
      out.push(tabel(['No', 'Dimensi', 'Subdimensi'], m.dpl.map((d, i) => [String(i + 1), d.dimensi, d.sub]), [8, 40, 52]));
      out.push(P('Rujukan: Keputusan Kepala BSKAP Nomor 058/H/KR/2025.', { size: 18, italics: true }));

      /* ---------- B. DESAIN ---------- */
      out.push(H('B. DESAIN PEMBELAJARAN'));
      out.push(subjudul('B.1 Tujuan Pembelajaran'));
      out.push(P(u.tujuan.replace(/kelas \d/, 'kelas ' + KLS)));
      out.push(P('Indikator ketercapaian:', { bold: true, after: 40 }));
      u.indikator.forEach((x, i) => out.push(P((i + 1) + '. ' + x, { indent: { left: 360 }, after: 30 })));
      // TP dan KP persis seperti ATP, ditambah TP e-Rapor (pemilik 20 Des 2026: guru tidak bolak-balik dokumen lain).
      const ra = atpTp(u.tp), kpTp = (ra && ra.kp) || [];
      out.push(P([T('TP ' + u.tp + ' (ATP): ', { bold: true }), T(ra ? (Array.isArray(ra.tp) ? ra.tp.join(' ') : ra.tp) : u.tpTeks)], { before: 80, after: 30 }));
      if (kpTp.length) {
        out.push(P([T('Keterampilan proses:', { bold: true, size: 20 })], { after: 20, keepNext: true }));
        kpTp.forEach(x => out.push(P(x, { size: 20, indent: { left: 360 }, after: 20 })));
      }
      out.push(P([T('TP e-Rapor: ', { bold: true }), T(m.tpRapor || '')], { after: 80 }));
      out.push(subjudul('B.2 Praktik Pedagogis'));
      out.push(tebal('Model pembelajaran: ', model.nama + '. ' + model.alasan));
      out.push(tabel(['No', 'Tahap Sintaks', 'Kegiatan pada Pembelajaran Ini'], model.sintaks.map((s, i) => [String(i + 1), s[0], isi(s[1])]), [8, 28, 64]));
      out.push(P(''));
      out.push(tabel(['No', 'Metode', 'Diterapkan pada'], u.metode.map((x, i) => [String(i + 1), metodeNama(x[0]), x[1]]), [8, 30, 62]));
      out.push(subjudul('B.3 Kemitraan Pembelajaran'));
      const tugas = u.pertemuan.find(p => p.tugas);
      const mitra = [['Orang tua / wali', tugas ? 'Mendampingi tugas: ' + tugas.tugas.bentuk.toLowerCase() + ' dan memberi paraf.' : 'Menanyakan kepada anak apa yang dipelajari hari ini dan mendengarkan penjelasannya.', tugas ? 'Antara Pertemuan ' + (u.pertemuan.indexOf(tugas) + 1) + ' dan ' + (u.pertemuan.indexOf(tugas) + 2) : 'Sesudah setiap pertemuan']];
      if (KEL.jenis !== 'individu') mitra.push(['Teman sebaya', 'Menjadi tutor sebaya bagi teman yang belum mampu.', 'Langkah mengaplikasi']);
      out.push(tabel(['Mitra', 'Peran', 'Dilibatkan pada'], mitra, [25, 50, 25]));
      out.push(subjudul('B.4 Lingkungan Pembelajaran'));
      out.push(P('Budaya belajar:', { bold: true, after: 30 }));
      ['Murid berani bertanya dan menyampaikan pendapat tanpa takut salah.', 'Murid saling membantu dan menghargai jawaban teman.', 'Murid bekerja hati-hati dan merapikan kembali alat setelah dipakai.'].forEach(x => out.push(BL(x)));
      out.push(P('Ruang fisik:', { bold: true, after: 30 }));
      ['Ruang kelas dengan meja yang dapat ditata untuk ' + (KEL.jenis === 'kelompok' ? KEL.g + ' kelompok' : KEL.jenis === 'pasangan' ? 'kerja berpasangan' : 'kerja mandiri') + '.', 'Papan tulis dan dinding kelas untuk memajang hasil kerja.']
        .concat(pakaiHalaman ? ['Halaman sekolah yang terkena sinar Matahari untuk kegiatan di luar kelas.'] : []).forEach(x => out.push(BL(x)));
      out.push(subjudul('B.5 Pemanfaatan Digital'));
      out.push(P('Tidak wajib. Bila sekolah memiliki proyektor atau PID, guru dapat menayangkan gambar atau video pendek yang sesuai materi sebagai pengganti poster.'));

      /* ---------- C. PENGALAMAN BELAJAR ---------- */
      out.push(new D.Paragraph({ pageBreakBefore: true, keepNext: true, children: [T('C. PENGALAMAN BELAJAR', { bold: true, size: 24 })], spacing: { before: 0, after: 100 } }));
      out.push(P('Pembelajaran berlangsung dalam ' + u.pertemuan.length + ' pertemuan. ' + u.pertemuan.map((p, k) => 'Pertemuan ' + (k + 1) + ': ' + p.fokus.charAt(0).toLowerCase() + p.fokus.slice(1)).join(' ') + ' Setiap pertemuan bergerak dari memahami, mengaplikasi, sampai merefleksi.'));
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
        const menitPertemuan = jp[k] * id.menit, jumlah = langkah.reduce((a, l) => a + l.m, 0);
        if (jumlah !== menitPertemuan) throw new Error('Menit tidak pas: RPP ' + nomorRPP + ' pertemuan ' + (k + 1) + ' ' + jumlah + ' ≠ ' + menitPertemuan);
        out.push((k ? subjudulBaru : subjudul)('C.' + (k + 1) + ' Pertemuan ' + (k + 1) + ' (' + jp[k] + ' JP — ' + menitPertemuan + ' menit)' + (hari[k] ? ' · ' + hariTgl(hari[k].tanggal) : '')));
        out.push(tebal('Fokus: ', p.fokus));
        let kelompokSebelum = null;
        langkah.forEach(l => {
          const kunci = l.t + '|' + l.pr.join(',');
          if (l.t !== kelompokSebelum) {
            const pr = [...new Set(langkah.slice(langkah.indexOf(l)).filter((x, i, a) => a.slice(0, i + 1).every(y => y.t === l.t)).flatMap(x => x.pr))];
            out.push(new D.Paragraph({ keepNext: true, shading: { fill: 'E7EEF7', type: D.ShadingType.CLEAR, color: 'auto' }, spacing: { before: 120, after: 60 },
              children: [T('Pengalaman Belajar: ' + l.t, { bold: true, size: 21 }), T('  ·  Prinsip Pembelajaran: ' + pr.join(', '), { size: 20, italics: true })] }));
            kelompokSebelum = l.t;
          }
          nomorLangkah++;
          out.push(P([T('Langkah ' + nomorLangkah + ' · ' + l.m + ' menit', { bold: true }), T(l.jp3 ? '  (JP ke-3)' : '', { italics: true, size: 20 })], { keepNext: true, after: 30 }));
          out.push(P(isi(l.k), { keepNext: true, after: 30 }));
          const kpL = (m.kpLangkah || {})[u.topik + '|' + (k + 1) + '|' + l._i];
          if (kpL) out.push(P([T('Keterampilan proses: ', { bold: true, size: 20 }), T(kpL.join(', '), { size: 20 })], { indent: { left: 720 }, keepNext: true, after: 30 }));
          l.r.forEach((x, i) => out.push(P(huruf[i] + ') ' + isi(x), { indent: { left: 360 }, after: 20 })));
          if (l.q && l.q.length) out.push(P([T('Pertanyaan pemantik: ', { italics: true }), T(l.q.map(q => '"' + q + '"').join(' '))], { indent: { left: 720 }, after: 20 }));
          out.push(P([T('Perangkat: ', { italics: true }), T(l.alat)], { indent: { left: 720 }, after: 20, size: 20 }));
          if (l.akhir) out.push(P('Pelaksanaan Asesmen Formatif Akhir TP (lihat D.3), nomor 1–' + soal.length + '.', { indent: { left: 720 }, size: 20, italics: true }));
          else if (l.soal && l.soal.length) out.push(P('Membekali murid untuk soal asesmen nomor ' + l.soal.join(', ') + '.', { indent: { left: 720 }, size: 20, italics: true }));
        });
        out.push(P('Jumlah waktu Pertemuan ' + (k + 1) + ': ' + jumlah + ' menit dari ' + menitPertemuan + ' menit.', { bold: true, size: 20, after: 120 }));
      });
      if (tugas) {
        out.push(P('Tugas antarpertemuan:', { bold: true, after: 40 }));
        out.push(tabel(['Bentuk', 'Hasil yang dibawa', 'Pendamping'], [[tugas.tugas.bentuk, tugas.tugas.produk, tugas.tugas.pendamping]], [35, 45, 20]));
      }

      /* ---------- D. ASESMEN ---------- */
      const aa = u.asesmenAwal;
      out.push(H('D. ASESMEN PEMBELAJARAN'));
      out.push(subjudul('D.1 Asesmen Awal (Diagnostik)'));
      out.push(info([['Waktu', 'Awal Pertemuan 1, Langkah 1'], ['Teknik', aa.teknik]]));
      out.push(P('Instrumen:', { bold: true, after: 30 }));
      aa.instrumen.forEach((x, i) => out.push(P((i + 1) + '. ' + x, { indent: { left: 360 }, after: 20 })));
      out.push(tabel(['Kategori', 'Kriteria', 'Tindak lanjut'], [
        ['Sudah Mampu', aa.sudah, 'Diberi pertanyaan tantangan dan peran tutor sebaya.'],
        ['Sebagian Mampu', aa.sebagian, 'Mengikuti kegiatan biasa dengan pengecekan guru pada langkah mengaplikasi.'],
        ['Belum Mampu', aa.belum, 'Didampingi guru lebih dahulu dan diberi kartu bantuan.']], [20, 45, 35]));
      out.push(tebal('Pemanfaatan hasil: ', 'hasil asesmen awal dipakai untuk menyusun pengelompokan dan menentukan murid yang didampingi lebih dahulu.'));
      out.push(tebal('Dasar pengelompokan murid: ', KEL.dasar));
      out.push(subjudul('D.2 Asesmen Formatif'));
      out.push(tabel(['Teknik', 'Instrumen', 'Umpan balik'], [
        ['Pengamatan kegiatan', 'Lembar Pengamatan Dimensi Profil Lulusan (Lampiran 6)', 'Pujian spesifik dan pertanyaan arahan saat murid bekerja.'],
        ['Pemeriksaan LKPD dan tiket keluar', 'LKPD dan tiket keluar (Lampiran 3)', 'Catatan singkat pada LKPD; kekeliruan umum dibahas pada pertemuan berikutnya.'],
        ['Tes tertulis akhir TP', 'Soal Asesmen Formatif Akhir TP (Lampiran 4)', 'Pembahasan bersama sesudah soal dikumpulkan.']], [25, 40, 35]));
      out.push(P('Semua indikator (1–' + u.indikator.length + ') diukur oleh soal: ' + u.indikator.map((x, i) => 'indikator ' + (i + 1) + ' → nomor ' + soal.map((s, j) => s.ind === i + 1 ? j + 1 : 0).filter(Boolean).join(', ')).join('; ') + '.', { size: 20 }));
      out.push(subjudul('D.3 Asesmen Formatif Akhir TP'));
      out.push(tabel(['Teknik', 'Bentuk Soal', 'Jumlah Nomor', 'Skor Maksimal', 'Rumus Nilai', 'Kriteria Ketuntasan'], [[
        'Tes tertulis', [f.pg.length + ' pilihan ganda', f.isian.length + ' isian singkat', f.uraian.length + ' uraian'].join(', '), String(soal.length), String(maks),
        'Nilai = skor ÷ ' + maks + ' × 100', 'Nilai minimal ' + kktp + ' sesuai KKTP TP ' + u.tp + ' (skor minimal ' + minimal + ' dari ' + maks + ')']], [13, 21, 12, 15, 19, 20]));
      out.push(P('Soal, kunci jawaban, dan pedoman penskoran ada di Lampiran 4 dan 5. Sumatif akhir materi "' + m.judul + '" dilaksanakan sesuai Program Evaluasi.', { size: 20 }));
      out.push(subjudul('D.4 Kriteria Ketercapaian Tujuan Pembelajaran'));
      out.push(tabel(['Kriteria', 'Memenuhi', 'Belum Memenuhi'], [
        ['Asesmen formatif (proses)', 'Murid mengerjakan LKPD dengan benar dan menunjukkan level Cakap pada dimensi profil lulusan.', 'LKPD belum lengkap atau masih keliru; dimensi profil masih level Berkembang.'],
        ['Asesmen formatif akhir TP', 'Nilai minimal ' + kktp + ' sesuai KKTP TP ' + u.tp + ' (skor minimal ' + minimal + ').', 'Nilai di bawah ' + kktp + '.'],
        ['Rencana tindak lanjut', 'Pengayaan: pertanyaan tantangan atau membantu teman.', 'Remedial: penjelasan ulang dengan benda nyata, lalu mengerjakan soal serupa.']], [25, 40, 35]));

      /* ---------- LAMPIRAN ---------- */
      out.push(BR());
      out.push(H('LAMPIRAN', 0));
      out.push(subjudul('Lampiran 1. Rujukan Capaian Pembelajaran'));
      out.push(P([T('Elemen ' + cp.nama + ': ', { bold: true }), T(cp.cp, { size: 20 })]));
      out.push(P('Sumber: Keputusan Kepala BSKAP Nomor 046/H/KR/2025.', { size: 18, italics: true }));
      out.push(subjudulBaru('Lampiran 2. Bahan Ajar'));
      (m.bahanAjar[u.bahan || u.tp] || []).forEach(x => out.push(P(x, { size: 21 })));
      out.push(subjudulBaru('Lampiran 3. Lembar Kerja Murid (LKPD)'));
      u.pertemuan.forEach((p, k) => {
        const lk = varian(p.langkah.find(l => !l.jp3 && l.t === 'Mengaplikasi' && !l.akhir));
        out.push(k ? tebalBaru(p.lkpd, { after: 40 }) : P(p.lkpd, { bold: true, after: 40, keepNext: true }));
        out.push(info([[KEL.jenis === 'individu' ? 'Nama' : KEL.jenis === 'pasangan' ? 'Nama pasangan' : 'Nama anggota kelompok', '........................................................................'], ['Tujuan', p.fokus]]));
        out.push(P('Petunjuk:', { bold: true, after: 20 }));
        lk.r.filter(x => !/\{bagi\}/.test(x)).forEach((x, i) => out.push(P((i + 1) + '. ' + isi(x), { indent: { left: 360 }, after: 20 })));
        out.push(P('Hasil kerja:', { bold: true, after: 20 }));
        for (let i = 0; i < 5; i++) out.push(P('..................................................................................................................................', { after: 40 }));
      });
      if (tugas) {
        const tg = tugas.tugas;
        out.push(subjudulBaru('Lembar Tugas: ' + tg.bentuk));
        out.push(P(tg.petunjuk));
        tg.langkah.forEach((x, i) => out.push(P((i + 1) + '. ' + x, { indent: { left: 360 }, after: 20 })));
        out.push(tabel(tg.kolom, Array.from({ length: tg.baris }, () => tg.kolom.map(() => '\n\n')), tg.kolom.map((_, i) => i === 2 ? 40 : 20)));
      }
      out.push(subjudul('Lampiran 4. Kisi-kisi dan Soal Asesmen Formatif Akhir TP'));
      out.push(tabel(['No', 'Indikator', 'Bentuk', 'Skor'], soal.map((s, i) => [String(i + 1), u.indikator[s.ind - 1], s.bentuk, String(s.skor)]), [8, 60, 20, 12]));
      out.push(tebalBaru(id.sekolah, { align: D.AlignmentType.CENTER, after: 0 }));
      out.push(P('SOAL ASESMEN FORMATIF AKHIR TP ' + u.tp + ' · ' + I.namaMapel + ' Kelas ' + KLS, { bold: true, align: D.AlignmentType.CENTER }));
      out.push(info([['Nama', '........................................'], ['Nomor Absen', '..........'], ['Nilai', '..........']]));
      out.push(P('Petunjuk: bacalah setiap soal dengan teliti, lalu kerjakan sendiri.', { italics: true, size: 20 }));
      let no = 0;
      out.push(P('I. Pilihan ganda: berilah tanda silang (X) pada jawaban yang benar!', { bold: true }));
      f.pg.forEach(q => { no++; out.push(P(no + '. ' + q[0], { after: 20, keepNext: true })); out.push(opsiPG(q[1])); });
      out.push(P('II. Isian: lengkapilah titik-titik berikut!', { bold: true }));
      f.isian.forEach(q => { no++; out.push(P(no + '. ' + q[0])); });
      out.push(P('III. Uraian: jawablah dengan jelas!', { bold: true }));
      f.uraian.forEach(q => { no++; out.push(P(no + '. ' + q[0])); out.push(P('..................................................................................................................................', { indent: { left: 360 } })); out.push(P('..................................................................................................................................', { indent: { left: 360 } })); });
      out.push(subjudulBaru('Lampiran 5. Kunci Jawaban dan Pedoman Penskoran'));
      out.push(tabel(['No', 'Kunci / jawaban yang diharapkan', 'Skor'], soal.map((s, i) => [String(i + 1), s.opsi ? s.kunci + '. ' + s.opsi['ABCD'.indexOf(s.kunci)] : s.kunci, String(s.skor)]), [8, 77, 15]));
      out.push(P('Uraian: skor penuh bila jawaban lengkap dan benar; skor sebagian bila baru sebagian benar; 0 bila kosong atau salah. Skor maksimal ' + maks + '. Nilai = skor ÷ ' + maks + ' × 100.', { size: 20 }));
      out.push(subjudulBaru('Lampiran 6. Lembar Pengamatan Dimensi Profil Lulusan'));
      out.push(tabel(['Subdimensi', 'Berkembang', 'Cakap', 'Mahir'], m.dpl.map(d => [d.dimensi + ': ' + d.sub, d.berkembang, d.cakap, d.mahir]), [19, 27, 27, 27]));
      out.push(P('Target level: Cakap. Diamati saat langkah mengaplikasi dan merefleksi. Beri tanda ✓ pada level yang tampak.', { size: 20 }));
      out.push(P(m.dpl.map((d, i) => 'S' + (i + 1) + ' = ' + d.sub).join('; ') + '. B = Berkembang, C = Cakap, M = Mahir.', { size: 20 }));
      const kolomAmat = ['No', 'Nama Murid'].concat(m.dpl.flatMap((d, i) => ['S' + (i + 1) + ' B', 'S' + (i + 1) + ' C', 'S' + (i + 1) + ' M']));
      out.push(tabel(kolomAmat, Array.from({ length: n }, (_, i) => [String(i + 1), ''].concat(m.dpl.flatMap(() => ['', '', '']))), [6, 40].concat(m.dpl.flatMap(() => [9, 9, 9]))));
      out.push(subjudul('Lampiran 7. Refleksi Pendidik'));
      ['Bagian kegiatan mana yang paling membantu murid memahami materi?', 'Murid mana yang belum mencapai tujuan, dan apa penyebabnya?', 'Apakah waktu setiap langkah cukup? Bagian mana yang perlu diubah?', 'Apa yang akan saya lakukan berbeda pada pertemuan berikutnya?']
        .forEach((x, i) => { out.push(P((i + 1) + '. ' + x, { after: 20 })); out.push(P('..................................................................................................................................')); });
      out.push(subjudul('Lampiran 8. Media dan Alat'));
      u.media.forEach(x => out.push(BL(x)));
      out.push(subjudul('Lampiran 9. Glosarium'));
      out.push(tabel(['Istilah', 'Arti'], m.glosarium, [25, 75]));
      out.push(subjudul('Lampiran 10. Daftar Pustaka'));
      ['Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi. Buku Siswa Ilmu Pengetahuan Alam dan Sosial untuk SD Kelas VI. Jakarta: Pusat Perbukuan.',
        'Keputusan Kepala BSKAP Nomor 046/H/KR/2025 tentang Capaian Pembelajaran.',
        'Keputusan Kepala BSKAP Nomor 058/H/KR/2025 tentang Dimensi, Subdimensi, dan Deskripsi Profil Lulusan.',
        'Panduan Pembelajaran dan Asesmen Edisi Revisi 2025.'].forEach(x => out.push(BL(x)));

      /* ---------- TANDA TANGAN ---------- */
      out.push(P(''));
      const L = c.lebar(), setengah = Math.round(L / 2);
      const blok = (atas, nama, nomor) => [P(atas[0], { align: D.AlignmentType.CENTER, diTabel: true, after: 0 }), P(atas[1], { align: D.AlignmentType.CENTER, diTabel: true, after: 900 }),
        P([T(nama, { bold: true, underline: {} })], { align: D.AlignmentType.CENTER, diTabel: true, after: 0 })].concat(nomor ? [P(label + '. ' + nomor, { align: D.AlignmentType.CENTER, diTabel: true })] : []);
      out.push(new D.Table({ width: { size: L, type: D.WidthType.DXA }, borders: D.TableBorders.NONE, layout: D.TableLayoutType.FIXED, columnWidths: [setengah, setengah],
        rows: [new D.TableRow({ cantSplit: true, children: [
          new D.TableCell({ width: { size: setengah, type: D.WidthType.DXA }, children: blok(['Mengetahui,', 'Kepala Sekolah'], id.kepala, id.nipKepala) }),
          new D.TableCell({ width: { size: setengah, type: D.WidthType.DXA }, children: blok([id.tempat + ', ' + tanggalTtd, id.jabatanGuru], id.guru, id.nip) })] })] }));

      /* ---------- LAMPIRAN 11: RANGKUMAN MATERI (paling akhir, sesudah tanda tangan) ---------- */
      rangkumanMurid(m, u).forEach(x => out.push(x));
    });

    /* ---------- SOAL SUMATIF AKHIR MATERI ---------- */
    const s = m.sumatif, ul = B.find(b => b.jenis === 'Ulangan' && b.materi === mBank);
    out.push(tebalBaru(id.sekolah, { align: D.AlignmentType.CENTER, after: 0 }));
    out.push(H('SOAL SUMATIF AKHIR MATERI ' + m.no + ': ' + m.judul.toUpperCase(), 0));
    out.push(info([['Mata Pelajaran / Kelas', I.namaMapel + ' / ' + KLS], ['Hari, tanggal', ul ? hariTgl(ul.tanggal) : '................'], ['Nama', '........................................'], ['Nomor Absen', '..........'], ['Nilai', '..........']]));
    out.push(P('Petunjuk: berdoalah sebelum mengerjakan; bacalah setiap soal dengan teliti.', { italics: true, size: 20 }));
    const butir = butirSumatif(s), ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI'];
    let bag = 0;
    const kepala = (k, t) => { if (butir.some(b => b.bentuk === k)) out.push(P(ROMAWI[bag++] + '. ' + t, { bold: true, keepNext: true })); };
    kepala('pg', 'Pilihan ganda: berilah tanda silang (X) pada jawaban yang benar!');
    butir.filter(b => b.bentuk === 'pg').forEach(b => { out.push(P(b.no + '. ' + b.teks, { after: 20, keepNext: true })); out.push(opsiPG(b.opsi)); });
    kepala('pgk', 'Pilihan ganda kompleks: berilah tanda centang (✓) pada SEMUA jawaban yang benar! Jawaban benar lebih dari satu.');
    butir.filter(b => b.bentuk === 'pgk').forEach(b => { out.push(P(b.no + '. ' + b.teks, { after: 20, keepNext: true }));
      b.opsi.forEach((o, j) => out.push(P('☐  ' + 'ABC'[j] + '. ' + o, { indent: { left: GESER }, after: j < b.opsi.length - 1 ? 0 : 80, keepNext: j < b.opsi.length - 1 }))); });
    kepala('kategori', 'Pilihan ganda kompleks kategori: bacalah teks, lalu berilah tanda centang (✓) pada kolom yang tepat untuk setiap pernyataan!');
    butir.filter(b => b.bentuk === 'kategori').forEach(b => {
      out.push(P(b.no + '. ' + b.teks, { after: 40, keepNext: true }));
      out.push(P('Tentukan ' + b.label[0] + ' atau ' + b.label[1] + ' untuk setiap pernyataan berikut!', { indent: { left: 360 }, keepNext: true }));
      out.push(tabel(['No', 'Pernyataan', b.label[0], b.label[1]], b.pernyataan.map((x, j) => [String(j + 1), x[0], '☐', '☐']), [7, 63, 15, 15]));
      out.push(P(''));
    });
    kepala('isian', 'Isian: lengkapilah titik-titik berikut!');
    butir.filter(b => b.bentuk === 'isian').forEach(b => out.push(P(b.no + '. ' + b.teks)));
    kepala('uraian', 'Uraian: jawablah dengan jelas!');
    butir.filter(b => b.bentuk === 'uraian').forEach(b => { out.push(P(b.no + '. ' + b.teks)); for (let r = 0; r < 3; r++) out.push(P('..................................................................................................................................', { indent: { left: 360 } })); });
    out.push(BR());
    out.push(H('Kunci Jawaban dan Pedoman Penskoran Sumatif Akhir Materi ' + m.no, 1));
    const maksS = butir.reduce((a, b) => a + b.skor, 0);
    const kunciTeks = b => b.bentuk === 'pg' ? b.kunci + '. ' + b.opsi['ABCD'.indexOf(b.kunci)]
      : b.bentuk === 'pgk' ? b.kunci.map(k => k + '. ' + b.opsi['ABC'.indexOf(k)]).join('; ')
      : b.bentuk === 'kategori' ? b.pernyataan.map((x, j) => (j + 1) + ') ' + x[1]).join('   ') : b.kunci;
    out.push(tabel(['No', 'Bentuk', 'Kunci / jawaban yang diharapkan', 'Skor'],
      butir.map(b => [String(b.no), { pg: 'PG', pgk: 'PG kompleks', kategori: 'Kategori', isian: 'Isian', uraian: 'Uraian' }[b.bentuk], kunciTeks(b), String(b.skor)]), [6, 12, 70, 12]));
    if (butir.some(b => b.bentuk === 'pgk' || b.bentuk === 'kategori'))
      out.push(P('Penskoran: PG kompleks skor 2 bila semua jawaban benar dipilih tanpa pilihan salah, skor 1 bila sebagian jawaban benar dipilih tanpa pilihan salah, selain itu 0. Kategori: skor 1 untuk setiap pernyataan yang tepat.', { size: 22 }));
    const asalRapor = [...new Set(m.unit.map(x => x.tp))], kktpS = Math.round(asalRapor.reduce((a, no) => a + kktpTp(no), 0) / asalRapor.length);
    out.push(P('Skor maksimal ' + maksS + '. Nilai = skor ÷ ' + maksS + ' × 100. Kriteria ketuntasan: nilai minimal ' + kktpS + ' sesuai KKTP TP e-Rapor (skor minimal ' + Math.ceil(kktpS / 100 * maksS) + ').', { bold: true }));
  });
  return { anak: out, jumlah: nomorRPP, kelompok: KEL, sebaran: SB };
};
module.exports.aturKelompok = aturKelompok;
module.exports.SOAL_FASE = SOAL_FASE;
module.exports.butirSumatif = butirSumatif;
module.exports.ringkasBentuk = ringkasBentuk;

});
def("paket", function (module) {
// PEMBUAT PAKET SIAP CETAK (inti, tanpa AI): 6 berkas Word untuk SATU mapel dari pesanan + bank isi + kalender.
// Dipakai di Node (uji) dan di peramban (halaman Admin). Keluaran: [{ nama, base64 }].
module.exports = function (D, M, buatRPP) {
return async function buatMapel(PS, I, bankRPP, K) {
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
const smt1Materi = I.semester1.map(m => ({ judul: m.materi, tpRapor: m.tpRapor, tp: m.tp.map(([no, n]) => ({ no, pertemuan: n })) }));
const s1 = M.susun(K.jendela[1], PS.jadwal, K.libur, smt1Materi);
const B = s2.baris;
const jpOf = arr => arr.reduce((a, b) => a + b.jp, 0);
// Semester yang dibeli (pemilik 20 Des 2026, 1A): Jadwal, ATP, Prota utuh setahun; Promes, RPP, Jurnal, Program Evaluasi hanya semester dibeli.
const SMT = (PS.semester && PS.semester.length ? PS.semester : [1, 2]).map(Number).filter(x => x === 1 || x === 2).sort();
const dibeli = smt => SMT.includes(smt);
const teksSmt = SMT.join(' dan ');

/* ---------- pembantu docx ---------- */
const F = 'Arial';
// KETIK (RPP, pemilik 20 Des 2026): seperti ketikan di laptop — Arial minimal 11, spasi 1,5, tabel spasi 1,
// butir "a)" / "1." bertakuk gantung supaya baris lanjutan sejajar dengan teksnya.
let KETIK = false;
const T = (t, o = {}) => { const r = Object.assign({ text: String(t), font: F }, o); r.size = KETIK ? Math.max(o.size || 22, 22) : (o.size || 22); return new D.TextRun(r); };
const BUTIR = /^\s*(\d+\.|[a-z]\))\s/;
const P = (t, o = {}) => {
  let after = o.after == null ? 80 : o.after, indent = o.indent;
  const sp = { after };
  if (KETIK) {
    sp.line = o.diTabel ? 240 : 360; sp.lineRule = D.LineRuleType.AUTO;
    if (!o.diTabel) {
      sp.after = Math.max(after, 120);
      if (typeof t === 'string' && BUTIR.test(t)) indent = { left: Math.max((indent && indent.left) || 0, 360) + 360, hanging: 360 };
    }
  }
  return new D.Paragraph({ children: Array.isArray(t) ? t : [T(t, o)], alignment: o.align, spacing: sp, indent, keepNext: o.keepNext });
};
const H = (t, lv = 1) => new D.Paragraph({ keepNext: true, children: [T(t, { bold: true, size: lv === 0 ? 28 : lv === 1 ? 24 : 22 })], alignment: lv === 0 ? D.AlignmentType.CENTER : undefined, spacing: { before: lv === 0 ? 0 : 200, after: 100 } });
const BL = t => new D.Paragraph({ children: [T(t)], bullet: { level: 0 }, spacing: KETIK ? { after: 120, line: 360, lineRule: D.LineRuleType.AUTO } : { after: 40 } });
const BR = () => new D.Paragraph({ children: [new D.PageBreak()] });
let LEBAR = 9800;
const sel = (t, o = {}) => new D.TableCell({
  children: (Array.isArray(t) ? t : String(t).split('\n')).map(x => x instanceof D.Paragraph ? x : P(x, { bold: o.bold, size: o.size || 20, after: 20, align: o.align, keepNext: o.lanjut, diTabel: true })),
  shading: o.isi ? { fill: o.isi, type: D.ShadingType.CLEAR, color: 'auto' } : undefined,
  width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined, verticalAlign: D.VerticalAlign.CENTER,
  margins: o.rapat ? { left: 15, right: 15, top: 0, bottom: 0 } : undefined
});
const tabel = (kolom, isi, lebar, warna) => {
  const pr = lebar || kolom.map(() => 1), tot = pr.reduce((a, b) => a + b, 0), w = pr.map(x => Math.round(x / tot * LEBAR));
  return new D.Table({
    width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED,
    rows: [new D.TableRow({ tableHeader: true, children: kolom.map((k, i) => sel(k, { bold: true, isi: 'E7EEF7', w: w[i], align: D.AlignmentType.CENTER })) })]
      .concat(isi.map((r, ri) => new D.TableRow({ cantSplit: true, children: r.map((c, i) => sel(c, { w: w[i], isi: warna ? warna(ri) : undefined })) })))
  });
};
const info = rows => new D.Table({
  width: { size: LEBAR, type: D.WidthType.DXA }, borders: D.TableBorders.NONE, layout: D.TableLayoutType.FIXED,
  columnWidths: [Math.round(LEBAR * .28), Math.round(LEBAR * .72)],
  rows: rows.map(([a, b]) => new D.TableRow({ children: [sel(a, { w: Math.round(LEBAR * .28) }), sel(': ' + b, { w: Math.round(LEBAR * .72) })] }))
});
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
    ['Semester', semester || '1 dan 2'], ['Guru Kelas', id.guru]].concat(tambahan || [])), P('', { after: 120 })];
// Catatan kaki: nama dokumen, nomor halaman (pemilik 20 Des 2026: "ATP, Halaman 1").
let KAKI = '';
const halaman = (anak, mendatar, kaki = KAKI) => ({
  properties: { page: { pageNumbers: { start: 1 }, size: mendatar ? { orientation: D.PageOrientation.LANDSCAPE, width: 11906, height: 16838 } : { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1100, right: 1000 } } },
  footers: { default: new D.Footer({ children: [P([T((kaki ? kaki + ', ' : '') + 'Halaman ', { size: 16, color: '555555' }), new D.TextRun({ children: [D.PageNumber.CURRENT], size: 16, font: F, color: '555555' })], { align: D.AlignmentType.RIGHT })] }) },
  children: anak
});
const simpan = async (nama, sections) => {
  const doc = new D.Document({ styles: { default: { document: { run: { font: F, size: 22 } } } }, sections });
  hasilBerkas.push({ nama: nama + '.docx', base64: await D.Packer.toBase64String(doc) });
  return nama;
};
const L_TEGAK = 9800, L_DATAR = 14700;
const tanggalTtd = tgl(M.tglDari(PS.tanggalTtd));
const jadwalTeks = PS.jadwal.map(j => HARI[j.hari] + ' ' + j.jp + ' JP').join(', ');
const warnaJenis = baris => ri => baris[ri].jenis === 'Ulangan' ? 'FFF2CC' : baris[ri].jenis === 'Cadangan' ? 'EEEEEE' : undefined;
const ketBaris = b => b.jenis === 'Belajar' ? 'TP ' + b.tp.no + ' pertemuan ' + b.ke + ' dari ' + b.dari + (b.p ? ': ' + b.p.judul : '')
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
    P(''), ttd(tanggalTtd)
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
    const pr = [4, 10, 12, 6, 48, 20], tot = pr.reduce((x, y) => x + y, 0), w = pr.map(x => Math.round(x / tot * LEBAR));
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
      for (let ri = 0; ri < daftar.length;) {
        const rp = raporDari(daftar[ri].no);
        let n = 1; while (rp && ri + n < daftar.length && raporDari(daftar[ri + n].no) === rp) n++;
        const akhir = smt === 2 && ri + n === daftar.length, o = x => Object.assign({ lanjut: akhir }, x || {});
        if (!rp) {
          // TP tanpa TP e-Rapor (mis. Keterampilan Proses): baris biasa, boleh terbelah bila sangat panjang.
          blok.push({ akhir, tinggi: tinggiTp(daftar[ri]), cantSplit: !Array.isArray(daftar[ri].tp), sel: isiBaris(daftar[ri], o).concat([isiSel('-', 5, o({ align: D.AlignmentType.CENTER }))]) });
        } else {
          // Satu TP e-Rapor dan semua TP asalnya = SATU baris tabel yang tidak boleh terbelah (tabel di dalam sel),
          // supaya kotak TP e-Rapor tidak pernah terpotong ke halaman berikutnya, untuk mapel/kelas apa pun.
          const lebarKiri = w.slice(0, 5).reduce((x, y) => x + y, 0);
          const dalam = new D.Table({ width: { size: lebarKiri, type: D.WidthType.DXA }, columnWidths: w.slice(0, 5), layout: D.TableLayoutType.FIXED,
            borders: { top: tanpa, bottom: tanpa, left: tanpa, right: tanpa, insideHorizontal: garis, insideVertical: garis },
            rows: daftar.slice(ri, ri + n).map(r => new D.TableRow({ cantSplit: true, children: isiBaris(r, o) })) });
          const selRapor = new D.TableCell({ width: { size: w[5], type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER,
            children: [P(rp.teks, { size: 20, after: 40, keepNext: akhir }), P('(' + (rp.asal.length > 1 ? 'gabungan TP ' + rp.asal.join(', ') : 'berdiri sendiri, TP ' + rp.asal[0]) + ')', { size: 18, italics: true, after: 20, keepNext: akhir })] });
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
          if (b.akhir) rows.push(new D.TableRow({ cantSplit: true, children: [new D.TableCell({ columnSpan: 6, borders: { left: tanpa, right: tanpa, bottom: tanpa }, children: [P(''), ttd(tanggal)] })] }));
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
            .concat(b.akhir ? [P(''), ttd(tanggal)] : [new D.Paragraph({ spacing: { before: 0, after: 0, line: 20, lineRule: D.LineRuleType.EXACT }, children: [] })]) })] }));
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
  const tabelTtd = (w, kepala, baris, tanggal, setelah = []) => {
    const rows = kepala.slice();
    baris.forEach((b, i) => {
      if (i < baris.length - 1) { rows.push(new D.TableRow({ cantSplit: true, children: b.sel })); return; }
      rows.push(new D.TableRow({ cantSplit: true, children: [new D.TableCell({ columnSpan: w.length, width: { size: LEBAR, type: D.WidthType.DXA },
        margins: { top: 0, bottom: 0, left: 0, right: 0 }, borders: { top: tanpa3, left: tanpa3, right: tanpa3, bottom: tanpa3 },
        children: [new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED,
          borders: { top: tanpa3, bottom: garis3, left: garis3, right: garis3, insideHorizontal: garis3, insideVertical: garis3 },
          rows: [new D.TableRow({ cantSplit: true, children: b.sel })] }), ...setelah, ...(setelah.length ? [] : [P('')]), ttd(tanggal)] })] }));
    });
    return new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED, rows });
  };
  // Kalimat TP + KP lengkap dalam satu sel, sama dengan ATP (pemilik 20 Des 2026: "lengkap dalam 1 kolom, agar guru fokus tidak bolak-balik dokumen lain").
  const kalimatTp = (no, besar, kecil) => { const r = atpSumber.find(x => x.no === no); if (!r) return [P('', { after: 0 })];
    const tp = Array.isArray(r.tp) ? r.tp : [r.tp], kp = r.kp || [];
    return tp.map(x => P(x, { size: besar, after: kp.length ? 40 : 20 }))
      .concat(kp.length ? [P([T('Keterampilan proses:', { size: kecil, bold: true })], { after: 10 })].concat(kp.map(x => P(x, { size: kecil, after: 10 }))) : []); };
  const TENGAH = D.AlignmentType.CENTER;
  const semesterData = [[1, s1, smt1Materi], [2, s2, I.materi]];
  const jpSetahun = jpOf(s1.baris) + jpOf(s2.baris);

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
        const jp = jpOf(s.baris.filter(b => b.jenis === 'Belajar' && b.tp === t));
        protaIsi.push({ sel: [sP(String(++noP), 0, { align: TENGAH }), sP(k ? '' : m.judul, 1), sP(t.no, 2, { align: TENGAH }), sP(kalimatTp(t.no, 20, 18), 3), sP(String(jp), 4, { align: TENGAH })] });
      });
      // Sumatif akhir materi: kalimat TP e-Rapor yang dinilai, sama dengan Promes (pemilik 20 Des 2026).
      const kodeSum = m.tp.length > 1 ? m.tp[0].no + '–' + m.tp[m.tp.length - 1].no : m.tp[0].no;
      protaIsi.push({ sel: [sP('', 0), sP('Sumatif akhir materi', 1, { bold: true }), sP(kodeSum, 2, { align: TENGAH }),
        sel([P([T('TP e-Rapor: ', { bold: true, size: 20 }), T(m.tpRapor || '', { size: 20 })], { after: 20 })], { w: wP[3] }),
        sP(String(jpOf(s.baris.filter(b => b.jenis === 'Ulangan' && b.materi === m))), 4, { align: TENGAH })] });
    });
    protaIsi.push(barisRingkas('Cadangan (remedial dan pengayaan)', jpOf(s.baris.filter(b => b.jenis === 'Cadangan'))));
    protaIsi.push(barisRingkas('Jumlah JP Semester ' + smt, jpOf(s.baris), 'E7EEF7'));
  });
  protaIsi.push(barisRingkas('Jumlah JP Setahun', jpSetahun, 'E7EEF7'));
  const prota = [
    ...kop('PROGRAM TAHUNAN (PROTA)', '1 dan 2', [['Alokasi Waktu', I.jpPerMinggu + ' JP per minggu']]),
    tabelTtd(wP, [new D.TableRow({ tableHeader: true, children: ['No', 'Lingkup Materi', 'Kode TP', 'Tujuan Pembelajaran', 'Alokasi Waktu (JP)']
      .map((k, i) => sP(k, i, { bold: true, isi: 'E7EEF7', align: TENGAH })) })], protaIsi, tanggalTahunan)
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
    const total = jpKolom(s.baris), kosong = total.map(x => !x);
    // Kolom TP melebar bila minggu sedikit, supaya kolom minggu tetap ±1,6% dan Promes muat satu halaman.
    const kiri = [3, 12, 5, 33 + Math.max(0, 28 - kolom.length), 3], tot = 100, sisa = (tot - kiri.reduce((x, y) => x + y, 0)) / kolom.length;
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
        const bs = s.baris.filter(b => b.jenis === 'Belajar' && b.tp === t);
        isi.push({ sel: [sM(String(++no), 0, { align: TENGAH }), sM(k ? '' : m.judul, 1), sM(t.no, 2, { align: TENGAH }), sM(kalimatTp(t.no, kecil, 15), 3), sM(String(jpOf(bs)), 4, { align: TENGAH })].concat(jpKolom(bs).map(selMinggu)) });
      });
      const ul = s.baris.filter(b => b.jenis === 'Ulangan' && b.materi === m);
      // Sumatif akhir materi menilai TP e-Rapor; kalimatnya ditampilkan supaya guru tahu dasar penilaiannya.
      const kode = m.tp.length > 1 ? m.tp[0].no + '–' + m.tp[m.tp.length - 1].no : m.tp[0].no;
      isi.push({ sel: [sM(String(++no), 0, { align: TENGAH }), sM('Sumatif akhir materi', 1, { bold: true }), sM(kode, 2, { align: TENGAH }),
        sel([P([T('TP e-Rapor: ', { bold: true, size: kecil }), T(m.tpRapor || '', { size: kecil })], { after: 20 })], { w: w[3] }), sM(String(jpOf(ul)), 4, { align: TENGAH })].concat(jpKolom(ul).map(selMinggu)) });
    });
    const cad = s.baris.filter(b => b.jenis === 'Cadangan');
    isi.push({ sel: [sM(String(++no), 0, { align: TENGAH }), sM('Cadangan', 1), sM('', 2), sM('Remedial dan pengayaan.', 3), sM(String(jpOf(cad)), 4, { align: TENGAH })].concat(jpKolom(cad).map(selMinggu)) });
    isi.push({ sel: [new D.TableCell({ columnSpan: 4, width: { size: w[0] + w[1] + w[2] + w[3], type: D.WidthType.DXA }, shading: { fill: 'E7EEF7', type: D.ShadingType.CLEAR, color: 'auto' },
      children: [P([T('Jumlah JP', { bold: true, size: kecil })], { after: 0 })] }), sM(String(jpOf(s.baris)), 4, { align: TENGAH, bold: true, isi: 'E7EEF7' })]
      .concat(total.map((x, i) => sM(x ? String(x) : '', KM + i, { rapat: true, align: TENGAH, bold: true, isi: kosong[i] ? 'D9D9D9' : 'E7EEF7' }))) });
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
  hasil.push(await simpan(nama('3 Prota dan Promes'), bagian3));

  /* ===== 4. RPP + SUMATIF (format RPP FLASH) ===== */
  LEBAR = L_TEGAK;
  KETIK = true;
  const R = buatRPP({ D, T, P, H, BL, BR, tabel, info, I, M, B, id, PS, hariTgl, tgl, tanggalTtd, bank: bankRPP, lebar: () => LEBAR, atp: atpSumber, ROM });
  KETIK = false;
  const nomorRPP = R.jumlah;
  KAKI = 'RPP';
  // RPP hanya untuk semester yang dibeli dan punya bank RPP (I.semester).
  if (dibeli(I.semester || 2)) hasil.push(await simpan(nama('4 RPP dan Soal Sumatif Semester ' + (I.semester || 2)), [halaman(R.anak)]));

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
    ? 'TP ' + b.tp.no + ' pertemuan ' + b.ke + '/' + b.dari + ': ' + b.p.judul + '. ' + b.p.mengaplikasi[0] + (b.jp === 3 ? ' ' + b.p.tambahan[0] : '') + kpJurnal(b)
    : b.jenis === 'Ulangan' ? sumatifJurnal(b) + ', dilanjutkan pembahasan soal' + (b.jp === 3 ? ' dan tindak lanjut (JP ke-3).' : '.')
    : 'Penguatan materi, remedial bagi murid yang belum tuntas, pengayaan bagi yang sudah tuntas.';
  // Pesanan lewat formulir memakai satu Jurnal Mengajar Harian KELAS (inti/jurnal-kelas.js); di sini hanya uraiannya yang diserahkan.
  // Semester 1 belum punya bank RPP rinci: uraian berisi TP, pertemuan ke-, dan materi.
  // Semester 1 (belum ada RPP): kalimat TP lengkap seperti ATP (pemilik 20 Des 2026).
  const tpAtp = no => { const r = atpSumber.find(x => x.no === no); return r ? (Array.isArray(r.tp) ? r.tp.join(' ') : r.tp) : ''; };
  const uraian1 = b => b.jenis === 'Belajar' ? 'TP ' + b.tp.no + ': ' + (tpAtp(b.tp.no) || b.materi.judul + '.') + ' (pertemuan ' + b.ke + ' dari ' + b.dari + ')'
    : b.jenis === 'Ulangan' ? sumatifJurnal(b) + ', dilanjutkan pembahasan soal.'
    : 'Penguatan materi, remedial bagi murid yang belum tuntas, pengayaan bagi yang sudah tuntas.';
  const jurnalTerisi = { 1: {}, 2: {} };
  s1.baris.forEach(b => { jurnalTerisi[1][M.kunci(b.tanggal)] = uraian1(b); });
  B.forEach(b => { jurnalTerisi[2][M.kunci(b.tanggal)] = uraian(b); });
  KAKI = 'Jurnal Mengajar Harian';
  if (!PS.jurnalKelas && dibeli(2)) hasil.push(await simpan(nama('5 Jurnal Mengajar Harian Semester 2'), [halaman([
    ...kop('JURNAL MENGAJAR HARIAN', '2', [['Periode', tgl(B[0].tanggal) + ' s.d. ' + tgl(B[B.length - 1].tanggal)]]),
    tabel(['No', 'Hari, Tanggal', 'Jam ke', 'JP', 'Uraian Kegiatan', 'Hadir / Tidak', 'Terlaksana', 'Catatan / Paraf'],
      B.map(b => [String(b.no), hariTgl(b.tanggal), b.jamKe, String(b.jp), uraian(b), '..... / .....', '', '']), [4, 12, 6, 4, 46, 10, 8, 10], warnaJenis(B)),
    P(''), ttd(tgl(B[B.length - 1].tanggal))
  ], true)]));

  /* ===== 6. PROGRAM EVALUASI ===== */
  // Pemilik 20 Des 2026 (1A 2A 3A): bentuk soal mengikuti fase untuk semua materi; kolom jumlah soal/skor maksimal dan KKTP;
  // B. Sumatif Akhir Semester (tanggal dari sekolah, tidak ditebak); C. Ketentuan.
  const ev = [], rencanaFase = buatRPP.SOAL_FASE[I.fase] || buatRPP.SOAL_FASE.C;
  const kosong = Object.fromEntries(Object.entries(rencanaFase).map(([k, n]) => [k, new Array(n).fill(0)]));
  const kktpMateri = m => { const no = m.tp.map(t => t.no); return Math.round(no.reduce((a, x) => a + ((PS.kktp && PS.kktp[x]) || 75), 0) / no.length); };
  [[1, s1, smt1Materi], [2, s2, I.materi]].filter(([smt]) => dibeli(smt)).forEach(([smt, s, mats]) => {
    mats.forEach(m => {
      const ul = s.baris.find(b => b.jenis === 'Ulangan' && b.materi === m);
      const lanjut = ul ? s.baris.find(b => b.no > ul.no && b.jenis === 'Cadangan') : null;
      const butir = m.sumatif ? buatRPP.butirSumatif(m.sumatif) : null;
      const bentuk = buatRPP.ringkasBentuk(m.sumatif || kosong);
      const jumlah = butir ? butir.length + ' soal / skor ' + butir.reduce((a, b) => a + b.skor, 0)
        : Object.values(rencanaFase).reduce((a, n) => a + n, 0) + ' soal / skor sesuai kunci';
      ev.push([String(smt), ul ? String(ul.minggu) : '-', ul ? hariTgl(ul.tanggal) : 'tidak muat', ul ? String(ul.jp) : '', m.judul, m.tpRapor, m.tp.map(t => t.no).join(', '), bentuk,
        jumlah, String(kktpMateri(m)), 'Remedial/pengayaan: ' + (lanjut ? hariTgl(lanjut.tanggal) : 'sepekan sesudah sumatif')]);
    });
  });
  const sas = [[1, smt1Materi], [2, I.materi]].filter(([smt]) => dibeli(smt)).map(([smt, mats]) => [String(smt), 'Sesuai jadwal sekolah, sesudah ' + K.jendela[smt].selesai,
    mats.map(m => m.judul).join('; '), 'Jadwal, bentuk, dan jumlah soal mengikuti ketentuan sekolah.']);
  const ketentuan = [
    'Sumatif akhir materi dilaksanakan sesudah semua TP dalam materi itu selesai dipelajari.',
    'Nilai = skor ÷ skor maksimal × 100.',
    'Murid dengan nilai di bawah KKTP mengikuti remedial (pembelajaran ulang pada TP yang belum tuntas, lalu tes ulang) pada jadwal tindak lanjut; murid yang mencapai KKTP mengikuti pengayaan.',
    'Penskoran: PG 1; PG kompleks 2 bila semua jawaban benar, 1 bila sebagian benar tanpa pilihan salah, selain itu 0; kategori 1 per pernyataan; isian 1; uraian sesuai pedoman penskoran.',
    dibeli(I.semester || 2) ? 'Kisi-kisi, soal, kunci, dan pedoman penskoran tersedia di berkas 4 RPP dan Soal Sumatif untuk materi yang RPP-nya ada dalam paket; soal materi lain disusun mengikuti bentuk soal di tabel A.'
      : 'Soal disusun mengikuti bentuk soal di tabel A.'];
  KAKI = 'Program Evaluasi';
  hasil.push(await simpan(nama('6 Program Evaluasi'), [halaman([
    ...kop('PROGRAM EVALUASI', teksSmt, [['Jadwal', jadwalTeks]]),
    H('A. Sumatif Akhir Materi', 2),
    tabel(['Smt', 'Mg', 'Hari, Tanggal', 'JP', 'Materi', 'TP Rapor', 'TP diujikan', 'Bentuk soal', 'Jumlah soal / skor maks.', 'KKTP (nilai minimal)', 'Tindak lanjut'], ev, [5, 4, 10, 4, 11, 18, 7, 12, 8, 8, 13]),
    H('B. Sumatif Akhir Semester', 2),
    tabel(['Smt', 'Waktu', 'Cakupan materi', 'Keterangan'], sas, [5, 30, 40, 25]),
    H('C. Ketentuan', 2),
    ...ketentuan.map((x, i) => P((i + 1) + '. ' + x, { indent: { left: 360, hanging: 360 }, after: 40, size: 20 })),
    P(''), ttd(tanggalTtd)
  ], true)]));

  return { berkas: hasilBerkas, jurnal: jurnalTerisi, ringkas: { cek, smt1: { pertemuan: s1.baris.length, jp: jpOf(s1.baris), catatan: s1.catatan }, smt2: { pertemuan: B.length, jp: jpOf(B), catatan: s2.catatan }, jpSetahun, rpp: nomorRPP, kelompok: R.kelompok.bagi } };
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
  if (!(n >= 1 && n <= 60)) m.push('Jumlah murid harus 1–60.');
  if (!(p.paket || []).length) m.push('Belum memilih mapel.');
  if (!p.jadwalKelas) m.push('Jadwal pelajaran kelas belum diisi.');
  else A.periksa(p.jadwalKelas, Number(p.hariSekolah)).forEach(x => m.push(x));
  const smt = semesterPesanan(p);
  if (p.semester != null && !smt.length) m.push('Belum memilih semester.');
  (p.paket || []).forEach(it => {
    const b = BANK.mapel[it.kode];
    if (!b) { m.push('Mapel ' + it.kode + ' belum tersedia.'); return; }
    // Pesanan formulir baru menyebut semester; hanya semester yang sudah siap boleh dipesan.
    if (p.semester != null) smt.filter(x => !semesterSiap(b).includes(x)).forEach(x => m.push(b.judul + ': semester ' + x + ' belum tersedia.'));
    if (p.jadwalKelas && Number(p.jadwalKelas.kelas) !== b.isi.kelas) { m.push(b.judul + ': paket ini untuk kelas ' + b.isi.kelas + '.'); return; }
    periksaJadwal(jadwalPaket(p, it, b, A), b.isi.jpPerMinggu, Number(p.hariSekolah)).masalah.forEach(x => m.push(b.judul + ': ' + x));
  });
  return m;
}

/** Semester yang dibeli: [1], [2], atau [1, 2]. Pesanan lama tanpa semester = setahun. */
function semesterPesanan(p) {
  if (p.semester == null) return [1, 2];
  const a = (Array.isArray(p.semester) ? p.semester : [p.semester]).map(Number);
  return [1, 2].filter(x => a.includes(x));
}

/** Semester yang sudah siap dijual untuk satu mapel: yang punya bank RPP. */
function semesterSiap(b) {
  return b && b.rpp && b.rpp.length ? [Number(b.isi.semester) || 2] : [];
}

/** Jadwal satu paket selalu dari kisi jadwal kelas (jam ke- ikut). */
function jadwalPaket(p, it, b, A) {
  return p.jadwalKelas && b.struktur ? A.jadwalMapel(p.jadwalKelas, b.struktur) : (it.jadwal || []);
}

/** Ubah pesanan menjadi bentuk masukan pencetak satu mapel. */
function keMasukan(p, it, b, K, A) {
  const bersih = s => String(s || '').trim();
  return {
    semester: semesterPesanan(p), hariSekolah: Number(p.hariSekolah), tanggalTtd: K.tanggalTtd, jurnalKelas: !!p.jadwalKelas, jadwal: jadwalPaket(p, it, b, A).map(j => ({ hari: Number(j.hari), jp: Number(j.jp), jamKe: bersih(j.jamKe), waktu: bersih(j.waktu) })),
    murid: { jumlah: Number(p.jumlahMurid) },
    identitas: { sekolah: bersih(p.sekolah).toUpperCase(), npsn: bersih(p.npsn), status: p.status === 'swasta' ? 'swasta' : 'negeri', ta: '2026/2027', tempat: bersih(p.kota),
      jabatanGuru: 'Guru Kelas ' + ROMAWI[b.isi.kelas], menit: 35, guru: bersih(p.guru), nip: bersih(p.nipGuru).replace(/\s/g, ''), kepala: bersih(p.kepala), nipKepala: bersih(p.nipKepala).replace(/\s/g, '') }
  };
}

module.exports = function (buatMapel, periksaJadwal, A, jurnalKelas) {
  return {
    periksa: (p, BANK) => periksaPesanan(p, BANK, periksaJadwal, A),
    semesterPesanan, semesterSiap,
    /** Semua berkas pesanan, urut 1–6: [{ nama: '<no> <dokumen> <Mapel> Kelas <romawi>.docx', base64 }] */
    buat: async function (p, BANK) {
      const masalah = periksaPesanan(p, BANK, periksaJadwal, A);
      if (masalah.length) throw new Error('Pesanan belum lengkap: ' + masalah.join(' '));
      const semua = [], ringkas = [], terisi = {};
      let K, identitas;
      for (const it of p.paket) {
        const b = BANK.mapel[it.kode]; K = BANK.kalender[b.kalender];
        const PS = keMasukan(p, it, b, K, A); identitas = PS.identitas;
        const h = await buatMapel(PS, b.isi, b.rpp, K);
        h.berkas.forEach(f => semua.push({ nama: f.nama, base64: f.base64 }));
        ringkas.push(Object.assign({ mapel: b.judul }, h.ringkas));
        if (b.struktur) terisi[b.struktur] = h.jurnal;
      }
      // Satu Jurnal Mengajar Harian untuk kelas: semua jam, semua mapel (keputusan pemilik 20 Des 2026).
      if (p.jadwalKelas) {
        const jd = await jurnalKelas.buatJadwal(Object.assign({}, p, { identitas }), K.jendela[1].mulai); // dokumen tahunan: bertanggal hari pertama tahun pelajaran
        semua.push({ nama: jd.nama, base64: jd.base64 });
        for (const smt of semesterPesanan(p)) {
          const isi = {}; Object.keys(terisi).forEach(k => { isi[k] = terisi[k][smt] || {}; });
          const j = await jurnalKelas.buat(Object.assign({}, p, { identitas }), K, isi, smt);
          semua.push({ nama: j.nama, base64: j.base64 });
          ringkas.push({ jurnalKelas: { semester: smt, baris: j.baris, hari: j.hari } });
        }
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
//   kisi: { '1': ['pp','pp','bin',...], ..., '6': [...] } // hari 1=Senin; isi per jam ke-1..10; '' = kosong
// }
'use strict';
module.exports = function (S) {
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

  /** Semua isian kisi untuk kelas ini: [{ kode, nama, singkat, jp }] (jp = yang harus terisi seminggu). */
  function isianKisi(jk) {
    var kelas = bulat(jk && jk.kelas), out = [];
    if (!S.KELAS[kelas]) return out;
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
    if (!S.KELAS[kelas]) return ['Pilih kelas I sampai VI.'];
    if (hariSekolah !== 5 && hariSekolah !== 6) return ['Pilih 5 atau 6 hari sekolah.'];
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

  /** Jadwal satu mapel untuk pencetak paket: [{ hari, jp, jamKe }], urut hari. */
  function jadwalMapel(jk, kode) {
    return ((pertemuanKisi(jk).per[kode]) || []).map(function (p) { return { hari: p.hari, jp: p.jp, jamKe: p.jamKe }; });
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

  return { HARI: HARI, SENI: SENI, MAKS_MULOK: MAKS_MULOK, MAKS_TAMBAHAN: MAKS_TAMBAHAN, MAKS_JP_TAMBAHAN: MAKS_JP_TAMBAHAN, CATATAN_TAMBAHAN: CATATAN_TAMBAHAN, MAKS_JP_KOK: MAKS_JP_KOK, JAM: JAM, struktur: S,
    daftarMapel: daftarMapel, isianKisi: isianKisi, pertemuanKisi: pertemuanKisi, periksa: periksa, jadwalMapel: jadwalMapel, rekapHari: rekapHari };
};

});
def("jurnal-kelas", function (module) {
// DOKUMEN TINGKAT KELAS (keputusan pemilik 20 Des 2026), dari kisi jadwal Langkah 1:
//  - 1 Jadwal Pelajaran Kelas <romawi>: kisi Senin–Sabtu × jam ke-, plus alokasi JP per mapel;
//  - 5 Jurnal Mengajar Harian Kelas <romawi> Semester 1 dan Semester 2: setiap hari sekolah, jam ke-1 sampai terakhir.
// Dokumen dibuat atas nama guru dan diperiksa KS/pengawas: bagian atas seragam, tanpa kalimat penjelasan.
// Mapel yang dipesan paketnya: uraian kegiatan di jurnal terisi dari Promes/RPP. Mapel lain dikosongkan untuk ditulis guru.
module.exports = function (D, M, A) {
  const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const tgl = d => d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear();
  const tglP = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  const SINGKAT = { agama: 'Pendidikan Agama', pp: 'Pend. Pancasila', bin: 'B. Indonesia', mtk: 'Matematika', ipas: 'IPAS', pjok: 'PJOK', bing: 'B. Inggris', kka: 'KKA' };
  const F = 'Arial', LEBAR = 14700;

  /** Nama tampilan setiap isian kisi. */
  function namaIsian(jk) {
    const out = {};
    A.isianKisi(jk).forEach(x => {
      let nama = x.nama, pendek = SINGKAT[x.kode] || x.nama;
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
  const T = (t, o = {}) => new D.TextRun(Object.assign({ text: String(t), font: F, size: o.size || 20 }, o));
  const P = (t, o = {}) => new D.Paragraph({ children: Array.isArray(t) ? t : [T(t, o)], alignment: o.align, spacing: { after: o.after == null ? 60 : o.after }, keepNext: o.keepNext, keepLines: o.keepNext });
  const sel = (t, w, o = {}) => new D.TableCell({ children: String(t).split('\n').map(x => P(x, { size: o.size || 18, after: 0, bold: o.bold, align: o.align, keepNext: o.lanjut })),
    width: { size: w, type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, shading: o.isi ? { fill: o.isi, type: D.ShadingType.CLEAR, color: 'auto' } : undefined });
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
    const LI = kanan ? Math.round(LEBAR * .45) : LEBAR, w = kanan ? [Math.round(LI * .4), LI - Math.round(LI * .4)] : [Math.round(LEBAR * .2), Math.round(LEBAR * .8)];
    // Jurnal: "Kelas / Fase" seperti dokumen lain (pemilik 20 Des 2026); Jadwal tetap "Kelas" (sudah disetujui).
    const kls = kanan ? ['Kelas', ROM[kelas]] : ['Kelas / Fase', ROM[kelas] + ' / ' + (kelas <= 2 ? 'A' : kelas <= 4 ? 'B' : 'C')];
    const rows = [['Satuan Pendidikan', id.sekolah], ['NPSN', id.npsn || '-'], kls, ['Semester', semester], ['Guru Kelas', id.guru]].concat(tambahan || []);
    const info = new D.Table({ width: { size: LI, type: D.WidthType.DXA }, borders: D.TableBorders.NONE, layout: D.TableLayoutType.FIXED, columnWidths: w,
      rows: rows.map(([a, b]) => new D.TableRow({ children: [sel(a, w[0], { size: 20 }), sel(': ' + b, w[1], { size: 20 })] })) });
    const judulP = [P([T(judul, { bold: true, size: 28 })], { align: D.AlignmentType.CENTER, after: 0 }), P([T('TAHUN PELAJARAN ' + id.ta, { bold: true })], { align: D.AlignmentType.CENTER, after: 200 })];
    if (!kanan) return judulP.concat([info, P('', { after: 120 })]);
    const LK = LEBAR - LI;
    return judulP.concat([new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, borders: D.TableBorders.NONE, layout: D.TableLayoutType.FIXED, columnWidths: [LI, LK],
      rows: [new D.TableRow({ children: [new D.TableCell({ width: { size: LI, type: D.WidthType.DXA }, children: [info] }),
        new D.TableCell({ width: { size: LK, type: D.WidthType.DXA }, children: kanan(LK) })] })] }), P('', { after: 120 })]);
  };
  const dokumen = async (nama, anak, kaki) => {
    const doc = new D.Document({ styles: { default: { document: { run: { font: F, size: 20 } } } }, sections: [{
      properties: { page: { size: { orientation: D.PageOrientation.LANDSCAPE, width: 11906, height: 16838 }, margin: { top: 900, bottom: 900, left: 1000, right: 900 } } },
      footers: { default: new D.Footer({ children: [P([T(kaki + ', Halaman ', { size: 16, color: '555555' }), new D.TextRun({ children: [D.PageNumber.CURRENT], size: 16, font: F, color: '555555' })], { align: D.AlignmentType.RIGHT })] }) },
      children: anak }] });
    return { nama, base64: await D.Packer.toBase64String(doc) };
  };

  /** 1 Jadwal Pelajaran Kelas: kisi jam ke- × hari, lalu alokasi JP per minggu. tanggalTtd = 'yyyy-mm-dd'. */
  async function buatJadwal(p, tanggalTtd) {
    const id = p.identitas, jk = p.jadwalKelas, kelas = Number(jk.kelas), hari = Number(p.hariSekolah);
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
    return dokumen('1 Jadwal Pelajaran Kelas ' + ROM[kelas] + '.docx', [
      // Satu halaman: identitas kiri, alokasi JP per minggu kanan, lalu kisi jadwal, lalu tanda tangan.
      ...kop('JADWAL PELAJARAN', id, kelas, '1 dan 2', [['Hari Sekolah', hari + ' hari (Senin–' + A.HARI[hari] + ')'], ['Alokasi 1 JP', id.menit + ' menit']],
        L => [P([T('Alokasi Waktu per Minggu', { bold: true, size: 18 })], { after: 40 }),
          tabelBiasa(['No', 'Mata Pelajaran / Kegiatan', 'JP'], alokasi, [6, 70, 10], { tengah: [0, 2], lebar: L - 100, size: 16 })]),
      tabelBiasa(kepala, baris, [11].concat(Array(hari).fill(15)), { tengah: [0, 1, 2, 3, 4, 5, 6], size: 20, tinggi: 360 }),
      P(''), ttd(id, tgl(M.tglDari(tanggalTtd)))
    ], 'Jadwal Pelajaran');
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
    const j = await dokumen('5 Jurnal Mengajar Harian Kelas ' + ROM[kelas] + ' Semester ' + smt + '.docx', [
      ...kop('JURNAL MENGAJAR HARIAN', id, kelas, String(smt), [['Jumlah Murid', p.jumlahMurid + ' murid'],
        ['Periode', (B.length ? tgl(B[0].tanggal) + ' s.d. ' + tgl(akhir) : '-') + ' (' + hariBelajar + ' hari efektif)']]),
      new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED, rows })
    ], 'Jurnal Mengajar Harian Semester ' + smt);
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
