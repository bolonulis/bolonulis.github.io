/* Daftar paket Try Out TKA. 'baru' = tanggal terakhir label BARU ditampilkan (rilis + 7 hari). Tambahkan baris baru setiap ada paket baru (berkas bank/<id>.js). */
const PAKET_TKA = [
  { id: 'sd-mat-1', jenjang: 'SD', mapel: 'Matematika', paket: 'Paket 1', soal: 30, durasi: 75, warna: '#1f6fb2', ikon: '➗' },
  { id: 'sd-bi-1', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Paket 1', soal: 30, durasi: 75, warna: '#c0392b', ikon: '📖' },
  { id: 'sd-mat-2', jenjang: 'SD', mapel: 'Matematika', paket: 'Paket 2', soal: 30, durasi: 75, warna: '#1f6fb2', ikon: '📐', baru: '2026-11-10' },
  { id: 'sd-bi-2', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Paket 2', soal: 30, durasi: 75, warna: '#c0392b', ikon: '📚', baru: '2026-11-11' },
  /* Contoh Soal TKA SD 2026: soal contoh resmi (sumber Kemendikdasmen), gambar dibuat ulang; kunci & pembahasan gratis untuk semua (server: PAKET_BAHAS_GRATIS). */
  { id: 'sd-mat-6', jenjang: 'SD', mapel: 'Matematika', paket: 'Contoh Soal TKA 2026', soal: 30, durasi: 75, warna: '#0e7490', ikon: '🏛️', baru: '2026-12-28', contoh: 'Matematika' },
  { id: 'sd-bi-6', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Contoh Soal TKA 2026', soal: 30, durasi: 75, warna: '#0e7490', ikon: '🏛️', baru: '2026-12-28', contoh: 'Bahasa-Indonesia' }
];

/* Paket EKSKLUSIF: hanya dapat dikerjakan lewat ujian serentak Kelas Premium. Soalnya disimpan di server,
   dikirim ke siswa tepat saat ujian dimulai (tidak ada berkas bank/<id>.js publik). */
const PAKET_EKSKLUSIF = [
  /* 🧭 Asesmen Awal: langkah 1 kelas baru, gratis untuk semua kelas (server: PAKET_AWAL). Dijadwalkan lewat kartu Asesmen Awal, bukan tab Ujian Serentak. */
  { id: 'sd-mat-13', jenjang: 'SD', mapel: 'Matematika', paket: 'Asesmen Awal', soal: 30, durasi: 75, warna: '#0f766e', ikon: '🧭', eksklusif: true, awal: true },
  { id: 'sd-bi-13', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Asesmen Awal', soal: 30, durasi: 75, warna: '#0f766e', ikon: '🧭', eksklusif: true, awal: true },
  { id: 'sd-mat-3', jenjang: 'SD', mapel: 'Matematika', paket: 'Paket 3', soal: 30, durasi: 75, warna: '#7c3aed', ikon: '⭐', eksklusif: true },
  { id: 'sd-bi-3', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Paket 3', soal: 30, durasi: 75, warna: '#7c3aed', ikon: '⭐', eksklusif: true },
  { id: 'sd-mat-4', jenjang: 'SD', mapel: 'Matematika', paket: 'Try Out Bersama 1', soal: 30, durasi: 75, warna: '#b45309', ikon: '🏆', eksklusif: true, baru: '2026-12-20' },
  { id: 'sd-bi-4', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Try Out Bersama 1', soal: 30, durasi: 75, warna: '#b45309', ikon: '🏆', eksklusif: true, baru: '2026-12-20' },
  { id: 'sd-mat-5', jenjang: 'SD', mapel: 'Matematika', paket: 'Try Out Pengayaan', soal: 30, durasi: 75, warna: '#0f766e', ikon: '🎯', eksklusif: true, baru: '2026-12-20' },
  { id: 'sd-bi-5', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Try Out Pengayaan', soal: 30, durasi: 75, warna: '#0f766e', ikon: '🎯', eksklusif: true, baru: '2026-12-20' },
  { id: 'sd-mat-7', jenjang: 'SD', mapel: 'Matematika', paket: 'Try Out Bersama 2', soal: 30, durasi: 75, warna: '#be123c', ikon: '🏆', eksklusif: true, baru: '2026-12-29' },
  { id: 'sd-bi-7', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Try Out Bersama 2', soal: 30, durasi: 75, warna: '#be123c', ikon: '🏆', eksklusif: true, baru: '2026-12-29' },
  { id: 'sd-mat-8', jenjang: 'SD', mapel: 'Matematika', paket: 'Try Out Bersama 3', soal: 30, durasi: 75, warna: '#1d4ed8', ikon: '🏆', eksklusif: true, baru: '2027-01-05' },
  { id: 'sd-bi-8', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Try Out Bersama 3', soal: 30, durasi: 75, warna: '#1d4ed8', ikon: '🏆', eksklusif: true, baru: '2027-01-05' },
  { id: 'sd-mat-9', jenjang: 'SD', mapel: 'Matematika', paket: 'Try Out Bersama 4', soal: 33, durasi: 80, warna: '#c2410c', ikon: '🏆', eksklusif: true, baru: '2027-01-12' },
  { id: 'sd-bi-9', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Try Out Bersama 4', soal: 31, durasi: 80, warna: '#c2410c', ikon: '🏆', eksklusif: true, baru: '2027-01-12' },
  { id: 'sd-mat-10', jenjang: 'SD', mapel: 'Matematika', paket: 'Try Out Bersama 5', soal: 30, durasi: 75, warna: '#15803d', ikon: '🏆', eksklusif: true, baru: '2027-01-10' },
  { id: 'sd-bi-10', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Try Out Bersama 5', soal: 30, durasi: 75, warna: '#15803d', ikon: '🏆', eksklusif: true, baru: '2027-01-10' },
  { id: 'sd-mat-11', jenjang: 'SD', mapel: 'Matematika', paket: 'Try Out Bersama 6', soal: 30, durasi: 75, warna: '#7e22ce', ikon: '🏆', eksklusif: true, baru: '2027-01-17' },
  { id: 'sd-bi-11', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Try Out Bersama 6', soal: 30, durasi: 75, warna: '#7e22ce', ikon: '🏆', eksklusif: true, baru: '2027-01-17' },
  { id: 'sd-mat-12', jenjang: 'SD', mapel: 'Matematika', paket: 'Try Out Bersama 7', soal: 30, durasi: 75, warna: '#0369a1', ikon: '🏆', eksklusif: true, baru: '2027-01-19' },
  { id: 'sd-bi-12', jenjang: 'SD', mapel: 'Bahasa Indonesia', paket: 'Try Out Bersama 7', soal: 30, durasi: 75, warna: '#0369a1', ikon: '🏆', eksklusif: true, baru: '2027-01-19' }
];
