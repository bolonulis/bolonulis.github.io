/* 70.33 (pemilik 14 Des 2026: "setuju tayang 70.33 unduh Excel"): ⬇️ Unduh Excel daftar nilai mapel yang sedang dibuka
   di Input Nilai. Hanya MEMBACA nilai yang sudah tersimpan (NL dari aksi nilaiRombel); tidak mengubah data.
   Isi (keputusan pemilik 14 Des): TP1…TPn, Sumatif Tes (+ Praktik bila ada), Rata-rata TP, Rata-rata Sumatif, Nilai Akhir
   (dari server, hanya bila lengkap), TANPA kolom predikat; kotak kosong abu-abu, nilai di bawah KKTP blok kuning
   (sementara 75 untuk semua sekolah sampai fitur atur KKTP rilis 20 Des); rata-rata/tertinggi/terendah per kolom; daftar
   bunyi TP; tanda tangan Kepala Sekolah di kiri, Guru Mata Pelajaran di kanan.
   Data tambahan (dibaca saat tombol diklik, boleh gagal): NISN (siswaRombel, wali kelas/operator) dan profil sekolah (dataSekolah). */
(() => {
'use strict';
const KKTP_SEMENTARA = 75;
const NAVY = 'FF12314F', KUNING = 'FFFFE58A', ABU = 'FFE6E9EE', ABU_HASIL = 'FFF2F5F9';
const tepi = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };

const angka = v => { if (v === null || v === undefined || v === '') return null; const n = Number(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const rata = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : null;
const namaBerkas = t => String(t).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();

/* Guru pengampu: guru mapel yang ditugasi (Pengaturan Guru Mapel), selain itu wali kelas rombel. */
function guruPengampu(ctx){
  const gm = (typeof PERAN_INFO !== 'undefined' && PERAN_INFO && PERAN_INFO.guruMapel) || [];
  const cocok = gm.find(g => (g.tugas || []).some(t => t.rombel === ctx.rombel.id && t.mapel === ctx.mapel.kode &&
    (ctx.mapel.jenis !== 'agama' || !t.agama || t.agama === ctx.varian)));
  if (cocok) return { nama: cocok.nama || '', nip: cocok.nip || '' };
  return { nama: ctx.rombel.wali || '', nip: ctx.rombel.nip || '' };
}

async function bacaTambahan(ctx){
  const hasil = { nisn: {}, profil: {} };
  const [s, d] = await Promise.all([
    api({ aksi: 'siswaRombel', rombel: ctx.rombel.id }).catch(() => null),
    api({ aksi: 'dataSekolah' }).catch(() => null)
  ]);
  if (s && s.ok) (s.siswa || []).forEach(x => { hasil.nisn[x.id] = x.nisn || ''; });
  if (d && d.ok) {
    (d.profil || []).forEach(p => { hasil.profil[p.kunci] = p.nilai; });
    const r = (d.rombel || []).find(x => x.id === ctx.rombel.id);
    if (r) { ctx.rombel.wali = ctx.rombel.wali || r.wali; ctx.rombel.nip = ctx.rombel.nip || r.nip; }
  }
  return hasil;
}

/* Susun baris data dari nilai TERSIMPAN (bukan ketikan yang belum disimpan). Dipisah agar bisa diuji. */
function susunData(ctx){
  const kodeTp = ctx.tp.map(t => t.kode);
  const adaPraktik = ctx.siswa.some(s => angka((ctx.nilai[s.id] || {}).PRAKTIK) !== null);
  const kodeSas = ['TES'].concat(adaPraktik ? ['PRAKTIK'] : []);
  const baris = ctx.siswa.map(s => {
    const n = ctx.nilai[s.id] || {}, h = ctx.hasil[s.id] || {};
    const tp = kodeTp.map(k => angka(n[k])), sas = kodeSas.map(k => angka(n[k]));
    const tpAda = tp.filter(x => x !== null), sasAda = ['TES', 'PRAKTIK'].map(k => angka(n[k])).filter(x => x !== null);
    return { s, tp, sas, rataTp: rata(tpAda), rataSas: rata(sasAda), akhir: h.lengkap && h.nilai !== null && h.nilai !== undefined ? Number(h.nilai) : null, lengkap: !!h.lengkap };
  });
  return { kodeSas, baris };
}

async function buatExcel(ctx, tambahan){
  await muatPustaka('ExcelJS');
  const { kodeSas, baris } = susunData(ctx);
  const prof = tambahan.profil, guru = guruPengampu(ctx);
  const kktp = KKTP_SEMENTARA;
  const label = (t, i) => (typeof labelTp === 'function' ? labelTp(ctx, t, i) : t.kode);
  const judulSas = { TES: 'Sumatif Tes', PRAKTIK: 'Sumatif Praktik' };
  const kol = ['No. Absen', 'NISN', 'Nama'].concat(ctx.tp.map(label), kodeSas.map(k => judulSas[k]), ['Rata-rata TP', 'Rata-rata Sumatif', 'Nilai Akhir']);
  const nKol = kol.length, awalNilai = 4, nNilai = ctx.tp.length + kodeSas.length;
  const namaMapel = ctx.mapel.nama + (ctx.varian && ctx.mapel.nama.toLowerCase().indexOf(String(ctx.varian).toLowerCase()) < 0 ? ' (' + ctx.varian + ')' : '');
  const kelas = typeof labelRombel === 'function' ? labelRombel(ctx.rombel) : 'Kelas ' + ctx.rombel.kelas;
  const sekolah = prof['Nama Sekolah'] || '';

  const wb = new ExcelJS.Workbook(); wb.creator = 'Daftar Nilai Digital';
  const ws = wb.addWorksheet(namaMapel.replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31), {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 1,
      margins: { left: .4, right: .4, top: .5, bottom: .5, header: .2, footer: .2 } },
    views: [{ state: 'frozen', xSplit: 3, ySplit: 5 }]
  });
  const judul = (r, teks, font, tengah = true) => { ws.mergeCells(r, 1, r, nKol); const c = ws.getCell(r, 1); c.value = teks; c.font = font; c.alignment = { horizontal: tengah ? 'center' : 'left', wrapText: true }; };
  judul(1, 'DAFTAR NILAI ' + namaMapel.toUpperCase(), { bold: true, size: 14 });
  judul(2, [sekolah, kelas, 'Semester ' + ctx.semester, 'Tahun Ajaran ' + ctx.tahunAjaran].filter(Boolean).join('  ·  '), { size: 11 });
  judul(3, (guru.nama ? 'Guru: ' + guru.nama + '   ·   ' : '') + 'Kotak abu-abu = belum diisi   ·   Kotak kuning = di bawah KKTP (' + kktp + ')',
    { italic: true, size: 10, color: { argb: 'FF555555' } });
  ws.getRow(5).values = kol; ws.getRow(5).height = 30;
  kol.forEach((_, i) => { const c = ws.getCell(5, i + 1); c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } }; c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; c.border = tepi; });
  ws.getColumn(1).width = 7; ws.getColumn(2).width = 13; ws.getColumn(3).width = 32;
  for (let i = awalNilai; i <= nKol; i++) ws.getColumn(i).width = i > nKol - 3 ? 11 : 8;
  ws.getColumn(2).numFmt = '@';

  const isi = (c, warna) => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: warna } }; };
  const perKolom = Array.from({ length: nNilai }, () => []);
  baris.forEach(b => {
    const nilai = b.tp.concat(b.sas);
    const row = ws.addRow([b.s.no, tambahan.nisn[b.s.id] || '', b.s.nama].concat(nilai.map(x => x ?? ''), [b.rataTp ?? '', b.rataSas ?? '', b.akhir ?? '']));
    row.eachCell({ includeEmpty: true }, (c, ci) => {
      c.border = tepi; c.alignment = { horizontal: ci === 3 ? 'left' : 'center', vertical: 'middle' };
      if (ci >= awalNilai && ci < awalNilai + nNilai) {
        const v = nilai[ci - awalNilai];
        // Sumatif: Tes dan/atau Praktik cukup salah satu, jadi kotak sumatif kosong hanya abu-abu bila keduanya kosong.
        const sumatifAda = ci - awalNilai >= b.tp.length && b.rataSas !== null;
        if (v === null) { if (!sumatifAda) isi(c, ABU); } else if (v < kktp) isi(c, KUNING);
      } else if (ci > nKol - 3) {
        const v = [b.rataTp, b.rataSas, b.akhir][ci - (nKol - 2)];
        if (ci === nKol) c.font = { bold: true };
        if (ci === nKol && v === null) isi(c, ABU); else if (v !== null && v < kktp) isi(c, KUNING); else isi(c, ABU_HASIL);
      }
    });
    nilai.forEach((x, j) => { if (x !== null) perKolom[j].push(x); });
  });
  [['Rata-rata kelas', a => rata(a)], ['Tertinggi', a => a.length ? Math.max(...a) : null], ['Terendah', a => a.length ? Math.min(...a) : null]].forEach(([lbl, f]) => {
    const r = ws.addRow(['', '', lbl].concat(perKolom.map(a => f(a) ?? '')));
    r.font = { italic: true };
    for (let ci = 1; ci < awalNilai + nNilai; ci++) { const c = r.getCell(ci); c.border = tepi; c.alignment = { horizontal: ci === 3 ? 'right' : 'center' }; }
  });
  const belum = baris.filter(b => !b.lengkap).length;
  let r = ws.lastRow.number + 1;
  if (belum) { ws.mergeCells(r, 1, r, nKol); ws.getCell(r, 1).value = belum + ' siswa belum lengkap nilainya, jadi Nilai Akhir-nya belum muncul.'; ws.getCell(r, 1).font = { italic: true, size: 10, color: { argb: 'FF9A3412' } }; }
  r += 2;
  ws.getCell(r, 1).value = 'Daftar Tujuan Pembelajaran'; ws.getCell(r, 1).font = { bold: true }; r++;
  ctx.tp.forEach((t, i) => {
    ws.getCell(r, 1).value = label(t, i); ws.getCell(r, 1).font = { bold: true }; ws.getCell(r, 1).alignment = { vertical: 'top' };
    ws.mergeCells(r, 2, r, nKol); ws.getCell(r, 2).value = t.tp; ws.getCell(r, 2).alignment = { wrapText: true, vertical: 'top' };
    ws.getRow(r).height = Math.max(15, Math.ceil(String(t.tp || '').length / 140) * 15); r++;
  });
  // Tanda tangan: Kepala Sekolah kiri, Guru Mata Pelajaran kanan (keputusan pemilik 14 Des 2026).
  r++;
  const tempat = prof['Tempat Pembagian Rapor'] || '', tgl = typeof tglPanjang === 'function' ? tglPanjang(prof['Tanggal Pembagian Rapor']) : '';
  const kiri = [1, Math.min(3, nKol)], kanan = [Math.max(4, nKol - 3), nKol];
  const tulis = (rr, [a, b], v, font) => { ws.mergeCells(rr, a, rr, b); const c = ws.getCell(rr, a); c.value = v; c.alignment = { horizontal: 'center' }; if (font) c.font = font; };
  tulis(r, kanan, [tempat, tgl].filter(Boolean).join(', ') || '..............., ....................'); r++;
  tulis(r, kiri, 'Mengetahui,'); r++;
  tulis(r, kiri, 'Kepala Sekolah'); tulis(r, kanan, 'Guru Mata Pelajaran'); r += 4;
  tulis(r, kiri, prof['Kepala Sekolah'] || '.................................', { bold: true, underline: true });
  tulis(r, kanan, guru.nama || '.................................', { bold: true, underline: true }); r++;
  tulis(r, kiri, prof['NIP Kepala Sekolah'] ? 'NIP. ' + prof['NIP Kepala Sekolah'] : '');
  tulis(r, kanan, guru.nip ? 'NIP. ' + guru.nip : '');

  const buf = await wb.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  const a = document.createElement('a'); a.href = url;
  a.download = namaBerkas('Daftar Nilai ' + namaMapel + ' ' + kelas + ' Semester ' + ctx.semester + ' ' + String(ctx.tahunAjaran).replace('/', '-')) + '.xlsx';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  return a.download;
}

