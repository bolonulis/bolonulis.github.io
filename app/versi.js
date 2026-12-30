/* Kode versi Daftar Nilai Digital (aturan pemilik 10 Des 2026).
   Bentuk: <utama>.<minor dua angka>. Utama = nomor versi server resmi; minor = urutan penayangan halaman sejak server itu.
   SETIAP PENAYANGAN: naikkan VERSI_DND, tambahkan satu baris di paling atas CATATAN_VERSI, dan ganti ?v= di index.html
   (<script src="versi.js?v=…">) dengan nomor yang sama. Teks catatan memakai bahasa guru (tanpa alasan internal).
   Pemeriksaan "Ada versi baru": membaca berkas ini dari internet tanpa simpanan, lalu membandingkan nomornya.
   Berkas Offline tidak memakai pita "Ada versi baru"; berkas hanya diberi tahu bila WAJIB unduh ulang (lihat di bawah).
   VERSI_OFFLINE_MIN = versi Berkas Offline paling rendah yang masih boleh dipakai. Naikkan HANYA bila perubahan penting
   menuntut guru mengunduh ulang Berkas Offline (keputusan pemilik). Berkas yang lebih lama menampilkan pita merah
   "kedaluwarsa" saat tersambung internet, dan diingatkan lagi saat unggah (isian tetap diterima). Unduh ulang gratis
   dengan kode yang sama. Berkas dari sebelum aturan ini (tanpa nomor versi di unggahan) dianggap versi 70.05. */
