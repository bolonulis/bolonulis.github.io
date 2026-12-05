/* RKT Berbasis Data · Kaitan dengan Sistem Penjaminan Mutu (SPMI) dan 8 Standar Nasional Pendidikan (SNP)
   - Aspek input/proses/output: Kepmendikdasmen 63/2026 lampiran bagian B (jenjang dikdasmen):
     input = Dimensi C dan sebagian E; proses = Dimensi D dan sebagian E; output = Dimensi A dan B.
   - Standar per indikator: pemetaan kerja aplikasi ini (bukan tabel resmi). Dasar pemikirannya:
     A/B → Standar Kompetensi Lulusan; C → Standar PTK; D.1.4/D.1.5 → Standar Isi; D.1.6 → Standar Penilaian;
     D.1, D.2, iklim aman-nyaman-inklusif, kebiasaan → Standar Proses (Permendikdasmen 1/2026 Ps. 9 ayat (2));
     D.3, E.1, E.5, E.8 → Standar Pengelolaan (Permendikdasmen 26/2025); E.2, E.3 → Standar Pembiayaan;
     E.6, E.7, D.18.3 → Standar Sarana dan Prasarana.
   - Bidang perencanaan: Permendikdasmen 26/2025 Pasal 6 (kurikulum dan pembelajaran, tenaga kependidikan,
     sarana dan prasarana, penganggaran). */
