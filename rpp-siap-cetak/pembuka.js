/* Halaman pembuka Perangkat Ajar Siap Cetak: harga di bagian atas, gambar diperbesar, tombol pesan yang menempel di HP. */
var Pembuka = (function () {
  var $ = function (id) { return document.getElementById(id); }, BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var rp = function (n) { return 'Rp' + Number(n).toLocaleString('id-ID'); };
  function el(tag, teks) { var e = document.createElement(tag); e.textContent = teks; return e; }

  /** Semua angka dari katalog server, sama dengan formulir. Tanpa harga atau pemesanan ditutup: baris ini disembunyikan. */
  function harga(k) {
    var b = (k.bentuk || []).filter(function (x) { return x.buka && x.harga; })[0], w = $('hargaAtas'), t = /^(\d{4})-(\d\d)-(\d\d)$/.exec(k.promoSampai || '');
    if (k.kalender) $('kalenderKini').textContent = 'Tanggal pada Program Semester dan Jurnal mengikuti ' + k.kalender + '.';
    if (!b || k.pesananDibuka === false) { w.hidden = true; return; }
    w.textContent = ''; w.appendChild(el('strong', rp(b.harga)));
    if (b.normal) w.appendChild(el('s', rp(b.normal)));
    w.appendChild(document.createTextNode(' per mapel per semester'));
    if (b.normal && t) w.appendChild(el('small', 'Harga promo sampai ' + Number(t[3]) + ' ' + BULAN[t[2] - 1] + ' ' + t[1]));
  }

  /** Jumlah guru yang sudah memesan. Angka di halaman = catatan terakhir; diganti bila server mengirim angka yang lebih baru (tidak pernah turun). */
  function pemesan(j) {
    var w = $('jumlahPesan'); if (!w || !j || !(Number(j.guru) > Number(w.dataset.guru)) || !(Number(j.sekolah) > 0)) return;
    w.textContent = ''; w.appendChild(el('strong', Number(j.guru).toLocaleString('id-ID') + ' guru')); w.appendChild(document.createTextNode(' dari ' + Number(j.sekolah).toLocaleString('id-ID') + ' SD sudah memesan'));
  }

  /* Gambar diperbesar di halaman yang sama; tanpa dukungan dialog, tautan membuka gambar seperti biasa. */
  var kaca = document.createElement('dialog');
  if (kaca.showModal) {
    kaca.className = 'pb-kaca'; kaca.setAttribute('aria-label', 'Contoh halaman');
    var isi = document.createElement('div'), g = document.createElement('img'), tutup = el('button', '✕ Tutup'), ket = el('p', '');
    tutup.type = 'button'; tutup.onclick = function () { kaca.close(); }; isi.appendChild(g); [ket, tutup, isi].forEach(function (x) { kaca.appendChild(x); }); document.body.appendChild(kaca);
    isi.onclick = function (e) { if (e.target === isi) kaca.close(); }; g.onclick = function () { kaca.classList.toggle('dekat'); };
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a.pb-besar'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); kaca.classList.remove('dekat'); g.src = a.getAttribute('href'); g.alt = a.querySelector('img').alt; ket.textContent = 'Ketuk gambar untuk lebih dekat'; kaca.showModal(); isi.scrollTop = isi.scrollLeft = 0;
    });
  }

  /* Tombol pesan menempel di HP: tampil sesudah tombol atas terlewati, hilang saat formulir terlihat. */
  if (window.IntersectionObserver) {
    var t = el('a', 'Pilih paket saya'), lihat = { atas: true, form: false }; t.href = '#pesan'; t.className = 'pb-lekat'; document.body.appendChild(t);
    var atur = function () { t.classList.toggle('tampil', !lihat.atas && !lihat.form); };
    new IntersectionObserver(function (x) { var y = x[x.length - 1]; lihat.atas = y.isIntersecting; atur(); }).observe(document.querySelector('.pb-aksi'));
    new IntersectionObserver(function (x) { var y = x[x.length - 1]; lihat.form = y.isIntersecting || y.boundingClientRect.top < 0; atur(); }).observe($('pesan'));
  }
  return { harga: harga, pemesan: pemesan };
})();