var VERSI_DND = '81.01';
var VERSI_OFFLINE_MIN = '70.41';
var TANGGAL_VERSI_DND = '30 Desember 2026';
var CATATAN_VERSI = [
  ['81.01', '30 Des 2026', ['Nama panggilan otomatis untuk nama yang diawali tanda petik kini rapi, misalnya ’AISYAH MULIA menjadi ’Aisyah.']],
  ['81.00', '30 Des 2026', ['Nama siswa yang diawali tanda petik, misalnya \'AISYAH, kini tersimpan lengkap. Petik di awal nama otomatis menjadi petik miring (’AISYAH), tampilannya sama di rapor. Petik di tengah nama tidak berubah.']],
  ['80.01', '28 Des 2026', ['🗑 Hapus siswa di Data Siswa: tombol 🗑 di samping nomor absen. Sekali konfirmasi "Yakin hapus?", lalu langsung tersimpan. Bisa walaupun siswa sudah punya nilai; nilainya tetap tersimpan di sekolah dan kembali bila siswa itu dimasukkan lagi dengan NISN yang sama.']],
  ['80.00', '27 Des 2026', ['TP Pendidikan Agama lebih lengkap: tersedia TP kelas 1 sampai 6 untuk Agama Hindu, Buddha, Khonghucu, dan Kepercayaan terhadap Tuhan YME. Di Beranda Sekolah muncul pertanyaan apakah TP itu mau disimpan. TP dan nilai yang sudah ada tidak berubah.']],
  ['78.00', '25 Des 2026', ['🔓 PIN Guru kini bisa "Tanpa PIN" per guru: guru memilihnya sendiri (di pengingat PIN atau kotak Ganti PIN), atau Admin mengaturnya di daftar PIN Guru. Guru Tanpa PIN masuk Meja Guru cukup memilih nama. Tombol pintas 🔐 PIN Guru di Beranda Sekolah.']],
  ['77.00', '23 Des 2026', ['🔐 PIN Guru (pilihan sekolah, bawaan mati): Admin menyalakannya di Data Sekolah → 4 · Guru Mapel. Guru masuk Meja Guru dengan nama + PIN; PIN awal = kata sandi sekolah, lalu guru diajak mengganti PIN pribadi (minimal 4 huruf atau angka). Lupa PIN? Admin mengatur ulang. Dari Meja Guru ke Beranda Sekolah perlu kata sandi sekolah.']],
  ['76.04', '23 Des 2026', ['Tombol ↶ Urungkan dan ↷ Ulangi kini berwarna pelangi agar mudah ditemukan.']],
  ['76.03', '23 Des 2026', ['Tombol 🔗 Cara memindahkan ke e-Rapor di Beranda dan Meja Guru: urutan menyalin TP, nilai, ekstrakurikuler, kokurikuler, serta ketidakhadiran dan catatan ke e-Rapor, lengkap dengan tombol Buka ke halamannya.']],
  ['76.02', '23 Des 2026', ['Perubahan sekaligus juga bisa diurungkan sekali klik: Isi sama untuk semua siswa, Tambah baris, Urutkan nama, Centang semua ekstrakurikuler, Yang belum berpredikat = Baik, Terapkan KKTP ke semua TP, dan tombol sejenis.']],
  ['76.01', '22 Des 2026', ['Tombol ↶ Urungkan dan ↷ Ulangi di semua layar isian (Isi Nilai, Data Siswa, Wali Kelas, Kokurikuler, Daftar TP, dan lainnya). Urungkan mengembalikan isian di layar; klik Simpan agar tersimpan. Di Isi Nilai, tempelan dari Excel juga bisa diurungkan sekaligus.']],
  ['76.00', '22 Des 2026', ['Input Nilai: Nilai Akhir, Predikat, dan Deskripsi langsung terhitung saat angka diketik atau ditempel, seperti di Excel. Tanda "belum disimpan" mengingatkan untuk klik Simpan nilai agar tersimpan.']],
  ['75.05', '22 Des 2026', ['Salin nilai untuk e-Rapor kini menyebut batas tempelnya (misalnya G7 sampai L31) dan mengingatkan agar jumlah serta urutan siswa sama dengan berkas e-Rapor. Bila berbeda, pakai pilihan berkas f_nilai supaya nilai tidak tertukar antarsiswa.']],
  ['75.04', '21 Des 2026', ['Ekstrakurikuler cara berkas e-Rapor: bila Simpan ditekan tetapi berkas e-Rapor belum dipilih, muncul pesan petunjuk dan Tahap 1 ditandai garis kuning, supaya jelas langkah yang perlu dilakukan agar tombol salin muncul.']],
  ['75.03', '21 Des 2026', ['Ekstrakurikuler cara berkas e-Rapor: bila isian sudah tersimpan, cukup pilih berkas e-Rapor, tombol 📋 Salin langsung muncul di Tahap 4 tanpa perlu Simpan lagi. Petunjuk Tahap 4 juga dibuat lebih jelas.']],
  ['75.02', '21 Des 2026', ['Input Nilai kini menyebut kolom TP atau Tes yang masih kosong (misalnya "Kolom TP1 masih kosong"), dan kotaknya diberi garis kuning, supaya jelas apa yang perlu diisi sebelum tombol salin ke e-Rapor muncul.']],
  ['75.01', '20 Des 2026', ['Rapor yang sudah dikunci tetap bisa disalin ke e-Rapor: nilai mapel, ekstrakurikuler (termasuk cara pakai berkas e-Rapor), ketidakhadiran, dan catatan wali kelas. Isiannya tetap tidak bisa diubah.']],
  ['75.00', '20 Des 2026', ['Tanggal Lahir dan Tanggal Diterima di Data Siswa kini selalu tersimpan dan terbaca rapi (dd/mm/yyyy) di semua sekolah, termasuk sampul dan identitas peserta didik.']],
  ['74.19', '19 Des 2026', ['Meja Guru disusun ulang: menu kiri juga tampil di Beranda Meja Guru, dan semua tombol pekerjaan guru tampil dalam satu layar dengan tanda ✅ bila sudah lengkap.',
    'Urutan menu: ATP, Isi Nilai, Kokurikuler, Ekstrakurikuler, Ketidakhadiran Murid, Catatan Wali Kelas, Cek Kelengkapan Data, Cek & Cetak Rapor (lalu Kenaikan Kelas di semester 2 dan Transkrip & SKL di kelas 6), Kunci Rapor.',
    'Ketidakhadiran Murid dan Catatan Wali Kelas kini halaman sendiri. Kunci Rapor kini halaman sendiri (tidak lagi di Cek & Cetak Rapor).',
    'Cek Kelengkapan Data: tombol 🔄 Perbarui Data Terbaru di atas, dan tombol ▶️ Lanjutkan Cek dan Cetak Rapor bila data kelas sudah lengkap.',
    'Program Kokurikuler kini dibuka dari Beranda Sekolah.']],
  ['74.18', '19 Des 2026', ['Sampul & identitas: Tanggal Diterima tetap terbaca walaupun di spreadsheet sekolah tersimpan bersama jam.']],
  ['74.17', '19 Des 2026', ['Data Siswa: kolom Nama Lengkap kembali sejajar dengan judulnya dan tidak lagi menutupi kolom Nama Panggilan.']],
  ['74.16', '19 Des 2026', ['Meja Guru lebih sederhana: guru kelas melihat 4 langkah besar berurutan (1 Isi Nilai, 2 Catatan Wali Kelas, 3 Kokurikuler, 4 Cetak Rapor) dengan tanda ✅ bila sudah lengkap dan petunjuk "Lanjutkan di sini".',
    'Menu lain tetap ada di tombol "📂 Menu lainnya". Baru juga: tombol "🔠 Huruf besar" dan "🙋 Saya bingung".']],
  ['74.15', '18 Des 2026', ['Meja Guru: tombol "Masuk Meja Guru" kini juga mencoba lagi otomatis sampai dua kali bila sambungan sedang ramai atau terputus sesaat.']],
  ['74.14', '18 Des 2026', ['Masuk: bila sambungan sedang ramai atau terputus sesaat, aplikasi kini mencoba masuk lagi otomatis sampai dua kali sebelum memberi tahu Bapak/Ibu.']],
  ['74.13', '17 Des 2026', ['Cetak sampul & identitas: bila Status dalam Keluarga, Anak ke, Diterima di Kelas, atau Tanggal Diterima belum diisi, aplikasi memberi tahu lalu Bapak/Ibu bisa memilih ▶️ Lanjutkan cetak (isian kosong tercetak kosong) atau Tinggalkan untuk melengkapi dulu.']],
  ['74.12', '17 Des 2026', ['Sampul & identitas: "Pada tanggal" dan tanggal tanda tangan kepala sekolah kini terisi juga di sekolah yang Tanggal Diterima-nya tersimpan sebagai kolom tanggal.']],
  ['74.11', '17 Des 2026', ['Cek & Cetak Rapor: tombol 🔄 Perbarui Data Terbaru kini juga mengambil logo terbaru, jadi logo yang baru diunggah langsung tampil di sampul.', 'Bila aplikasi di perangkat ini masih versi lama, tombol 🔄 Perbarui mengajak memuat ulang halaman dulu agar rapor, sampul, dan identitas dicetak dengan aplikasi terbaru.']],
  ['74.10', '17 Des 2026', ['Data Siswa: Tanggal Lahir dan Tanggal Diterima bisa dipilih lewat kalender (tombol 📅 di setiap kotak); Isi sama untuk semua siswa → Tanggal Diterima juga memakai kalender. Mengetik dd/mm/yyyy dan tempel dari Excel tetap bisa.', 'Kalender Tanggal Pembagian Rapor dan tanggal kelulusan selalu menampilkan tanggal yang sudah tersimpan.']],
  ['74.09', '17 Des 2026', ['Data Siswa: Tanggal Diterima yang tampil sebagai "Mon Jul 13 2026 …" kini tampil kembali sebagai 13/07/2026 dan bisa disimpan. Sampul & identitas kembali menampilkan tanggal diterima dan tanggal tanda tangan.']],
  ['74.08', '17 Des 2026', ['Cek & Cetak Rapor: guru yang masuk lewat Meja Guru kini punya tombol "🏠 Masuk sebagai operator untuk unggah logo" yang langsung membuka halaman ini dari Beranda Sekolah.']],
  ['74.07', '17 Des 2026', ['Cek & Cetak Rapor ditata ulang menjadi 3 langkah: ① logo sampul, ② 🔄 Perbarui Data Terbaru (berlaku 30 menit), ③ Cek & Cetak bersusun: Kelengkapan, Leger, Sampul & Identitas, Rapor, dan Unduh Excel. Leger, sampul, dan rapor masing-masing punya Unduh Word dan Cetak PDF.',
    'Pemberitahuan identitas siswa yang belum lengkap kini ringkas, dengan tombol langsung ke Data Siswa.']],
  ['74.06', '17 Des 2026', ['Rombel: tombol "➡️ Pindahkan siswa" memindahkan semua siswa beserta nilai, ekstrakurikuler, kehadiran, dan kokurikulernya ke rombel lain, lalu (bila dipilih) menghapus rombel asal.']],
  ['74.05', '17 Des 2026', ['Rombel: tombol Hapus kini selalu tampil untuk operator. Rombel yang masih berisi siswa bisa dihapus setelah mengetik HAPUS; data siswa dan nilainya tidak ikut terhapus dari sekolah.']],
  ['74.04', '17 Des 2026', ['Cek & Cetak Rapor: logo kabupaten/kota dan logo sekolah untuk sampul kini bisa diunggah langsung di halaman cetak (kotak "🖼️ Logo sampul rapor").']],
  ['74.03', '17 Des 2026', ['Data Siswa: tombol "Isi sama untuk semua siswa" untuk Diterima di Kelas, Tanggal Diterima, dan Status dalam Keluarga. Bawaannya hanya mengisi kotak yang masih kosong.']],
  ['74.02', '17 Des 2026', ['Ekstrakurikuler dari berkas e-Rapor: isian yang sudah tersimpan tetap terlihat sebelum berkas dipilih, lengkap dengan tombol untuk melihat dan mengubahnya.']],
  ['74.01', '17 Des 2026', ['Ekstrakurikuler dari berkas e-Rapor kini 4 tahap berurutan: pilih berkas, isi predikat, simpan, lalu salin ke e-Rapor di tahap terakhir.',
    'Bila di berkas semua siswa tercatat ikut semua ekstrakurikuler, aplikasi bertanya dulu apakah memang begitu, tidak langsung berhenti.']],
  ['74.00', '17 Des 2026', ['Tujuan Pembelajaran: KKTP umum per mapel (klik "Terapkan ke semua TP") dan KKTP per TP yang bisa diubah.',
    'Input Nilai: nilai TP di bawah KKTP diberi warna jingga, dan jumlahnya tampil di bawah tabel.',
    'Deskripsi rapor dan salin nilai ke e-Rapor memakai KKTP: "Mencapai kompetensi" dari TP yang mencapai KKTP, "Perlu peningkatan" dari TP terendah yang belum mencapai KKTP. Bila semua TP sudah mencapai KKTP, "Perlu peningkatan" tetap untuk TP terendah.']],
  ['70.63', '17 Des 2026', ['Sampul & identitas (Pelengkap Rapor) kini seperti e-Rapor: sampul, identitas sekolah, identitas peserta didik 17 butir, dan Keterangan Pindah Sekolah (bisa dicentang).',
    'Data Siswa: isian baru Status dalam Keluarga, Anak ke, Diterima di Kelas, dan Tanggal Diterima. Wajib diisi sebelum mencetak sampul; ada tombol langsung ke Data Siswa kelasnya.',
    'Tanggal tanda tangan kepala sekolah di identitas peserta didik memakai tanggal diterima.',
    'Data Sekolah: unggah logo kabupaten/kota dan logo sekolah untuk sampul (berkas PNG, ukuran persegi 1:1).',
    'Ekstrakurikuler: pilihan "Tidak ikut ekskul" per siswa dan "Kelas ini tidak mengikuti ekstrakurikuler". Siswa yang ditandai tidak lagi dihitung kurang.']],
  ['70.62', '17 Des 2026', ['Kelengkapan: bila ada isian yang baru disimpan sesudah data rapor disiapkan, pemeriksaan isian wali kelas otomatis memakai data terbaru.']],
  ['70.61', '16 Des 2026', ['Cek & Cetak Rapor lebih cepat lagi: semua data rapor satu kelas kini diambil dalam satu kali permintaan.']],
  ['70.60', '16 Des 2026', ['Cek & Cetak Rapor: data rapor yang sudah disiapkan disimpan di perangkat ini (paling lama 12 jam), sehingga lihat, cetak, Word, sampul, dan Isian wali kelas tampil tanpa menunggu. Tanggal dan jam data selalu ditampilkan; klik 🔄 Siapkan Ulang Rapor bila ada perubahan sesudahnya.']],
  ['70.59', '16 Des 2026', ['Kelengkapan Rapor: "Cek isian wali kelas" kini memeriksa beberapa kelas sekaligus, sehingga lebih cepat selesai.']],
  ['70.58', '16 Des 2026', ['Cek & Cetak Rapor terbuka lebih cepat: data yang dibutuhkan rapor kini diambil bersamaan, tidak satu per satu.']],
  ['70.57', '16 Des 2026', ['Rapor Word: judul kolom "No" dan tulisan "Tahun Ajaran" tidak terpecah dua baris lagi.']],
  ['70.56', '16 Des 2026', ['Rapor cetak, rapor Word, dan biodata siswa: jarak tepi kertas disamakan dengan rapor e-Rapor (kiri, kanan, dan atas ±2 cm). Nama di tanda tangan tetap satu baris, dan tanda tangan tetap satu halaman dengan Tanggapan Orang Tua.']],
  ['70.55', '16 Des 2026', ['Cetak rapor: jarak tepi atas kertas kembali seperti semula, sehingga baris Nama Murid tidak terpotong lagi.']],
  ['70.54', '16 Des 2026', ['Kokurikuler: subdimensi yang sudah berisi nilai siswa kini bisa dihapus dengan tombol 🗑. Nilai subdimensi itu untuk semua rombel di kelas yang sama ikut terhapus, setelah Bapak/Ibu menyetujui konfirmasinya.']],
  ['70.53', '16 Des 2026', ['Isi berkas nilai e-Rapor: berkas Seni Budaya tidak lagi memunculkan peringatan "Pastikan berkas ini untuk Seni dan Budaya".']],
  ['70.52', '16 Des 2026', ['Isi berkas nilai e-Rapor Seni Budaya: bila berkas e-Rapor memuat TP Seni Musik dan Seni Rupa sekaligus, siswa yang mengikuti dua seni mendapat nilai gabungan (sama dengan rapor) dan tanda T/R di kedua seni, sehingga deskripsi e-Rapor memuat kedua seni.']],
  ['70.51', '16 Des 2026', ['Cetak sampul dan biodata siswa: alamat situs, tanggal, dan judul halaman dari pengaturan cetak peramban tidak ikut tercetak lagi. Di rapor, tulisan tanggal dan judul di bagian atas juga hilang.']],
  ['70.50', '16 Des 2026', ['Salin TP ke template e-Rapor: tanda pisah khusus (misalnya 1–10), tanda petik miring, dan spasi khusus diganti huruf biasa, supaya tulisan TP tidak rusak di rapor e-Rapor.']],
  ['70.49', '16 Des 2026', ['Input Nilai: ⬇️ Unduh Excel sesudah menekan Simpan sekarang langsung memuat nilai TP dan Sumatif yang baru disimpan, tidak hanya Nilai Akhir.']],
  ['70.48', '16 Des 2026', ['Program Kokurikuler: sebelum Unduh Word atau Buat Google Docs, nama guru dan NIP yang tertulis di dokumen bisa diganti. Guru kelas paralel (misalnya 5A memakai program 5B) mendapat dokumen atas namanya sendiri.']],
  ['70.47', '15 Des 2026', ['Saat alamat aplikasi dibagikan di Facebook atau WhatsApp, gambar yang tampil adalah logo Bolo Nulis.']],
  ['70.46', '15 Des 2026', ['Data Siswa: tombol 🔡 Jadikan Huruf Besar Kecil untuk mengubah nama seperti ANI FIKTIF menjadi Ani Fiktif. Pilihan kapital otomatis ikut dimatikan supaya nama tidak berubah lagi saat Simpan.']],
  ['70.45', '15 Des 2026', ['Rapor cetak dan rapor Word: bagian Tanggapan Orang Tua/Wali Murid selalu satu halaman dengan tanda tangan, jadi halaman terakhir tidak hanya berisi tanda tangan. Identitas di bagian atas rapor Word dibuat lebih rapat.']],
  ['70.44', '15 Des 2026', ['Rapor cetak dan rapor Word: nama kepala sekolah dan wali kelas di bagian tanda tangan selalu satu baris. Nama yang sangat panjang ditulis dengan huruf sedikit lebih kecil.']],
  ['70.43', '15 Des 2026', ['Kokurikuler: tombol 📑 Salin kegiatan kelas ini ke kelas lain di Langkah 1. Kegiatan yang diketik langsung (tema, nama kegiatan, tujuan akhir, subdimensi) bisa dipakai kelas lain tanpa mengetik ulang. Nilai siswa tidak ikut.']],
  ['70.42', '15 Des 2026', ['Berkas Offline yang diunduh sebelum hari ini diberi tanda kedaluwarsa. Unggah dulu isiannya, lalu unduh Berkas Offline terbaru (kode sama, gratis) agar rapor yang dicetak dari berkas ikut susunan rapor baru seperti e-Rapor.']],
  ['70.41', '15 Des 2026', ['Input Nilai: tombol 📋 Tempel dari Excel untuk menempel nilai semua TP, Tes, dan Praktik sekaligus (dicocokkan lewat nama atau urutan, ada pratinjau sebelum masuk), dan tombol 🧹 Kosongkan nilai bila banyak nilai salah. Nilai tersimpan baru berubah setelah menekan Simpan nilai.']],
  ['70.40', '15 Des 2026', ['Rapor cetak dan rapor Word: bila semua TP seorang siswa bernilai sama, baris "Perlu peningkatan dalam hal …" tetap ditulis dari TP yang sama dengan tanda R di salinan e-Rapor, karena e-Rapor mewajibkan minimal satu T dan satu R.']],
  ['70.39', '15 Des 2026', ['Ambil data siswa dari Dapodik: siswa yang NISN-nya berbeda dengan Dapodik tetapi namanya sama kini dikenali sebagai siswa yang sama (tidak dobel, nilainya tetap) dan diberi tanda. Setiap perbedaan data tampil sebagai daftar centang (data lama → data Dapodik), dan siswa baru bisa dipilih satu per satu sebelum dimasukkan ke tabel.']],
  ['70.38', '15 Des 2026', ['Rapor cetak dan rapor Word kini disusun seperti rapor e-Rapor: kelas ditulis "Kelas 1", nama mata pelajaran sama dengan e-Rapor, muatan lokal satu baris bernomor, identitas siswa diulang di setiap halaman, nama mapel dan nilai di tengah kotak, deskripsi rata kiri-kanan, dan ketidakhadiran tiga kolom.']],
  ['70.37', '15 Des 2026', ['Meja Guru: guru kelas yang juga mengajar mapel di kelas lain (misalnya Agama kelas 1–6) kini lebih mudah berpindah. Pilihan rombel menulis tugasnya ("kelas Anda" atau nama mapel), kelas sendiri dibuka lebih dulu, dan ada tombol pindah cepat di atas daftar mapel di Input Nilai dan Tujuan Pembelajaran.']],
  ['70.36', '15 Des 2026', ['Rapor cetak dan rapor Word: deskripsi capaian mata pelajaran kini sama dengan e-Rapor, yaitu "Mencapai Kompetensi dengan sangat baik dalam hal …" (TP tertinggi) dan "Perlu peningkatan dalam hal …" (TP terendah), memakai kalimat TP, dengan tanda baca yang rapi.']],
  ['70.35', '14 Des 2026', ['Ekstrakurikuler: tombol 📋 Salin untuk e-Rapor per ekstrakurikuler kini juga tampil bila memilih cara ✍️ Isi langsung di sini. Tombol muncul setelah isian disimpan dan semua peserta berpredikat.']],
  ['70.34', '14 Des 2026', ['Input Nilai dan Catatan Wali Kelas: saat memulihkan ketikan yang belum tersimpan, hanya angka yang memang diketik yang dikembalikan. Nilai yang sudah tersimpan tidak lagi ikut terkosongkan.']],
  ['70.33', '14 Des 2026', ['Input Nilai: tombol baru ⬇️ Unduh Excel. Daftar nilai mapel yang sedang dibuka (nilai TP, sumatif, rata-rata, dan nilai akhir) bisa diunduh sebagai berkas Excel yang rapi dan siap cetak, lengkap dengan daftar TP dan tempat tanda tangan Kepala Sekolah dan Guru. Kotak abu-abu = belum diisi, kotak kuning = di bawah 75.']],
  ['70.32', '14 Des 2026', ['Rapor cetak, rapor Word, dan unduhan Excel: deskripsi Kokurikuler kini sama persis dengan deskripsi yang disalin ke e-Rapor (Pada semester ini, Ananda menunjukkan capaian … Pada dimensi …).']],
  ['70.31', '14 Des 2026', ['Rapor cetak: tulisan "Nama Murid" dan "Tahun Ajaran" di bagian identitas selalu satu baris, tidak terpecah walau nama atau alamat panjang.']],
  ['70.30', '13 Des 2026', ['Input Nilai: bila tombol Simpan akan menghapus angka yang sudah tersimpan (misalnya layar terlihat kosong karena Daftar Nilai terbuka di tab atau perangkat lain), muncul peringatan dulu. Klik Batal lalu muat ulang halaman agar nilai yang sudah ada tidak terhapus.']],
  ['70.29', '13 Des 2026', ['Unduh rapor (Word) kini sama dengan rapor cetak: huruf, ukuran, kotak berkepala, warna kepala tabel, susunan seperti e-Rapor, dan catatan kaki kelas, nama, NIS dengan nomor halaman mulai 1 untuk setiap siswa.']],
  ['70.28', '13 Des 2026', ['Rapor cetak kini disusun seperti e-Rapor dan format rapor Panduan Pembelajaran dan Asesmen 2025: identitas di atas lalu judul LAPORAN HASIL BELAJAR, Kokurikuler dan Tanggapan Orang Tua/Wali Murid di dalam kotak berkepala, kepala tabel berwarna (ikut tercetak), NIS/NISN, Mata Pelajaran, tanda tangan Orang Tua Murid.']],
  ['70.27', '13 Des 2026', ['Cek & Cetak Rapor: baru ada 👁 Lihat & Cetak per Siswa. Rapor, halaman depan & biodata siswa, dan leger bisa dilihat dulu di layar, pindah siswa dengan ◀ ▶ atau pilih nama, lalu dicetak satu per satu.', 'Rapor cetak kini memakai huruf, ukuran, dan catatan kaki (kelas, nama, NIS, nomor halaman) seperti e-Rapor.']],
  ['70.26', '13 Des 2026', ['Kokurikuler: Langkah 2 kini juga bisa dilihat dan disembunyikan. Tombol kegiatan tertutup sejak awal agar layar ringkas; tekan "✏️ Lihat kegiatan" untuk memilih kegiatan lain (di laptop juga bisa lewat menu kiri).']],
  ['70.25', '13 Des 2026', ['Tujuan Pembelajaran: daftar mata pelajaran kini juga ada di menu kiri (bercabang), sama seperti Input Nilai. Di HP tombol mapel tetap di halaman, tersusun ke bawah.']],
  ['70.24', '13 Des 2026', ['Halaman kerja lebih ringkas: judul aplikasi satu baris tipis, tombol Kembali yang dobel dihapus (pakai menu kiri), judul dan pilihan rombel/semester satu baris.', 'Menu kiri bercabang: Input Nilai menampilkan daftar mata pelajaran, Kokurikuler menampilkan daftar kegiatan. Di HP tombolnya tetap di halaman dan tersusun ke bawah.']],
  ['70.23', '13 Des 2026', ['Data Siswa: nama siswa otomatis menjadi HURUF KAPITAL saat disimpan, termasuk yang ditempel dari Excel atau diambil dari berkas Dapodik. Nama lama bisa dijadikan kapital dengan satu tombol. Pilihan ini bisa dimatikan bila ingin menulis nama sendiri.']],
  ['70.22', '13 Des 2026', ['Transkrip & SKL → Pengaturan surat: urutan isian mengikuti urutan surat, yaitu SK penetapan kelulusan dan tanggal kelulusan dulu, lalu SKL, lalu transkrip.']],
  ['70.21', '13 Des 2026', ['Kokurikuler: Langkah 1 yang sudah selesai kini dilipat menjadi satu baris agar layar lebih lega. Tekan "✏️ Lihat / ubah" untuk membukanya, "✖ Sembunyikan" untuk menutup lagi.']],
  ['70.20', '13 Des 2026', ['Menu kiri Meja Guru: halaman yang sedang dibuka kini jelas terlihat (warna tebal, panah ▶, tulisan "sedang dibuka"). Tombol lain dibuat polos agar tidak ramai.']],
  ['70.19', '13 Des 2026', ['Berkas Offline: setelah semua isian berhasil diunggah, muncul petunjuk menghapus berkas lama dan mengunduh berkas terbaru (gratis, kode sama). Bila unggahan belum tuntas, muncul peringatan agar berkas tidak dihapus dulu.', 'Saat mengunggah dari Berkas Offline, keterangan ekstrakurikuler yang berisi email atau nomor HP dikosongkan agar tidak tercetak di rapor.']],
  ['70.18', '13 Des 2026', ['Kokurikuler: tombol kegiatan kini satu baris pendek agar tidak penuh. Nama lengkap kegiatan tampil di judul di bawahnya. Di HP, baris tombol bisa digeser ke samping.']],
  ['70.17', '13 Des 2026', ['Kokurikuler → tab B. Deskripsi: deskripsi untuk e-Rapor dengan susunan kalimat yang sama seperti e-Rapor dan ejaan yang rapi. Urut abjad, tinggal tekan Salin lalu tempel di Deskripsi Kokurikuler e-Rapor.']],
  ['70.16', '13 Des 2026', ['Ekstrakurikuler: kotak keterangan tidak lagi diisi otomatis oleh HP/laptop. Keterangan yang berisi email atau nomor HP diberi tanda merah dan tidak ikut disalin ke e-Rapor.', 'Nama ekstrakurikuler yang ditulis huruf besar semua kini dirapikan di kalimat keterangan untuk e-Rapor, misalnya "Karya Ilmiah (TKA)".']],
  ['70.15', '12 Des 2026', ['Halaman masuk: tombol "Coba dulu tanpa akun" kini paling atas, lalu pilihan "Sudah punya akun, MASUK" dan "Belum punya akun, DAFTAR".']],
  ['70.14', '12 Des 2026', ['Mode Coba: tombol Simpan dikunci. Isian contoh bisa dilihat dan dicoba diketik, lalu disimpan setelah sekolah mendaftar.']],
  ['70.13', '12 Des 2026', ['🧪 Mode Coba: lihat dan coba aplikasi tanpa akun, memakai data sekolah contoh. Tombolnya ada di halaman Masuk ("Coba dulu tanpa akun"). Isian di Mode Coba hanya sementara, dan hasil cetaknya diberi tanda CONTOH.']],
  ['70.12', '11 Des 2026', ['Identitas peserta didik di rapor: tulisan agama kini sama dengan data Dapodik (Katholik, Budha, Kepercayaan kpd Tuhan YME). Nama mata pelajaran agama tetap sama dengan e-Rapor.']],
  ['70.11', '11 Des 2026', ['Ambil data siswa dari berkas Dapodik: siswa beragama Kepercayaan terhadap Tuhan YME kini terbaca dengan benar, sehingga daftar siswa kelasnya dapat disimpan.']],
  ['70.10', '11 Des 2026', ['Berkas Offline: pita atas kini cukup satu tombol ⬆️ Unggah ke aplikasi. Tombol cadangan hanya muncul bila perangkat tidak bisa menyimpan isian.', 'Pemakai Berkas Offline lama diminta mengunggah isian, lalu mengunduh berkas terbaru dengan kode yang sama. Gratis, tanpa bayar lagi.', 'Kelengkapan Rapor kini juga memantau isian wali kelas: ketidakhadiran, catatan wali, ekstrakurikuler, dan kokurikuler. Pengingat WA ikut menyebutnya.']],
  ['70.09', '11 Des 2026', ['Ekstrakurikuler: pilih cara mengisi di awal. 📂 Pakai berkas impor e-Rapor: peserta terbaca otomatis dari berkas, tinggal klik predikat, simpan, lalu salin.', 'Ekstrakurikuler: ✍️ Isi langsung di sini untuk sekolah yang belum memakai e-Rapor: centang siswa yang ikut dan klik predikatnya.']],
  ['70.08', '11 Des 2026', ['Petunjuk 💡 Cara Pakai di layar Wali Kelas kini menjelaskan Bantu tulis untuk ekstrakurikuler.']],
  ['70.07', '11 Des 2026', ['Bantu tulis: pilihan sikap untuk ekstrakurikuler dan catatan wali kelas kini berbeda, dan cukup satu pilihan per siswa.', 'Usulan keterangan ekstrakurikuler selalu membahas kegiatan ekstrakurikulernya, tidak sama dengan catatan wali kelas.']],
  ['70.06', '11 Des 2026', ['Berkas Offline: bila berkas sudah terlalu lama dan perlu diganti, muncul pemberitahuan saat tersambung internet dan saat unggah. Unduh berkas terbaru dengan kode yang sama, gratis tanpa bayar lagi.']],
  ['70.05', '10 Des 2026', ['Nomor versi tampil di kaki halaman. Klik untuk melihat catatan "Apa yang baru".', 'Pemberitahuan "Ada versi baru" bila halaman di perangkat ini masih versi lama.']],
  ['70.04', '10 Des 2026', ['Ketidakhadiran: angka sakit, izin, dan tanpa keterangan dapat diambil dari aplikasi presensi sekolah (untuk sekolah yang sudah terhubung).']],
  ['70.03', '10 Des 2026', ['Salin nilai ke e-Rapor lewat berkas f_nilai kini bisa dipakai guru mata pelajaran.', 'Berkas untuk kelas atau agama lain langsung ditolak dengan pesan yang jelas.', 'Peringatan: urutan kolom TP di berkas e-Rapor bisa berbeda dengan urutan di aplikasi. Cara paling aman adalah memilih berkas f_nilai.']],
  ['70.02', '10 Des 2026', ['Program Kokurikuler: jendela "Berhenti sebentar". Yang sudah punya program langsung ke halaman nilai kokurikuler.']],
  ['70.01', '10 Des 2026', ['Guru Pendidikan Agama dapat dibatasi satu agama. Guru hanya melihat dan mengisi TP serta nilai agamanya.']],
  ['70.00', '10 Des 2026', ['Nama mapel agama di rapor mengikuti ejaan e-Rapor (Katholik, Konghuchu).', 'Persiapan pembagian tugas guru agama per agama.']]
];
(function () {
  const BERKAS = !!window.DND_OFFLINE_BERKAS;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const angka = v => String(v || '').split('.').map(Number);
  const lebihBaru = (a, b) => { const x = angka(a), y = angka(b); return (x[0] - y[0]) || ((x[1] || 0) - (y[1] || 0)); };

  function pasang() {
    const kaki = document.querySelector('footer');
    if (kaki && !document.getElementById('versi-kaki')) {
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'versi-kaki'; b.className = 'link';
      b.title = 'Lihat catatan "Apa yang baru"';
      b.textContent = 'Versi ' + VERSI_DND;
      b.addEventListener('click', bukaCatatan);
      const awal = kaki.firstChild;   // teks "Daftar Nilai Digital · "
      if (awal && awal.nodeType === 3) {
        // Nama aplikasi sudah ada di kepala halaman; di kaki diganti nomor versi agar Beranda tetap muat satu layar HP.
        b.title = 'Daftar Nilai Digital Versi ' + VERSI_DND + ': lihat catatan "Apa yang baru"';
        awal.textContent = ' · ';
        kaki.insertBefore(b, awal);
      } else kaki.appendChild(b);
    }
    const g = document.createElement('style');
    g.textContent = '#versi-kaki{font-weight:800}' +
      '#versi-dlg{max-width:560px;width:calc(100% - 24px);border:0;border-radius:16px;padding:0;box-shadow:0 12px 40px rgba(0,0,0,.25)}' +
      '#versi-dlg .vd-isi{padding:18px 20px;max-height:70vh;overflow:auto}#versi-dlg h3{margin:0 0 4px}' +
      '#versi-dlg .vd-v{border-left:4px solid #1565c0;padding:6px 10px;margin:10px 0;background:#f5f8ff;border-radius:6px}' +
      '#versi-dlg .vd-v.kini{border-color:#2e7d32;background:#f1f8f1}#versi-dlg ul{margin:4px 0 0;padding-left:20px}' +
      '#versi-dlg .vd-kaki{padding:10px 20px 16px;text-align:right}' +
      '#versi-pita{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;background:#123;color:#fff;border-radius:14px;' +
      'padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;max-width:calc(100% - 20px);box-shadow:0 8px 24px rgba(0,0,0,.3);font-size:15px}' +
      '#versi-pita button{border:0;border-radius:10px;padding:8px 12px;font-weight:800;cursor:pointer}' +
      '#versi-pita .vp-muat{background:#ffd54f;color:#123}#versi-pita .vp-tutup{background:transparent;color:#fff;text-decoration:underline}' +
      '#versi-pita-ofl{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9500;background:#b71c1c;color:#fff;border-radius:14px;' +
      'padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;width:min(640px,calc(100% - 20px));box-shadow:0 8px 24px rgba(0,0,0,.3);font-size:15px}' +
      '#versi-pita-ofl button{border:0;border-radius:10px;padding:8px 12px;font-weight:800;cursor:pointer}' +
      '#versi-pita-ofl .vp-cara{background:#fff;color:#b71c1c}#versi-pita-ofl .vp-tutup{background:transparent;color:#fff;text-decoration:underline}' +
      '#versi-cara-dlg{max-width:560px;width:calc(100% - 24px);border:0;border-radius:16px;padding:0;box-shadow:0 12px 40px rgba(0,0,0,.25)}' +
      '#versi-cara-dlg .vd-isi{padding:18px 20px}#versi-cara-dlg h3{margin:0 0 6px}#versi-cara-dlg li{margin:4px 0}#versi-cara-dlg .vd-kaki{padding:10px 20px 16px;text-align:right}' +
      '@media print{#versi-pita,#versi-dlg,#versi-pita-ofl,#versi-cara-dlg{display:none!important}}';
    document.head.appendChild(g);
  }

  function bukaCatatan() {
    let d = document.getElementById('versi-dlg');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'versi-dlg';
      d.innerHTML = '<div class="vd-isi"><h3>📋 Apa yang baru</h3><p class="sub" style="margin:0">Daftar Nilai Digital Versi <b>' + esc(VERSI_DND) + '</b> · ' + esc(TANGGAL_VERSI_DND) + '</p>' +
        CATATAN_VERSI.map((c, i) => '<div class="vd-v' + (i === 0 ? ' kini' : '') + '"><b>Versi ' + esc(c[0]) + '</b> · ' + esc(c[1]) +
          '<ul>' + c[2].map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div>').join('') +
        '</div><div class="vd-kaki"><button class="btn" type="button" id="versi-tutup" style="width:auto">Tutup</button></div>';
      document.body.appendChild(d);
      d.querySelector('#versi-tutup').addEventListener('click', () => d.close());
      d.addEventListener('click', e => { if (e.target === d) d.close(); });
    }
    d.showModal();
  }

  /* 74.11: nomor versi terbaru di internet bila lebih baru dari halaman ini, selain itu ''. Dipakai tombol 🔄 Perbarui di Cek & Cetak. */
  window.VERSI_TERBARU = async () => {
    if (BERKAS) return '';
    try {
      const r = await fetch('versi.js?cek=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return '';
      const m = (await r.text()).match(/VERSI_DND\s*=\s*'(\d+\.\d+)'/);
      return m && lebihBaru(m[1], VERSI_DND) > 0 ? m[1] : '';
    } catch (e) { return ''; }
  };
  let pitaDitutup = '';
  async function periksa() {
    if (BERKAS || document.hidden) return;
    let teks = '';
    try {
      const r = await fetch('versi.js?cek=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      teks = await r.text();
    } catch (e) { return; }
    const m = teks.match(/VERSI_DND\s*=\s*'(\d+\.\d+)'/);
    if (!m || lebihBaru(m[1], VERSI_DND) <= 0 || pitaDitutup === m[1]) return;
    tampilPita(m[1]);
  }
  function tampilPita(baru) {
    let p = document.getElementById('versi-pita');
    if (!p) { p = document.createElement('div'); p.id = 'versi-pita'; p.setAttribute('role', 'status'); document.body.appendChild(p); }
    p.innerHTML = '<span>🔄 <b>Ada versi baru (' + esc(baru) + ')</b>. Simpan dulu isian Anda, lalu tekan Muat ulang.</span>' +
      '<button type="button" class="vp-muat">Muat ulang</button><button type="button" class="vp-tutup">Nanti</button>';
    p.querySelector('.vp-muat').addEventListener('click', () => location.reload());
    p.querySelector('.vp-tutup').addEventListener('click', () => { pitaDitutup = baru; p.remove(); });
  }

  /* ---- Berkas Offline: hanya pemberitahuan WAJIB unduh ulang ---- */
  const ALAMAT_VERSI = 'https://bolonulis.github.io/app/versi.js';
  const kedaluwarsa = (versiBerkas, min) => lebihBaru(min || VERSI_OFFLINE_MIN, versiBerkas || '70.05') > 0;
  window.VERSI_KEDALUWARSA = kedaluwarsa;   // dipakai offline.js saat unggah (di aplikasi online)
  let pitaOflDitutup = 0;
  async function periksaBerkas() {
    if (!BERKAS || document.hidden || navigator.onLine === false) return;
    if (pitaOflDitutup && Date.now() - pitaOflDitutup < 30 * 60 * 1000) return;
    let teks = '';
    try {
      const r = await fetch(ALAMAT_VERSI + '?cek=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      teks = await r.text();
    } catch (e) { return; }      // tanpa internet: diam saja, berkas tetap bisa dipakai
    const min = (teks.match(/VERSI_OFFLINE_MIN\s*=\s*'(\d+\.\d+)'/) || [])[1];
    const baru = (teks.match(/VERSI_DND\s*=\s*'(\d+\.\d+)'/) || [])[1] || min;
    if (!min || !kedaluwarsa(VERSI_DND, min)) { const ada = document.getElementById('versi-pita-ofl'); if (ada) ada.remove(); return; }
    tampilPitaOfl(baru);
  }
  function tampilPitaOfl(baru) {
    let p = document.getElementById('versi-pita-ofl');
    if (!p) { p = document.createElement('div'); p.id = 'versi-pita-ofl'; p.setAttribute('role', 'alert'); document.body.appendChild(p); }
    p.innerHTML = '<span>⚠️ <b>Berkas Offline ini sudah kedaluwarsa</b> (Versi ' + esc(VERSI_DND) + '; terbaru Versi ' + esc(baru) + '). ' +
      'Unggah dulu isian Anda, lalu unduh berkas terbaru dengan kode yang sama. <b>Gratis, tanpa bayar lagi.</b></span>' +
      '<button type="button" class="vp-cara">Cara unduh ulang</button><button type="button" class="vp-tutup">Nanti</button>';
    p.querySelector('.vp-cara').addEventListener('click', bukaCaraUnduh);
    p.querySelector('.vp-tutup').addEventListener('click', () => { pitaOflDitutup = Date.now(); p.remove(); });
  }
  function bukaCaraUnduh() {
    let d = document.getElementById('versi-cara-dlg');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'versi-cara-dlg'; d.className = 'versi-dlg-ofl';
      d.innerHTML = '<div class="vd-isi"><h3>🔄 Unduh ulang Berkas Offline</h3><ol>' +
        '<li>Di berkas ini, tekan <b>⬆️ Unggah ke aplikasi</b> agar isian yang belum diunggah masuk ke aplikasi.</li>' +
        '<li>Buka aplikasi Daftar Nilai Digital (<b>bolonulis.github.io/app</b>), masuk <b>Meja Guru</b>.</li>' +
        '<li>Tekan <b>💾 Berkas Offline</b>. Kode Anda sudah tercantum. Buat kata sandi berkas, lalu tekan Unduh.</li>' +
        '<li>Pakai berkas yang baru. Berkas lama boleh dihapus setelah semua isiannya diunggah.</li></ol>' +
        '<p><b>Gratis, tanpa bayar lagi.</b> Kode yang sama bisa dipakai mengunduh berkas terbaru kapan saja.</p></div>' +
        '<div class="vd-kaki"><button class="btn" type="button" id="versi-cara-tutup" style="width:auto">Tutup</button></div>';
      document.body.appendChild(d);
      d.querySelector('#versi-cara-tutup').addEventListener('click', () => d.close());
    }
    d.showModal();
  }

  pasang();
  window.VERSI_PERIKSA = periksa;           // dipakai uji
  window.VERSI_PERIKSA_BERKAS = periksaBerkas;
  if (!BERKAS) {
    setTimeout(periksa, 4000);
    setInterval(periksa, 30 * 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) periksa(); });
  } else {
    setTimeout(periksaBerkas, 4000);
    setInterval(periksaBerkas, 30 * 60 * 1000);
    window.addEventListener('online', () => setTimeout(periksaBerkas, 1500));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) periksaBerkas(); });
  }
})();
