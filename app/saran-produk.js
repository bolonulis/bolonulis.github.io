/* Kotak "Sambil menunggu" di bawah cangkir kopi (Daftar Nilai Digital), disetujui pemilik 8 Des 2026.
 * - Muncul di dalam tanda menunggu (TUNGGU) hanya bila guru sudah menunggu ±2 detik. Semua teks tertanam di sini:
 *   tidak ada permintaan tambahan ke server, tidak ada gambar.
 * - Bergiliran: motivasi rapor, karya Bolo Nulis (tanpa Try Out/Simulasi TKA, tanpa harga), dan capaian.
 * - Saat menunggu lama (ramai), kotak menawarkan Berkas Offline; dilewati bila perangkat ini sudah memakai kode offline.
 * - Tautan karya lain dibuka di tab baru agar pekerjaan guru tidak tertutup.
 */
(function () {
  const KUNCI_GILIR = 'tunggu-gilir', KUNCI_M = 'tunggu-motivasi', KUNCI_K = 'saran-produk-gilir';
  const ls = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } } };
  // Angka asli dari daftar sekolah aktif (dicek 8 Des 2026: 448). Perbarui sesekali, dibulatkan ke bawah.
  const JUMLAH_SEKOLAH = 440;
  const MOTIVASI = [
    'Satu kelas lagi selesai, Bapak/Ibu hebat 💪',
    'Nilai yang diisi hari ini adalah cerita perjalanan belajar anak-anak.',
    'Pelan-pelan saja, yang penting tuntas dan tepat ☕',
    'Setiap catatan wali kelas adalah semangat untuk ananda.',
    'Rapor yang rapi lahir dari guru yang sabar seperti Bapak/Ibu.',
    'Tarik napas, minum dulu. Rapor tinggal sedikit lagi.',
    'Terima kasih sudah mendampingi anak-anak satu semester ini 🙏',
    'Lelah hari ini akan terbayar senyum orang tua saat menerima rapor.',
    'Sedikit demi sedikit, lama-lama rapor selesai juga 📘',
    'Guru hebat bukan yang tak pernah lelah, tetapi yang tetap melangkah.',
    'Data Bapak/Ibu tersimpan aman. Tenang saja, kita selesaikan bersama.',
    'Semangat, Bapak/Ibu Guru! Anak-anak beruntung punya guru seteliti Anda.'
  ];
  const CAPAIAN = 'Terima kasih sudah bersabar 🙏 Lebih dari ' + JUMLAH_SEKOLAH + ' sekolah memakai Daftar Nilai Digital. Bapak/Ibu tidak sendirian menuntaskan rapor.';
  const OFFLINE = { id: 'offline', ikon: '💾', judul: 'Berkas Offline',
    teks: 'Isi nilai dan cetak rapor tanpa menunggu sinyal, lalu unggah saat sinyal bagus. Aplikasi online tetap gratis seperti biasa.' };
  const DAFTAR = [
    OFFLINE,
    { id: 'rpp', ikon: '⚡', judul: 'RPP Flash', teks: 'RPP utuh dalam hitungan menit dengan bantuan AI Gemini, lengkap dengan media pembelajaran interaktif. Bisa dicoba gratis.', url: '../rpp-flash/' },
    { id: 'kelas-tka', ikon: '👩‍🏫', judul: 'Kelas Intensif TKA', teks: 'Untuk guru kelas 6: pantau latihan TKA seluruh siswa dari satu dasbor. Buat kelas gratis.', url: '../tka/guru.html' },
    { id: 'si-raja', ikon: '👑', judul: 'Si Raja', teks: 'Murid menyimak bacaan, mencatat hal penting, lalu menjawab soal. Gratis 4 minggu bacaan.', url: '../si-raja/' },
    OFFLINE,
    { id: 'rkt', ikon: '🧭', judul: 'RKT Berbasis Data', teks: 'Dari unduhan Rapor Pendidikan ke draf RKT dan RKJM dalam lima langkah. Gratis untuk semua sekolah.', url: '../rkt/' },
    { id: 'poster', ikon: '🖼️', judul: 'Poster IPAS', teks: 'Rangkuman materi IPAS kelas 3–6 dalam poster berwarna, siap tayang di kelas.', url: '../poster/' },
    { id: 'ebook', ikon: '📚', judul: 'E-book gratis', teks: 'Bacaan praktis pendamping aplikasi dan regulasi terbaru untuk guru.', url: '../ebook/' }
  ];
  // Pola giliran: motivasi, karya, motivasi, capaian.
  const POLA = ['m', 'k', 'm', 'c'];
  const punyaKodeOffline = () => !!ls.get('offline-kode');
  const giliran = (kunci, n) => { let g = parseInt(ls.get(kunci), 10); if (!(g >= 0)) g = 0; ls.set(kunci, String((g + 1) % n)); return g % n; };

  function karya() {
    let g = parseInt(ls.get(KUNCI_K), 10); if (!(g >= 0)) g = 0;
    for (let i = 0; i < DAFTAR.length; i++) {
      const s = DAFTAR[(g + i) % DAFTAR.length];
      if (s.id === 'offline' && punyaKodeOffline()) continue;
      ls.set(KUNCI_K, String((g + i + 1) % DAFTAR.length));
      return { jenis: 'karya', karya: s };
    }
    return { jenis: 'motivasi', teks: MOTIVASI[0] };
  }

  /** Isi berikutnya untuk kotak tunggu. ramai = sudah menunggu lama: tawarkan Berkas Offline bila cocok. */
  function pilih(ramai) {
    if (ramai) return punyaKodeOffline() ? { jenis: 'capaian', teks: CAPAIAN } : { jenis: 'karya', karya: OFFLINE, ramai: true };
    const p = POLA[giliran(KUNCI_GILIR, POLA.length)];
    if (p === 'k') return karya();
    if (p === 'c') return { jenis: 'capaian', teks: CAPAIAN };
    return { jenis: 'motivasi', teks: MOTIVASI[giliran(KUNCI_M, MOTIVASI.length)] };
  }

  function gaya() {
    if (document.getElementById('sp-gaya')) return;
    const st = document.createElement('style'); st.id = 'sp-gaya';
    st.textContent = '.tunggu .selingan{margin-top:12px;background:#fff8e6;border:1px solid #f4d58a;border-radius:12px;padding:10px 12px;text-align:center;font-size:14px;line-height:1.5;color:#3d2a06;animation:spMasuk .35s ease-out}' +
      '.tunggu .selingan .sm-label{display:block;font-size:12px;font-weight:700;color:#9a6b00;margin-bottom:3px}.tunggu .selingan b{display:block;color:#12314f;margin-bottom:2px}' +
      '.tunggu .selingan .sm-aksi{display:table;margin:8px auto 0;background:#7c3aed;color:#fff!important;border-radius:999px;padding:5px 13px;font-weight:700;font-size:13px;text-decoration:none}' +
      '.tunggu .selingan .sm-jalan{display:block;margin-top:6px;font-weight:700;color:#5b21b6}' +
      '@keyframes spMasuk{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
      '@media (prefers-reduced-motion:reduce){.tunggu .selingan{animation:none}}';
    document.head.appendChild(st);
  }

  /** Menaruh isi ke kotak di bawah cangkir. kartu = elemen .kartu tanda menunggu. */
  function isi(kartu, ramai) {
    if (!kartu || window.DND_OFFLINE_BERKAS) return null;
    gaya();
    let k = kartu.querySelector('.selingan');
    if (!k) { k = document.createElement('div'); k.className = 'selingan'; k.setAttribute('aria-live', 'off'); kartu.appendChild(k); }
    const s = pilih(ramai);
    k.textContent = '';
    const label = document.createElement('span'); label.className = 'sm-label';
    label.textContent = s.jenis === 'motivasi' ? '☕ Sambil menunggu' : s.jenis === 'capaian' ? '🌟 Bersama-sama' : (s.ramai ? '💡 Ingin tanpa menunggu?' : '💡 Karya Bolo Nulis lainnya');
    k.appendChild(label);
    if (s.jenis !== 'karya') { k.appendChild(document.createTextNode(s.teks)); }
    else {
      const j = document.createElement('b'); j.textContent = s.karya.ikon + ' ' + s.karya.judul; k.appendChild(j);
      k.appendChild(document.createTextNode(s.karya.teks));
      let a;
      if (s.karya.url) { a = document.createElement('a'); a.className = 'sm-aksi'; a.href = s.karya.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Lihat ' + s.karya.judul + ' ↗'; }
      else { a = document.createElement('span'); a.className = 'sm-jalan'; a.textContent = 'Ada di 🍎 Meja Guru → 💾 Berkas Offline.'; }
      k.appendChild(a);
    }
    k.hidden = false;
    return s;
  }
  function kosongkan(kartu) { const k = kartu && kartu.querySelector('.selingan'); if (k) { k.hidden = true; k.textContent = ''; } }

  window.SARAN_PRODUK = { isi, kosongkan, _uji: { DAFTAR, MOTIVASI, CAPAIAN, pilih } };
})();
