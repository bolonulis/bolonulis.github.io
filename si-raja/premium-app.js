/* Si Raja Premium: bagian bersama untuk premium.html (guru), siswa.html (anak), dan admin.html.
   - Server: window.SIRAJA_API (konfigurasi.js). Semua panggilan POST teks JSON, tanpa data pribadi selain absen + nama panggilan.
   - Bank bacaan Premium (premium.js) terkunci AES-GCM; kunci didapat dari server setelah kode sekolah/kelas sah,
     lalu disimpan di perangkat ini saja. */
(function () {
  'use strict';
  var R = window.SIRAJA = window.SIRAJA || {};
  var ROMAWI = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  R.ROMAWI = ROMAWI;
  R.HURUF = ['A', 'B', 'C', 'D', 'E'];
  R.faseKelas = function (k) { return k <= 2 ? 'A' : k <= 4 ? 'B' : 'C'; };
  R.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  R.simpan = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* penyimpanan diblokir */ } };
  R.ambil = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  R.KONTAK = 'https://wa.me/6281196939694';

  /* ---------- server ---------- */
  R.api = function (data) {
    var url = window.SIRAJA_API;
    if (!url) return Promise.resolve({ ok: false, belumAda: true, pesan: 'Server Si Raja Premium belum tersambung. Silakan coba lagi nanti.' });
    var henti = new AbortController(), batas = setTimeout(function () { henti.abort(); }, 45000);
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data), signal: henti.signal })
      .then(function (r) { return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { return { ok: false, pesan: 'Layanan sedang sibuk. Silakan coba lagi beberapa saat.' }; } })
      .catch(function () { return { ok: false, putus: true, pesan: 'Tidak tersambung ke internet. Periksa koneksi, lalu coba lagi.' }; })
      .finally(function () { clearTimeout(batas); });
  };

  /* ---------- buka bank bacaan ---------- */
  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  R.bukaBank = function (kunci) {
    var P = window.SIRAJA_PREMIUM;
    if (!P || !kunci) return Promise.reject(new Error('Bank bacaan belum tersedia.'));
    if (!window.crypto || !crypto.subtle) return Promise.reject(new Error('Peramban ini terlalu lama. Gunakan Chrome versi terbaru.'));
    return crypto.subtle.importKey('raw', b64(kunci), { name: 'AES-GCM' }, false, ['decrypt'])
      .then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(P.iv) }, k, b64(P.data)); })
      .then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); })
      .catch(function (e) { throw new Error(e && e.message && /tersedia|lama/.test(e.message) ? e.message : 'Bacaan tidak dapat dibuka. Masukkan ulang kode.'); });
  };

  /* ---------- penanda kuning: banyak kutipan, kemunculan pertama, rentang digabung ---------- */
  R.teksBertanda = function (b, kutip) {
    var daftar = [].concat(kutip || []).filter(Boolean), semua = b.teks.join('\n'), rentang = [];
    daftar.forEach(function (k) { var j = semua.indexOf(k); if (j >= 0) rentang.push([j, j + k.length]); });
    rentang.sort(function (x, y) { return x[0] - y[0]; });
    var gabung = [];
    rentang.forEach(function (r) { var a = gabung[gabung.length - 1]; if (a && r[0] <= a[1]) a[1] = Math.max(a[1], r[1]); else gabung.push(r.slice()); });
    var html = '', pos = 0;
    gabung.forEach(function (r) { html += R.esc(semua.slice(pos, r[0])) + '<mark>' + R.esc(semua.slice(r[0], r[1])) + '</mark>'; pos = r[1]; });
    html += R.esc(semua.slice(pos));
    return html.split('\n').map(function (p) { return '<p>' + p + '</p>'; }).join('');
  };
  R.kutipSoal = function (s) {
    if (s.tipe === 'BS') return s.pernyataan.map(function (p) { return p.kutip; });
    return [].concat(s.kutip);
  };

  /* ---------- penilaian ---------- */
  R.jawabanBenar = function (s, j) {
    if (j == null) return false;
    if (s.tipe === 'PG') return j === s.kunci;
    if (s.tipe === 'PGK') { var a = (j || []).slice().sort().join(','), b = s.kunci.slice().sort().join(','); return a === b; }
    return s.pernyataan.every(function (p, i) { return j && j[i] === p.benar; });
  };
  R.kunciTeks = function (s) {
    if (s.tipe === 'PG') return R.HURUF[s.kunci] + '. ' + s.pilihan[s.kunci];
    if (s.tipe === 'PGK') return s.kunci.slice().sort().map(function (i) { return R.HURUF[i] + '. ' + s.pilihan[i]; }).join('; ');
    return s.pernyataan.map(function (p, i) { return (i + 1) + ' ' + (p.benar ? 'Benar' : 'Salah'); }).join(' · ');
  };
  R.namaTipe = { PG: 'Pilihan ganda', PGK: 'Pilihan ganda kompleks · pilih lebih dari satu', BS: 'Benar atau salah' };

  /* ---------- QRIS + WhatsApp dukungan ---------- */
  R.waDukung = function (nama, sekolah, kab) {
    return R.KONTAK + '?text=' + encodeURIComponent('Halo Admin Bolo Nulis, saya ingin mendukung Si Raja Premium.\n' +
      'Nama: ' + (nama || '') + '\nSekolah: ' + (sekolah || '') + '\nKabupaten/Kota: ' + (kab || '') +
      '\nDukungan: Rp60.000 (satu sekolah)\nBukti dukungan lewat QRIS saya lampirkan. Terima kasih.');
  };
})();
