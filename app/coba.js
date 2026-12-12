/* 🧪 Mode Coba Daftar Nilai Digital (12 Des 2026): lihat dan coba aplikasi tanpa akun, dengan data sekolah contoh (fiktif).
   Aktif bila alamat memuat ?coba=1. Semua isian dikerjakan di perangkat oleh mesin hitung yang sama dengan aplikasi,
   TIDAK dikirim ke mana pun. Isian disimpan sementara di tab ini (sessionStorage) agar tetap ada saat halaman dimuat ulang
   (mis. masuk/keluar Meja Guru), dan hilang saat tab ditutup atau tombol 🔄 Ulang contoh ditekan.
   Pita "Mode Coba" dengan tombol ✍️ Daftarkan sekolah selalu tampil di atas setiap halaman.
   Cetak/PDF diberi tanda air "CONTOH – BUKAN RAPOR RESMI". Bagian yang butuh akun sekolah dikunci. */
(function () {
  'use strict';
  let aktif = false;
  try { aktif = new URLSearchParams(location.search).get('coba') === '1'; } catch (e) { /* abaikan */ }
  if (!aktif) { window.COBA = { aktif: false }; return; }

  const C = { mesin: null, data: null };
  const $c = (s) => document.querySelector(s);
  const escC = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ALAMAT_DAFTAR = location.pathname + '#daftar';
  const ALAMAT_KELUAR = location.pathname + '#masuk';
  const KUNCI_TAB = 'dnd-coba-1';
  const tab = {
    get() { try { return JSON.parse(sessionStorage.getItem(KUNCI_TAB) || 'null'); } catch (e) { return null; } },
    set(v) { try { sessionStorage.setItem(KUNCI_TAB, JSON.stringify(v)); } catch (e) { /* penuh/diblokir: tetap jalan, hanya tidak bertahan saat dimuat ulang */ } },
    del() { try { sessionStorage.removeItem(KUNCI_TAB); } catch (e) { /* abaikan */ } }
  };
  function simpanTab() {
    const s = C.mesin.layani({ aksi: 'sesi' });
    tab.set({ dibuat: C.data.dibuat, peran: (s && s.peran) || null, sheet: C.mesin.ekspor() });
  }

  function muatSkrip(src) {
    return new Promise((ok, gagal) => {
      const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => gagal(new Error(src));
      document.head.appendChild(s);
    });
  }

  /* Bagian yang butuh akun sekolah: [pemilih, nama bagian]. Klik ditahan (fase tangkap) sebelum sampai ke aplikasi. */
  const KUNCI = [
    ['#gk-belum', 'Program Kokurikuler bersama Gemini'], ['#gk-lama', 'Program Kokurikuler bersama Gemini'], ['#t-ai', 'Kunci AI Gemini'], ['.ai-tombol', 'Kunci AI Gemini'],
    ['#ct-rapor-word', 'Unduh rapor (Word)'], ['#ct-sampul-word', 'Unduh sampul (Word)'], ['#ct-excel-btn', 'Unduh Excel'],
    ['#kk-er-excel', 'Unduh Excel kokurikuler'], ['#ls-excel', 'Unduh Excel kelulusan'],
    ['#nl-erapor-berkas', 'Baca berkas format e-Rapor'], ['#wk-eks-berkas', 'Baca berkas format e-Rapor'], ['#ej-berkas', 'Baca berkas format e-Rapor'],
    ['#s-dapodik', 'Ambil data siswa dari berkas Dapodik'], ['#b-ganti', 'Ganti kata sandi'], ['#b-unduh', 'Unduh Excel'], ['#ofl-kartu', 'Berkas Offline']];

  function gaya() {
    const css = document.createElement('style');
    css.textContent =
      '.coba-pita{position:sticky;top:0;z-index:9000;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:center;' +
      'padding:9px 14px;background:linear-gradient(90deg,#5b2a86,#1f4f7a);color:#fff;font-size:14px;line-height:1.4;box-shadow:0 4px 14px rgba(18,49,79,.25)}' +
      '.coba-pita span{flex:1 1 260px;max-width:640px}.coba-pita small{display:block;color:#e3dcf2;font-size:12.5px}' +
      '.coba-pita a,.coba-pita button{flex:none;font-family:inherit;cursor:pointer;text-decoration:none;font-weight:800;border-radius:999px;padding:8px 14px;font-size:14px;white-space:nowrap}' +
      '.coba-pita .coba-daftar{background:#ffd54a;color:#3b2a00}.coba-pita .coba-daftar:hover{background:#ffe07a}' +
      '.coba-pita .coba-keluar{background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.35);font-weight:700}' +
      '@media(max-width:600px){.coba-pita{gap:6px;padding:7px 10px;font-size:13px}.coba-pita span{flex-basis:100%;text-align:center}.coba-pita small{display:none}' +
      '.coba-pita a,.coba-pita button{padding:6px 11px;font-size:13px}}' +
      '.coba-gembok{display:block;margin-top:4px;font-size:12px;font-weight:700;color:#5b2a86}' +
      '.coba-terkunci{opacity:.75}' +
      'body.mode-coba #b-sub{overflow-wrap:anywhere}@media(max-width:600px){body.mode-coba #v-beranda .bar{flex-direction:column;align-items:flex-start}}' +
      '#b-keluar,#saran-panduan,#ofl-kartu,#panduan-awal{display:none!important}' +
      '@media print{.coba-pita{display:none!important}' +
      'body.mode-coba #area-cetak::before{content:"CONTOH \\2013  BUKAN RAPOR RESMI";position:fixed;top:45%;left:0;right:0;text-align:center;' +
      'transform:rotate(-28deg);font:800 30pt Arial,sans-serif;color:rgba(190,0,0,.15);z-index:9999;pointer-events:none;white-space:nowrap}' +
      'body.mode-coba #area-cetak::after{content:"Dicetak dari Mode Coba Daftar Nilai Digital dengan data contoh. Bukan dokumen resmi.";position:fixed;bottom:4mm;left:0;right:0;' +
      'text-align:center;font:700 9pt Arial,sans-serif;color:#b00000}}';
    document.head.appendChild(css);
  }

  function pita() {
    const p = document.createElement('div');
    p.className = 'coba-pita'; p.id = 'coba-pita'; p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Mode Coba');
    p.innerHTML = '<span>🧪 <b>Mode Coba</b> · ' + escC(C.data.sekolah.nama) + ' (contoh)' +
      '<small>Semua data di sini contoh (fiktif). Silakan lihat dan coba mengetik; tombol Simpan aktif setelah sekolah mendaftar.</small></span>' +
      '<a class="coba-daftar" id="coba-daftar" href="' + escC(ALAMAT_DAFTAR) + '">✍️ Daftarkan sekolah (gratis)</a>' +
      '<button type="button" class="coba-keluar" id="coba-ulang" title="Hapus isian Anda dan kembali ke data contoh awal">🔄 Ulang contoh</button>' +
      '<a class="coba-keluar" id="coba-keluar" href="' + escC(ALAMAT_KELUAR) + '">Keluar</a>';
    document.body.insertBefore(p, document.body.firstChild);
    p.querySelector('#coba-ulang').onclick = () => {
      if (!confirm('Hapus semua isian Anda di Mode Coba dan kembali ke data contoh awal?')) return;
      tab.del(); location.reload();
    };
    p.querySelector('#coba-keluar').onclick = () => tab.del();
  }

  function jendelaKunci(nama) {
    if ($c('#coba-kunci')) return;
    const gk = $c('#gerbang-kok'); if (gk && gk.open) gk.close();
    const d = document.createElement('dialog');
    d.id = 'coba-kunci'; d.className = 'profil';
    d.innerHTML = '<div class="kepala"><small>MODE COBA</small><h3>🔒 ' + escC(nama || 'Bagian ini') + '</h3><p>Tersedia setelah sekolah Anda mendaftar.</p></div>' +
      '<div class="isi" style="padding:16px 22px;font-size:14.5px;line-height:1.6">Pendaftaran <b>gratis</b>, satu akun untuk satu sekolah, dipakai bersama semua guru. ' +
      'Setelah mendaftar, data sekolah Anda tersimpan aman dan semua fitur bisa dipakai.</div>' +
      '<div class="tombol"><a class="btn" href="' + escC(ALAMAT_DAFTAR) + '">✍️ Daftarkan sekolah</a><button class="btn ghost" type="button" id="coba-kunci-tutup">Nanti dulu</button></div>';
    document.body.appendChild(d);
    const tutup = () => { d.close(); d.remove(); };
    d.querySelector('#coba-kunci-tutup').onclick = tutup;
    d.addEventListener('cancel', (e) => { e.preventDefault(); tutup(); });
    d.showModal();
  }

  function pasangKunci() {
    document.addEventListener('click', (e) => {
      for (const [sel, nama] of KUNCI) {
        if (e.target.closest && e.target.closest(sel)) { e.preventDefault(); e.stopImmediatePropagation(); jendelaKunci(nama); return; }
      }
    }, true);
  }
  function tandaiKunci() {
    KUNCI.forEach(([sel, nama]) => document.querySelectorAll(sel).forEach((el) => {
      el.classList.add('coba-terkunci'); el.title = '🔒 ' + nama + ': tersedia setelah sekolah mendaftar';
      if (el.classList.contains('tile') && !el.querySelector('.coba-gembok')) {
        const g = document.createElement('span'); g.className = 'coba-gembok'; g.textContent = '🔒 Setelah sekolah mendaftar';
        (el.querySelector('.t-ai-isi') || el).appendChild(g);
      }
    }));
  }

  const AKSI_SIMPAN = /^(simpan|hapus|kunciRapor|bukaKunciRapor)/, AKSI_PERAN = /^(pilihPeran|lepasPeran)$/;
  async function apiCoba(body) {
    const req = Object.assign({}, body); delete req.sesi;
    await new Promise((r) => setTimeout(r, 0));
    if (req.aksi === 'info' || req.aksi === 'laporSibuk' || req.aksi === 'statistik') return { ok: true };
    if (req.aksi === 'keluar') { tab.del(); location.href = ALAMAT_KELUAR; return { ok: true }; }
    if (AKSI_SIMPAN.test(req.aksi)) { // keputusan pemilik 12 Des: semua tombol Simpan dikunci di Mode Coba
      jendelaKunci('Menyimpan isian');
      return { ok: false, cobaTidak: true, pesan: '🔒 Menyimpan isian tersedia setelah sekolah Anda mendaftar (gratis). Di Mode Coba isian tidak disimpan.' };
    }
    const res = C.mesin.layani(req);
    if (res.offlineTidak) res.pesan = '🔒 Bagian ini tersedia setelah sekolah Anda mendaftar (gratis).';
    if (res.ok && (AKSI_SIMPAN.test(req.aksi) || AKSI_PERAN.test(req.aksi))) simpanTab();
    if (res.ok && AKSI_SIMPAN.test(req.aksi)) res.pesan = (res.pesan ? res.pesan + ' ' : '') + '(Mode Coba: isian contoh, tidak tersimpan permanen.)';
    return res;
  }

  /* Ingatan perangkat (localStorage) TIDAK dipakai di Mode Coba: ingatan akun sekolah yang asli di perangkat ini tetap utuh. */
  function ingatanSementara() {
    if (typeof ls !== 'object' || !ls) return;
    const m = new Map();
    ls.get = (k) => (m.has(k) ? m.get(k) : '');
    ls.set = (k, v) => { m.set(k, String(v)); };
    ls.del = (k) => { m.delete(k); };
  }

  async function mulai() {
    document.title = 'Mode Coba · Daftar Nilai Digital';
    document.body.classList.add('mode-coba');
    try {
      await muatSkrip('coba/data.js?v=1');
      await muatSkrip('coba/mesin.js?v=1');
      C.data = window.COBA_DATA;
      C.mesin = window.COBA_MESIN();
      const t = tab.get();
      // Isian di tab ini (bila ada dan dibuat dari data contoh yang sama) dipakai lagi; selain itu mulai dari data contoh.
      if (t && t.dibuat === C.data.dibuat && t.sheet) C.mesin.pasang(Object.assign({}, C.data, { sheet: t.sheet, peran: t.peran || null }));
      else { tab.del(); C.mesin.pasang(C.data); }
    } catch (e) {
      alert('Mode Coba belum bisa dibuka. Periksa sambungan internet, lalu muat ulang halaman.');
      return;
    }
    ingatanSementara();
    window.OFFLINE_API = apiCoba;
    if (window.OFFLINE) window.OFFLINE.siapOnline = function () {};
    gaya();
    pita();
    pasangKunci();
    try {
      if (typeof terapkanInfo === 'function') terapkanInfo({ ok: true, pemeliharaan: false, pengumuman: '', daftarDibuka: true, dukungan: C.data.pusat.pengaturan.dukungan || '', promoKok: '' });
    } catch (e) { /* abaikan */ }
    await masukBeranda(C.data.sekolah);
    tandaiKunci();
    // Tombol yang muncul belakangan (layar dibuka) ikut ditandai.
    new MutationObserver(() => { clearTimeout(C.t); C.t = setTimeout(tandaiKunci, 150); }).observe(document.body, { childList: true, subtree: true });
  }

  window.COBA = { aktif: true, mulai, _uji: C };
})();
