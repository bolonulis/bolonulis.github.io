/* Kartu 🔔 Notifikasi HP di tab Status. Dipanggil index.html sesudah Admin masuk: KabarHp.siap(kirim, bukaPsc).
   kirim(op, isi) = permintaan ke server pengirim kabar dengan PIN Kendali. */
window.KabarHp = (function () {
  'use strict';
  var kirim, wadah, reg, umum, sibuk = false;
  var bisa = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  var iphone = /iPhone|iPad|iPod/.test(navigator.userAgent);
  var namaHp = function () { return /Android/.test(navigator.userAgent) ? 'Android' : iphone ? 'iPhone' : 'Laptop'; };
  function byte(t) { t = atob(t.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(t, function (c) { return c.charCodeAt(0); }); }
  function samaKunci(l) { var a = l.options && l.options.applicationServerKey, b = byte(umum); if (!a) return true; a = new Uint8Array(a); return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }

  function gambar(teks, tombol, kelas) {
    wadah.innerHTML = '<p></p><div></div><div class="msg" id="kbr-msg"></div>';
    wadah.firstChild.textContent = teks;
    (tombol || []).forEach(function (t) { var b = document.createElement('button'); b.className = 'btn ' + (t[2] || ''); b.textContent = t[0]; b.onclick = t[1]; wadah.children[1].appendChild(b); wadah.children[1].appendChild(document.createTextNode(' ')); });
  }
  function pesan(t, ok) { var m = document.getElementById('kbr-msg'); if (m) { m.className = 'msg ' + (ok ? 'ok' : 'err'); m.textContent = t; } }
  function kunciTombol(ya) { sibuk = ya; [].forEach.call(wadah.querySelectorAll('button'), function (b) { b.disabled = ya; }); }

  function tampilMati(catatan) {
    gambar('HP ini belum berbunyi saat ada pesanan. Tekan tombol di bawah, lalu pilih Izinkan.', [['🔔 Aktifkan notifikasi', aktifkan, 'hijau']]);
    if (catatan) pesan(catatan);
  }
  function tampilNyala(catatan) {
    gambar('✅ Menyala. HP ini berbunyi setiap ada pesanan baru Paket Siap Cetak, walaupun Kendali sedang ditutup. Tetap cek Kendali sesekali, karena mode hemat baterai bisa menahan notifikasi.',
      [['📳 Kirim kabar percobaan', coba], ['🔕 Matikan di HP ini', matikan, 'abu']]);
    if (catatan) pesan(catatan, true);
  }
  function tampilDitolak() { gambar('Notifikasi untuk halaman ini sedang diblokir di HP. Buka Setelan HP, pilih Aplikasi, pilih Chrome atau Kendali, lalu Notifikasi, dan nyalakan. Sesudah itu muat ulang halaman ini.'); }

  function daftarkan(l) {
    var lama = ''; try { lama = localStorage.getItem('kendali-kabar') || ''; } catch (e) {}
    return kirim('kabarDaftar', { alamat: l.endpoint, lama: lama === l.endpoint ? '' : lama, nama: namaHp() }).then(function (r) {
      if (r.ok) try { localStorage.setItem('kendali-kabar', l.endpoint); } catch (e) {}
      return r;
    });
  }
  function langganan() {
    return reg.pushManager.getSubscription().then(function (l) {
      if (l && !samaKunci(l)) return l.unsubscribe().then(function () { return null; });
      return l;
    }).then(function (l) { return l || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: byte(umum) }); });
  }
  // Izin diminta HANYA sesudah tombol ditekan.
  function aktifkan() {
    if (sibuk) return; kunciTombol(true); pesan('Menyambungkan…', true);
    Promise.resolve(Notification.requestPermission()).then(function (izin) {
      if (izin === 'denied') return tampilDitolak();
      if (izin !== 'granted') return tampilMati('Belum diizinkan. Tekan tombol lagi, lalu pilih Izinkan.');
      return langganan().then(daftarkan).then(function (r) { if (r.ok) tampilNyala('Berhasil. Sekarang tekan Kirim kabar percobaan.'); else tampilMati(r.pesan || 'Belum berhasil. Coba lagi.'); });
    }).catch(function () { tampilMati('Belum tersambung ke layanan notifikasi. Periksa internet, lalu coba lagi.'); }).then(function () { kunciTombol(false); });
  }
  function coba() {
    if (sibuk) return; kunciTombol(true);
    pesan('Tutup Kendali dan kunci HP sekarang. Kabar percobaan datang sekitar 10 detik lagi.', true);
    caches.open('kendali-kabar').then(function (c) { return c.put('coba', new Response(String(Date.now()))); }).catch(function () {})
      .then(function () { return reg.pushManager.getSubscription(); }).then(function (l) { return l ? kirim('kabarCoba', { alamat: l.endpoint, jeda: 10 }) : { ok: false, hilang: true, pesan: 'Izin notifikasi sudah tidak berlaku. Tekan Aktifkan notifikasi lagi.' }; })
      .then(function (r) { kunciTombol(false); if (r.ok) pesan('Kabar percobaan sudah dikirim. Kalau HP tidak berbunyi, periksa setelan suara dan notifikasi HP.', true); else if (r.hilang) tampilMati(r.pesan); else pesan(r.pesan || 'Belum terkirim. Coba lagi.'); });
  }
  function matikan() {
    if (sibuk) return; kunciTombol(true);
    reg.pushManager.getSubscription().then(function (l) { if (!l) return; var a = l.endpoint; return l.unsubscribe().then(function () { return kirim('kabarHapus', { alamat: a }); }); })
      .catch(function () {}).then(function () { try { localStorage.removeItem('kendali-kabar'); } catch (e) {} kunciTombol(false); tampilMati(); });
  }

  function siap(fKirim, bukaPsc) {
    kirim = fKirim; wadah = document.getElementById('kabar-isi'); if (!wadah) return;
    if (!bisa) return gambar(iphone ? 'Di iPhone, pasang dulu Kendali ke layar utama: tekan tombol Bagikan, pilih Tambah ke Layar Utama, lalu buka Kendali dari ikonnya.' : 'Peramban ini belum mendukung notifikasi. Buka Kendali lewat Chrome.');
    if (location.hash === '#psc') { history.replaceState(null, '', location.pathname); bukaPsc(); }
    navigator.serviceWorker.onmessage = function (e) { if (e.data === 'buka-psc') bukaPsc(); };
    gambar('Memeriksa…');
    navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function (r) {
      reg = r; return reg.pushManager.getSubscription();
    }).then(function (l) {
      return kirim('kabarKunci', { alamat: l ? l.endpoint : '' }).then(function (r) {
        if (!r.ok || !r.umum) return gambar(r.pesan && !/tidak dikenal/i.test(r.pesan) ? r.pesan : 'Layanan notifikasi belum tersedia. Muat ulang halaman nanti.');
        umum = r.umum;
        if (Notification.permission === 'denied') return tampilDitolak();
        if (!l || Notification.permission !== 'granted') return tampilMati();
        if (r.terdaftar && samaKunci(l)) return tampilNyala();
        // Izin masih ada, tetapi server belum mengenal HP ini: sambungkan kembali diam-diam.
        return langganan().then(daftarkan).then(function (x) { if (x.ok) tampilNyala(); else tampilMati(x.pesan); });
      });
    }).catch(function () { gambar('Notifikasi belum bisa diperiksa. Muat ulang halaman, atau buka Kendali lewat Chrome.'); });
  }
  return { siap: siap };
})();
