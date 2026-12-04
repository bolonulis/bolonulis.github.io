/* RKT Berbasis Data · Pustaka CONTOH yang bisa dipakai lalu diubah.
   - Kegiatan benahi utama diambil dari "Inspirasi Kegiatan Benahi" di berkas Rapor (sheet 2.1/2.2), bukan dari sini.
   - Di sini hanya contoh kalimat (akar masalah, bukti, rincian implementasi, target) dan contoh komponen anggaran.
   - Harga di sini adalah CONTOH. Sekolah wajib menyesuaikan dengan Standar Satuan Harga (SSH) kabupaten/kota.
   - Tanda [ ... ] = bagian yang harus diganti sesuai kondisi sekolah.
   - basis volume: guru, ptk (guru+tendik), murid, rombel, paket (=1). Volume = basis x kali. */
window.RKT_CONTOH = (function () {
  const PTK = 'Pengembangan kompetensi PTK', BLJ = 'Pembelajaran', SD = 'Sumber daya';
  const narsum = { kunci: 'kompetensi|narasumber|pelatihan', uraian: 'Honorarium narasumber lokakarya', basis: 'paket', kali: 1, satuan: 'orang/hari', harga: 1000000 };
  const konsumsiGuru = (kali) => ({ kunci: 'kompetensi|kelompok belajar|KKG|refleksi', uraian: 'Konsumsi peserta lokakarya/komunitas belajar', basis: 'ptk', kali, satuan: 'orang/kegiatan', harga: 20000 });

  /* Rincian implementasi yang cocok untuk semua prioritas */
  const UMUM = [
    { uraian: 'Guru menuntaskan pelatihan mandiri di Ruang GTK sesuai topik prioritas (tautan ada di bagian "Belajar di Ruang GTK"), lalu mengunggah bukti/aksi nyata.', aspek: PTK, waktu: 'Juli–September', pj: 'Kepala sekolah; semua guru', biaya: 'Tidak' },
    { uraian: 'Komunitas belajar guru 2 kali sebulan: berbagi hasil belajar dari Ruang GTK, merancang langkah di kelas, lalu merefleksikan hasilnya.', aspek: PTK, waktu: 'Setiap bulan (minggu ke-2 dan ke-4)', pj: 'Koordinator komunitas belajar', biaya: 'Tidak' },
    { uraian: 'Lokakarya satu hari bersama narasumber (pengawas/guru penggerak/praktisi) tentang topik prioritas.', aspek: PTK, waktu: 'Juli', pj: 'Kepala sekolah', biaya: 'Ya', anggaran: [narsum, konsumsiGuru(1)] },
    { uraian: 'Kepala sekolah melakukan observasi kelas dan pendampingan (coaching) minimal 1 kali per guru per bulan, fokus pada praktik prioritas.', aspek: PTK, waktu: 'Agustus–Mei', pj: 'Kepala sekolah', biaya: 'Tidak' },
    { uraian: 'Rapat refleksi bulanan: membandingkan target proses dengan kenyataan, lalu menyesuaikan rencana.', aspek: SD, waktu: 'Akhir setiap bulan', pj: 'Kepala sekolah dan tim penjaminan mutu', biaya: 'Tidak' },
  ];

  const AREA = {
    literasi: {
      nama: 'Literasi membaca',
      akar: ['Mengapa kemampuan memahami teks rendah? → Murid jarang membaca teks utuh lalu membahas isinya. → Mengapa? → Pembelajaran membaca masih berfokus pada membaca nyaring dan menjawab soal hafalan. → Mengapa? → Guru belum terbiasa mengajarkan strategi memahami bacaan (bertanya, menyimpulkan, menghubungkan).'],
      bukti: ['Yang akan diperiksa: (1) hasil asesmen diagnostik membaca kelas [..], (2) observasi 1 pelajaran Bahasa Indonesia per kelas, (3) wawancara 5 murid tentang kebiasaan membaca, (4) jumlah dan jenjang buku bacaan yang tersedia.'],
      hasil: ['Label Kemampuan Literasi pada Rapor berikutnya minimal tetap Baik, dan proporsi murid di bawah kompetensi minimum turun.', 'Pada asesmen sekolah akhir tahun, sedikitnya [..]% murid kelas 2–5 naik satu jenjang membaca.'],
      proses: ['100% kelas melaksanakan membaca terbimbing 15 menit setiap hari (dicek dari jurnal kelas tiap bulan).', 'Setiap guru kelas menerapkan 1 strategi memahami bacaan per minggu (dicek saat observasi kepala sekolah).'],
      impl: [
        { uraian: 'Asesmen diagnostik membaca di awal semester untuk mengelompokkan murid sesuai jenjang membaca.', aspek: BLJ, waktu: 'Juli dan Januari', pj: 'Guru kelas', biaya: 'Ya', anggaran: [{ kunci: 'asesmen|literasi', uraian: 'Penggandaan lembar asesmen membaca', basis: 'murid', kali: 2, satuan: 'eksemplar', harga: 2000 }] },
        { uraian: 'Membaca terbimbing 15 menit setiap pagi sesuai jenjang, diakhiri 2 pertanyaan pemahaman.', aspek: BLJ, waktu: 'Setiap hari sekolah', pj: 'Guru kelas', biaya: 'Tidak' },
        { uraian: 'Pengadaan buku bacaan berjenjang untuk pojok baca kelas (dihitung dalam belanja buku minimal 10%).', aspek: SD, waktu: 'Agustus', pj: 'Bendahara dan pustakawan', biaya: 'Ya', anggaran: [{ kunci: 'perpustakaan|literasi|buku', uraian: 'Buku bacaan berjenjang', basis: 'murid', kali: 1, satuan: 'eksemplar', harga: 45000 }] },
      ],
    },
    numerasi: {
      nama: 'Numerasi',
      akar: ['Mengapa kemampuan numerasi (mis. geometri) rendah? → Murid sulit menerapkan konsep pada masalah sehari-hari. → Mengapa? → Pembelajaran banyak latihan rumus, sedikit benda konkret dan soal bercerita. → Mengapa? → Alat peraga terbatas dan guru belum mendapat contoh pembelajaran kontekstual.'],
      bukti: ['Yang akan diperiksa: (1) analisis hasil asesmen sumatif matematika per elemen (bilangan, geometri, data), (2) observasi 1 pelajaran matematika per kelas, (3) daftar alat peraga yang tersedia dan kondisinya.'],
      hasil: ['Skor domain [Geometri] pada Rapor berikutnya naik dan peringkat kab/kota naik minimal satu tingkat.', 'Pada asesmen sekolah akhir tahun, rerata elemen [geometri] naik [..] poin dibanding awal tahun.'],
      proses: ['Setiap kelas melaksanakan 10 menit numerasi kontekstual minimal 3 kali seminggu.', 'Setiap guru memakai alat peraga/benda konkret minimal 1 kali per minggu (dicek saat observasi).'],
      impl: [
        { uraian: 'Analisis hasil asesmen matematika per elemen untuk menentukan materi yang paling perlu dikuatkan.', aspek: BLJ, waktu: 'Juli', pj: 'Guru kelas', biaya: 'Tidak' },
        { uraian: '10 menit numerasi kontekstual (soal bercerita dari kehidupan sekitar) minimal 3 kali seminggu.', aspek: BLJ, waktu: 'Agustus–Mei', pj: 'Guru kelas', biaya: 'Tidak' },
        { uraian: 'Pengadaan alat peraga matematika (bangun datar/ruang, jam, timbangan) untuk tiap rombel.', aspek: SD, waktu: 'Agustus', pj: 'Bendahara', biaya: 'Ya', anggaran: [{ kunci: 'alat peraga|media|numerasi', uraian: 'Paket alat peraga matematika', basis: 'rombel', kali: 1, satuan: 'paket', harga: 250000 }] },
      ],
    },
    karakter: {
      nama: 'Karakter (8 dimensi profil lulusan)',
      akar: ['Mengapa dimensi [kolaborasi/penalaran kritis] lemah? → Murid jarang bekerja dalam kelompok dengan peran yang jelas dan jarang diminta memberi alasan. → Mengapa? → Pembelajaran masih banyak ceramah dan tugas individu. → Mengapa? → Guru belum punya pola kegiatan kokurikuler dan diskusi yang terencana.'],
      bukti: ['Yang akan diperiksa: (1) observasi kerja kelompok di 3 kelas, (2) wawancara 5 murid dan 3 guru, (3) dokumen rencana kokurikuler tahun ini.'],
      hasil: ['Label dimensi [Kolaborasi] pada Rapor berikutnya naik minimal satu tingkat (mis. Kurang → Sedang).'],
      proses: ['Setiap kelas melaksanakan minimal 1 kegiatan kelompok berperan jelas per minggu.', 'Setiap kelas menyelesaikan 1 projek kokurikuler per semester beserta refleksinya.'],
      impl: [
        { uraian: 'Merancang projek kokurikuler per semester yang menuntut kerja kelompok, diskusi, dan penyampaian alasan.', aspek: BLJ, waktu: 'Juli dan Januari', pj: 'Tim kurikulum dan guru kelas', biaya: 'Ya', anggaran: [{ kunci: 'karakter|proyek|projek', uraian: 'Bahan praktik projek kokurikuler', basis: 'murid', kali: 2, satuan: 'paket', harga: 15000 }] },
        { uraian: 'Pola "diskusi berpasangan – berbagi" dan pembagian peran kelompok (ketua, pencatat, penyaji) dalam pelajaran sehari-hari.', aspek: BLJ, waktu: 'Setiap minggu', pj: 'Guru kelas', biaya: 'Tidak' },
        { uraian: 'Pelibatan orang tua: pertemuan paguyuban kelas tentang kebiasaan di rumah yang mendukung karakter.', aspek: SD, waktu: 'Agustus dan Februari', pj: 'Guru kelas dan komite', biaya: 'Ya', anggaran: [{ kunci: 'orang tua|keluarga', uraian: 'Konsumsi pertemuan orang tua', basis: 'murid', kali: 1, satuan: 'orang', harga: 15000 }] },
      ],
    },
    kebiasaan: {
      nama: '7 Kebiasaan Anak Indonesia Hebat',
      akar: ['Mengapa kebiasaan [bangun pagi/beribadah] rendah? → Kebiasaan di rumah belum terpantau bersama. → Mengapa? → Sekolah belum punya jurnal kebiasaan yang diisi murid dan diketahui orang tua. → Mengapa? → Program 7 kebiasaan belum disosialisasikan kepada orang tua.'],
      bukti: ['Yang akan diperiksa: (1) angket singkat kebiasaan murid, (2) wawancara 5 orang tua, (3) catatan keterlambatan dan kehadiran murid.'],
      hasil: ['Label indikator [Bangun Pagi/Beribadah] pada Rapor berikutnya naik minimal satu tingkat.'],
      proses: ['[..]% murid mengisi jurnal 7 kebiasaan setiap minggu dan diparaf orang tua.', 'Keterlambatan murid turun setiap bulan (dicek dari buku piket).'],
      impl: [
        { uraian: 'Sosialisasi Gerakan 7 Kebiasaan kepada orang tua di setiap kelas.', aspek: SD, waktu: 'Juli–Agustus', pj: 'Kepala sekolah dan guru kelas', biaya: 'Ya', anggaran: [{ kunci: 'orang tua|keluarga|karakter', uraian: 'Konsumsi sosialisasi orang tua', basis: 'murid', kali: 1, satuan: 'orang', harga: 15000 }] },
        { uraian: 'Jurnal 7 kebiasaan mingguan diisi murid, diparaf orang tua, dibahas guru setiap Senin.', aspek: BLJ, waktu: 'Setiap minggu', pj: 'Guru kelas', biaya: 'Ya', anggaran: [{ kunci: 'karakter|budi pekerti', uraian: 'Penggandaan buku jurnal kebiasaan', basis: 'murid', kali: 1, satuan: 'eksemplar', harga: 7500 }] },
        { uraian: 'Pembiasaan pagi di sekolah (ibadah bersama, senam, sarapan sehat bergilir) sesuai kebiasaan yang paling lemah.', aspek: BLJ, waktu: 'Setiap hari', pj: 'Guru piket', biaya: 'Tidak' },
      ],
    },
    pembelajaran: {
      nama: 'Kualitas pembelajaran dan refleksi guru',
      akar: ['Mengapa kualitas pembelajaran/asesmen belum optimal? → Hasil asesmen belum dipakai untuk menyesuaikan pembelajaran. → Mengapa? → Guru menyusun asesmen sendiri-sendiri dan jarang membahas hasilnya bersama. → Mengapa? → Belum ada waktu terjadwal untuk refleksi dan belajar bersama.'],
      bukti: ['Yang akan diperiksa: (1) contoh asesmen dan tindak lanjutnya dari 3 guru, (2) catatan supervisi kepala sekolah, (3) angket refleksi guru.'],
      hasil: ['Label indikator [D.1.6/D.2.1] pada Rapor berikutnya naik minimal satu tingkat.'],
      proses: ['Setiap guru membawa 1 hasil asesmen ke komunitas belajar setiap bulan dan menuliskan tindak lanjutnya.', 'Kepala sekolah mengobservasi setiap guru minimal 1 kali per bulan.'],
      impl: [
        { uraian: 'Penyusunan bersama kisi-kisi dan asesmen formatif per tema; hasilnya dibahas di komunitas belajar.', aspek: BLJ, waktu: 'Awal setiap semester', pj: 'Tim kurikulum', biaya: 'Ya', anggaran: [{ kunci: 'asesmen|kisi', uraian: 'Konsumsi penyusunan asesmen bersama', basis: 'guru', kali: 2, satuan: 'orang/kegiatan', harga: 20000 }] },
        { uraian: 'Pembelajaran berdiferensiasi: guru mengelompokkan murid sesuai kesiapan berdasarkan hasil asesmen awal.', aspek: BLJ, waktu: 'Agustus–Mei', pj: 'Guru kelas', biaya: 'Tidak' },
      ],
    },
    kepemimpinan: {
      nama: 'Kepemimpinan instruksional',
      akar: ['Mengapa dukungan kepala sekolah untuk refleksi guru belum kuat? → Supervisi masih administratif. → Mengapa? → Jadwal pendampingan dan format umpan balik belum ada.'],
      bukti: ['Yang akan diperiksa: (1) dokumen supervisi tahun lalu, (2) angket guru tentang umpan balik yang diterima.'],
      hasil: ['Label indikator [D.3.x] pada Rapor berikutnya naik minimal satu tingkat.'],
      proses: ['Jadwal observasi dan coaching terlaksana [..]% setiap bulan.'],
      impl: [
        { uraian: 'Menyusun jadwal observasi kelas dan format umpan balik singkat (apa yang baik, satu hal untuk diperbaiki, langkah berikutnya).', aspek: SD, waktu: 'Juli', pj: 'Kepala sekolah', biaya: 'Tidak' },
        { uraian: 'Merumuskan ulang visi-misi bersama guru, komite, dan perwakilan murid, lalu memajangnya dan merujuknya dalam rapat.', aspek: SD, waktu: 'Juli', pj: 'Kepala sekolah dan komite', biaya: 'Tidak' },
      ],
    },
    iklim: {
      nama: 'Iklim aman, inklusif, dan kebinekaan',
      akar: ['Mengapa kesejahteraan/rasa aman murid turun? → Ada murid yang mengalami ejekan atau perundungan tetapi tidak melapor. → Mengapa? → Murid belum tahu cara dan kepada siapa melapor. → Mengapa? → Tim Pencegahan dan Penanganan Kekerasan (TPPK) belum aktif bersosialisasi.'],
      bukti: ['Yang akan diperiksa: (1) angket singkat rasa aman murid kelas 4–6, (2) catatan kejadian/laporan, (3) wawancara guru dan 5 murid.'],
      hasil: ['Label indikator [D.4.1 Kesejahteraan Psikologis] pada Rapor berikutnya naik minimal satu tingkat.'],
      proses: ['Kanal pelaporan aktif dan setiap laporan ditindaklanjuti paling lama 3 hari.', 'Setiap kelas melakukan sapa perasaan (check-in) setiap pagi.'],
      impl: [
        { uraian: 'Mengaktifkan TPPK: sosialisasi cara melapor kepada murid dan orang tua, serta kotak/kanal pengaduan.', aspek: SD, waktu: 'Juli–Agustus', pj: 'TPPK', biaya: 'Ya', anggaran: [{ kunci: 'aman|nyaman|lingkungan', uraian: 'Media sosialisasi anti-perundungan (poster/spanduk)', basis: 'rombel', kali: 1, satuan: 'lembar', harga: 35000 }] },
        { uraian: 'Sapa perasaan 5 menit setiap pagi dan kesepakatan kelas tentang saling menghargai.', aspek: BLJ, waktu: 'Setiap hari', pj: 'Guru kelas', biaya: 'Tidak' },
        { uraian: 'Pelatihan guru tentang disiplin positif dan pengelolaan kelas yang aman dan nyaman.', aspek: PTK, waktu: 'Juli', pj: 'Kepala sekolah', biaya: 'Ya', anggaran: [narsum, konsumsiGuru(1)] },
      ],
    },
    lingkungan: {
      nama: 'Kebijakan lingkungan dan perubahan iklim',
      akar: ['Mengapa indikator kebijakan perubahan iklim turun? → Kegiatan peduli lingkungan belum menjadi program rutin. → Mengapa? → Belum ada kebijakan dan penanggung jawab yang jelas.'],
      bukti: ['Yang akan diperiksa: (1) dokumen kebijakan/aturan sekolah tentang lingkungan, (2) jadwal kegiatan lingkungan tahun lalu.'],
      hasil: ['Label indikator [D.18.x] pada Rapor berikutnya naik minimal satu tingkat.'],
      proses: ['Kegiatan pilah sampah dan hemat energi terlaksana setiap minggu di setiap kelas.'],
      impl: [
        { uraian: 'Menetapkan kebijakan sekolah ramah lingkungan (pilah sampah, hemat air/listrik) dan penanggung jawab per kelas.', aspek: SD, waktu: 'Juli', pj: 'Kepala sekolah', biaya: 'Tidak' },
        { uraian: 'Pengadaan tempat sampah terpilah.', aspek: SD, waktu: 'Agustus', pj: 'Bendahara', biaya: 'Ya', anggaran: [{ kunci: 'lingkungan|sanitasi|kebersihan', uraian: 'Tempat sampah terpilah', basis: 'rombel', kali: 1, satuan: 'set', harga: 150000 }] },
      ],
    },
    sarpras: {
      nama: 'Sarana, prasarana, dan sumber daya',
      akar: ['Mengapa indeks kelayakan sarana/ruang rendah? → Ada ruang/sarana yang belum layak. → Mengapa? → Kerusakan ringan tidak segera ditangani dan pendataan kondisi di Dapodik belum mutakhir. PERHATIAN: kerusakan sedang/berat diusulkan ke dinas, bukan dari BOSP.'],
      bukti: ['Yang akan diperiksa: (1) daftar kondisi ruang (ringan/sedang/berat) hasil pengecekan, (2) data sarpras di Dapodik.'],
      hasil: ['Indikator [E.7.x] pada Rapor berikutnya naik, dan data Dapodik sesuai kondisi nyata.'],
      proses: ['Perbaikan ringan selesai sesuai jadwal; data Dapodik diperbarui setiap semester.'],
      impl: [
        { uraian: 'Pendataan kondisi sarpras bersama komite dan pemutakhiran Dapodik.', aspek: SD, waktu: 'Juli dan Januari', pj: 'Operator dan kepala sekolah', biaya: 'Tidak' },
        { uraian: 'Pemeliharaan ringan nonstruktural (cat, kunci, kaca) untuk ruang dengan kerusakan RINGAN.', aspek: SD, waktu: '[bulan]', pj: 'Bendahara dan komite', biaya: 'Ya', anggaran: [{ kunci: 'pemeliharaan|perawatan', uraian: 'Bahan pemeliharaan ringan', basis: 'paket', kali: 1, satuan: 'paket', harga: 1500000 }] },
        { uraian: 'Mengusulkan perbaikan ruang rusak sedang/berat ke dinas pendidikan disertai foto dan data.', aspek: SD, waktu: 'Agustus', pj: 'Kepala sekolah', biaya: 'Tidak' },
      ],
    },
    pengelolaan: {
      nama: 'Pengelolaan anggaran dan data',
      akar: ['Mengapa proporsi belanja untuk peningkatan mutu rendah? → Kegiatan peningkatan mutu belum diberi padanan ARKAS yang tepat. → Mengapa? → Penyusunan ARKAS belum dimulai dari prioritas PBD.'],
      bukti: ['Yang akan diperiksa: (1) RKAS dan realisasi tahun lalu per kegiatan, (2) padanan kegiatan ARKAS yang dipakai.'],
      hasil: ['Indikator [E.2.x] pada Rapor berikutnya naik minimal satu tingkat.'],
      proses: ['Setiap kegiatan prioritas di ARKAS memakai padanan dari lembar rekomendasi Rapor.'],
      impl: [
        { uraian: 'Menyusun RKAS mulai dari kegiatan prioritas PBD dan memakai padanan kegiatan ARKAS dari lembar rekomendasi Rapor.', aspek: SD, waktu: 'Sesuai jadwal penyusunan RKAS dari dinas', pj: 'Kepala sekolah dan bendahara', biaya: 'Tidak' },
        { uraian: 'Mengirimkan data yang diminta (Dapodik, Ruang GTK, SIPLah/ARKAS) lengkap dan tepat waktu agar terbaca di Rapor.', aspek: SD, waktu: 'Setiap semester', pj: 'Operator', biaya: 'Tidak' },
      ],
    },
  };

  function area(kode) {
    const k = String(kode || '');
    const ada = (p) => k === p || k.startsWith(p + '.');
    if (ada('A.1')) return 'literasi';
    if (ada('A.2')) return 'numerasi';
    if (ada('A.3')) return 'karakter';
    if (ada('D.19')) return 'kebiasaan';
    if (ada('D.1') || ada('D.2') || ada('C.3') || ada('C.4')) return 'pembelajaran';
    if (ada('D.3')) return 'kepemimpinan';
    if (ada('D.18')) return 'lingkungan';
    if (/^D\./.test(k)) return 'iklim';
    if (ada('E.5') || ada('E.6') || ada('E.7')) return 'sarpras';
    if (/^[CE]\./.test(k)) return 'pengelolaan';
    return 'pembelajaran';
  }
  return { AREA, UMUM, area, ASPEK: [BLJ, PTK, SD] };
})();
