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
  async function terapkan(dariProgram, rombelId, semester, tanya, sebut) {
    tanya = tanya || (t => confirm(t));
    const S = sebut || { asal: 'program', ini: 'program ini', Ini: 'Program' };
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
      if (!x.tema || !x.nama || !x.tujuan) salah.push('Kegiatan ' + S.asal + ' ' + (i + 1) + ': tema, nama, dan tujuan akhir wajib diisi.');
      ['tema', 'nama', 'tujuan'].forEach(f => { if (x[f].length > panjang[f]) salah.push('Kegiatan ' + S.asal + ' ' + (i + 1) + ': ' + (f === 'nama' ? 'nama kegiatan' : f === 'tujuan' ? 'tujuan akhir' : 'tema') + ' terlalu panjang (maks. ' + panjang[f] + ' karakter).'); });
      program.push(x);
    });
    if (!program.length) return { status: 'gagal', pesan: 'Program ini belum punya kegiatan (Tahap 1).' };
    if (salah.length) return { status: 'gagal', pesan: salah[0] };
    if (res.terkunci) return { status: 'lewat', pesan: label + ': rapor sudah dikunci, dilewati.' };

    const lama = (res.kegiatan || []).map(g => ({ tema: g.tema, nama: g.nama, tujuan: g.tujuan, subdimensi: (g.subdimensi || []).slice() }));
    let akhir = lama.map(g => Object.assign({}, g)), diperbarui = [], ditambah = 0, mode = 'tambah';
    program.forEach(x => { const i = akhir.map(kunciKeg).indexOf(kunciKeg(x)); if (i >= 0) { akhir[i] = x; diperbarui.push(x.nama); } else { akhir.push(x); ditambah++; } });
    if (akhir.length > maksKeg) {
      if (program.length > maksKeg) return { status: 'gagal', pesan: S.Ini + ' punya ' + program.length + ' kegiatan, padahal paling banyak ' + maksKeg + '.' };
      if (!tanya(label + ' sudah punya ' + lama.length + ' kegiatan: ' + lama.map(g => g.nama).join('; ') + '.\nDitambah ' + ditambah + ' kegiatan ' + S.asal + ' menjadi ' + akhir.length +
        ', padahal paling banyak ' + maksKeg + '.\n\nGanti SEMUA kegiatan ' + label + ' dengan ' + program.length + ' kegiatan dari ' + S.ini + '?\n(Batal = kelas ini dilewati.)')) {
        return { status: 'lewat', pesan: label + ': dilewati (kegiatan sudah penuh).' };
      }
      akhir = program.slice(); mode = 'ganti'; diperbarui = [];
    } else if (diperbarui.length && !tanya('Kegiatan ' + diperbarui.map(n => '"' + n + '"').join(', ') + ' sudah ada di ' + label + '. Isinya akan diperbarui dari ' + S.ini + '. Lanjutkan?')) {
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


  /* ---------- layar Kokurikuler: 📑 Salin kegiatan kelas ini ke kelas lain (70.43, pemilik 15 Des 2026) ----------
   * Untuk kegiatan yang diketik langsung (tanpa Program Kokurikuler). Kegiatan dan subdimensi berlaku per kelas
   * (semua rombel kelas itu), jadi tujuannya kelas lain. Nilai siswa tidak ikut. Aturan sama dengan Salin program. */
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  async function isiSalinKelasKok() {
    const wadah = $('#kk-salinkls-isi');
    if (!wadah || !KK) return;
    pesan('#kk-salinkls-msg', '', true);
    const asal = KK.rombel.kelas, sem = KK.semester, n = (KK.kegiatan || []).length;
    if (!n) { wadah.innerHTML = '<p class="hint">Kelas ini belum punya kegiatan tersimpan. Isi dan <b>Simpan kegiatan</b> dulu, lalu salin ke kelas lain.</p>'; return; }
    wadah.innerHTML = '<p class="hint">Memuat daftar kelas…</p>';
    const boleh = await kelasBoleh();
    if (!boleh) { wadah.innerHTML = ''; return pesan('#kk-salinkls-msg', 'Daftar kelas belum termuat. Muat ulang halaman.', false); }
    const kelas = Object.keys(boleh).map(Number).filter(k => k !== asal);
    const terlarang = kelas.filter(k => !boleh[k]);
    const petunjuk = 'Untuk kelas lain, operator dapat menyalinnya dari <b>Beranda Sekolah → Kokurikuler</b> (bagian yang sama), atau guru kelas itu mengetiknya di Meja Guru.';
    const guru = typeof PERAN !== 'undefined' && PERAN;
    if (!kelas.length && !guru) { wadah.innerHTML = '<p class="hint">Belum ada kelas lain di sekolah ini.</p>'; return; }
    if (kelas.length && terlarang.length < kelas.length) {
      wadah.innerHTML = '<p class="hint">' + n + ' kegiatan kelas ' + asal + ' semester ' + sem + ' (tema, nama kegiatan, tujuan akhir, dan subdimensinya) disalin ke menu Kokurikuler kelas yang dicentang, ' +
        'untuk semua rombel kelas itu. <b>Nilai siswa tidak ikut.</b> Kegiatan lama tidak ditimpa tanpa ditanya dulu, dan kelas yang rapornya sudah dikunci dilewati. ' +
        '<b>Periksa tujuan akhirnya</b> di kelas tujuan, karena kegiatan ini disusun untuk kelas ' + asal + '.</p>' +
        '<div class="pg-salin-kelas">' + kelas.map(k => '<label' + (boleh[k] ? '' : ' style="opacity:.55" title="Hanya operator (Beranda Sekolah) atau guru kelas ' + k + '"') +
          '><input type="checkbox" data-kk-kelas="' + k + '"' + (boleh[k] ? '' : ' disabled') + '> Kelas ' + ROM[k] + '</label>').join('') + '</div>' +
        '<div class="toolbar"><label for="kk-salinkls-sem">Semester</label><select id="kk-salinkls-sem"><option value="1"' + (sem === 1 ? ' selected' : '') + '>Semester 1 (Ganjil)</option>' +
        '<option value="2"' + (sem === 2 ? ' selected' : '') + '>Semester 2 (Genap)</option></select>' +
        '<button class="btn small" type="button" id="kk-salinkls-jalan">📑 Salin ke kelas yang dicentang</button></div>' +
        (terlarang.length ? '<p class="sub">Kelas ' + terlarang.map(k => ROM[k]).join(', ') + ' bukan kelas Anda. ' + petunjuk + '</p>' : '');
    } else {
      wadah.innerHTML = '<p class="hint">Di Meja Guru, kegiatan hanya bisa disalin ke kelas Anda sendiri. ' + petunjuk + '</p>';
    }
  }
  document.addEventListener('toggle', e => {
    if (!e.target || e.target.id !== 'kk-salinkls-box') return;
    if (e.target.open) isiSalinKelasKok(); else { $('#kk-salinkls-isi').innerHTML = ''; pesan('#kk-salinkls-msg', '', true); }
  }, true);
  document.addEventListener('click', async e => {
    if (!e.target || e.target.id !== 'kk-salinkls-jalan' || !KK) return;
    const tombol = e.target;
    if (KK_UBAH.kegiatan || KK_UBAH.dimensi) return pesan('#kk-salinkls-msg', 'Ada perubahan kegiatan yang belum disimpan. Klik Simpan kegiatan dulu, lalu coba lagi.', false);
    const pilih = [...document.querySelectorAll('[data-kk-kelas]:checked')].map(x => Number(x.dataset.kkKelas));
    if (!pilih.length) return pesan('#kk-salinkls-msg', 'Centang dulu kelas tujuannya.', false);
    const keg = (KK.kegiatan || []).map(g => ({ tema: g.tema, nama: g.nama, tujuan: g.tujuan, subdimensi: (g.subdimensi || []).slice() }));
    if (!keg.length) return pesan('#kk-salinkls-msg', 'Kelas ini belum punya kegiatan tersimpan.', false);
    const sem = Number($('#kk-salinkls-sem').value), boleh = await kelasBoleh(), hasil = [];
    const asal = 'kelas ' + KK.rombel.kelas, sebut = { asal, ini: asal, Ini: 'Kelas ' + KK.rombel.kelas };
    tombol.disabled = true;
    try {
      for (const k of pilih) {
        if (!boleh || !boleh[k]) { hasil.push({ status: 'gagal', pesan: 'Kelas ' + k + ': bukan kelas Anda.' }); continue; }
        pesan('#kk-salinkls-msg', 'Menyalin ke kelas ' + k + '…', true);
        hasil.push(await terapkan(keg, boleh[k], sem, null, sebut));
      }
    } finally { tombol.disabled = false; }
    const ok = hasil.filter(h => h.status === 'ok').length, gagal = hasil.filter(h => h.status === 'gagal').length;
    const ikon = { ok: '✅', lewat: '⏭️', gagal: '❌' };
    const m = $('#kk-salinkls-msg');
    m.className = 'msg ' + (gagal ? 'err' : 'ok');
    m.innerHTML = '<b>' + ok + ' dari ' + hasil.length + ' kelas tersalin.</b><br>' + hasil.map(h => ikon[h.status] + ' ' + esc(h.pesan)).join('<br>') +
      (ok ? '<br>Periksa tujuan akhirnya di menu Kokurikuler kelas tujuan.' : '');
  });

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
