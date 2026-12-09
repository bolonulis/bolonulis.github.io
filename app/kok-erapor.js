/* Salin nilai kokurikuler ke templat impor e-Rapor (f_nilko) + isian e-Rapor kelas ini.
 * Halaman saja: memakai data layar Kokurikuler (KK: kegiatan, subdimensi, capaian tersimpan) dan NISN dari aksi siswaRombel.
 * Alur guru: unduh templat di e-Rapor (Import Nilai Kokurikuler, pilih kelompok + kegiatan) → di sini klik tombol kegiatan →
 * 📋 Salin nilai → di templat klik F10 → Ctrl+V → Simpan → impor di e-Rapor.
 * Templat e-Rapor: siswa urut abjad nama, kolom subdimensi mulai F, isian 1 = Berkembang, 2 = Cakap, 3 = Mahir.
 * Urutan kolom mengikuti urutan dimensi/subdimensi resmi (Kepka 058, sama dengan e-Rapor); bila berbeda, guru bisa menukar urutan. */
(function () {
  const ANGKA_KOK = { Mahir: 3, Cakap: 2, Berkembang: 1 };
  const SE = { kunci: '', pilih: -1, nisn: {}, muatNisn: null, disalin: {}, tukar: {}, urutTempel: {} };
  const kunciKelas = () => KK ? KK.rombel.id + '|' + KK.semester : '';
  const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const normNisnE = s => String(s || '').replace(/\D/g, '');
  const romawi = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];

  /** Urutan resmi subdimensi (indeks di daftar referensi) untuk mengurutkan kolom seperti e-Rapor. */
  function urutResmi(sd) {
    let n = 0;
    for (const d of (KK.referensi || [])) for (const s of d.sub) { if (norm(s) === norm(sd)) return n; n++; }
    return 999;
  }
  function dimensiDari(sd) {
    const d = (KK.referensi || []).find(x => x.sub.some(s => norm(s) === norm(sd)));
    return d ? d.dimensi : '';
  }
  /** Kolom satu kegiatan: subdimensi kegiatan itu, urut resmi (atau dibalik bila guru menukar). */
  function kolomKegiatan(g, i) {
    const k = (g.subdimensi || []).slice().sort((a, b) => urutResmi(a) - urutResmi(b));
    const t = SE.tukar[SE.kunci + '|' + i] || 0;
    for (let n = 0; n < t % Math.max(k.length, 1); n++) k.push(k.shift());
    return k;
  }
  /** Siswa urut abjad nama (seperti templat e-Rapor), atau mengikuti NISN yang ditempel dari templat. */
  function barisSiswa() {
    const siswa = KK.siswa.map(s => Object.assign({ nisn: SE.nisn[s.id] || '' }, s));
    const urut = SE.urutTempel[SE.kunci];
    if (!urut || !urut.length) {
      return { baris: siswa.slice().sort((a, b) => { const x = norm(a.nama).toUpperCase(), y = norm(b.nama).toUpperCase(); return x < y ? -1 : x > y ? 1 : 0; }), asing: [], lebih: [] };
    }
    const perNisn = {}; siswa.forEach(s => { if (normNisnE(s.nisn)) perNisn[normNisnE(s.nisn)] = s; });
    const dipakai = {}, asing = [];
    const baris = urut.map((n, i) => { const s = perNisn[n]; if (s) { dipakai[s.id] = 1; return s; } asing.push({ no: i + 1, nisn: n }); return { id: '', nama: '(tidak ada di aplikasi)', nisn: n, kosong: true }; });
    return { baris, asing, lebih: siswa.filter(s => !dipakai[s.id]) };
  }
  function nilaiSiswa(s, sd) {
    if (!s.id) return '';
    const c = (KK.capaian && KK.capaian[s.id]) || {};
    const kunci = Object.keys(c).find(k => norm(k) === norm(sd));
    return kunci ? (ANGKA_KOK[c[kunci]] || '') : '';
  }
  function hitung(g, i) {
    const kol = kolomKegiatan(g, i), r = barisSiswa();
    const dinilai = (KK.dimensi || []).map(d => norm(d.subdimensi));
    const tanpaNilai = kol.filter(sd => !dinilai.includes(norm(sd)));
    let kosong = 0;
    const isi = r.baris.map(s => kol.map(sd => { const v = nilaiSiswa(s, sd); if (v === '') kosong++; return v; }));
    return { kol, r, isi, kosong, tanpaNilai };
  }
  const tanda = (h, i) => SE.disalin[SE.kunci + '|' + i] ? '✔️' : (h.kosong || !h.kol.length ? '⚠️' : '✅');

  async function muatNisn() {
    if (!KK) return;
    const id = KK.rombel.id;
    if (SE.nisnRombel === id) return;
    if (SE.muatNisn) return SE.muatNisn;
    SE.muatNisn = (async () => {
      const d = await api({ aksi: 'siswaRombel', rombel: id });
      if (d && d.ok) { SE.nisn = {}; d.siswa.forEach(s => { SE.nisn[s.id] = s.nisn || ''; }); SE.nisnRombel = id; }
    })();
    try { await SE.muatNisn; } finally { SE.muatNisn = null; }
    if (KK && KK.rombel.id === id) renderSalinEr();
  }

  function htmlKegiatan(g, i) {
    const h = hitung(g, i), lengkap = !h.kosong && h.kol.length;
    const kepala = '<th>No</th><th>NISN</th><th style="min-width:180px">Nama Siswa</th>' +
      h.kol.map((sd, j) => '<th class="sd"><small>' + esc(dimensiDari(sd).toLowerCase()) + '</small>' + esc(sd) + '<br><span class="sub">kolom ' + String.fromCharCode(70 + j) + '</span></th>').join('');
    const badan = h.r.baris.map((s, n) => '<tr' + (s.kosong ? ' style="background:#fff4f2"' : '') + '><td class="no">' + (n + 1) + '</td><td>' + esc(s.nisn || '–') + '</td><td>' + esc(s.nama) + '</td>' +
      h.isi[n].map(v => '<td style="text-align:center;font-weight:700' + (v === '' ? ';background:#fff4f2' : '') + '">' + (v === '' ? '<span style="color:#b42318">kosong</span>' : v) + '</td>').join('') + '</tr>').join('');
    const peringatan = [];
    if (!h.kol.length) peringatan.push('Kegiatan ini belum punya profil lulusan (subdimensi). Centang di <b>Langkah 1 → Kegiatan kokurikuler</b>, lalu Simpan kegiatan.');
    if (h.tanpaNilai.length) peringatan.push('Subdimensi <b>' + h.tanpaNilai.map(esc).join(', ') + '</b> belum tersimpan sebagai subdimensi yang dinilai, jadi belum ada capaiannya. Buka Langkah 1, klik Simpan kegiatan, lalu isi nilainya.');
    else if (h.kosong) peringatan.push(h.kosong + ' isian masih <b>kosong</b>. Templat e-Rapor tidak menerima sel kosong, jadi lengkapi dulu di tab <b>✏️ A. Isi nilai</b> lalu klik Simpan.');
    if (h.r.asing.length) peringatan.push('NISN di templat yang tidak ditemukan di aplikasi: ' + h.r.asing.map(a => 'baris ' + (a.no + 9) + ' (' + esc(a.nisn) + ')').join(', ') + '. Periksa data siswa.');
    if (h.r.lebih.length) peringatan.push('Siswa di aplikasi yang tidak ada di templat: ' + h.r.lebih.map(s => esc(s.nama)).join(', ') + '. Nilainya tidak ikut tersalin.');
    return '<div class="se-kegiatan">' +
      '<p style="margin:4px 0"><b>Kegiatan Kokurikuler:</b> ' + esc(g.nama) + '</p>' +
      (g.tujuan ? '<p class="sub" style="margin:0 0 8px"><b>Tujuan Akhir:</b> ' + esc(g.tujuan) + '</p>' : '') +
      '<p class="hint" style="margin:0 0 8px">Cocokkan dengan baris 2–3 templat. Judul kolom di bawah harus sama urutannya dengan <b>baris 9 templat</b> (mulai kolom F).' +
      (h.kol.length > 1 ? ' <button class="btn ghost small" type="button" data-se-tukar="' + i + '">⇄ Tukar urutan kolom</button>' : '') + '</p>' +
      (peringatan.length ? '<div class="notice" style="margin:8px 0;border-color:#f4b4a9;background:#fff4f2">⚠️ ' + peringatan.join('<br>⚠️ ') + '</div>' : '') +
      '<div class="toolbar" style="margin:8px 0"><button class="btn" type="button" data-se-salin="' + i + '" style="width:auto">📋 Salin nilai kegiatan ini</button>' +
      '<span class="sub">' + h.r.baris.length + ' siswa × ' + h.kol.length + ' kolom · 1 = Berkembang, 2 = Cakap, 3 = Mahir</span></div>' +
      '<div class="tbl"><table class="siswa kok"><thead><tr>' + kepala + '</tr></thead><tbody>' + badan + '</tbody></table></div>' +
      (lengkap ? '' : '') + '</div>';
  }

  function htmlIsianAdmin() {
    const kelas = KK.rombel.kelas, fase = ({ 1: 'A', 2: 'A', 3: 'B', 4: 'B', 5: 'C', 6: 'C' })[kelas] || '';
    const rombelKelas = (typeof DATA !== 'undefined' && DATA && DATA.rombel ? DATA.rombel.filter(r => r.kelas === kelas) : [KK.rombel]);
    const satu = rombelKelas.length <= 1, rb = KK.rombel;
    const namaKelompok = satu ? String(kelas) : String(rb.nama);
    const tombol = (t, l) => tombolSalinEr(t, l);
    const tema = [];
    (KK.kegiatan || []).forEach(g => { const t = String(g.tema || '').trim(); if (t && !tema.some(x => norm(x) === norm(t))) tema.push(t); });
    const noTema = {};
    return '<p class="hint">Bagian ini untuk menu <b>Data Kokurikuler</b> di e-Rapor (akun <b>Admin</b>). Isinya hanya kegiatan kelas ' + esc(romawi[kelas] || kelas) +
      ' ini, apa adanya. Klik 📋 lalu tempel di kotak yang sama di e-Rapor.</p>' +
      '<h4>1. Daftar Tema</h4><ul class="er-tema">' + (tema.map((t, n) => '<li>' + (n + 1) + '. ' + esc(t) + ' ' + tombol(t, 'tema') + '</li>').join('') || '<li class="sub">Belum ada tema.</li>') + '</ul>' +
      '<h4>2. Kegiatan Kokurikuler</h4><p class="hint">Pilih tema dan <b>Fase ' + fase + '</b> → Tambah Kegiatan → isi Nomor Urut, Nama, Tujuan → simpan, lalu pilih Profil Lulusan.</p>' +
      '<div class="tbl"><table class="pg-tabel"><thead><tr><th>Tema</th><th>Nomor Urut</th><th>Nama Kegiatan Kokurikuler</th><th>Tujuan Akhir Kegiatan</th><th>Profil Lulusan</th></tr></thead><tbody>' +
      (KK.kegiatan || []).map(g => {
        const t = String(g.tema || '').trim(); noTema[norm(t)] = (noTema[norm(t)] || 0) + 1;
        const sub = (g.subdimensi || []).slice().sort((a, b) => urutResmi(a) - urutResmi(b));
        return '<tr><td>' + esc(t) + '</td><td>' + noTema[norm(t)] + '</td><td>' + esc(g.nama) + ' ' + tombol(String(g.nama || ''), 'nama kegiatan') + '</td><td>' + esc(g.tujuan) + ' ' + tombol(String(g.tujuan || ''), 'tujuan akhir') +
          '</td><td>' + sub.map(sd => esc(dimensiDari(sd).toLowerCase()) + ' : ' + esc(sd)).join('<br>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<h4>3. Kelompok Kokurikuler</h4><p class="hint">Tambahkan Kelompok. Satu kelompok untuk satu rombel, agar nilai yang disalin guru kelas cocok dengan kelompoknya.</p>' +
      '<div class="tbl"><table class="pg-tabel"><thead><tr><th>Nama Kelompok</th><th>Tingkat Pendidikan</th><th>Koordinator</th></tr></thead><tbody>' +
      '<tr><td>' + esc(namaKelompok) + ' ' + tombol(namaKelompok, 'nama kelompok') + '</td><td>Kelas ' + esc(kelas) + '</td><td>' + (rb.wali ? esc(rb.wali) : '<span class="sub">wali kelas belum diisi</span>') + '</td></tr>' +
      '</tbody></table></div>';
  }

  window.renderSalinEr = function () {
    const box = document.getElementById('kk-salin-box');
    if (!box) return;
    if (!KK) { box.classList.add('hidden'); return; }
    const keg = KK.kegiatan || [];
    box.classList.remove('hidden');
    const k = kunciKelas();
    if (SE.kunci !== k) { SE.kunci = k; SE.pilih = keg.length === 1 ? 0 : -1; }
    if (SE.pilih >= keg.length) SE.pilih = keg.length === 1 ? 0 : -1;
    // Langkah 2: kegiatan yang dibuka di tombol kegiatan menentukan kegiatan yang disalin (tombol pilih di sini disembunyikan)
    const ikut = typeof KK_AKTIF !== 'undefined' && KK_AKTIF >= 0 && KK_AKTIF < keg.length;
    if (ikut) SE.pilih = KK_AKTIF;
    const admin = document.getElementById('kk-isian-er-isi');
    if (admin) admin.innerHTML = keg.length ? htmlIsianAdmin() : '<p class="hint">Belum ada kegiatan tersimpan. Isi dulu bagian <b>Kegiatan kokurikuler</b> di atas.</p>';
    if (SE.nisnRombel !== KK.rombel.id) muatNisn();
    $('#kk-salin-ring').textContent = keg.length ? '— ' + keg.length + ' kegiatan' : '';
    const wadah = $('#kk-salin-isi');
    if (!keg.length) { wadah.innerHTML = '<p class="hint">Belum ada kegiatan tersimpan untuk kelas ini. Isi dulu kegiatan di <b>Langkah 1</b>.</p>'; return; }
    const belumSimpan = KK_UBAH.capaian || KK_UBAH.kegiatan || KK_UBAH.dimensi;
    const urutAda = (SE.urutTempel[k] || []).length;
    wadah.innerHTML =
      (belumSimpan ? '<div class="notice" style="margin:8px 0">Ada perubahan yang <b>belum disimpan</b>. Nilai yang disalin adalah yang sudah tersimpan, jadi klik Simpan dulu.</div>' : '') +
      (ikut ? '' : '<p style="margin:8px 0 6px"><b>Pilih kegiatan:</b></p><div class="se-tombol">' +
      keg.map((g, i) => { const h = hitung(g, i); return '<button type="button" class="se-pilih' + (i === SE.pilih ? ' aktif' : '') + '" data-se-pilih="' + i + '" aria-pressed="' + (i === SE.pilih) + '">' +
        tanda(h, i) + ' ' + (i + 1) + '. ' + esc(g.nama || '(tanpa nama)') + '</button>'; }).join('') + '</div>' +
      '<p class="sub" style="margin:4px 0 0">✅ lengkap, siap disalin · ⚠️ belum lengkap · ✔️ sudah disalin</p>') +
      (SE.pilih >= 0 ? htmlKegiatan(keg[SE.pilih], SE.pilih) : '<p class="hint" style="margin-top:10px">Klik salah satu kegiatan di atas untuk menampilkan nilainya.</p>') +
      '<details class="se-pengaman" style="margin-top:12px"' + (urutAda ? ' open' : '') + '><summary><b>🔒 Pengaman urutan (pilihan)</b> <span class="sub">— samakan urutan siswa persis dengan templat</span></summary>' +
        '<p class="hint">Bila nama siswa di templat urutannya berbeda, salin kolom <b>NISN</b> di templat (D10 ke bawah), tempel di kotak ini, lalu klik Pakai. Nilai akan disusun persis mengikuti urutan baris templat.</p>' +
        '<textarea id="se-nisn" rows="3" style="width:100%" placeholder="Tempel kolom NISN dari templat di sini">' + esc((SE.urutTempel[k] || []).join('\n')) + '</textarea>' +
        '<div class="toolbar"><button class="btn small" type="button" id="se-nisn-pakai">Pakai urutan ini</button>' +
        (urutAda ? '<button class="btn ghost small" type="button" id="se-nisn-hapus">Kembali ke urutan abjad</button><span class="sub">Memakai urutan ' + urutAda + ' NISN dari templat.</span>' : '<span class="sub">Bawaan: urut abjad nama, sama dengan templat e-Rapor.</span>') + '</div>' +
      '</details>' +
      (admin ? '' : '<details class="se-admin" style="margin-top:12px"><summary><b>🗂️ Isian e-Rapor kelas ini</b> <span class="sub">— Daftar Tema, Kegiatan, dan Kelompok Kokurikuler (menu Admin e-Rapor)</span></summary>' + htmlIsianAdmin() + '</details>');
  };

  document.addEventListener('click', async e => {
    const box = document.getElementById('kk-salin-box'), admin = document.getElementById('kk-isian-er');
    if (!box || !(box.contains(e.target) || (admin && admin.contains(e.target)))) return;
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.sePilih !== undefined) { SE.pilih = Number(t.dataset.sePilih); renderSalinEr(); return; }
    if (t.dataset.seTukar !== undefined) { const k = SE.kunci + '|' + t.dataset.seTukar; SE.tukar[k] = (SE.tukar[k] || 0) + 1; renderSalinEr(); return; }
    if (t.dataset.seSalin !== undefined) {
      const i = Number(t.dataset.seSalin), g = (KK.kegiatan || [])[i], h = hitung(g, i);
      if (!h.kol.length) return pesan('#kk-salin-msg', 'Kegiatan ini belum punya subdimensi.', false);
      if (h.kosong && !confirm(h.kosong + ' isian masih kosong. Templat e-Rapor tidak menerima sel kosong. Tetap salin?')) return;
      const teks = h.isi.map(b => b.join('\t')).join('\n');
      const ok = await salinKePapan(teks);
      if (ok) { SE.disalin[SE.kunci + '|' + i] = true; renderSalinEr(); if (typeof renderTombolKegKok === 'function') renderTombolKegKok(); }
      pesan('#kk-salin-msg', ok ? 'Nilai "' + g.nama + '" tersalin (' + h.r.baris.length + ' siswa). Buka templatnya, klik sel F10, tekan Ctrl+V, simpan, lalu impor di e-Rapor.' : 'Gagal menyalin otomatis. Coba lagi dengan browser Chrome.', ok);
      return;
    }
    if (t.id === 'se-nisn-pakai') {
      const daftar = ($('#se-nisn').value || '').split(/[\s,;]+/).map(normNisnE).filter(Boolean);
      SE.urutTempel[SE.kunci] = daftar; renderSalinEr();
      pesan('#kk-salin-msg', daftar.length ? 'Urutan ' + daftar.length + ' NISN dari templat dipakai.' : 'Kotak NISN kosong; kembali ke urutan abjad.', !!daftar.length);
      return;
    }
    if (t.id === 'se-nisn-hapus') { SE.urutTempel[SE.kunci] = []; renderSalinEr(); return; }
    if (t.dataset.erSalin !== undefined) {
      const ok = await salinKePapan(t.dataset.erSalin);
      if (ok) { t.textContent = '✓'; setTimeout(() => { t.textContent = '📋'; }, 1500); }
      pesan('#kk-salin-msg', ok ? 'Tersalin. Tempel (Ctrl+V) di kotak yang sama di e-Rapor.' : 'Gagal menyalin otomatis.', ok);
    }
  });

  // dipakai uji
  window.__salinEr = { hitung: (i) => hitung(KK.kegiatan[i], i), SE };
})();
