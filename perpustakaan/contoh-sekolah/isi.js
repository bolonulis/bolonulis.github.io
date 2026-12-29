/* CONTOH pesanan sekolah: sekolah, kabupaten, sambutan, dan karya muridnya karangan. Untuk pesanan baru cukup mengganti folder ini. */
window.RAK = { judul: 'Perpustakaan SD Negeri Contoh', kunci: 'perpus-sdcontoh-', hias: 'logo-sekolah.svg' };
const BUKU = [
  ...CERITA.map(b => ({ ...b, folder: '../buku/' })),
  { id: 'biji-kecil', judul: 'Biji Kecil di Halaman Sekolah', subjudul: 'Cerita bergambar', penulis: 'Bolo Nulis', kategori: 'Cerita anak', halaman: 10, tampil: 10, izin: 'Karya Bolo Nulis',
    bab: { 1: 'Sampul', 2: 'Jatuh', 3: 'Di dalam tanah', 4: 'Hujan', 5: 'Akar pertama', 6: 'Dua daun', 7: 'Disiram', 8: 'Pohon muda', 9: 'Pohon rindang', 10: 'Sampul belakang' } },
  { id: 'puisi-kelas-4', judul: 'Kumpulan Puisi Kelas 4', subjudul: 'Karya murid', penulis: 'Contoh', kategori: 'Karya murid', halaman: 6, tampil: 6, izin: 'Puisi karangan Bolo Nulis untuk contoh',
    bab: { 1: 'Sampul', 2: 'Hujan Sore', 3: 'Guruku', 4: 'Sepeda Ayah', 5: 'Pagi di Sawah', 6: 'Sampul belakang' } },
  { id: 'racik-kelas-hidup', folder: '../buku/', judul: 'Racik Kelas Hidup', subjudul: 'Panduan Praktis 13 Model dan 12 Metode Pembelajaran', penulis: 'Tim Penyusun', kategori: 'Untuk guru', halaman: 43, tampil: 12, lengkap: '../../ebook/', izin: 'Karya Bolo Nulis',
    bab: { 1: 'Sampul', 2: 'Daftar Isi', 3: 'Bab 1. Model, Metode, dan Teknik', 4: 'Bab 2. Pembelajaran Mendalam', 5: 'Bab 3. Memilih Model', 7: 'Bab 4. Mengenal 13 Model', 8: '4.1 PBL', 10: '4.2 PjBL', 12: '4.3 TPS' } },
  { id: 'kokurikuler-siap-jalan', folder: '../buku/', judul: 'Kokurikuler Siap Jalan', subjudul: 'Panduan Teknis Kokurikuler di SD', penulis: 'Tim Penyusun', kategori: 'Untuk guru', halaman: 39, tampil: 12, lengkap: '../../ebook/', izin: 'Karya Bolo Nulis',
    bab: { 1: 'Sampul', 2: 'Daftar Isi', 3: 'Bab 1. Lima Keresahan Guru', 5: 'Bab 2. Peta Kerja Satu Tahun', 6: 'Bab 3. Menyusun Program', 11: 'Bab 4. Perencanaan Kegiatan' } }
];
