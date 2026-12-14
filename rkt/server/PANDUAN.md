# Memasang server akun RKT

Server ini menyimpan akun, sekolah, dan dokumen RKT di Google Drive dan spreadsheet milik Admin.

Situs hanya mengirim data yang sudah diisi guru, dan **tidak pernah** mengirim Rapor Excel, kunci Gemini,
atau data contoh.

> **Pakai akun Google khusus Bolo Nulis untuk semua langkah di bawah, bukan akun pribadi.** Server berjalan sebagai akun itu dan bisa membuka seluruh Google Drive-nya, jadi jangan ada berkas pribadi di akun tersebut. Satu sekolah memakai sekitar 0,5–1,5 MB per tahun (isi disimpan padat, 5 versi lama), sehingga ruang 5 GB cukup untuk ratusan sekolah selama bertahun-tahun.

Panduan ini untuk Admin. Ikuti langkah 1 sampai 7 secara berurutan. Sekali pasang sekitar 30 menit.

## Langkah 1: Buat kredensial Google (Google Cloud)

1. Buka https://console.cloud.google.com lalu buat proyek baru, misalnya **"RKT Berbasis Data"**.
2. Menu **APIs & Services → OAuth consent screen**.
   - Jenis pengguna: **Eksternal**. Isi nama aplikasi dan email Admin.
   - Pada bagian **Scopes**, tambahkan izin `openid`, `.../auth/userinfo.email`, dan `.../auth/userinfo.profile`.
     Ini izin untuk masuk dengan Google, yaitu email dan profil saja.
3. Menu **APIs & Services → Credentials → Create credentials → OAuth client ID**.
   - Jenis aplikasi: **Web application**.
   - **Authorized JavaScript origins**: isi `https://bolonulis.github.io` (tanpa garis miring di akhir).
   - Klik **Create**, lalu salin **Client ID** (berakhiran `.apps.googleusercontent.com`). Simpan untuk langkah 3 dan 5.

## Langkah 2: Buat spreadsheet dan proyek Apps Script

1. Buat Google Spreadsheet baru, beri nama **"Server RKT"**.
2. Menu **Ekstensi → Apps Script**.
3. Isi berkas `Code.gs` diganti dengan isi berkas [`Code.gs`](Code.gs) dari repositori ini.
4. Klik **+ → Skrip**, beri nama `Inti`, lalu tempel isi berkas [`Inti.gs`](Inti.gs).
5. Untuk manifes: klik ⚙️ **Setelan proyek**, centang **Tampilkan berkas manifes "appsscript.json" di editor**,
   lalu ganti isi `appsscript.json` dengan isi berkas [`appsscript.json`](appsscript.json).
6. Simpan semua (Ctrl+S).

## Langkah 3: Isi Script Properties dan jalankan Siapkan

1. Di Apps Script, buka ⚙️ **Setelan proyek → Properti skrip → Tambahkan properti**.
   - Nama: `GOOGLE_CLIENT_ID`
   - Nilai: Client ID dari langkah 1 nomor 4.
   - Klik **Simpan properti**.
2. Pilih fungsi **`siapkan`** di daftar fungsi pada bilah atas, lalu klik **Jalankan**.
3. Beri izin ketika diminta (pilih akun Admin, lalu **Lanjutan → Buka**).
4. Setelah selesai, spreadsheet akan berisi lembar-lembar baru dan folder **"RKT Proyek"** muncul di Google Drive.
   Properti `FOLDER_ID` **terisi otomatis** oleh fungsi ini. Jangan diubah secara manual.

## Langkah 4: Terapkan sebagai aplikasi web

1. Klik **Terapkan → Deployment baru**.
2. Jenis: **Aplikasi web**.
   - Jalankan sebagai: **Saya**
   - Yang memiliki akses: **Siapa saja**
3. Klik **Terapkan**, lalu salin URL yang berakhiran **`/exec`**.

## Langkah 5: Tambahkan rahasia dan variabel di GitHub

