/* Deskripsi kokurikuler pola e-Rapor (DND 70.17, keputusan pemilik 13 Des 2026 "setuju pakai A").
 * Susunan kalimat sama dengan tombol "Generate Otomatis dari Nilai Kokurikuler" di e-Rapor, tetapi ejaannya dirapikan:
 *   Pada semester ini, Ananda menunjukkan capaian yang {sangat baik|baik} dalam penguatan profil lulusan melalui kegiatan kokurikuler {kegiatan}.
 *   Pada dimensi {dimensi}, Ananda {berkembang|cakap|mahir} dalam subdimensi {subdimensi}.   (satu kalimat per dimensi)
 * Aturan e-Rapor yang terbaca dari rapor asli: lebih dari separuh subdimensi Mahir → "sangat baik", selain itu "baik".
 * Kegiatan urut abjad, dimensi urut seperti e-Rapor (komunikasi sebelum kesehatan), siswa urut abjad (sama dengan layar e-Rapor).
 * Halaman saja; rapor cetak/Word Daftar Nilai masih memakai deskripsi lama sampai server diperbarui (sesudah 19 Des). */
(function () {
  const URUT_DIMENSI = ['keimanan', 'kewargaan', 'penalaran kritis', 'kreativitas', 'kolaborasi', 'kemandirian', 'komunikasi', 'kesehatan'];
  const LEVEL = { mahir: 'mahir', cakap: 'cakap', berkembang: 'berkembang' };
  const rapi = s => String(s || '').replace(/\s+/g, ' ').trim();
  /** Huruf kecil untuk kata umum, nama Tuhan tetap huruf besar. */
  const kecil = s => rapi(s).toLowerCase().replace(/tuhan yang maha esa/g, 'Tuhan Yang Maha Esa').replace(/\bindonesia\b/g, 'Indonesia');
  const urutDim = d => { const n = kecil(d); const i = URUT_DIMENSI.findIndex(x => n.indexOf(x) === 0); return i < 0 ? 99 : i; };
  /** "A", "A dan B", "A, B, dan C"; bila ada nama berkoma: "A; B; serta C". */
  function gabung(daftar) {
    const a = daftar.map(rapi).filter(Boolean);
    if (a.length < 2) return a.join('');
    const koma = a.some(x => x.indexOf(',') >= 0);
    if (koma) return a.slice(0, -1).join('; ') + '; serta ' + a[a.length - 1];
    return a.length === 2 ? a[0] + ' dan ' + a[1] : a.slice(0, -1).join(', ') + ', dan ' + a[a.length - 1];
  }
  /**
   * kegiatan: [{nama}], dimensi: [{dimensi, subdimensi}], capaian: {subdimensi: 'Mahir'|'Cakap'|'Berkembang'}.
   * Hasil: teks (baris dipisah "\n") atau '' bila belum ada capaian.
   */
  function deskripsiPolaErapor(kegiatan, dimensi, capaian, panggilan) {
    const c = capaian || {};
    const isi = (dimensi || []).map((d, i) => ({ d, i, lv: LEVEL[String(c[d.subdimensi] || '').toLowerCase()] })).filter(x => x.lv);
    if (!isi.length) return '';
    isi.sort((a, b) => urutDim(a.d.dimensi) - urutDim(b.d.dimensi) || a.i - b.i);
    const mahir = isi.filter(x => x.lv === 'mahir').length;
    const predikat = mahir * 2 > isi.length ? 'sangat baik' : 'baik';
    const nama = rapi(panggilan) ? 'Ananda ' + rapi(panggilan) : 'Ananda';
    const keg = gabung((kegiatan || []).map(g => g.nama).filter(n => rapi(n)).sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' })));
    const baris = ['Pada semester ini, ' + nama + ' menunjukkan capaian yang ' + predikat + ' dalam penguatan profil lulusan' +
      (keg ? ' melalui kegiatan kokurikuler ' + keg : '') + '.'];
    isi.forEach(x => baris.push('Pada dimensi ' + kecil(x.d.dimensi) + ', Ananda ' + x.lv + ' dalam subdimensi ' + kecil(x.d.subdimensi) + '.'));
    return baris.join('\n');
  }
  window.deskripsiPolaErapor = deskripsiPolaErapor;
})();