window.RKT_MUTU = (function () {
  const SNP = ['Kompetensi Lulusan', 'Isi', 'Proses', 'Penilaian', 'Pendidik dan Tenaga Kependidikan', 'Sarana dan Prasarana', 'Pengelolaan', 'Pembiayaan'];
  const ASPEK_SNP = { 'Kompetensi Lulusan': 'Output', Isi: 'Proses', Proses: 'Proses', Penilaian: 'Proses', 'Pendidik dan Tenaga Kependidikan': 'Input', 'Sarana dan Prasarana': 'Input', Pengelolaan: 'Proses', Pembiayaan: 'Input' };
  const PENDEK = { 'Kompetensi Lulusan': 'SKL', Isi: 'Isi', Proses: 'Proses', Penilaian: 'Penilaian', 'Pendidik dan Tenaga Kependidikan': 'PTK', 'Sarana dan Prasarana': 'Sarpras', Pengelolaan: 'Pengelolaan', Pembiayaan: 'Pembiayaan' };

  /** Standar nasional yang paling dekat dengan indikator Rapor. */
  function snp(kode) {
    const k = String(kode || '').replace(/\.skor$/, '');
    const ada = (p) => k === p || k.startsWith(p + '.');
    if (/^[AB]\./.test(k)) return 'Kompetensi Lulusan';
    if (/^C\./.test(k)) return 'Pendidik dan Tenaga Kependidikan';
    if (ada('D.1.4') || ada('D.1.5')) return 'Isi';
    if (ada('D.1.6')) return 'Penilaian';
    if (ada('D.18.3')) return 'Sarana dan Prasarana';
    if (ada('D.3') || ada('D.18')) return 'Pengelolaan';
    if (/^D\./.test(k)) return 'Proses';
    if (ada('E.2') || ada('E.3')) return 'Pembiayaan';
    if (ada('E.6') || ada('E.7')) return 'Sarana dan Prasarana';
    if (/^E\./.test(k)) return 'Pengelolaan';
    return '';
  }
  /** Aspek menurut Kepmendikdasmen 63/2026 (E dibagi menurut standarnya). */
  function aspek(kode) {
    const k = String(kode || '');
    if (/^[AB]\./.test(k)) return 'Output';
    if (/^C\./.test(k)) return 'Input';
    if (/^D\./.test(k)) return 'Proses';
    const s = snp(k); return s ? ASPEK_SNP[s] : '';
  }
  const label = (kode) => { const s = snp(kode); return s ? 'Standar ' + s : ''; };

  /* ---------- A5: cek target angka ----------
     Skala: D.19 memakai 0–10, indikator lain 0–100.
     Kenaikan yang disarankan per tahun: 3–10 poin (0,3–1 pada skala 10).
     Alasannya: rentang label "Sedang" pada Kepmendikdasmen 63/2026 umumnya selebar 20–35 poin,
     sehingga +10 poin ≈ sepertiga jalan menuju label berikutnya: menantang, tetapi masih bisa dicapai dalam 1 tahun.
     Di bawah +3 poin hampir tak terbedakan dari naik-turun biasa; di atas +10 poin perlu alasan kuat. */
  const skala = (kode) => (/^D\.19(\.|$)/.test(String(kode || '')) ? 10 : 100);
  function saranTarget(kode, skor) {
    const s = skala(kode), d = s / 100;
    if (skor === null || skor === undefined || isNaN(skor)) return null;
    const bawah = Math.min(s, +(skor + 3 * d).toFixed(2)), atas = Math.min(s, +(skor + 10 * d).toFixed(2));
    return { skala: s, bawah, atas, naikMin: 3 * d, naikMaks: 10 * d };
  }
  /** Hasil: {tingkat: 'ok'|'rendah'|'tinggi'|'salah', pesan} */
  function cekTarget(ind, target, pesertaAN) {
    if (!ind || target === '' || target === null || target === undefined) return null;
    const t = typeof target === 'number' ? target : parseFloat(String(target).replace(',', '.'));
    if (isNaN(t)) return { tingkat: 'salah', pesan: 'Isi dengan angka, mis. 65,5.' };
    const sr = saranTarget(ind.kode, ind.skor);
    if (!sr) return { tingkat: 'ok', pesan: 'Rapor belum memuat skor indikator ini, sehingga target tidak bisa dibandingkan. Pakai target proses sebagai pegangan.' };
    const f = (n) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 2 });
    const naik = +(t - ind.skor).toFixed(2), u = sr.skala / 100;
    if (t > sr.skala || t < 0) return { tingkat: 'salah', pesan: `Skala indikator ini 0–${sr.skala}. Periksa lagi angkanya.` };
    const satuMurid = ind.persen && pesertaAN ? ` Dengan sekitar ${pesertaAN} peserta AN, satu murid ≈ ${f(100 / pesertaAN)} poin.` : '';
    if (naik > sr.naikMaks) return { tingkat: 'tinggi', pesan: `Naik ${f(naik)} poin dalam setahun terlalu tinggi. Saran: ${f(sr.bawah)}–${f(sr.atas)} (naik ${f(3 * u)}–${f(10 * u)} poin). Bila tetap memakai angka ini, tuliskan alasannya di target hasil.${satuMurid}` };
    if (ind.label === 'Baik' && naik >= 0) return { tingkat: 'ok', pesan: `Sudah Baik; target mempertahankan atau naik ${f(naik)} poin sudah tepat.${satuMurid}` };
    if (naik <= 0) return { tingkat: 'rendah', pesan: `Target ini belum menunjukkan perbaikan (skor sekarang ${f(ind.skor)}). Saran: ${f(sr.bawah)}–${f(sr.atas)}.${satuMurid}` };
    if (naik < sr.naikMin) return { tingkat: 'rendah', pesan: `Naik ${f(naik)} poin masih kecil, sulit dibedakan dari naik-turun biasa. Saran: ${f(sr.bawah)}–${f(sr.atas)}.${satuMurid}` };
    return { tingkat: 'ok', pesan: `Naik ${f(naik)} poin: menantang dan masih realistis untuk setahun.${satuMurid}` };
  }

  /* ---------- A4: cakupan 4 bidang (Permendikdasmen 26/2025 Ps. 6) ---------- */
  const BIDANG = [
    ['kurikulum', 'Kurikulum dan pembelajaran', 'Ps. 6 huruf a; Ps. 7: KSP, program pembelajaran, program penilaian'],
    ['ptk', 'Tenaga kependidikan (termasuk pengembangan kompetensi pendidik)', 'Ps. 6 huruf b; Ps. 11'],
    ['sarpras', 'Sarana dan prasarana', 'Ps. 6 huruf c; Ps. 12'],
    ['anggaran', 'Penganggaran', 'Ps. 6 huruf d; Ps. 13: prioritas kegiatan, sumber dana, alokasi'],
  ];
  const RE_SARPRAS = /\b(sarana|prasarana|ruang kelas|ruangan|ruang perpustakaan|buku|alat peraga|alat|fasilitas|sanitasi|perpustakaan|pojok baca|tempat sampah|pemeliharaan|perangkat|laboratorium|toilet|jamban)\b/i;
  /** rencana: daftar {R, k}; adaAnggaran: boolean. Hasil: {kunci: [teks bukti]} */
  function cakupan(rencana, adaAnggaran) {
    const out = { kurikulum: [], ptk: [], sarpras: [], anggaran: [] };
    rencana.forEach(({ R, k }) => {
      (R.impl || []).forEach((m) => {
        const u = String(m.uraian || '').trim(); if (!u) return;
        const t = u.length > 70 ? u.slice(0, 67) + '…' : u;
        if (/^Pembelajaran/.test(m.aspek)) out.kurikulum.push(t);
        if (/kompetensi PTK/i.test(m.aspek)) out.ptk.push(t);
        if (RE_SARPRAS.test(u)) out.sarpras.push(t);
      });
      if ((R.arkas || []).length) out.anggaran.push('Rancangan anggaran prioritas ' + k.kodeI + (k.kodeA ? ' (akar ' + k.kodeA + ')' : ''));
    });
    if (adaAnggaran && !out.anggaran.length) out.anggaran.push('Cek rambu belanja RKAS setahun');
    return out;
  }

  /** Standar yang disentuh satu rincian implementasi. */
  function snpRincian(m, kodeA) {
    const u = String((m && m.uraian) || ''), as = String((m && m.aspek) || '');
    if (/kompetensi PTK/i.test(as)) return 'Pendidik dan Tenaga Kependidikan';
    if (/^Sumber daya/.test(as)) return RE_SARPRAS.test(u) ? 'Sarana dan Prasarana' : /anggaran|RKAS|ARKAS|dana/i.test(u) ? 'Pembiayaan' : 'Pengelolaan';
    if (/asesmen|penilaian/i.test(u)) return 'Penilaian';
    const sa = snp(kodeA); return ['Isi', 'Proses', 'Penilaian'].includes(sa) ? sa : 'Proses';
  }

  /* ---------- A6: evaluasi dan pengendalian (Permendikdasmen 21/2026 Ps. 8 ayat (8)) ---------- */
  const KOREKTIF = 'Bila target proses bulan itu tidak tercapai: cari sebabnya dalam rapat refleksi, lalu ubah cara/jadwal/penanggung jawab untuk bulan berikutnya.';
  const PEMELIHARAAN = 'Bila tercapai: pertahankan, tuliskan sebagai prosedur/kebiasaan sekolah, dan bagikan praktik baiknya.';
  const CONTOH_RISIKO = ['Risiko: jadwal kegiatan bentrok dengan asesmen dan libur. Antisipasi: kegiatan dimasukkan ke kalender pendidikan sejak Juli.', 'Risiko: guru pindah atau berhalangan. Antisipasi: setiap kegiatan punya penanggung jawab pengganti.', 'Risiko: dana BOSP cair terlambat. Antisipasi: dahulukan kegiatan tanpa biaya; kegiatan berbiaya dijadwalkan setelah dana cair.'];

  return { SNP, PENDEK, ASPEK_SNP, snp, aspek, label, skala, saranTarget, cekTarget, BIDANG, cakupan, snpRincian, KOREKTIF, PEMELIHARAAN, CONTOH_RISIKO };
})();