Kredensial clasp dibuat sekali, di Google Cloud Shell (https://shell.cloud.google.com) dengan akun Google pemilik spreadsheet:

```
npx @google/clasp@2.4.2 login
```

(Jangan pakai `--no-localhost`: cara itu sudah diblokir Google.) Biarkan tab itu menunggu. Buka tautan
yang muncul, pilih akun, izinkan. Browser akan pindah ke halaman `http://localhost:ANGKA/?...` yang gagal
dimuat: salin seluruh alamatnya. Buka tab Cloud Shell kedua (tombol **+**), jalankan
`curl "ALAMAT-TADI"`, lalu kembali ke tab pertama sampai login berhasil. Angka port harus sama dengan
yang tertulis di tautan login. Setelah itu:

```
cat ~/.clasprc.json
```

Di GitHub, buka repositori → **Settings → Secrets and variables → Actions**:

- Tab **Secrets**: `CLASPRC_JSON_RKT` = isi `~/.clasprc.json` (nama khusus RKT; `CLASPRC_JSON` milik server TKA, jangan diubah).
- Tab **Variables**: `RKT_SCRIPT_ID` = ID skrip (Apps Script → ⚙️ Setelan proyek → ID Skrip).

Rahasia dan variabel ini harus ada **sebelum** `rkt/konfigurasi.js` diisi dan di-push (langkah berikutnya), supaya pemasangan pertama tidak gagal.

Jangan pernah menempelkan isi `CLASPRC_JSON_RKT` di chat, berkas, atau tempat lain. Bila kredensial bocor,
cabut akses "clasp" di https://myaccount.google.com/permissions lalu hapus secret-nya di GitHub.

## Langkah 6: Isi `rkt/konfigurasi.js`

Buka `rkt/konfigurasi.js` di repositori, lalu isi dua baris ini:

```js
const RKT_API = 'URL-DARI-LANGKAH-4';
const GOOGLE_CLIENT_ID = 'CLIENT-ID-DARI-LANGKAH-1';
```

Commit dan push ke `main`. Biarkan `WAJIB_AKUN = false` pada tahap ini.

Push ini menjalankan pemasangan server otomatis (atau buka tab **Actions → Pasang server RKT → Run workflow**).
Pemasangan berikutnya berjalan otomatis setiap ada perubahan di `rkt/server/` atau `rkt/konfigurasi.js`.

## Langkah 7: Menu Admin di spreadsheet

Setelah spreadsheet dimuat ulang, muncul menu **RKT**:

- **Cari sekolah…**: mencari sekolah berdasarkan NPSN atau sebagian nama, dan menampilkan pemiliknya.
- **Pindahkan pemilik…**: memindahkan kepemilikan sebuah sekolah ke email lain.
- **Pindahkan akun…**: memindahkan semua sekolah dari satu akun Google ke akun lain (misalnya ganti akun guru).
- **Hapus sekolah…**: menghapus sekolah beserta dokumen dan riwayatnya. Harus mengetik `HAPUS` untuk melanjutkan.
- **Siapkan**: menyiapkan lembar dan folder bila diperlukan. Aman dijalankan ulang.

Setiap tindakan dicatat di lembar **Log**.

## Langkah 8: Kendali Pusat (tab 📋 RKT)

Tab **📋 RKT** di halaman Kendali (`/kendali/`) menampilkan jumlah sekolah, akun, dan dokumen, sekolah terbaru,
catatan terbaru, dan tombol cari sekolah, pindah pemilik, pindahkan akun, serta hapus sekolah.

Agar tab itu bisa dipakai, server RKT perlu tahu PIN Kendali:

1. Buka proyek Apps Script server RKT → ⚙️ **Setelan proyek** → **Properti skrip** → **Tambahkan properti skrip**.
2. Properti: `PIN_KENDALI`. Nilai: PIN Kendali yang sama dengan yang dipakai masuk ke halaman Kendali.
3. Klik **Simpan properti skrip**.

Selama `PIN_KENDALI` kosong, Kendali untuk RKT mati. Lima kali PIN salah mengunci Kendali RKT selama 15 menit.
Bila PIN Kendali diganti, ganti juga nilai `PIN_KENDALI` ini.

**Pengajuan serah terima.** Bila pemilik lama tidak bisa dihubungi, kepala sekolah menekan **Ajukan serah terima ke Admin**
di aplikasi. Pengajuannya tersimpan di lembar **Pengajuan** dan muncul di kotak **📨 Pengajuan serah terima** (tab 📋 RKT
diberi lencana merah berisi jumlahnya). Cek foto SK yang dikirim lewat WA, centang **Foto SK sudah saya cek**, lalu tekan
**ACC**: pemohon menjadi pemilik dan pemilik lama menjadi pembaca. Atau tekan **Tolak** dengan alasan; pemohon melihat
alasannya di halaman Sekolah saya selama 14 hari. Teks balasan untuk WA disiapkan sesudahnya.

## Mengaktifkan akun

Akun dinyalakan bertahap:

1. Uji dulu dengan membuka situs RKT memakai alamat **`?akun=uji`** di belakangnya. Hanya Admin yang memakai alamat ini
   untuk mencoba fitur akun. Pengunjung biasa tetap melihat RKT seperti biasa.
2. **Akun pilihan (berlaku sejak 6 Des 2026).** Selama `WAJIB_AKUN = false` dan server sudah diisi, RKT tetap bisa dipakai
   tanpa login. Sebelum langkah 1, pengunjung baru melihat halaman pembuka dengan dua pilihan: **Langsung buat, sekali pakai** (tanpa akun) atau **Buat akun, untuk tahun-tahun berikutnya**, serta tombol **☁️ Masuk / buat akun** (menu kiri di laptop, kepala halaman di HP). Yang menekannya masuk ke mode
   akun di browser itu; **Keluar** atau **Pakai sekali tanpa akun** mengembalikan pemakaian tanpa akun. Pekerjaan di browser
   tidak dihapus dan bisa dipindahkan ke akun lewat kotak "Pindahkan pekerjaan di perangkat ini".
3. Bila nanti akun ingin diwajibkan untuk semua, ubah di `rkt/konfigurasi.js`: `const WAJIB_AKUN = true;`, lalu commit dan push.
4. **Jangan** mengubah `WAJIB_AKUN` atau memasang ulang server selama minggu rapor.

Periksa sekali di spreadsheet sungguhan sebelum membuka untuk umum: daftarkan sekolah ber-NPSN diawali angka 0 lewat
`?akun=uji`, lalu lihat lembar **Sekolah**. NPSN harus tetap utuh (teks, bukan angka tanpa 0 di depan). Bila berubah,
hubungi pengembang: format teks pada baris baru perlu disesuaikan.

Bila ada yang bertanya atau ada kendala, hubungi Admin, WA 0811-9693-9694.

## Mengubah server nanti

Bila `Code.gs` atau `Inti.gs` di repositori diubah, pemasangan otomatis dari GitHub memperbaruinya dan URL tetap sama.
Bila memasang manual: **Terapkan → Kelola deployment → ✏️ → Versi: Baru → Terapkan**.
