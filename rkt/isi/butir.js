/* Butir survei warga sekolah (murid, orang tua, guru). Dipakai halaman isian (rkt/isi/) dan rekap di aplikasi RKT.
   Kalimat disusun sendiri dengan bahasa anak dan orang tua, diselaraskan dengan indikator Rapor Pendidikan
   (bukan salinan instrumen resmi). Setiap butir diberi contoh agar istilah yang jarang didengar tetap jelas.
   Kunci butir dan jumlah pilihan harus sama dengan SURVEI di rkt/server/Inti.gs (diperiksa rkt/uji/survei.test.js).
   balik: true = jawaban "Jarang/tidak pernah" yang baik (mis. diejek teman). */
(function (akar) {
  const BUTIR = {
    murid: {
      judul: 'Murid',
      untuk: 'murid kelas 4–6',
      ajakan: 'Halo! Ceritakan yang kamu rasakan di sekolah. Tidak ada jawaban benar atau salah, dan namamu tidak ditanyakan.',
      pilihan: [{ v: 3, t: 'Sering', e: '😊' }, { v: 2, t: 'Kadang-kadang', e: '😐' }, { v: 1, t: 'Jarang / tidak pernah', e: '😟' }],
      butir: [
        { k: 'M1', ind: 'D.4.1', t: 'Aku merasa senang dan aman berada di sekolah.', c: 'Misalnya: aku tidak takut berangkat sekolah, dan aku punya teman bermain.' },
        { k: 'M2', ind: 'D.4.4', balik: true, t: 'Ada teman yang mengejek, mengancam, atau menyakitiku di sekolah.', c: 'Misalnya: memanggil dengan julukan jelek, menyuruh-nyuruh dengan paksa, mengancam, mendorong, memukul, atau merusak barangku.' },
        { k: 'M3', ind: 'D.1.2', t: 'Kalau ada masalah, aku berani bercerita kepada guru.', c: 'Misalnya: saat diganggu teman, merasa sakit, sedih, atau bingung dengan pelajaran.' },
        { k: 'M4', ind: 'D.1.3', t: 'Guru menjelaskan pelajaran dengan cara yang membuatku paham.', c: 'Misalnya: memakai benda nyata, gambar, permainan, atau contoh dari kehidupan sehari-hari.' },
        { k: 'M5', ind: 'D.1.3', t: 'Guru memberi kesempatan aku bertanya dan menyampaikan pendapat.', c: 'Misalnya: guru bertanya "Ada yang belum paham?" atau "Bagaimana pendapatmu?"' },
        { k: 'M6', ind: 'D.1.6', t: 'Guru memberi tahu bagian tugasku yang sudah benar dan yang perlu diperbaiki.', c: 'Misalnya: "Nomor 2 sudah benar. Nomor 3 coba dihitung lagi, perhatikan tanda tambahnya."' },
        { k: 'M7', ind: 'D.1.1', t: 'Kelasku tenang dan tertib saat belajar.', c: 'Misalnya: teman-teman tidak ribut atau berlarian saat guru menjelaskan.' },
        { k: 'M8', ind: 'A.1', t: 'Aku membaca buku cerita atau buku bacaan selain buku pelajaran.', c: 'Misalnya: buku dongeng, komik pengetahuan, atau majalah anak, di perpustakaan, pojok baca, atau di rumah.' },
        { k: 'M9', ind: 'A.2', t: 'Aku senang mengerjakan soal hitungan atau soal cerita matematika.', c: 'Misalnya: soal "Ibu membeli 3 bungkus kue, isinya 4. Berapa semua kuenya?"' },
        { k: 'M10', ind: 'A.3.8', t: 'Aku dan teman-teman bisa bekerja sama dalam kelompok.', c: 'Misalnya: membagi tugas, saling membantu, dan mendengarkan pendapat teman.' },
        { k: 'M11', ind: 'D.4.6', balik: true, t: 'Ada guru yang menghukum dengan cara menyakiti badan.', c: 'Misalnya: mencubit, memukul, menjewer telinga, menarik rambut, melempar benda, atau menyuruh berdiri atau jongkok lama di bawah panas sebagai hukuman.' },
      ],
    },
    ortu: {
      judul: 'Orang tua',
      untuk: 'orang tua/wali murid',
      ajakan: 'Pendapat Bapak/Ibu membantu sekolah menyusun rencana tahun depan. Cukup memilih jawaban, tanpa nama.',
      pilihan: [{ v: 4, t: 'Sangat setuju' }, { v: 3, t: 'Setuju' }, { v: 2, t: 'Kurang setuju' }, { v: 1, t: 'Tidak setuju' }],
      saran: 'Saran untuk sekolah (boleh dikosongkan). Mohon tidak menulis nama orang.',
      butir: [
        { k: 'O1', ind: 'D.4.1', t: 'Anak saya merasa aman dan nyaman di sekolah.', c: 'Misalnya: anak senang berangkat sekolah dan tidak mengeluh takut atau diganggu.' },
        { k: 'O2', ind: 'D.4.4', t: 'Bila ada masalah pada anak, sekolah cepat menanggapi.', c: 'Misalnya: anak diganggu teman atau sakit di sekolah, lalu guru segera menangani dan memberi kabar kepada orang tua.' },
        { k: 'O3', ind: 'E.1.1', t: 'Guru memberi kabar perkembangan belajar anak secara berkala.', c: 'Misalnya: lewat grup WA kelas, buku penghubung, atau pertemuan orang tua.' },
        { k: 'O4', ind: 'E.1.1', t: 'Saya diajak terlibat dalam kegiatan atau keputusan sekolah.', c: 'Misalnya: rapat komite, kegiatan kelas, atau gelar karya murid.' },
        { k: 'O5', ind: 'E.1.1', t: 'Saya tahu cara mendampingi anak belajar di rumah.', c: 'Misalnya: menemani mengerjakan tugas, mengajak membaca, atau bertanya "Tadi belajar apa?"' },
        { k: 'O6', ind: 'A.1', t: 'Di rumah, anak saya membaca buku atau dibacakan buku minimal 15 menit sehari.', c: 'Buku apa saja selain buku pelajaran: cerita, dongeng, majalah anak.' },
        { k: 'O7', ind: 'D.19', t: 'Anak saya bangun pagi, berolahraga, makan sehat, dan tidur cukup secara teratur.', c: 'Misalnya: tidur sebelum pukul 21.00 dan sarapan sebelum berangkat sekolah.' },
        { k: 'O8', ind: 'D.8.3', t: 'Sekolah memperlakukan semua anak dengan adil.', c: 'Tidak membeda-bedakan anak karena agama, suku, kemampuan, keadaan ekonomi, atau disabilitas.' },
        { k: 'O9', ind: 'E.7.2', t: 'Lingkungan sekolah bersih, dan toilet layak dipakai anak.', c: 'Misalnya: ada air bersih, toilet bisa dikunci, terpisah untuk laki-laki dan perempuan.' },
        { k: 'O10', ind: '', t: 'Secara umum, saya puas dengan layanan sekolah.', c: 'Pembelajaran, pelayanan administrasi, dan komunikasi dengan orang tua.' },
      ],
    },
    guru: {
      judul: 'Guru',
      untuk: 'guru dan tenaga pendidik',
      ajakan: 'Refleksi singkat untuk bahan RKT. Tanpa nama; hasilnya dibahas bersama sebagai bahan perbaikan, bukan penilaian perorangan.',
      pilihan: [{ v: 3, t: 'Sering / rutin' }, { v: 2, t: 'Kadang-kadang' }, { v: 1, t: 'Jarang / belum' }],
      saran: 'Hal yang paling Bapak/Ibu butuhkan agar bisa mengajar lebih baik (boleh dikosongkan).',
      butir: [
        { k: 'G1', ind: 'D.1.6', t: 'Saya melakukan asesmen diagnostik di awal pembelajaran.', c: 'Misalnya: tes singkat, tanya jawab, atau lembar isian untuk mengetahui kemampuan awal murid.' },
        { k: 'G2', ind: 'D.1.6', t: 'Saya menyesuaikan pembelajaran dengan hasil asesmen murid.', c: 'Misalnya: membuat kelompok sesuai kemampuan, atau memberi tugas berbeda untuk murid yang belum dan sudah paham.' },
        { k: 'G3', ind: 'D.1.6', t: 'Saya memberi umpan balik pada tugas murid.', c: 'Misalnya: komentar lisan atau tertulis yang menunjukkan bagian yang sudah benar dan yang perlu diperbaiki, bukan hanya nilai.' },
        { k: 'G4', ind: 'D.2.2', t: 'Saya merefleksikan pembelajaran setelah mengajar.', c: 'Misalnya: mencatat apa yang berhasil, apa yang belum, dan apa yang akan diubah besok.' },
        { k: 'G5', ind: 'D.2.1', t: 'Saya belajar bersama rekan tentang cara mengajar.', c: 'Misalnya: KKG, komunitas belajar, atau saling mengamati kelas lalu berdiskusi.' },
        { k: 'G6', ind: 'D.2.3', t: 'Saya mencoba cara mengajar baru dan melihat hasilnya.', c: 'Misalnya: memakai permainan, proyek, atau media baru, lalu memeriksa apakah murid lebih paham.' },
        { k: 'G7', ind: 'D.3.3', t: 'Kepala sekolah memberi waktu dan dukungan untuk refleksi guru.', c: 'Misalnya: jadwal diskusi rutin, atau supervisi yang memberi masukan yang membantu.' },
        { k: 'G8', ind: 'D.4.3', t: 'Saya tahu langkah yang harus diambil bila terjadi perundungan.', c: 'Menghentikan kejadian, melindungi korban, mencatat, melapor ke TPPK sekolah, dan memanggil orang tua.' },
        { k: 'G9', ind: 'D.4.2', t: 'Saya merasa sejahtera dan didukung dalam bekerja.', c: 'Misalnya: beban kerja wajar, rekan saling membantu, dan pendapat saya didengar.' },
        { k: 'G10', ind: 'D.10', t: 'Saya memberi bantuan bagi murid yang tertinggal atau berkebutuhan khusus.', c: 'Misalnya: pendampingan tambahan, tugas yang disesuaikan, atau tempat duduk di dekat guru.' },
      ],
    },
  };
  // Persentase "baik": murid dan guru = pilihan tertinggi (atau terendah bila balik); orang tua = Setuju dan Sangat setuju.
  function baik(peran, b, v) {
    if (peran === 'ortu') return v >= 3;
    return b.balik ? v === 1 : v === 3;
  }
  const hasil = { BUTIR, baik, AMBANG: 5, PERHATIAN: 60 };
  if (typeof module !== 'undefined' && module.exports) module.exports = hasil;
  else akar.SURVEI_BUTIR = hasil;
})(typeof window !== 'undefined' ? window : this);
