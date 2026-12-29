/* Daftar buku di rak. Menambah buku: siapkan gambar halamannya dengan rencana/perpustakaan-digital/buat-buku.py (repo privat),
   lalu tambah satu entri. HANYA buku milik kita atau yang izinnya jelas; tulis sumber dan izinnya di `izin`.
   halaman = jumlah halaman buku asli, tampil = halaman yang boleh dibaca di sini (gambar h-01 dst. di buku/<id>/).
   bab: nomor halaman -> judul bagian, dipakai di Daftar halaman. */
const BUKU = [
  ...CERITA,
  {
    id: 'racik-kelas-hidup',
    judul: 'Racik Kelas Hidup',
    subjudul: 'Panduan Praktis 13 Model dan 12 Metode Pembelajaran untuk Guru SD',
    penulis: 'Tim Penyusun', kategori: 'Panduan guru', halaman: 43, tampil: 12, warna: '#14532d',
    lengkap: '../ebook/', izin: 'Karya Bolo Nulis',
    bab: { 1: 'Sampul', 2: 'Daftar Isi', 3: 'Bab 1. Model, Metode, dan Teknik', 4: 'Bab 2. Pembelajaran Mendalam', 5: 'Bab 3. Memilih Model', 7: 'Bab 4. Mengenal 13 Model', 8: '4.1 PBL', 10: '4.2 PjBL', 12: '4.3 TPS' }
  },
  {
    id: 'kokurikuler-siap-jalan',
    judul: 'Kokurikuler Siap Jalan',
    subjudul: 'Panduan Teknis Menyusun Program, Melaksanakan, Menilai, hingga Melaporkan Kokurikuler di SD',
    penulis: 'Tim Penyusun', kategori: 'Panduan guru', halaman: 39, tampil: 12, warna: '#35166f',
    lengkap: '../ebook/', izin: 'Karya Bolo Nulis',
    bab: { 1: 'Sampul', 2: 'Daftar Isi', 3: 'Bab 1. Lima Keresahan Guru', 5: 'Bab 2. Peta Kerja Satu Tahun', 6: 'Bab 3. Menyusun Program', 11: 'Bab 4. Perencanaan Kegiatan' }
  }
];
