/* Contoh dan petunjuk untuk formulir Program Kokurikuler (dipakai program.js).
   Hanya teks bantuan di halaman; tidak dikirim ke server. Nama subdimensi dan jenis aktivitas
   wajib persis sama dengan daftar resmi (Kepka BSKAP 058/H/KR/2025 dan Panduan Kokurikuler 2025);
   diperiksa otomatis oleh tes/kapasitas/uji_kok_contoh.js. */
window.KOK_CONTOH = {
  /* Fase: A = kelas 1–2, B = kelas 3–4, C = kelas 5–6. */
  bentuk: {
    'Kolaboratif lintas disiplin ilmu': {
      pilihBila: 'Pilih ini bila guru ingin beberapa mapel bekerja sama memecahkan satu masalah nyata di sekitar sekolah, dengan hasil karya atau aksi bersama di akhir.',
      A: { judul: 'Jajanan Sehat Kelasku', mapel: 'Bahasa Indonesia, Matematika, Seni Rupa',
        memahami: 'Murid mengamati bekal dan jajanan teman sekelas, lalu mendengarkan cerita bergambar tentang makanan sehat.',
        mengaplikasi: 'Murid mengelompokkan jajanan sehat dan kurang sehat dengan tabel turus, menggambar poster "Isi Piringku", lalu membawa bekal sehat buatan bersama orang tua.',
        merefleksi: 'Pameran poster di depan kelas, murid bercerita tentang bekal favoritnya, lalu menempel stiker wajah (senang/biasa/sedih) sebagai refleksi.',
        produk: 'Poster "Isi Piringku" dan pameran bekal sehat',
        sub: ['Hidup bersih dan sehat', 'Kerja sama'], aktivitas: ['Pengumpulan dan penyajian data', 'Praktikal', 'Pelibatan narasumber'] },
      B: { judul: 'Sampahku Tanggung Jawabku', mapel: 'IPAS, Bahasa Indonesia, Matematika, Seni Rupa',
        memahami: 'Murid mendata jenis sampah di halaman sekolah selama 3 hari dan mewawancarai petugas kebersihan sekolah.',
        mengaplikasi: 'Murid memilah sampah, membuat grafik batang hasil pendataan, membuat kerajinan dari botol bekas, dan menulis poster ajakan.',
        merefleksi: 'Murid berkampanye ke kelas lain, memamerkan kerajinan, lalu menulis refleksi singkat "apa yang sudah berubah".',
        produk: 'Grafik sampah sekolah, kerajinan botol bekas, dan kampanye antarkelas',
        sub: ['Kesehatan Lingkungan', 'Kerja sama'], aktivitas: ['Pengumpulan dan penyajian data', 'Praktikal', 'Advokasi'] },
      C: { judul: 'Pasar Mini Produk Lokal', mapel: 'IPAS, Matematika, Bahasa Indonesia, Seni Rupa',
        memahami: 'Murid berkunjung ke pasar atau usaha rumahan di desa dan mewawancarai pedagang tentang bahan, harga, dan cara menjual.',
        mengaplikasi: 'Kelompok merancang produk olahan dari bahan lokal, menghitung modal dan harga jual, lalu membuat iklan sederhana.',
        merefleksi: 'Hari pasar mini di sekolah, kelompok melaporkan untung-rugi, lalu menulis refleksi tentang kerja sama dan cara memecahkan masalah.',
        produk: 'Produk olahan lokal, iklan, dan laporan hasil pasar mini',
        sub: ['Penyelesaian Masalah', 'Kerja sama'], aktivitas: ['Kunjungan/pemanfaatan fasilitas umum', 'Pelibatan narasumber', 'Praktikal'] }
    },
    'Gerakan 7 Kebiasaan Anak Indonesia Hebat': {
      pilihBila: 'Pilih ini bila sekolah ingin membiasakan perilaku baik setiap hari (bangun pagi, beribadah, berolahraga, makan sehat, gemar belajar, bermasyarakat, tidur cepat) yang dicatat murid di jurnal harian, lalu direfleksikan bersama.',
      A: { judul: 'Pagi Ceria, Aku Siap Belajar', kebiasaan: 'Bangun pagi, Makan sehat dan bergizi',
        memahami: 'Murid mendengarkan cerita bergambar tentang anak yang bangun pagi dan sarapan, lalu membahas manfaatnya bersama guru.',
        mengaplikasi: 'Selama 4 minggu murid mengisi jurnal bergambar setiap hari (centang atau stiker) bersama orang tua; sekali seminggu sarapan bersama di kelas.',
        merefleksi: 'Murid menghitung stiker di jurnalnya, bercerita perubahan yang dirasakan, dan menerima penghargaan "Bintang Pagi".',
        produk: 'Jurnal harian bergambar dan pajangan "Bintang Pagi"',
        sub: ['Hidup bersih dan sehat', 'Bertanggung Jawab'], aktivitas: ['Pengumpulan dan penyajian data', 'Praktikal'] },
      B: { judul: 'Tantangan 21 Hari: Gemar Belajar dan Berolahraga', kebiasaan: 'Gemar belajar, Berolahraga',
        memahami: 'Murid membahas kebiasaan belajar dan olahraga mereka sendiri, lalu menulis target pribadi untuk 21 hari.',
        mengaplikasi: 'Murid mengisi jurnal harian, bergiliran memimpin senam pagi, dan mengisi pojok baca kelas dengan buku pilihan.',
        merefleksi: 'Murid membuat grafik kemajuan pribadi, berbagi cerita dalam kelompok, dan menulis surat untuk dirinya sendiri.',
        produk: 'Jurnal 21 hari, grafik kemajuan pribadi, dan pojok baca kelas',
        sub: ['Pengembangan Diri', 'Kebugaran, kesehatan fisik, dan kesehatan mental'], aktivitas: ['Pengumpulan dan penyajian data', 'Praktikal'] },
      C: { judul: 'Aku Taat Beribadah, Aku Peduli Sesama', kebiasaan: 'Beribadah, Bermasyarakat',
        memahami: 'Murid berdiskusi tentang makna beribadah dan hidup bermasyarakat, lalu menyusun jurnal ibadah harian sesuai agama masing-masing.',
        mengaplikasi: 'Murid mengisi jurnal ibadah setiap hari, ikut kerja bakti lingkungan, dan mengunjungi tetangga lansia atau panti bersama guru.',
        merefleksi: 'Kelompok mempresentasikan pengalaman bermasyarakat, lalu setiap murid menulis refleksi tentang perubahan dirinya.',
        produk: 'Jurnal ibadah harian dan laporan kegiatan peduli sesama',
        sub: ['Hubungan dengan Tuhan Yang Maha Esa', 'Hubungan dengan sesama Manusia', 'Peduli'], aktivitas: ['Keagamaan', 'Praktikal', 'Pengumpulan dan penyajian data'] }
    },
    'Cara lainnya': {
      pilihBila: 'Pilih ini bila kegiatan berangkat dari kekhasan sekolah: budaya daerah, program unggulan (misalnya Adiwiyata, literasi), atau kebijakan pemerintah setempat (misalnya desa wisata, kampung iklim).',
      A: { judul: 'Aku Cinta Budaya Daerahku', kekhasan: 'Budaya lokal: permainan tradisional dan lagu dolanan',
        memahami: 'Murid mendengarkan cerita dan permainan masa kecil dari kakek/nenek atau tokoh desa yang diundang ke kelas.',
        mengaplikasi: 'Murid berlatih permainan tradisional, menyanyikan lagu dolanan, dan membuat mainan sederhana dari bahan alam.',
        merefleksi: 'Murid tampil di depan orang tua, lalu bercerita permainan yang paling disukai dan alasannya.',
        produk: 'Pentas permainan tradisional dan mainan dari bahan alam',
        sub: ['Kewargaan Lokal', 'Kerja sama'], aktivitas: ['Pelibatan narasumber', 'Praktikal'] },
      B: { judul: 'Kebun Kelas Adiwiyata', kekhasan: 'Program unggulan sekolah Adiwiyata',
        memahami: 'Murid mengamati lahan sekolah dan belajar cara menanam dari petani atau orang tua murid.',
        mengaplikasi: 'Murid menanam sayur di polybag, membuat jadwal piket menyiram, dan mencatat tinggi tanaman setiap minggu.',
        merefleksi: 'Panen bersama, kelompok menyajikan catatan pertumbuhan, lalu menulis refleksi tentang tanggung jawab merawat tanaman.',
        produk: 'Kebun polybag kelas dan catatan pertumbuhan tanaman',
        sub: ['Hubungan dengan Lingkungan Alam', 'Bertanggung Jawab'], aktivitas: ['Pelibatan narasumber', 'Praktikal', 'Pengumpulan dan penyajian data'] },
      C: { judul: 'Duta Desaku', kekhasan: 'Kebijakan pemerintah setempat: desa wisata',
        memahami: 'Murid mencari tahu potensi desa dari buku desa dan wawancara perangkat desa.',
        mengaplikasi: 'Kelompok membuat peta potensi desa dan brosur atau video pendek promosi desa.',
        merefleksi: 'Murid mempresentasikan karya kepada perangkat desa dan orang tua, lalu menulis refleksi.',
        produk: 'Peta potensi desa dan brosur/video promosi desa',
        sub: ['Kewargaan Lokal', 'Berbicara', 'Karya'], aktivitas: ['Riset dan studi literatur', 'Pelibatan narasumber', 'Kunjungan/pemanfaatan fasilitas umum'] }
    }
  },
  /* "Nanti kegiatannya seperti ini" untuk setiap jenis aktivitas. */
  aktivitas: {
    'Praktikal': 'murid mengerjakan sesuatu dengan tangan, misalnya pertemuan 4–6 menanam kangkung di polybag lalu mencatat tingginya, atau membuat tas dari kain bekas.',
    'Keagamaan': 'misalnya murid mengikuti ibadah bersama atau peringatan hari besar agama, lalu menceritakan kembali maknanya di kelas dan menuliskannya di jurnal.',
    'Kunjungan/pemanfaatan fasilitas umum': 'misalnya satu pertemuan berkunjung ke pasar desa atau perpustakaan dengan lembar pengamatan, lalu hasilnya dibahas di kelas.',
    'Pengumpulan dan penyajian data': 'misalnya murid mendata jenis sampah selama 3 hari dengan tabel turus, atau mengisi jurnal harian, lalu menyajikannya dalam grafik sederhana.',
    'Riset dan studi literatur': 'misalnya murid mencari informasi dari buku perpustakaan atau video tentang manfaat sayur, lalu membuat ringkasan dan mendiskusikannya (lebih cocok untuk kelas 3–6).',
    'Advokasi': 'misalnya murid membuat poster atau pengumuman ajakan, lalu berkeliling ke kelas lain atau ke warga untuk mengajak hemat air atau buang sampah pada tempatnya.',
    'Pelibatan narasumber': 'misalnya petugas puskesmas, petani, atau orang tua murid diundang bercerita dan menjawab pertanyaan murid di kelas.'
  },
  /* Saran pasangan jenis aktivitas untuk setiap bentuk. */
  saranAktivitas: {
    'Kolaboratif lintas disiplin ilmu': 'Pengumpulan dan penyajian data + Praktikal + Advokasi (bisa ditambah Pelibatan narasumber).',
    'Gerakan 7 Kebiasaan Anak Indonesia Hebat': 'Pengumpulan dan penyajian data (jurnal harian) + Praktikal; tambah Keagamaan bila memilih kebiasaan Beribadah.',
    'Cara lainnya': 'Pelibatan narasumber + Kunjungan/pemanfaatan fasilitas umum + Praktikal.'
  },
  /* Pengaruh isian keadaan sekolah terhadap program yang disusun. */
  dampak: {
    lingkungan: 'Tema dan tempat pengamatan/kunjungan diambil dari sini. Bila menulis "dekat sawah dan pasar", kegiatan bisa mengamati sawah atau mewawancarai pedagang pasar. Bila kosong, AI memakai contoh umum yang mungkin tidak cocok dengan sekolah.',
    masalah: 'Menjadi masalah yang dipecahkan murid dan menentukan hasil karya/aksi. Bila menulis "sampah plastik jajanan", hasilnya bisa tas belanja dari kain bekas dan kampanye kurangi plastik.',
    mitra: 'Muncul sebagai narasumber dan mitra di dokumen (bagian E). Bila menulis "puskesmas", akan ada pertemuan bersama petugas puskesmas.',
    sarana: 'Menentukan alat dan bahan serta kegiatan digital (bagian F). Kegiatan disusun dengan sarana yang Bapak/Ibu tulis, sehingga tidak meminta alat yang tidak ada.',
    murid: 'Menentukan pembagian kelompok dan langkah untuk murid yang perlu bantuan. Bila menulis "3 murid belum lancar membaca", akan ada tugas bergambar atau berpasangan.',
    unggulan: 'Kegiatan disambungkan dengan program yang sudah berjalan, sehingga tidak menambah beban. Bila menulis "Jumat bersih", aksi kegiatan bisa dilaksanakan saat Jumat bersih.'
  },
  /* Contoh untuk kotak lain di formulir. */
  temuan: { contoh: 'Rapor Pendidikan 2025: nalar kritis 42,6 (kurang, turun 14,3); literasi mengevaluasi teks rendah. KOSP menetapkan penalaran kritis dan kolaborasi sebagai prioritas kelas IV.',
    dampak: 'Ditulis di dokumen sebagai alasan memilih dimensi, sehingga program terlihat berdasar data saat diperiksa pengawas.' },
  unggulan: { contoh: 'Program unggulan sekolah Adiwiyata: sekolah bebas sampah plastik; kebijakan desa: Kampung Iklim.',
    dampak: 'Menjadi kekhasan yang diangkat kegiatan "Cara lainnya", sehingga tema dan aksinya sesuai program sekolah atau desa.' }
};
