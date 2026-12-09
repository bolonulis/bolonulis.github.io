/* Salin kegiatan Program Kokurikuler ke Kegiatan Kokurikuler kelas lain (halaman saja; server tidak berubah).
 * Memakai aksi lama: kokRombel (baca), simpanDimensiKok (tambah subdimensi), simpanKegiatanKok (simpan kegiatan).
 * Aturannya sama dengan tombol "Pakai" (pakaiProgramKok): mode tambah = kegiatan lama dipertahankan, kegiatan bertema+nama sama
 * diperbarui, sisanya ditambahkan; lebih dari batas → guru ditanya apakah semua kegiatan kelas itu diganti. Subdimensi lama tidak dilepas.
 * Server tetap menjaga: rapor terkunci, hak guru kelas (hanya rombelnya), batas panjang.
 * Dipakai dari: Program Kokurikuler (📑 Salin ke kelas lain) dan layar Kokurikuler (📥 Ambil dari Program Kokurikuler). */
(function () {
  const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const kunciKeg = g => norm(g.tema) + '|' + norm(g.nama);

  function baku(sd, ref) {
    for (const d of (ref || [])) for (const s of d.sub) if (norm(s) === norm(sd)) return s;
    return '';
  }

  /**
   * Menerapkan kegiatan program ke satu kelas (lewat satu rombelnya).
   * @returns {Promise<{status:'ok'|'lewat'|'gagal', pesan:string}>}
   */
  async function terapkan(dariProgram, rombelId, semester, tanya) {
    tanya = tanya || (t => confirm(t));
    const res = await api({ aksi: 'kokRombel', rombel: rombelId, semester });
    if (res.sesiHabis) return { status: 'gagal', pesan: 'Sesi habis. Masuk lagi.' };
    if (!res.ok) return { status: 'gagal', pesan: res.pesan };
    const kelas = res.rombel.kelas, label = 'Kelas ' + kelas + ' semester ' + semester;
    const panjang = res.panjangKegiatan || { tema: 100, nama: 150, tujuan: 500 }, maksKeg = res.maksKegiatan || 4, maksSub = res.maks || 8;
    const salah = [], asing = [], program = [];
    (dariProgram || []).forEach((g, i) => {
      g = g && typeof g === 'object' ? g : {};
      const x = { tema: String(g.tema || '').trim(), nama: String(g.nama || '').trim(), tujuan: String(g.tujuan || '').replace(/\s+/g, ' ').trim(), subdimensi: [] };
      (Array.isArray(g.subdimensi) ? g.subdimensi : []).forEach(sd => { const b = baku(sd, res.referensi); if (!b) asing.push(String(sd)); else if (!x.subdimensi.includes(b)) x.subdimensi.push(b); });
      if (!x.tema || !x.nama || !x.tujuan) salah.push('Kegiatan program ' + (i + 1) + ': tema, nama, dan tujuan akhir wajib diisi.');
      ['tema', 'nama', 'tujuan'].forEach(f => { if (x[f].length > panjang[f]) salah.push('Kegiatan program ' + (i + 1) + ': ' + (f === 'nama' ? 'nama kegiatan' : f === 'tujuan' ? 'tujuan akhir' : 'tema') + ' terlalu panjang (maks. ' + panjang[f] + ' karakter).'); });
      program.push(x);
    });
    if (!program.length) return { status: 'gagal', pesan: 'Program ini belum punya kegiatan (Tahap 1).' };
    if (salah.length) return { status: 'gagal', pesan: salah[0] };
    if (res.terkunci) return { status: 'lewat', pesan: label + ': rapor sudah dikunci, dilewati.' };

    const lama = (res.kegiatan || []).map(g => ({ tema: g.tema, nama: g.nama, tujuan: g.tujuan, subdimensi: (g.subdimensi || []).slice() }));
    let akhir = lama.map(g => Object.assign({}, g)), diperbarui = [], ditambah = 0, mode = 'tambah';
    program.forEach(x => { const i = akhir.map(kunciKeg).indexOf(kunciKeg(x)); if (i >= 0) { akhir[i] = x; diperbarui.push(x.nama); } else { akhir.push(x); ditambah++; } });
    if (akhir.length > maksKeg) {
      if (program.length > maksKeg) return { status: 'gagal', pesan: 'Program punya ' + program.length + ' kegiatan, padahal paling banyak ' + maksKeg + '.' };
      if (!tanya(label + ' sudah punya ' + lama.length + ' kegiatan: ' + lama.map(g => g.nama).join('; ') + '.\nDitambah ' + ditambah + ' kegiatan program menjadi ' + akhir.length +
        ', padahal paling banyak ' + maksKeg + '.\n\nGanti SEMUA kegiatan ' + label + ' dengan ' + program.length + ' kegiatan dari program ini?\n(Batal = kelas ini dilewati.)')) {
        return { status: 'lewat', pesan: label + ': dilewati (kegiatan sudah penuh).' };
      }
      akhir = program.slice(); mode = 'ganti'; diperbarui = [];
    } else if (diperbarui.length && !tanya('Kegiatan ' + diperbarui.map(n => '"' + n + '"').join(', ') + ' sudah ada di ' + label + '. Isinya akan diperbarui dari program ini. Lanjutkan?')) {
      return { status: 'lewat', pesan: label + ': dilewati.' };
    }
    const subLama = (res.dimensi || []).map(d => d.subdimensi), subAkhir = subLama.slice();
    akhir.forEach(g => g.subdimensi.forEach(sd => { if (!subAkhir.includes(sd)) subAkhir.push(sd); }));
    if (subAkhir.length > maksSub) return { status: 'gagal', pesan: label + ': subdimensi akan menjadi ' + subAkhir.length + ' (maks. ' + maksSub + '). Kurangi subdimensi di menu Kokurikuler kelas itu dulu.' };
    if (subAkhir.length > subLama.length) {
      const d = await api({ aksi: 'simpanDimensiKok', rombel: rombelId, semester, dimensi: subAkhir });
      if (d.sesiHabis) return { status: 'gagal', pesan: 'Sesi habis. Masuk lagi.' };
      if (!d.ok) return { status: 'gagal', pesan: label + ': ' + d.pesan };
    }
    const k = await api({ aksi: 'simpanKegiatanKok', rombel: rombelId, semester, kegiatan: akhir });
    if (k.sesiHabis) return { status: 'gagal', pesan: 'Sesi habis. Masuk lagi.' };
    if (!k.ok) return { status: 'gagal', pesan: label + ': ' + k.pesan };
    return { status: 'ok', mode, pesan: label + ': ' + (mode === 'ganti' ? 'kegiatan diganti, ' : (ditambah ? ditambah + ' kegiatan ditambahkan, ' : '') + (diperbarui.length ? diperbarui.length + ' diperbarui, ' : '')) +
      'kini ' + akhir.length + ' kegiatan dan ' + subAkhir.length + ' subdimensi.' + (asing.length ? ' (Subdimensi tidak dikenal dilewati: ' + asing.join(', ') + '.)' : '') };
  }

  async function pastikanData() {
    if (typeof DATA !== 'undefined' && DATA && DATA.rombel) return DATA;
    const d = await api({ aksi: 'dataSekolah' });
    if (d && d.ok) { DATA = d; return d; }
    return null;
  }
  /** Kelas yang boleh diisi: operator = semua kelas yang punya rombel; Meja Guru = kelas rombel guru itu. Nilai: { kelas: rombelId|null }. */
  async function kelasBoleh() {
    const d = await pastikanData();
    if (!d) return null;
    const hasil = {};
    d.rombel.slice().sort((a, b) => a.kelas - b.kelas).forEach(r => {
      if (hasil[r.kelas] === undefined) hasil[r.kelas] = null;
      const milik = typeof PERAN === 'undefined' || !PERAN || (PERAN.k || []).includes(r.id);
      if (milik && !hasil[r.kelas]) hasil[r.kelas] = r.id;
    });
    return hasil;
  }

  window.SalinProgram = { terapkan, kelasBoleh, pastikanData };

  /* ---------- layar Kokurikuler: 📥 Ambil dari Program Kokurikuler sekolah ---------- */
  let DAFTAR = null;
  async function muatDaftar() {
    const res = await api({ aksi: 'programInfo' });
    if (res.sesiHabis) return;
    if (!res.ok) return pesan('#kk-ambil-msg', res.pesan, false);
    DAFTAR = (res.program || []).filter(p => Number(p.tahap) >= 1);
    isiPilihan();
  }
  function isiPilihan() {
    const sel = $('#kk-ambil-pilih');
    if (!sel || !DAFTAR) return;
    const kelas = KK ? KK.rombel.kelas : 0;
    if (!DAFTAR.length) { sel.innerHTML = '<option value="">— belum ada program dengan Tahap 1 tersimpan —</option>'; return; }
    const urut = DAFTAR.slice().sort((a, b) => (Number(a.kelas) === kelas ? -1 : 0) - (Number(b.kelas) === kelas ? -1 : 0) || a.kelas - b.kelas);
    sel.innerHTML = '<option value="">— pilih program —</option>' + urut.map(p => '<option value="' + esc(p.id) + '">Kelas ' + esc(p.kelas) + ' · Smt ' + esc(p.semester) + ' · ' +
      esc(p.judul || 'Program tanpa judul') + (p.ta ? ' (' + esc(p.ta) + ')' : '') + '</option>').join('');
  }
  document.addEventListener('toggle', e => {
    if (e.target && e.target.id === 'kk-ambil-box' && e.target.open) { if (!DAFTAR) muatDaftar(); else isiPilihan(); }
  }, true);
  document.addEventListener('click', async e => {
    if (!e.target || e.target.id !== 'kk-ambil-jalan') return;
    const tombol = e.target, id = $('#kk-ambil-pilih').value;
    if (!KK) return;
    if (!id) return pesan('#kk-ambil-msg', 'Pilih dulu programnya.', false);
    if (KK_UBAH.kegiatan || KK_UBAH.dimensi || KK_UBAH.capaian) return pesan('#kk-ambil-msg', 'Ada perubahan yang belum disimpan di layar ini. Simpan dulu, lalu coba lagi.', false);
    const ring = DAFTAR.find(p => p.id === id) || {};
    const kelas = KK.rombel.kelas, sem = KK.semester;
    if ((Number(ring.kelas) !== kelas || Number(ring.semester) !== sem) && !confirm('Program ini disusun untuk kelas ' + ring.kelas + ' semester ' + ring.semester + '. Kegiatannya akan dipakai untuk kelas ' + kelas +
      ' semester ' + sem + '.\nTujuan akhir mungkin perlu disesuaikan dengan kelas ' + kelas + ' setelah ini. Lanjutkan?')) return;
    tombol.disabled = true;
    try {
      const p = await api({ aksi: 'programBuka', id });
      if (p.sesiHabis) return;
      if (!p.ok) return pesan('#kk-ambil-msg', p.pesan, false);
      const keg = p.data && p.data.tahap1 && Array.isArray(p.data.tahap1.kegiatan) ? p.data.tahap1.kegiatan : [];
      const h = await terapkan(keg, KK.rombel.id, sem);
      if (h.status === 'ok') { await muatKok(); $('#kk-keg-box').open = true; }
      pesan('#kk-ambil-msg', h.pesan + (h.status === 'ok' ? ' Periksa tujuan akhirnya di bagian Kegiatan kokurikuler.' : ''), h.status === 'ok');
    } finally { tombol.disabled = false; }
  });
})();
