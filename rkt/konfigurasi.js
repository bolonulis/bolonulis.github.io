/* Alamat server akun RKT (Google Apps Script → Terapkan → Aplikasi web → URL yang berakhiran /exec).
   Lihat rkt/server/PANDUAN.md. Selama masih kosong, RKT bekerja seperti biasa tanpa akun. */
const RKT_API = 'https://script.google.com/macros/s/AKfycbzkaHY_k7gE-KWDzX4kGj8Z9Fo9cqfX4nBQ-cksqhWrP_kyAzFFqDD-Ca0f7-U5aIqW/exec';

/* ID klien OAuth (jenis Web) dari Google Cloud Console → Kredensial, berakhiran .apps.googleusercontent.com.
   Ini bukan rahasia. Selama masih kosong, masuk dengan akun Google belum tersedia dan RKT tetap bekerja seperti biasa.
   Lihat rkt/server/PANDUAN.md langkah 1. */
const GOOGLE_CLIENT_ID = '19397136333-oks2mto7jl75v1g9qhpsiv829jfs76l2.apps.googleusercontent.com';

/* true: akun Google wajib untuk menyimpan RKT. Selama false, RKT tetap bisa dipakai tanpa masuk.
   Ubah ke true hanya setelah uji akun lewat ?akun=uji berhasil, dan jangan diubah selama minggu rapor.
   Lihat rkt/server/PANDUAN.md bagian "Mengaktifkan akun". */
const WAJIB_AKUN = false;
