/* Kartu saran kecil saat layanan sedang sibuk (Daftar Nilai Digital).
 * - Muncul hanya setelah permintaan gagal karena ramai/putus, paling banyak sekali sehari per perangkat.
 * - Isinya bergiliran: Berkas Offline (1 dari 3 giliran) dan karya Bolo Nulis lain (tanpa Try Out TKA).
 * - Berkas Offline dilewati bila perangkat ini sudah memakai kode offline. Tidak tampil di Berkas Offline dan saat cetak.
 * - Tautan karya lain dibuka di tab baru agar pekerjaan guru tidak tertutup.
 */
(function () {
  const KUNCI_TGL = 'saran-produk-tgl', KUNCI_GILIR = 'saran-produk-gilir';
  const ls = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } } };
  const OFFLINE = { id: 'offline', ikon: '💾', judul: 'Berkas Offline',
    teks: 'Ingin tetap bekerja tanpa menunggu sambungan? Isi nilai dan cetak rapor tanpa internet, unggah saat ada sinyal. Rp15.000 sekali bayar; aplikasi online tetap gratis.' };
  const DAFTAR = [
    OFFLINE,
    { id: 'rpp', ikon: '⚡', judul: 'RPP Flash', teks: 'RPP utuh dalam hitungan menit dengan bantuan AI Gemini, lengkap dengan media pembelajaran interaktif. Bisa dicoba gratis.', url: '../rpp-flash/' },
    { id: 'kelas-tka', ikon: '👩‍🏫', judul: 'Kelas Intensif TKA', teks: 'Untuk guru kelas 6: pantau latihan TKA seluruh siswa dari satu dasbor. Buat kelas gratis.', url: '../tka/guru.html' },
    OFFLINE,
    { id: 'si-raja', ikon: '👑', judul: 'Si Raja', teks: 'Murid menyimak bacaan, mencatat hal penting, lalu menjawab soal. Gratis 4 minggu bacaan.', url: '../si-raja/' },
    { id: 'rkt', ikon: '🧭', judul: 'RKT Berbasis Data', teks: 'Dari unduhan Rapor Pendidikan ke draf RKT dan RKJM dalam lima langkah. Gratis untuk semua sekolah.', url: '../rkt/' },
    OFFLINE,
    { id: 'poster', ikon: '🖼️', judul: 'Poster IPAS', teks: 'Rangkuman materi IPAS kelas 3–6 dalam poster berwarna, siap tayang di kelas.', url: '../poster/' },
    { id: 'ebook', ikon: '📚', judul: 'E-book gratis', teks: 'Bacaan praktis pendamping aplikasi dan regulasi terbaru untuk guru.', url: '../ebook/' }
  ];
  const hariIni = () => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const punyaKodeOffline = () => !!ls.get('offline-kode');

  function pilih() {
    let g = parseInt(ls.get(KUNCI_GILIR), 10); if (!(g >= 0)) g = 0;
    for (let i = 0; i < DAFTAR.length; i++) {
      const s = DAFTAR[(g + i) % DAFTAR.length];
      if (s.id === 'offline' && punyaKodeOffline()) continue;
      ls.set(KUNCI_GILIR, String((g + i + 1) % DAFTAR.length));
      return s;
    }
    return null;
  }

  function gaya() {
    if (document.getElementById('sp-gaya')) return;
    const st = document.createElement('style'); st.id = 'sp-gaya';
    st.textContent = '.sp-kartu{position:fixed;right:16px;bottom:16px;z-index:8500;max-width:340px;width:calc(100% - 32px);background:#fff;color:#16202a;border:1px solid #c7d7f5;' +
      'border-left:5px solid #7c3aed;border-radius:14px;box-shadow:0 12px 34px rgba(15,23,42,.22);padding:12px 36px 12px 14px;font-size:14px;line-height:1.45;animation:spMasuk .35s ease-out}' +
      '.sp-kartu b.sp-j{display:block;color:#12314f;font-size:14.5px;margin-bottom:2px}.sp-kartu small{display:block;color:#64748b;font-size:12px;margin-bottom:4px}' +
      '.sp-kartu .sp-aksi{display:inline-block;margin-top:8px;background:#7c3aed;color:#fff!important;border:0;border-radius:999px;padding:6px 14px;font-weight:700;font-size:13.5px;text-decoration:none;cursor:pointer}' +
      '.sp-kartu .sp-tutup{position:absolute;top:6px;right:8px;background:none;border:0;font-size:18px;line-height:1;color:#64748b;cursor:pointer;padding:4px}' +
      '@keyframes spMasuk{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}' +
      '@media (prefers-reduced-motion:reduce){.sp-kartu{animation:none}}@media print{.sp-kartu{display:none!important}}';
    document.head.appendChild(st);
  }

  function tampil(s) {
    gaya();
    const lama = document.getElementById('sp-kartu'); if (lama) lama.remove();
    const k = document.createElement('div'); k.id = 'sp-kartu'; k.className = 'sp-kartu'; k.setAttribute('role', 'complementary');
    k.innerHTML = '<button class="sp-tutup" type="button" aria-label="Tutup">✕</button><small>💡 Sambil menunggu</small>' +
      '<b class="sp-j"></b><span class="sp-t"></span><br>';
    k.querySelector('.sp-j').textContent = s.ikon + ' ' + s.judul;
    k.querySelector('.sp-t').textContent = s.teks;
    let aksi;
    if (s.id === 'offline') {
      const bisaBuka = typeof PERAN !== 'undefined' && PERAN && window.OFFLINE && window.OFFLINE.bukaUnduh;
      if (bisaBuka) {
        aksi = document.createElement('button'); aksi.type = 'button'; aksi.textContent = 'Lihat Berkas Offline';
        aksi.onclick = () => { k.remove(); window.OFFLINE.bukaUnduh(); };
      } else {
        aksi = document.createElement('span'); aksi.style.cssText = 'display:block;margin-top:6px;font-weight:600;color:#5b21b6';
        aksi.textContent = 'Buka di 🍎 Meja Guru → 💾 Berkas Offline.';
      }
    } else {
      aksi = document.createElement('a'); aksi.href = s.url; aksi.target = '_blank'; aksi.rel = 'noopener'; aksi.textContent = 'Lihat ' + s.judul + ' ↗';
    }
    if (aksi.tagName !== 'SPAN') aksi.className = 'sp-aksi';
    k.appendChild(aksi);
    k.querySelector('.sp-tutup').onclick = () => k.remove();
    document.body.appendChild(k);
    return k;
  }

  /** Dipanggil api() setelah permintaan akhirnya gagal karena ramai/putus. */
  function sibuk() {
    if (window.DND_OFFLINE_BERKAS) return null;
    if (ls.get(KUNCI_TGL) === hariIni()) return null;
    const s = pilih(); if (!s) return null;
    ls.set(KUNCI_TGL, hariIni());
    setTimeout(() => tampil(s), 1200);
    return s.id;
  }

  window.SARAN_PRODUK = { sibuk, _uji: { DAFTAR, pilih, tampil, hariIni } };
})();
