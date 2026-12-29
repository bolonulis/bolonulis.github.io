/** Soal unsur intrinsik "Kruk! Kruk! Suara Apa Itu?". k = nomor pilihan yang benar, mulai dari 0.
    Pilihan bergambar ditulis [tulisan, nama gambar] -> buku/kruk-kruk/s-<nama>.webp. */
const SOAL_KRUK = [
  { unsur: 'Tokoh', t: 'Siapa tokoh utama cerita ini?', p: [['Bebek', 'bebek'], ['Kiko', 'kiko'], ['Kambing', 'kambing']], k: 1, h: 3, a: 'Kiko ada dari awal sampai akhir cerita.' },
  { unsur: 'Latar waktu', t: 'Kapan Kiko bangun?', p: [['Pagi', 'pagi'], ['Siang', 'siang'], ['Malam', 'malam']], k: 0, h: 3, a: 'Kiko bangun pada pagi hari.' },
  { unsur: 'Latar tempat', t: 'Di mana Kiko bertemu Kodok?', p: [['Di pasar', 'pasar'], ['Di rumah', 'rumah'], ['Di kolam', 'kolam']], k: 2, h: 8, a: 'Kiko dan Bebek berlari ke kolam. Di sana ada Kodok.' },
  { unsur: 'Masalah', t: 'Suara apa yang Kiko dengar?', p: ['Kring! Kring!', 'Kruk! Kruk!', 'Duar! Duar!'], k: 1, h: 5, a: 'Kiko mendengar suara “Kruk! Kruk!”.' },
  { unsur: 'Alur', t: 'Siapa yang ditemui Kiko pertama kali?', p: [['Kambing', 'kambing'], ['Kodok', 'kodok'], ['Bebek', 'bebek']], k: 2, h: 7, a: 'Kiko bertemu Bebek, lalu Kodok, lalu Kambing.' },
  { unsur: 'Sebab', t: 'Mengapa badan Kiko lemas?', p: ['Ia belum sarapan', 'Ia kehujanan', 'Ia jatuh'], k: 0, h: 15, a: 'Kiko bermain sebelum sarapan.' },
  { unsur: 'Penyelesaian', t: 'Dari mana suara itu berasal?', p: ['Dari balik batu', 'Dari atas pohon', 'Dari perut Kiko'], k: 2, h: 14, a: 'Perut Kiko berbunyi karena lapar.' },
  { unsur: 'Watak tokoh', t: 'Bebek dan Kodok ikut mencari. Bagaimana sifat mereka?', p: ['Suka menolong', 'Suka marah', 'Suka mengejek'], k: 0, h: 10, a: 'Mereka membantu Kiko mencari suara itu.' },
  { unsur: 'Isi cerita', t: 'Apa yang ada di meja makan?', p: [['Ikan', 'ikan'], ['Wortel', 'wortel'], ['Roti', 'roti']], k: 1, h: 16, a: 'Ada wortel dan jagung manis.' },
  { unsur: 'Pesan cerita', t: 'Apa pesan cerita ini?', p: ['Bermain sampai malam', 'Sarapan dulu sebelum bermain', 'Makan sambil berlari'], k: 1, h: 18, a: 'Kiko berjanji akan sarapan dulu.' }
];
