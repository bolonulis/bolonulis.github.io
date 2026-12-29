/* CONTOH pesanan sekolah: sekolah, kabupaten, sambutan, dan karya muridnya karangan. Untuk pesanan baru cukup mengganti folder ini. */
window.RAK = { judul: 'Perpustakaan SD Negeri Contoh', kunci: 'perpus-sdcontoh-', hias: 'logo-sekolah.svg' };
const BUKU = [
  {
    id: 'kruk-kruk', folder: '../buku/', judul: 'Kruk! Kruk! Suara Apa Itu?', subjudul: 'Cerita bergambar dengan 10 soal', penulis: 'Bolo Nulis',
    kategori: 'Cerita anak', jenjang: 'Usia 6–8 tahun (B1)', halaman: 20, tampil: 20, izin: 'Karya Bolo Nulis',
    bab: { 1: 'Sampul', 2: 'Tentang buku ini', 3: 'Kiko bangun', 4: 'Ayo sarapan', 5: 'Suara di kebun', 6: 'Kiri dan kanan', 7: 'Bebek', 8: 'Ke kolam', 9: 'Kodok', 10: 'Makin keras', 11: 'Kambing', 12: 'Terus mencari', 13: 'Kiko lemas', 14: 'Dari sini!', 15: 'Perut lapar', 16: 'Pulang', 17: 'Makan', 18: 'Suara siapa?', 19: 'Ayo jawab soal', 20: 'Sampul belakang' },
    halamanSoal: 19,
    soal: SOAL_KRUK, obrolan: 'Apa yang kamu makan saat sarapan? Bagaimana rasanya kalau perutmu lapar?'
  },
  {
    id: 'topi-pak-karta', folder: '../buku/', judul: 'Topi Pak Karta Hilang', subjudul: 'Cerita bergambar dengan 10 soal', penulis: 'Bolo Nulis',
    kategori: 'Cerita anak', jenjang: 'Usia 7–9 tahun (B2)', halaman: 24, tampil: 24, izin: 'Karya Bolo Nulis',
    bab: { 1: 'Sampul', 2: 'Tentang buku ini', 3: 'Penjaga sekolah', 4: 'Pinjam sebentar', 5: 'Bermain topi', 6: 'Tertinggal', 7: 'Tanpa topi', 8: 'Hilang', 9: 'Raka diam', 10: 'Ayo cari', 11: 'Di kelas', 12: 'Di kebun', 13: 'Raka mengaku', 14: 'Menemui Pak Karta', 15: 'Minta maaf', 16: 'Dimaafkan', 17: 'Jejak kaki', 18: 'Suara di semak', 19: 'Cemplon', 20: 'Ide Raka', 21: 'Menganyam', 22: 'Topi baru', 23: 'Ayo jawab soal', 24: 'Sampul belakang' },
    halamanSoal: 23,
    soal: SOAL_TOPI, obrolan: 'Pernahkah kamu lupa mengembalikan barang? Apa yang kamu lakukan waktu itu?'
  },
  { id: 'biji-kecil', judul: 'Biji Kecil di Halaman Sekolah', subjudul: 'Cerita bergambar', penulis: 'Bolo Nulis', kategori: 'Cerita anak', halaman: 10, tampil: 10, izin: 'Karya Bolo Nulis',
    bab: { 1: 'Sampul', 2: 'Jatuh', 3: 'Di dalam tanah', 4: 'Hujan', 5: 'Akar pertama', 6: 'Dua daun', 7: 'Disiram', 8: 'Pohon muda', 9: 'Pohon rindang', 10: 'Sampul belakang' } },
  { id: 'puisi-kelas-4', judul: 'Kumpulan Puisi Kelas 4', subjudul: 'Karya murid', penulis: 'Contoh', kategori: 'Karya murid', halaman: 6, tampil: 6, izin: 'Puisi karangan Bolo Nulis untuk contoh',
    bab: { 1: 'Sampul', 2: 'Hujan Sore', 3: 'Guruku', 4: 'Sepeda Ayah', 5: 'Pagi di Sawah', 6: 'Sampul belakang' } },
  { id: 'racik-kelas-hidup', folder: '../buku/', judul: 'Racik Kelas Hidup', subjudul: 'Panduan Praktis 13 Model dan 12 Metode Pembelajaran', penulis: 'Tim Penyusun', kategori: 'Untuk guru', halaman: 43, tampil: 12, lengkap: '../../ebook/', izin: 'Karya Bolo Nulis',
    bab: { 1: 'Sampul', 2: 'Daftar Isi', 3: 'Bab 1. Model, Metode, dan Teknik', 4: 'Bab 2. Pembelajaran Mendalam', 5: 'Bab 3. Memilih Model', 7: 'Bab 4. Mengenal 13 Model', 8: '4.1 PBL', 10: '4.2 PjBL', 12: '4.3 TPS' } },
  { id: 'kokurikuler-siap-jalan', folder: '../buku/', judul: 'Kokurikuler Siap Jalan', subjudul: 'Panduan Teknis Kokurikuler di SD', penulis: 'Tim Penyusun', kategori: 'Untuk guru', halaman: 39, tampil: 12, lengkap: '../../ebook/', izin: 'Karya Bolo Nulis',
    bab: { 1: 'Sampul', 2: 'Daftar Isi', 3: 'Bab 1. Lima Keresahan Guru', 5: 'Bab 2. Peta Kerja Satu Tahun', 6: 'Bab 3. Menyusun Program', 11: 'Bab 4. Perencanaan Kegiatan' } }
];
