/* RKT Berbasis Data · Berkas penyerta penyusunan RKT
   SK Tim, undangan rapat, daftar hadir, notulen, berita acara, dan SK penetapan RKT.
   Memakai kop dan format yang sama dengan dokumen RKT (A4, margin 2 cm, Arial 11, spasi 1,5, huruf hitam).
   Nama anggota tim hanya tersimpan di perangkat ini; tidak dikirim ke AI atau server. */
(function () {
'use strict';
const R = window.RKT; if (!R) return;
const $ = (s, el) => (el || document).querySelector(s);
const esc = R.esc;
const UNSUR = ['Kepala sekolah', 'Pendidik', 'Tenaga kependidikan', 'Komite sekolah', 'Orang tua/wali', 'Pengawas sekolah'];
const PERAN = ['Penanggung jawab', 'Ketua', 'Sekretaris', 'Anggota', 'Narasumber'];
const TUGAS = {
  'Penanggung jawab': 'Mengarahkan penyusunan dan menetapkan RKT.',
  Ketua: 'Memimpin rapat, membagi tugas, dan memastikan RKT disusun berdasarkan Rapor Pendidikan.',
  Sekretaris: 'Menyiapkan undangan, daftar hadir, notulen, dan dokumen RKT.',
  Anggota: 'Memetakan mutu dari data, mengusulkan prioritas dan kegiatan, serta ikut mengevaluasi dan mengendalikan pelaksanaan.',
  Narasumber: 'Memberi masukan dan pendampingan penyusunan.',
};
const DOK = [
  ['skTim', 'SK Kepala Sekolah tentang Tim Penjaminan Mutu Satuan Pendidikan (dengan lampiran susunan tim)', 'Dibuat paling awal, sebelum rapat. Tim ini menyusun RKT dan menjalankan siklus penjaminan mutu sepanjang tahun (Permendikdasmen 21/2026 Ps. 11).'],
  ['undangan', 'Undangan rapat penyusunan RKT', 'Dikirim kepada guru, tendik, dan komite sebelum rapat.'],
  ['hadir', 'Daftar hadir rapat', 'Ditandatangani peserta saat rapat.'],
  ['notulen', 'Notulen rapat penyusunan RKT', 'Terisi otomatis dari hasil identifikasi dan prioritas di aplikasi.'],
  ['ba', 'Berita acara penyusunan dan penetapan RKT', 'Bukti RKT disusun bersama komite (Permendikdasmen 26/2025 Ps. 4).'],
  ['skRkt', 'SK Kepala Sekolah tentang Penetapan RKT', 'Dasar hukum berlakunya RKT dan acuan RKAS.'],
];
function awal() {
  return { tim: [], rapat: { hari: '', tanggal: '', pukul: '08.00 – 12.00 WIB', tempat: 'Ruang guru', peserta: 'Kepala sekolah, seluruh guru, tenaga kependidikan, dan komite sekolah', notulis: '' },
    nomor: { skTim: '', undangan: '', ba: '', skRkt: '' }, pilih: { skTim: true, undangan: true, hadir: true, notulen: true, ba: true, skRkt: true }, catatanRapat: '' };
}
function P() { const S = R.S(); if (!S.penyerta) S.penyerta = awal(); const a = awal(); for (const k of ['rapat', 'nomor', 'pilih']) S.penyerta[k] = Object.assign(a[k], S.penyerta[k] || {}); S.penyerta.tim = S.penyerta.tim || []; return S.penyerta; }

function gambar() {
  const wadah = $('#penyerta'); if (!wadah) return;
  const S = R.S(); if (!S.data) { wadah.innerHTML = ''; return; }
  const p = P(), terbuka = Array.from(wadah.querySelectorAll('details')).map((d) => d.open);
  wadah.innerHTML = `<h2>Berkas penyerta penyusunan</h2>
  <p>Selain RKT, sekolah biasanya menyimpan bukti proses penyusunan. Isi sekali di sini; semua berkas memakai kop yang sama.</p>
  ${R.lipat('<b>1. Tim penjaminan mutu sekolah</b>' + (p.tim.length ? ` (${p.tim.length} orang)` : ''), `
    ${R.caraIsi('klik "Isi susunan contoh, lalu ganti nama" agar susunan jabatan terisi, lalu ganti nama dan NIP sesuai orang di sekolah. Satu baris satu orang.')}
    <p class="kecil">Tim penjaminan mutu paling sedikit terdiri atas pimpinan sekolah, pendidik, dan komite (Permendikdasmen 21/2026 Ps. 11); RKT disusun bersama komite (Permendikdasmen 26/2025 Ps. 4). Tenaga kependidikan dianjurkan ikut. Nama hanya tersimpan di perangkat ini.</p>
    <div class="gulir"><table class="tim"><tr><th>No</th><th>Nama (dengan gelar)</th><th>NIP (bila ada)</th><th>Unsur</th><th>Jabatan dalam tim</th><th></th></tr>
    ${p.tim.map((t, j) => `<tr data-t="${j}"><td>${j + 1}</td><td><input type="text" data-tf="nama" value="${esc(t.nama)}" placeholder="Nama"></td><td><input type="text" data-tf="nip" value="${esc(t.nip)}" placeholder="–"></td>
      <td><select data-tf="unsur">${UNSUR.map((u) => `<option ${t.unsur === u ? 'selected' : ''}>${u}</option>`).join('')}</select></td>
      <td><select data-tf="peran">${PERAN.map((u) => `<option ${t.peran === u ? 'selected' : ''}>${u}</option>`).join('')}</select></td>
      <td><button type="button" class="btn ghost kecil" data-hapus-t="${j}" aria-label="Hapus">×</button></td></tr>`).join('') || '<tr><td colspan="6">Belum ada anggota. Klik "Isi susunan contoh" lalu ganti namanya.</td></tr>'}</table></div>
    <button type="button" class="btn ghost kecil" data-tambah-t>+ Tambah anggota</button> <button type="button" class="chip" data-contoh-tim>Isi susunan contoh, lalu ganti nama</button>`, terbuka[0] ?? !p.tim.length)}
  ${R.lipat('<b>2. Rapat penyusunan</b>', `<div class="kisi">
    <div class="penuh">${R.caraIsi('isi sesuai rencana rapat penyusunan/penetapan RKT. Peserta: tulis jabatan, mis. kepala sekolah, guru, komite, perwakilan orang tua.')}</div>
    ${[['hari', 'Hari', 'mis. Senin'], ['tanggal', 'Tanggal', 'mis. 6 Juli 2026'], ['pukul', 'Pukul', ''], ['tempat', 'Tempat', ''], ['notulis', 'Notulis', 'Nama notulis']].map(([f, t, ph]) => `<div><label>${t}</label><input type="text" data-rf="${f}" value="${esc(p.rapat[f])}" placeholder="${esc(ph)}"></div>`).join('')}
    <div class="penuh"><label>Peserta yang diundang</label><input type="text" data-rf="peserta" value="${esc(p.rapat.peserta)}"></div>
    <div class="penuh"><label>Catatan tambahan rapat (masukan peserta, kesepakatan lain)</label><textarea data-catatan placeholder="mis. Komite mengusulkan pertemuan orang tua dilaksanakan bersamaan dengan pembagian rapor.">${esc(p.catatanRapat)}</textarea></div></div>`, terbuka[1] ?? false)}
  ${R.lipat('<b>3. Nomor surat</b>', `<div class="kisi">
    <div class="penuh">${R.caraIsi('minta nomor surat ke operator/tata usaha sesuai buku agenda sekolah. Boleh dikosongkan dulu; titik-titik akan muncul di dokumen dan bisa diisi tangan.')}</div>
    ${[['skTim', 'Nomor SK tim penjaminan mutu', 'mis. 400.3/012/2026'], ['undangan', 'Nomor undangan', ''], ['ba', 'Nomor berita acara', ''], ['skRkt', 'Nomor SK penetapan RKT', '']].map(([f, t, ph]) => `<div><label>${t}</label><input type="text" data-nf="${f}" value="${esc(p.nomor[f])}" placeholder="${esc(ph)}"></div>`).join('')}</div>`, terbuka[2] ?? false)}
  <h3>4. Pilih berkas</h3>
  <ul class="pilih-dok">${DOK.map(([k, t, h]) => `<li><label><input type="checkbox" data-pd="${k}" ${p.pilih[k] ? 'checked' : ''}> <b>${esc(t)}</b></label><br><span class="kecil">${esc(h)}</span></li>`).join('')}</ul>
  ${R.terpilihAcc().length ? '' : '<div class="awas">Prioritas belum di-ACC, sehingga notulen, berita acara, dan SK penetapan akan berisi titik-titik. SK tim, undangan, dan daftar hadir sudah bisa dibuat sekarang.</div>'}
  <div class="unduh-tombol"><button type="button" class="btn besar" id="unduh-penyerta">⬇️ Unduh berkas penyerta (Word .docx)</button></div>
  <p id="penyerta-pesan" class="pesan" role="status"></p>
  <p class="kecil">Semua berkas berupa draf. Periksa dan sesuaikan dengan tata naskah dinas daerah sebelum ditandatangani.</p>`;
}
function simpan() { R.simpan(); }
document.addEventListener('rkt-unduh-digambar', gambar);
document.addEventListener('input', (e) => {
  if (!e.target.closest('#penyerta')) return; const p = P(), t = e.target;
  if (t.dataset.tf && t.tagName !== 'SELECT') p.tim[+t.closest('tr').dataset.t][t.dataset.tf] = t.value;
  if (t.dataset.rf) p.rapat[t.dataset.rf] = t.value;
  if (t.dataset.nf) p.nomor[t.dataset.nf] = t.value;
  if (t.matches('[data-catatan]')) p.catatanRapat = t.value;
  simpan();
});
document.addEventListener('change', (e) => {
  if (!e.target.closest('#penyerta')) return; const p = P(), t = e.target;
  if (t.dataset.tf && t.tagName === 'SELECT') { p.tim[+t.closest('tr').dataset.t][t.dataset.tf] = t.value; simpan(); }
  if (t.dataset.pd) { p.pilih[t.dataset.pd] = t.checked; simpan(); }
});
document.addEventListener('click', async (e) => {
  if (!e.target.closest('#penyerta')) return; const p = P(), t = e.target, S = R.S();
  if (t.matches('[data-tambah-t]')) { p.tim.push({ nama: '', nip: '', unsur: 'Pendidik', peran: 'Anggota' }); simpan(); gambar(); }
  if (t.matches('[data-hapus-t]')) { p.tim.splice(+t.dataset.hapusT, 1); simpan(); gambar(); }
  if (t.matches('[data-contoh-tim]')) {
    if (p.tim.length && !confirm('Ganti susunan tim yang sudah ada dengan susunan contoh?')) return;
    const I = S.identitas;
    p.tim = [{ nama: I.ks, nip: I.nipks, unsur: 'Kepala sekolah', peran: 'Penanggung jawab' }, { nama: '', nip: '', unsur: 'Pendidik', peran: 'Ketua' }, { nama: '', nip: '', unsur: 'Tenaga kependidikan', peran: 'Sekretaris' },
      { nama: '', nip: '', unsur: 'Pendidik', peran: 'Anggota' }, { nama: '', nip: '', unsur: 'Pendidik', peran: 'Anggota' }, { nama: I.komite, nip: '', unsur: 'Komite sekolah', peran: 'Anggota' }, { nama: '', nip: '', unsur: 'Orang tua/wali', peran: 'Anggota' }];
    simpan(); gambar();
  }
  if (t.id === 'unduh-penyerta') {
    if (!DOK.some(([k]) => p.pilih[k])) { alert('Pilih minimal satu berkas.'); return; }
    await R.jalankanUnduh(t, buatBerkas, '#penyerta-pesan');
  }
});

/* ---------------- isi berkas ---------------- */
const titik = (v, n = 20) => (String(v || '').trim() ? v : '…'.repeat(Math.max(3, Math.round(n / 3))));
async function buatBerkas() {
  const D = await R.pustakaDocx(), W = R.alatWord(D), S = R.S(), p = P(), I = S.identitas, d = S.data;
  const { par, tengah, judul, sub, tabel, daftarTitik, kosongP, ttd, blokTtd, LEBAR } = W;
  const ta = I.ta || '…', sekolah = I.sekolah || '……', ks = R.terpilihAcc();
  const prioritasTeks = ks.length ? ks.map((k, n) => `${n + 1}. ${k.kodeI} ${k.namaI}${k.kodeA ? ' (akar masalah: ' + k.kodeA + ' ' + k.namaA + ')' : ''}`).join('\n') : '1. ……\n2. ……';
  const tglTetap = `${I.tempat || '……'}, ${I.tanggal || '……………… 20…'}`;
  const ttdKs = () => ttd([[{ t: '' }], blokTtd(['Ditetapkan di ' + (I.tempat || '……'), 'pada tanggal ' + (I.tanggal || '………………')], 'Kepala Sekolah', I.ks, I.nipks)]);
  const tim = p.tim.length ? p.tim : [{ nama: '', unsur: 'Kepala sekolah', peran: 'Penanggung jawab' }, { nama: '', unsur: 'Pendidik', peran: 'Ketua' }, { nama: '', unsur: 'Tenaga kependidikan', peran: 'Sekretaris' }, { nama: '', unsur: 'Komite sekolah', peran: 'Anggota' }];
  const MENGINGAT = ['Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;', 'Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 26 Tahun 2025 tentang Standar Pengelolaan pada Pendidikan Anak Usia Dini, Jenjang Pendidikan Dasar, dan Jenjang Pendidikan Menengah;', 'Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 21 Tahun 2026 tentang Sistem Penjaminan Mutu Pendidikan;', 'Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 8 Tahun 2026 tentang Petunjuk Teknis Pengelolaan Dana Bantuan Operasional Satuan Pendidikan;'];
  const blokKonsideran = (label, isi) => new D.Table({ width: { size: LEBAR, type: D.WidthType.DXA }, columnWidths: [1900, 300, LEBAR - 2200], borders: { top: { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, bottom: { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, left: { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, right: { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, insideHorizontal: { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, insideVertical: { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' } },
    rows: [new D.TableRow({ children: [new D.TableCell({ width: { size: 1900, type: D.WidthType.DXA }, children: [par(label)] }), new D.TableCell({ width: { size: 300, type: D.WidthType.DXA }, children: [par(':')] }), new D.TableCell({ width: { size: LEBAR - 2200, type: D.WidthType.DXA }, children: isi.map((x, i) => par(isi.length > 1 ? `${String.fromCharCode(97 + i)}. ${x}` : x, { indent: isi.length > 1 ? { left: 360, hanging: 360 } : undefined })) })] })] });
  const kepalaSK = async (nomor, tentang) => [...await W.kop(), tengah('KEPUTUSAN KEPALA ' + sekolah.toUpperCase(), { bold: true }), tengah('NOMOR ' + titik(nomor), {}), tengah('TENTANG', { bold: true }), tengah(tentang.toUpperCase(), { bold: true, after: 120 }), tengah('KEPALA ' + sekolah.toUpperCase() + ',', { bold: true, after: 120 })];
  const bagian = [];

  if (p.pilih.skTim) bagian.push([
    ...await kepalaSK(p.nomor.skTim, `Tim Penjaminan Mutu Satuan Pendidikan Tahun Ajaran ${ta}`),
    blokKonsideran('Menimbang', ['bahwa sistem penjaminan mutu internal wajib diselenggarakan oleh tim penjaminan mutu pada satuan pendidikan yang paling sedikit terdiri atas unsur pimpinan, pendidik, dan komite;', 'bahwa perencanaan sekolah, termasuk Rencana Kerja Tahunan, disusun berdasarkan evaluasi diri melalui identifikasi, refleksi akar masalah, dan penyusunan program bersama komite sekolah;', 'bahwa berdasarkan pertimbangan sebagaimana dimaksud dalam huruf a dan huruf b, perlu menetapkan Keputusan Kepala Sekolah tentang Tim Penjaminan Mutu Satuan Pendidikan;']),
    blokKonsideran('Mengingat', MENGINGAT), kosongP(), tengah('MEMUTUSKAN:', { bold: true, after: 60 }),
    daftarTitik([['Menetapkan', `KEPUTUSAN KEPALA SEKOLAH TENTANG TIM PENJAMINAN MUTU SATUAN PENDIDIKAN TAHUN AJARAN ${ta}.`], ['KESATU', 'Membentuk Tim Penjaminan Mutu Satuan Pendidikan dengan susunan sebagaimana tercantum dalam Lampiran Keputusan ini.'], ['KEDUA', 'Tim bertugas menjalankan siklus penjaminan mutu internal paling sedikit satu kali dalam satu tahun, yaitu:\na. menetapkan standar mutu yang mengacu pada Standar Nasional Pendidikan;\nb. memetakan mutu berdasarkan Rapor Pendidikan, evaluasi program tahun lalu, dan data sekolah;\nc. merencanakan pemenuhan mutu dengan menyusun Rencana Kerja Tahunan beserta rancangan anggarannya;\nd. mendampingi pelaksanaan program;\ne. mengevaluasi ketercapaian target setiap bulan; dan\nf. mengendalikan mutu melalui tindakan korektif, preventif, atau pemeliharaan.'], ['KETIGA', 'Segala biaya yang timbul akibat Keputusan ini dibebankan pada anggaran sekolah sesuai ketentuan.'], ['KEEMPAT', 'Keputusan ini berlaku sejak tanggal ditetapkan, dengan ketentuan apabila terdapat kekeliruan akan diperbaiki sebagaimana mestinya.']], 1800),
    kosongP(), ttdKs(),
    par('LAMPIRAN KEPUTUSAN KEPALA SEKOLAH', { halamanBaru: true, bold: true, align: D.AlignmentType.LEFT }), daftarTitik([['Nomor', titik(p.nomor.skTim)], ['Tentang', `Tim Penjaminan Mutu Satuan Pendidikan Tahun Ajaran ${ta}`]], 1600), kosongP(),
    tengah('SUSUNAN TIM PENJAMINAN MUTU SATUAN PENDIDIKAN', { bold: true }), tengah(sekolah.toUpperCase() + ' TAHUN AJARAN ' + ta, { bold: true, after: 120 }),
    tabel(['No', 'Nama', 'Unsur', 'Jabatan dalam tim', 'Tugas'], tim.map((t, j) => [String(j + 1), titik(t.nama) + (t.nip ? '\nNIP ' + t.nip : ''), t.unsur, t.peran, TUGAS[t.peran] || '']), [500, 2600, 1700, 1600, LEBAR - 6400]),
    kosongP(), ttd([[{ t: '' }], blokTtd([], 'Kepala Sekolah', I.ks, I.nipks)]),
  ]);

  if (p.pilih.undangan) bagian.push([
    ...await W.kop(),
    par(tglTetap, { align: D.AlignmentType.RIGHT }),
    daftarTitik([['Nomor', titik(p.nomor.undangan)], ['Lampiran', '–'], ['Hal', 'Undangan Rapat Penyusunan Rencana Kerja Tahunan']], 1400), kosongP(),
    par('Yth. Bapak/Ibu ' + (p.rapat.peserta || 'peserta rapat'), { align: D.AlignmentType.LEFT }), par('di tempat', { align: D.AlignmentType.LEFT, after: 120 }),
    par(`Dalam rangka penyusunan Rencana Kerja Tahunan (RKT) ${sekolah} Tahun Ajaran ${ta} berdasarkan Rapor Pendidikan, kami mengundang Bapak/Ibu untuk hadir pada:`, { after: 60 }),
    daftarTitik([['Hari, tanggal', `${titik(p.rapat.hari)}, ${titik(p.rapat.tanggal)}`], ['Pukul', titik(p.rapat.pukul)], ['Tempat', titik(p.rapat.tempat)], ['Acara', '1. Pemaknaan data Rapor Pendidikan (identifikasi)\n2. Refleksi akar masalah dan penetapan prioritas\n3. Penyusunan program benahi dan rancangan anggaran\n4. Kesepakatan dan penetapan RKT']], 1800),
    par('Mengingat pentingnya acara tersebut, kami mohon Bapak/Ibu hadir tepat waktu. Atas perhatian dan kehadirannya, kami sampaikan terima kasih.', { before: 120, after: 120 }),
    ttd([[{ t: '' }], blokTtd([], 'Kepala Sekolah', I.ks, I.nipks)]),
  ]);

  if (p.pilih.hadir) {
    const baris = tim.map((t, j) => [String(j + 1), t.nama || '', t.unsur, `${j + 1}.`]);
    for (let j = baris.length, n = Math.max(15, baris.length + 8); j < n; j++) baris.push([String(j + 1), '', '', `${j + 1}.`]);
    bagian.push([
      ...await W.kop(), tengah('DAFTAR HADIR', { bold: true }), tengah('RAPAT PENYUSUNAN RENCANA KERJA TAHUNAN TAHUN AJARAN ' + ta, { bold: true, after: 120 }),
      daftarTitik([['Hari, tanggal', `${titik(p.rapat.hari)}, ${titik(p.rapat.tanggal)}`], ['Pukul', titik(p.rapat.pukul)], ['Tempat', titik(p.rapat.tempat)]], 1800), kosongP(),
      tabel(['No', 'Nama', 'Unsur/jabatan', 'Tanda tangan'], baris, [600, 4000, 2600, LEBAR - 7200], { tinggi: 420 }),
      kosongP(), ttd([[{ t: '' }], blokTtd([tglTetap], 'Kepala Sekolah', I.ks, I.nipks)]),
    ]);
  }

  const idt = S.identifikasi;
  if (p.pilih.notulen) bagian.push([
    ...await W.kop(), tengah('NOTULEN', { bold: true }), tengah('RAPAT PENYUSUNAN RENCANA KERJA TAHUNAN TAHUN AJARAN ' + ta, { bold: true, after: 120 }),
    daftarTitik([['Hari, tanggal', `${titik(p.rapat.hari)}, ${titik(p.rapat.tanggal)}`], ['Pukul', titik(p.rapat.pukul)], ['Tempat', titik(p.rapat.tempat)], ['Pimpinan rapat', titik(I.ks)], ['Notulis', titik(p.rapat.notulis)], ['Peserta', titik(p.rapat.peserta) + ' (daftar hadir terlampir)']], 1800),
    judul('A. Pembukaan'), par('Kepala sekolah membuka rapat dan menyampaikan bahwa RKT disusun berdasarkan evaluasi diri menggunakan Rapor Pendidikan' + (d ? ' tahun ' + d.tahun : '') + ', melalui tahapan identifikasi, refleksi akar masalah, dan penyusunan program.'),
    judul('B. Identifikasi (pemaknaan data)'),
    tabel(['Pertanyaan pemantik', 'Hasil diskusi'], [['Kinerja yang sudah berjalan baik', idt.baik || '……'], ['Kinerja yang perlu penguatan', idt.penguatan || '……'], ['Penyebab dari kegiatan tahun lalu', idt.penyebab || '……']], [3200, LEBAR - 3200]),
    judul('C. Refleksi dan penetapan prioritas'),
    par('Kandidat prioritas dinilai bersama dengan empat kriteria: dampak pada capaian belajar murid, urgensi, ketersediaan sumber daya, dan kesesuaian visi-misi. Peserta menyepakati prioritas berikut:', { after: 60 }), par(prioritasTeks),
    judul('D. Program benahi'),
    ...(ks.length ? ks.map((k, n) => { const r = R.rencana(k.id) || {}; return par(`${n + 1}. ${k.kodeI} ${k.namaI}: ${r.kegiatan || '……'} (${(r.impl || []).length} rincian implementasi; ${(r.impl || []).filter((m) => m.biaya === 'Ya').length} rincian memerlukan biaya).`, { indent: { left: 360, hanging: 360 } }); }) : [par('……')]),
    par(`Jumlah rancangan anggaran kegiatan prioritas: ${R.rp(R.cekRambu().totPrioritas)}.`, { before: 60 }),
    judul('E. Masukan dan kesepakatan lain'), par(p.catatanRapat || '……'),
    judul('F. Penutup'), par('Rapat ditutup dengan kesepakatan bahwa draf RKT dirapikan oleh tim, ditandatangani bersama komite, lalu ditetapkan kepala sekolah.', { after: 120 }),
    ttd([blokTtd(['Mengetahui,'], 'Kepala Sekolah', I.ks, I.nipks), blokTtd([tglTetap], 'Notulis', p.rapat.notulis)]),
  ]);

  if (p.pilih.ba) bagian.push([
    ...await W.kop(), tengah('BERITA ACARA', { bold: true }), tengah('PENYUSUNAN DAN PENETAPAN RENCANA KERJA TAHUNAN', { bold: true }), tengah('TAHUN AJARAN ' + ta, { bold: true }), tengah('Nomor: ' + titik(p.nomor.ba), { after: 120 }),
    par(`Pada hari ini ${titik(p.rapat.hari)}, tanggal ${titik(p.rapat.tanggal)}, bertempat di ${titik(p.rapat.tempat)}, telah dilaksanakan rapat penyusunan Rencana Kerja Tahunan ${sekolah} Tahun Ajaran ${ta} yang dihadiri oleh ${titik(p.rapat.peserta)}, sebagaimana daftar hadir terlampir.`, { after: 80 }),
    par('Rapat menghasilkan kesepakatan sebagai berikut:', { after: 40 }),
    par('1. Rencana Kerja Tahunan disusun berdasarkan evaluasi diri menggunakan Rapor Pendidikan' + (d ? ' tahun ' + d.tahun : '') + ' dan data pendukung sekolah.', { indent: { left: 360, hanging: 360 } }),
    par('2. Prioritas perbaikan yang disepakati:', { indent: { left: 360, hanging: 360 } }), par(prioritasTeks, { indent: { left: 720 } }),
    par('3. Program benahi, target, dan rancangan anggaran sebagaimana tercantum dalam dokumen RKT menjadi dasar penyusunan RKAS.', { indent: { left: 360, hanging: 360 } }),
    par('4. Pelaksanaan dipantau setiap bulan dan disesuaikan bila kebutuhan berubah.', { indent: { left: 360, hanging: 360 }, after: 80 }),
    par('Demikian berita acara ini dibuat untuk dipergunakan sebagaimana mestinya.', { after: 120 }),
    ttd([blokTtd(['Menyetujui,'], 'Ketua Komite Sekolah', I.komite), blokTtd([tglTetap], 'Kepala Sekolah', I.ks, I.nipks)]),
  ]);

  if (p.pilih.skRkt) bagian.push([
    ...await kepalaSK(p.nomor.skRkt, `Penetapan Rencana Kerja Tahunan Tahun Ajaran ${ta}`),
    blokKonsideran('Menimbang', ['bahwa Rencana Kerja Tahunan telah disusun berdasarkan evaluasi diri melalui identifikasi, refleksi akar masalah, dan penyusunan program bersama pendidik, tenaga kependidikan, dan komite sekolah;', 'bahwa Rencana Kerja Tahunan menjadi dasar penyusunan Rencana Kegiatan dan Anggaran Sekolah;', 'bahwa berdasarkan pertimbangan sebagaimana dimaksud dalam huruf a dan huruf b, perlu menetapkan Keputusan Kepala Sekolah tentang Penetapan Rencana Kerja Tahunan;']),
    blokKonsideran('Mengingat', MENGINGAT), blokKonsideran('Memperhatikan', [`Berita Acara Penyusunan dan Penetapan Rencana Kerja Tahunan Nomor ${titik(p.nomor.ba)}.`]), kosongP(),
    tengah('MEMUTUSKAN:', { bold: true, after: 60 }),
    daftarTitik([['Menetapkan', `KEPUTUSAN KEPALA SEKOLAH TENTANG PENETAPAN RENCANA KERJA TAHUNAN TAHUN AJARAN ${ta}.`], ['KESATU', `Menetapkan Rencana Kerja Tahunan ${sekolah} Tahun Ajaran ${ta} sebagaimana tercantum dalam dokumen terlampir yang merupakan bagian tidak terpisahkan dari Keputusan ini.`], ['KEDUA', 'Prioritas perbaikan tahun ajaran ini:\n' + prioritasTeks], ['KETIGA', 'Rencana Kerja Tahunan menjadi dasar penyusunan Rencana Kegiatan dan Anggaran Sekolah serta dievaluasi dan dikendalikan secara berkala oleh Tim Penjaminan Mutu Satuan Pendidikan.'], ['KEEMPAT', 'Keputusan ini berlaku sejak tanggal ditetapkan, dengan ketentuan apabila terdapat kekeliruan akan diperbaiki sebagaimana mestinya.']], 1800),
    kosongP(), ttdKs(),
  ]);

  R.unduh(await D.Packer.toBlob(W.dokumen(bagian, 'Berkas penyerta RKT')), `Berkas penyerta RKT ${I.sekolah || 'Sekolah'} ${String(ta).replace('/', '-')}.docx`);
}
gambar();
})();
