// Pembungkus ZIP sederhana tanpa pustaka luar (cara "store": berkas Word sudah terkompresi, jadi tidak dipadatkan lagi).
// ZipSederhana.buat([{ nama, data: Uint8Array }]) -> Blob application/zip. Nama berkas UTF-8.
var ZipSederhana = (function () {
  var TABEL = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(d) { var c = 0xFFFFFFFF; for (var i = 0; i < d.length; i++) c = TABEL[(c ^ d[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function utf8(s) { return new TextEncoder().encode(s); }
  function waktuDos(t) {
    return { jam: (t.getHours() << 11) | (t.getMinutes() << 5) | (t.getSeconds() >> 1),
      tgl: ((t.getFullYear() - 1980) << 9) | ((t.getMonth() + 1) << 5) | t.getDate() };
  }
  function buat(berkas) {
    var bagian = [], pusat = [], posisi = 0, w = waktuDos(new Date());
    berkas.forEach(function (f) {
      var nama = utf8(f.nama), data = f.data, crc = crc32(data);
      var lok = new DataView(new ArrayBuffer(30));
      lok.setUint32(0, 0x04034b50, true); lok.setUint16(4, 20, true); lok.setUint16(6, 0x0800, true); lok.setUint16(8, 0, true);
      lok.setUint16(10, w.jam, true); lok.setUint16(12, w.tgl, true); lok.setUint32(14, crc, true);
      lok.setUint32(18, data.length, true); lok.setUint32(22, data.length, true); lok.setUint16(26, nama.length, true); lok.setUint16(28, 0, true);
      var cd = new DataView(new ArrayBuffer(46));
      cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint16(8, 0x0800, true); cd.setUint16(10, 0, true);
      cd.setUint16(12, w.jam, true); cd.setUint16(14, w.tgl, true); cd.setUint32(16, crc, true); cd.setUint32(20, data.length, true); cd.setUint32(24, data.length, true);
      cd.setUint16(28, nama.length, true); cd.setUint32(42, posisi, true);
      bagian.push(lok.buffer, nama, data); pusat.push(cd.buffer, nama);
      posisi += 30 + nama.length + data.length;
    });
    var ukPusat = pusat.reduce(function (a, x) { return a + (x.byteLength || x.length); }, 0);
    var akhir = new DataView(new ArrayBuffer(22));
    akhir.setUint32(0, 0x06054b50, true); akhir.setUint16(8, berkas.length, true); akhir.setUint16(10, berkas.length, true);
    akhir.setUint32(12, ukPusat, true); akhir.setUint32(16, posisi, true);
    return new Blob(bagian.concat(pusat, [akhir.buffer]), { type: 'application/zip' });
  }
  return { buat: buat, crc32: crc32 };
})();
if (typeof module !== 'undefined') module.exports = ZipSederhana;
