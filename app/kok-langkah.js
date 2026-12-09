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
    wadah.innerHTML = keg.map((g, i) => {
      const f = infoKeg(g), penuh = f.kol.length && f.lengkap === n && !f.tanpa.length, sudah = disalin(i), buka = i === KK_AKTIF;
      const ikon = buka ? '✏️' : sudah ? '✔️' : penuh ? '✅' : '⚠️';
      const ket = !f.kol.length ? 'belum ada profil lulusan' : f.lengkap + '/' + n + ' siswa lengkap' + (sudah ? ' · sudah disalin' : '') + (buka ? ' · sedang dibuka' : '');
      return '<button type="button" class="se-pilih kk-keg-b' + (buka ? ' aktif' : penuh ? '' : ' kurang') + '" data-kk-keg="' + i + '" aria-pressed="' + buka + '">' +
        ikon + ' ' + (i + 1) + '. ' + esc(g.nama || '(tanpa nama)') + '<small>' + ket + '</small></button>';
    }).join('') +
      '<button type="button" class="se-pilih kk-keg-b semua' + (KK_AKTIF < 0 ? ' aktif' : '') + '" data-kk-keg="-1" aria-pressed="' + (KK_AKTIF < 0) + '">📊 Tabel semua subdimensi<small>' +
      (keg.length ? 'semua kolom dalam satu tabel' : 'belum ada kegiatan tersimpan') + '</small></button>' +
      (keg.length ? '<span class="sub" style="flex-basis:100%">✅ lengkap · ⚠️ belum lengkap · ✔️ sudah disalin ke e-Rapor</span>' : '');
  };

  function renderDeskKok() {
    const el = document.getElementById('kk-desk');
    if (!el) return;
    el.innerHTML = (KK_UBAH.capaian ? '<div class="notice" style="margin:8px 0">Ada nilai yang <b>belum disimpan</b>. Deskripsi di bawah memakai nilai yang sudah tersimpan; buka tab A lalu klik Simpan agar ikut berubah.</div>' : '') +
      '<p class="hint" style="margin:8px 0">Deskripsi dibuat otomatis dari capaian tertinggi dan terendah <b>semua subdimensi kelas ini</b> (satu deskripsi per siswa, bukan per kegiatan), ' +
      'dan langsung dipakai di rapor cetak dan rapor Word. Kalimatnya mengikuti <b>Narasi deskripsi</b> (tab A, bagian bawah).</p>' +
      '<div class="tbl"><table class="siswa kok"><thead><tr><th>No. Absen</th><th style="min-width:180px">Nama</th><th>Deskripsi rapor</th></tr></thead><tbody>' +
      KK.siswa.map(s => {
        const h = KK.hasil[s.id] || {};
        return '<tr><td class="no">' + s.no + '</td><td>' + esc(s.nama) + '</td><td class="ket">' + (esc(h.teks || '') || '<span class="sub">belum ada capaian tersimpan</span>') +
          (h.peringatan && h.peringatan.length ? '<div class="w">⚠ ' + h.peringatan.map(esc).join('<br>⚠ ') + '</div>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  window.renderLangkahKok = function () {
    if (!KK || !document.getElementById('kk-panel')) return;
    pastikanAktif();
    const keg = KK.kegiatan || [], siap = keg.length > 0 && KK.dimensi.length > 0;
    $('#kk-l1-no').classList.toggle('ok', siap);
    $('#kk-l1-status').textContent = siap ? '✅ Selesai · ' + keg.length + ' kegiatan' : '⚠️ Belum lengkap';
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
