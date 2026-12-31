/* Penjaga notifikasi Pusat Kendali (31 Des 2026). Hanya menampilkan notifikasi; tidak menyimpan halaman, jadi Kendali selalu versi terbaru.
   Kalimatnya sengaja umum: tanpa nama, sekolah, nomor WA, atau kode pesanan. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

/* Kartu 🔔 menaruh tanda sebelum meminta kabar percobaan, supaya kalimatnya berbeda dengan pesanan sungguhan. */
function percobaan() {
  return caches.open('kendali-kabar').then(function (c) {
    return c.match('coba').then(function (r) { return r ? r.text() : '0'; }).then(function (t) { return c.delete('coba').then(function () { return Date.now() - Number(t) < 90000; }); });
  }).catch(function () { return false; });
}
self.addEventListener('push', function (e) {
  e.waitUntil(percobaan().then(function (coba) {
    return self.registration.showNotification(coba ? '🔔 Kabar percobaan berhasil' : '📦 Ada pesanan baru', {
      body: coba ? 'HP ini akan berbunyi setiap ada pesanan Paket Siap Cetak.' : 'Paket Siap Cetak. Ketuk untuk membuka Pusat Kendali.',
      icon: '../logo/ikon-180.png', tag: coba ? 'coba' : 'pesanan', renotify: true, vibrate: [200, 100, 200], data: { coba: coba }
    });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    var ada = L.filter(function (c) { return c.url.indexOf(self.registration.scope) === 0; })[0];
    if (!ada) return self.clients.openWindow(self.registration.scope + '#psc');
    ada.postMessage('buka-psc'); return ada.focus();
  }));
});
