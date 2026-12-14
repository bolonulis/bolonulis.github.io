/* Layar Kokurikuler bertahap: Langkah 1 (isian e-Rapor: profil lulusan, tema, kegiatan, tujuan) → Langkah 2 (tombol tiap kegiatan).
 * Di dalam tombol kegiatan: A. isi nilai (hanya subdimensi kegiatan itu), B. deskripsi rapor, C. salin ke e-Rapor (kok-erapor.js).
 * Halaman saja. Nilai tetap dicatat per subdimensi (sheet Capaian Kokurikuler), jadi subdimensi yang dipakai dua kegiatan bernilai sama.
 * Status bersama: KK_AKTIF (indeks KK.kegiatan, -1 = tabel semua subdimensi), KK_TAB, KK_AKTIF_KUNCI (di index.html). */
(function () {
  const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const kunci = () => KK ? KK.rombel.id + '|' + KK.semester : '';

  function pastikanAktif() {
    const keg = KK.kegiatan || [], k = kunci();
    if (KK_AKTIF_KUNCI !== k) { KK_AKTIF_KUNCI = k; KK_AKTIF = keg.length ? 0 : -1; KK_TAB = 'nilai'; }
    if (KK_AKTIF >= keg.length) KK_AKTIF = keg.length ? 0 : -1;
  }
  /** Kolom kegiatan yang bisa dinilai, jumlah siswa lengkap (dari isian di layar), dan profil yang belum jadi subdimensi dinilai. */
  function infoKeg(g) {
    const sub = (g.subdimensi || []).map(norm);
    const kol = KK.dimensi.filter(d => sub.includes(norm(d.subdimensi)));
    const lengkap = kol.length ? KK.siswa.filter(s => kol.every(d => (KK_ISI[s.id] || {})[d.subdimensi])).length : 0;
    const tanpa = (g.subdimensi || []).filter(s => !KK.dimensi.some(d => norm(d.subdimensi) === norm(s)));
    return { kol, lengkap, tanpa };
  }
  const disalin = i => { const se = window.__salinEr && window.__salinEr.SE; return !!(se && se.disalin[kunci() + '|' + i]); };

  window.renderTombolKegKok = function () {
    const wadah = document.getElementById('kk-tombol-keg');
    if (!KK || !wadah) return;
    pastikanAktif();
    const keg = KK.kegiatan || [], n = KK.siswa.length;
    /* 70.18 (pemilik 13 Des "setuju satu baris pendek"): satu baris tombol pendek, nama lengkap di judul panel dan saat kursor diarahkan.
       Di layar sempit baris digeser ke samping. Keterangan ikon tidak ditulis lagi (ikon + angka sudah cukup). */
    wadah.classList.add('kk-baris');
    wadah.innerHTML = keg.map((g, i) => {
      const f = infoKeg(g), penuh = f.kol.length && f.lengkap === n && !f.tanpa.length, sudah = disalin(i), buka = i === KK_AKTIF;
      const ikon = buka ? '✏️' : sudah ? '✔️' : penuh ? '✅' : '⚠️';
      const ket = !f.kol.length ? 'belum ada profil' : f.lengkap + '/' + n + ' siswa' + (sudah ? ' · sudah disalin' : '');
      const judul = (i + 1) + '. ' + (g.nama || '(tanpa nama)') + ' — ' + (!f.kol.length ? 'belum ada profil lulusan' : f.lengkap + '/' + n + ' siswa lengkap') +
        (sudah ? ', sudah disalin ke e-Rapor' : '') + (buka ? ', sedang dibuka' : '');
      return '<button type="button" class="se-pilih kk-keg-b' + (buka ? ' aktif' : penuh ? '' : ' kurang') + '" data-kk-keg="' + i + '" aria-pressed="' + buka + '" title="' + esc(judul) + '">' +
        '<span class="kk-keg-nama">' + ikon + ' ' + (i + 1) + '. ' + esc(g.nama || '(tanpa nama)') + '</span><small>' + ket + '</small></button>';
    }).join('') +
      '<button type="button" class="se-pilih kk-keg-b semua' + (KK_AKTIF < 0 ? ' aktif' : '') + '" data-kk-keg="-1" aria-pressed="' + (KK_AKTIF < 0) + '" title="Semua subdimensi dalam satu tabel">' +
      '<span class="kk-keg-nama">📊 Semua</span><small>' + (keg.length ? 'satu tabel' : 'belum ada kegiatan') + '</small></button>';
    const aktif = wadah.querySelector('.aktif');
    if (aktif && wadah.scrollWidth > wadah.clientWidth) wadah.scrollLeft = Math.max(0, aktif.offsetLeft - wadah.offsetLeft - 16);
  };

  /* 70.17: deskripsi pola e-Rapor (kok-deskripsi.js) untuk disalin ke kotak Deskripsi Kokurikuler e-Rapor, urut abjad seperti layar e-Rapor.
     Sejak 70.32 rapor cetak/Word/Excel Daftar Nilai juga memakai deskripsi ini; deskripsi lama tinggal untuk perbandingan. */
  const urutAbjad = () => KK.siswa.slice().sort((a, b) => String(a.nama).localeCompare(String(b.nama), 'id', { sensitivity: 'base' }));
  const teksEr = s => typeof deskripsiPolaErapor === 'function' ? deskripsiPolaErapor(KK.kegiatan || [], KK.dimensi || [], (KK.capaian || {})[s.id] || {}, s.panggilan) : '';
  function renderDeskKok() {
    const el = document.getElementById('kk-desk');
    if (!el) return;
    const daftar = urutAbjad();
    el.innerHTML = (KK_UBAH.capaian ? '<div class="notice" style="margin:8px 0">Ada nilai yang <b>belum disimpan</b>. Deskripsi di bawah memakai nilai yang sudah tersimpan; buka tab A lalu klik Simpan agar ikut berubah.</div>' : '') +
      '<p class="hint" style="margin:8px 0">📋 <b>Deskripsi untuk e-Rapor.</b> Susunan kalimatnya sama dengan tombol <b>Generate Otomatis</b> di e-Rapor, dengan ejaan yang dirapikan. ' +
      'Urutan siswa sama dengan e-Rapor (abjad). Tekan <b>📋 Salin</b>, lalu di e-Rapor buka <b>Nilai Kokurikuler → Deskripsi Kokurikuler</b> dan tempel di kotak siswa yang sama. Setelah semua ditempel, klik Simpan di e-Rapor.</p>' +
      '<div class="tbl"><table class="siswa kok"><thead><tr><th>No</th><th style="min-width:160px">Nama</th><th>Deskripsi untuk e-Rapor</th><th></th></tr></thead><tbody>' +
      daftar.map((s, i) => {
        const t = teksEr(s);
        return '<tr><td class="no">' + (i + 1) + '</td><td>' + esc(s.nama) + '</td><td class="ket" style="white-space:pre-line">' + (esc(t) || '<span class="sub">belum ada nilai tersimpan</span>') + '</td>' +
          '<td>' + (t ? '<button type="button" class="btn small" style="width:auto;white-space:nowrap" data-kk-salin-desk="' + esc(s.id) + '">📋 Salin</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<details style="margin-top:12px"><summary class="sub" style="cursor:pointer">Deskripsi cara lama (tidak dipakai lagi di rapor cetak)</summary>' +
      '<p class="hint" style="margin:8px 0">Rapor cetak dan rapor Word Daftar Nilai kini memakai deskripsi untuk e-Rapor di atas. Deskripsi cara lama ini (dari capaian tertinggi dan terendah, mengikuti <b>Narasi deskripsi</b>) hanya untuk perbandingan.</p>' +
      '<div class="tbl"><table class="siswa kok"><thead><tr><th>No. Absen</th><th style="min-width:180px">Nama</th><th>Deskripsi rapor</th></tr></thead><tbody>' +
      KK.siswa.map(s => {
        const h = KK.hasil[s.id] || {};
        return '<tr><td class="no">' + s.no + '</td><td>' + esc(s.nama) + '</td><td class="ket">' + (esc(h.teks || '') || '<span class="sub">belum ada capaian tersimpan</span>') +
          (h.peringatan && h.peringatan.length ? '<div class="w">⚠ ' + h.peringatan.map(esc).join('<br>⚠ ') + '</div>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div></details>';
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-kk-salin-desk]');
    if (!b || !KK) return;
    const s = KK.siswa.find(x => String(x.id) === b.dataset.kkSalinDesk);
    if (!s) return;
    const ok = await salinKePapan(teksEr(s));
    b.textContent = ok ? '✅ Tersalin' : '⚠️ Gagal, coba lagi';
    setTimeout(() => { b.textContent = '📋 Salin'; }, 2000);
  });

  /* 70.21 (pemilik 13 Des "boros tempat"): Langkah 1 yang sudah selesai dilipat jadi satu baris + tombol ✏️ Lihat / ubah.
     Belum selesai (kelas baru) → selalu terbuka. Bila salah satu kotak dibuka lewat kode/tautan, Langkah 1 ikut terbuka. */
  let l1Kunci = '', l1Buka = false;
  function terapkanL1(siap) {
    if (l1Kunci !== kunci()) { l1Kunci = kunci(); l1Buka = !siap; }
    if (!siap) l1Buka = true;
    const isi = document.getElementById('kk-l1-isi'), b = document.getElementById('kk-l1-tombol');
    if (!isi || !b) return;
    isi.classList.toggle('kk-sembunyi', !l1Buka);
    document.getElementById('kk-l1-sub').classList.toggle('kk-sembunyi', !l1Buka);
    b.closest('.kk-langkah').classList.toggle('l1-lipat', !l1Buka);
    b.classList.toggle('hidden', !siap);
    b.textContent = l1Buka ? '✖ Sembunyikan' : '✏️ Lihat / ubah';
    b.setAttribute('aria-expanded', String(l1Buka));
  }
  document.addEventListener('click', e => {
    if (!KK || !e.target.closest('#kk-l1-tombol')) return;
    l1Buka = !l1Buka; terapkanL1((KK.kegiatan || []).length > 0 && KK.dimensi.length > 0);
  });
  /* 70.26 (pemilik 13 Des): Langkah 2 juga bisa dilihat/disembunyikan. Tombol kegiatan tertutup bawaan bila kegiatan sudah ada;
     kegiatan yang sedang dibuka tetap tertulis di judul panel, dan di laptop bisa dipilih lewat cabang menu kiri. */
  let l2Kunci = '', l2Buka = false;
  function terapkanL2(adaKeg) {
    if (l2Kunci !== kunci()) { l2Kunci = kunci(); l2Buka = !adaKeg; }
    if (!adaKeg) l2Buka = true;
    document.body.classList.toggle('kk-l2-buka', l2Buka);
    const b = document.getElementById('kk-l2-tombol'); if (!b) return;
    b.classList.toggle('hidden', !adaKeg);
    b.textContent = l2Buka ? '✖ Sembunyikan' : '✏️ Lihat kegiatan';
    b.setAttribute('aria-expanded', String(l2Buka));
  }
  document.addEventListener('click', e => {
    if (!KK || !e.target.closest('#kk-l2-tombol')) return;
    l2Buka = !l2Buka; terapkanL2((KK.kegiatan || []).length > 0);
  });
  ['kk-keg-box', 'kk-dim-box', 'kk-isian-er'].forEach(id => {
    const d = document.getElementById(id);
    if (d) d.addEventListener('toggle', () => { if (d.open && !l1Buka && KK) { l1Buka = true; terapkanL1((KK.kegiatan || []).length > 0 && KK.dimensi.length > 0); } });
  });

  window.renderLangkahKok = function () {
    if (!KK || !document.getElementById('kk-panel')) return;
    pastikanAktif();
    const keg = KK.kegiatan || [], siap = keg.length > 0 && KK.dimensi.length > 0;
    $('#kk-l1-no').classList.toggle('ok', siap);
    $('#kk-l1-status').textContent = siap ? '✅ Selesai · ' + keg.length + ' kegiatan' : '⚠️ Belum lengkap';
    terapkanL1(siap);
    terapkanL2(keg.length > 0);
    renderTombolKegKok();

    const dipakai = new Set();
    keg.forEach(g => (g.subdimensi || []).forEach(s => dipakai.add(norm(s))));
    const lepas = keg.length ? KK.dimensi.filter(d => !dipakai.has(norm(d.subdimensi))).map(d => d.subdimensi) : [];
    if (!keg.length) pesan('#kk-l2-msg', 'Belum ada kegiatan tersimpan. Isi kegiatan di Langkah 1 agar muncul tombol per kegiatan; sementara nilai bisa diisi di tabel semua subdimensi.', false);
    else if (lepas.length) pesan('#kk-l2-msg', 'Subdimensi ' + lepas.map(s => '"' + s + '"').join(', ') + ' belum masuk kegiatan mana pun. Centang di kegiatan (Langkah 1), atau isi nilainya di 📊 Tabel semua subdimensi.', false);
    else $('#kk-l2-msg').textContent = '';

    const g = KK_AKTIF >= 0 ? keg[KK_AKTIF] : null, catatan = [];
    if (g) {
      const f = infoKeg(g);
      $('#kk-panel-judul').innerHTML = '<h3>' + (KK_AKTIF + 1) + '. ' + esc(g.nama || '(tanpa nama)') + '</h3>' +
        (g.tema ? '<div class="sub">Tema: ' + esc(g.tema) + '</div>' : '') + (g.tujuan ? '<div class="sub">Tujuan akhir: ' + esc(g.tujuan) + '</div>' : '');
      if (!(g.subdimensi || []).length) catatan.push('⚠️ Kegiatan ini belum punya profil lulusan. Centang di Langkah 1 → Kegiatan kokurikuler, lalu Simpan kegiatan.');
      if (f.tanpa.length) catatan.push('⚠️ Profil lulusan ' + f.tanpa.map(s => '"' + esc(s) + '"').join(', ') + ' belum tersimpan sebagai subdimensi yang dinilai. Buka Langkah 1, lalu klik Simpan kegiatan.');
      const bersama = f.kol.map(d => {
        const lain = keg.filter((x, i) => i !== KK_AKTIF && (x.subdimensi || []).some(s => norm(s) === norm(d.subdimensi))).map(x => '"' + esc(x.nama) + '"');
        return lain.length ? '"' + esc(d.subdimensi) + '" juga dipakai di kegiatan ' + lain.join(', ') : '';
      }).filter(Boolean);
      if (bersama.length) catatan.push('ℹ️ Nilai dicatat per subdimensi. ' + bersama.join('; ') + ', jadi nilainya sama di kegiatan-kegiatan itu.');
    } else {
      $('#kk-panel-judul').innerHTML = '<h3>📊 Tabel semua subdimensi</h3><div class="sub">Semua subdimensi kelas ini dalam satu tabel, beserta deskripsi rapor.</div>';
    }
    $('#kk-panel-catatan').innerHTML = catatan.join('<br>');

    document.querySelectorAll('#kk-tabs [data-kk-tab]').forEach(b => {
      const on = b.dataset.kkTab === KK_TAB;
      b.classList.toggle('aktif', on); b.setAttribute('aria-selected', String(on));
    });
    $('#kk-editor').classList.toggle('kk-sembunyi', KK_TAB !== 'nilai');
    $('#kk-desk').classList.toggle('kk-sembunyi', KK_TAB !== 'desk');
    $('#kk-salin-box').classList.toggle('kk-sembunyi', KK_TAB !== 'salin');
    $('#kk-simpan').textContent = g ? '💾 Simpan nilai' : 'Simpan capaian';
    if (KK_TAB === 'desk') renderDeskKok();
  };

  document.addEventListener('click', e => {
    if (!KK) return;
    const b = e.target.closest('#kk-tombol-keg [data-kk-keg]');
    if (b) {
      KK_AKTIF = Number(b.dataset.kkKeg);
      if (KK_TAB === 'desk' && KK_AKTIF >= 0) KK_TAB = 'nilai';
      renderTabelKok();
      kunciLayar('#kk-isi', KK.terkunci, '#kk-salin-box, .kk-bebas');
      renderLangkahKok();
      if (typeof renderSalinEr === 'function') renderSalinEr();
      const p = document.getElementById('kk-panel').getBoundingClientRect();
      if (p.top > window.innerHeight * 0.6 || p.top < 0) document.getElementById('kk-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const t = e.target.closest('#kk-tabs [data-kk-tab]');
    if (t) { KK_TAB = t.dataset.kkTab; renderLangkahKok(); if (KK_TAB === 'salin' && typeof renderSalinEr === 'function') renderSalinEr(); }
  });
})();