function pasang(){
  const simpan = document.getElementById('nl-simpan');
  if (!simpan || document.getElementById('nl-unduh')) return;
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'nl-unduh'; b.className = 'btn ghost small bebas'; b.style.width = 'auto';
  b.title = 'Unduh daftar nilai mapel ini (nilai yang sudah tersimpan) sebagai berkas Excel';
  b.textContent = '⬇️ Unduh Excel';
  // .bebas: tetap bisa dipakai saat rapor dikunci atau "hanya lihat" (hanya membaca).
  const wadah = document.createElement('span'); wadah.className = 'bebas'; wadah.appendChild(b);
  simpan.insertAdjacentElement('afterend', wadah);
  b.addEventListener('click', () => sibuk(b, async () => {
    if (typeof NL === 'undefined' || !NL || !NL.siswa || !NL.siswa.length) return pesan('#nl-msg', 'Buka dulu mapel yang akan diunduh.', false);
    if (typeof NL_UBAH !== 'undefined' && NL_UBAH && !confirm('Ada nilai yang belum disimpan. Berkas Excel hanya berisi nilai yang SUDAH tersimpan.\n\nLanjut mengunduh?')) return;
    try {
      const ctx = Object.assign({}, NL, { rombel: Object.assign({}, NL.rombel) });
      const nama = await buatExcel(ctx, await bacaTambahan(ctx));
      pesan('#nl-msg', '✅ Berkas "' + nama + '" sudah diunduh. Cek folder Unduhan.', true);
    } catch (e) {
      pesan('#nl-msg', 'Gagal membuat Excel: ' + (e && e.message ? e.message : e), false);
    }
  }));
}

window.UNDUH_NILAI = { susunData, KKTP_SEMENTARA };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pasang); else pasang();
})();
