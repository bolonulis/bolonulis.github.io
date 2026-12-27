/* Tawaran TP agama baru (pemilik 27 Des 2026): sekolah yang mendaftar sebelum TP Agama Hindu, Buddha, Khonghucu, dan
   Kepercayaan tersedia ditanya sekali di Beranda Sekolah, apakah berkenan menyimpannya. Server hanya mengisi yang masih
   kosong; TP dan nilai yang sudah ada tidak berubah. Diperiksa satu kali per perangkat; hasilnya diingat supaya server
   tidak ditanya terus-menerus. Tidak tampil di Meja Guru, Berkas Offline, dan Mode Coba. */
(function () {
  var HARI = 86400000, NANTI = 7, MAKS_TANYA = 3;
  var kunci = function () { return 'tp-agama-baru:' + NPSN_AKTIF; };
  function ingat() { try { return JSON.parse(ls.get(kunci()) || '{}') || {}; } catch (e) { return {}; } }
  function simpanIngatan(o) { ls.set(kunci(), JSON.stringify(o)); }
  function boleh() { return !window.OFFLINE_API && !window.DND_OFFLINE_BERKAS && !(window.COBA && window.COBA.aktif) && !!NPSN_AKTIF && !PERAN && TAMPIL === 'beranda' && !document.querySelector('dialog[open]'); }
  var namaMapel = function (a) { return /^Kepercayaan/.test(a) ? 'Pendidikan ' + a : 'Pendidikan Agama ' + a; };
  var total = function (d) { return d.reduce(function (n, x) { return n + x.tp; }, 0); };

  function kotak() {
    var d = document.getElementById('tp-agama'); if (d) return d;
    d = document.createElement('dialog'); d.id = 'tp-agama'; d.className = 'profil'; d.setAttribute('aria-labelledby', 'tpa-judul');
    d.innerHTML = '<div class="kepala"><small>TUJUAN PEMBELAJARAN</small><h3 id="tpa-judul"></h3></div>' +
      '<div id="tpa-isi" style="padding:16px 22px 14px;font-size:15px;line-height:1.55"></div><div class="tombol" id="tpa-tombol"></div>';
    document.body.appendChild(d); return d;
  }
  function tampilkan(judul, isi, tombol) {
    var d = kotak(); d.querySelector('#tpa-judul').textContent = judul; d.querySelector('#tpa-isi').innerHTML = isi;
    var t = d.querySelector('#tpa-tombol'); t.innerHTML = '';
    tombol.forEach(function (x, i) { var b = document.createElement('button'); b.type = 'button'; b.id = x[0]; b.className = 'btn' + (i ? ' ghost' : ''); b.textContent = x[1]; b.onclick = function () { x[2](b); }; t.appendChild(b); });
    if (!d.open) d.showModal(); return d;
  }
  var tutup = function () { kotak().close(); };
  function catatanKunci(k) { return k && k.length ? '<p style="margin:10px 0 0">Kelas yang rapornya sudah dikunci kami lewati, jadi tidak berubah: ' + esc(k.join(', ')) + '.</p>' : ''; }

  function tanya(res) {
    var ing = ingat(), ke = (ing.ke || 0) + 1, nanti = function () { simpanIngatan({ ke: ke, sampai: ke >= MAKS_TANYA ? 0 : Date.now() + NANTI * HARI, selesai: ke >= MAKS_TANYA }); };
    var d = tampilkan('TP Pendidikan Agama sudah lebih lengkap',
      '<p style="margin:0 0 8px">Bapak/Ibu, kini tersedia Tujuan Pembelajaran (TP) kelas 1 sampai 6 untuk:</p>' +
      '<ul style="margin:0 0 10px;padding-left:20px">' + res.daftar.map(function (x) { return '<li>' + esc(namaMapel(x.agama)) + ' <span class="sub">(' + x.tp + ' TP)</span></li>'; }).join('') + '</ul>' +
      '<p style="margin:0 0 8px"><b>Apakah Bapak/Ibu berkenan menyimpannya di aplikasi sekolah?</b></p>' +
      '<p style="margin:0">TP dan nilai yang sudah ada tidak berubah. TP yang baru tetap bisa Bapak/Ibu ubah di menu Tujuan Pembelajaran.</p>' + catatanKunci(res.terkunci) + '<p class="msg" id="tpa-msg"></p>',
      [['tpa-ya', 'Ya, simpan', function (b) { sibuk(b, function () { return simpan(); }); }], ['tpa-nanti', 'Nanti saja', function () { nanti(); tutup(); }]]);
    d.oncancel = nanti; // tombol Esc / Kembali di HP = Nanti saja
  }
  async function simpan() {
    var res = await api({ aksi: 'tpAgamaBaru', simpan: true });
    if (res.sesiHabis) return tutup();
    if (!res.ok) return pesan('#tpa-msg', res.pesan || 'TP belum tersimpan. Silakan coba sekali lagi.', false);
    simpanIngatan({ selesai: true });
    var d = tampilkan('TP sudah tersimpan', '<p style="margin:0">Terima kasih, Bapak/Ibu. ' + (res.jumlah ? '<b>' + res.jumlah + ' TP</b> sudah tersimpan di aplikasi sekolah.' : 'TP ini ternyata sudah lengkap di aplikasi sekolah.') +
      ' Bapak/Ibu bisa melihat dan mengubahnya di menu Tujuan Pembelajaran, mapel Pendidikan Agama.</p>' + catatanKunci(res.terkunci), [['tpa-tutup', 'Tutup', tutup]]);
    d.oncancel = null;
  }
  async function periksa() {
    if (!boleh()) return;
    var ing = ingat(); if (ing.selesai || (ing.sampai && Date.now() < ing.sampai)) return;
    var npsn = NPSN_AKTIF, res = await api({ aksi: 'tpAgamaBaru' });
    if (!res || !res.ok || !Array.isArray(res.daftar) || npsn !== NPSN_AKTIF) return;   // server sibuk/pemeliharaan: dicoba lagi saat masuk berikutnya
    if (!total(res.daftar)) return simpanIngatan(res.terkunci && res.terkunci.length ? { ke: ing.ke || 0, sampai: Date.now() + 30 * HARI } : { selesai: true });
    if (boleh()) tanya(res);
  }
  window.TP_AGAMA = { periksa: function () { setTimeout(function () { periksa().catch(function () {}); }, 2500); }, _periksa: periksa };
})();
