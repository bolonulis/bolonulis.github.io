/* 💡 Cara Pakai Halaman Ini (8 Des 2026, permintaan pemilik: "di setiap halaman ada tombol muncul/sembunyikan petunjuk
   penggunaan fitur halaman"). Halaman saja: tidak memanggil server dan tidak menyimpan isian.
   Tombol ditaruh di baris judul (.bar) agar tidak menambah tinggi layar (Beranda tetap muat satu layar).
   Tertutup bawaan; dibuka/ditutup dengan tombol yang sama. Teks mengikuti Buku Panduan edisi 8 Des 2026. */
(function () {
  const PDF = 'Panduan-Daftar-Nilai-Digital-8-Des-2026.pdf';
  const ISI = {
    beranda: () => document.body.classList.contains('peran-guru')
      ? { bab: '5', l: [
          'Kartu di meja Anda <b>bernomor sesuai urutan kerja</b>. Mulai dari nomor terkecil.',
          'Setelah membuka satu menu, pakai <b>menu kiri</b> (di HP: baris tombol di atas) untuk pindah menu tanpa kembali ke meja.',
          'Internet sering putus? Pakai <b>💾 Berkas Offline</b>: isi tanpa internet, unggah saat tersambung.',
          'Selesai bekerja, klik <b>🏠 Kembali ke Beranda Sekolah</b> agar guru lain bisa memakai perangkat yang sama.'] }
      : { bab: '3', l: [
          'Kerjakan kartu <b>berurutan</b>: <b>1 Data Sekolah &amp; Siswa</b> (operator) → <b>2 Meja Guru</b> (guru mengisi) → <b>3 Kelengkapan</b> → <b>4 Cek &amp; Cetak</b>.',
          'Guru: klik <b>🍎 Meja Guru</b>, lalu ketuk nama Anda.',
          '<b>✨ Fitur AI Gemini</b>: pasang Kunci AI sekali di setiap perangkat, untuk Program Kokurikuler dan Bantu tulis.',
          'Tombol kecil di bawah: Buku Panduan, unduh Excel sebagai cadangan, Saluran dan Grup WhatsApp.'] },
    peran: { bab: '5.1', l: [
      'Ketuk <b>nama Anda</b>. Tidak perlu kata sandi lagi.',
      'Klik <b>Masuk Meja Guru</b>. Anda hanya melihat kelas dan mapel tugas Anda.',
      'Nama tidak ada? Minta operator menuliskannya di <b>Rombel</b> (guru kelas) atau tab <b>Guru Mapel</b>.'] },
    data: { bab: '4', l: [
      'Kerjakan tab <b>berurutan</b>, dan klik <b>Simpan</b> di setiap tab.',
      '<b>1 · Profil Sekolah</b>: kepala sekolah, alamat, tempat dan tanggal rapor, semester berjalan, seni yang diajarkan.',
      '<b>2 · Mata Pelajaran</b>: centang mapel yang diajarkan; tambah muatan lokal bila ada.',
      '<b>3 · Rombel</b>: tambah rombel dan nama guru kelas, lalu klik <b>Isi data siswa</b>.',
      '<b>4 · Guru Mapel</b>: nama guru, mapel, dan centang kelas yang diajar.'] },
    siswa: { bab: '4.4', l: [
      '<b>📥 Ambil dari berkas Dapodik</b>: pilih berkas <i>Daftar Peserta Didik</i> (.xlsx) unduhan Dapodik, periksa rombelnya, lalu <b>Masukkan ke tabel</b>.',
      'Siswa pindahan yang belum ada di Dapodik: klik <b>+ Tambah baris</b> (naikkan dulu <i>Jumlah siswa rombel</i> bila perlu). Tanpa berkas Dapodik: tempel dari Excel dengan <b>Ctrl+V</b>.',
      'Periksa NISN (10 digit angka), lalu klik <b>Simpan</b>.',
      'Klik <b>← Kembali ke Rombel &amp; Siswa</b> untuk rombel berikutnya.'] },
    tp: { bab: '6', l: [
      'Pilih <b>kelas</b>, <b>semester</b>, lalu <b>mapel</b>.',
      'TP bawaan sudah terisi. Periksa, ubah, atau <b>+ Tambah TP</b> (paling panjang 100 karakter), lalu <b>Simpan TP</b>.',
      'Ke e-Rapor: <b>salin TP lebih dulu, baru nilai</b>. Langkahnya ada di tombol kuning <b>📖 KLIK PETUNJUK</b>.',
      'Satu rombel memakai TP berbeda (misalnya kelas inklusi)? Pilih rombelnya di <b>Berlaku untuk</b>, lalu <b>Buat TP khusus</b>.'] },
    nilai: { bab: '8', l: [
      'Pilih <b>rombel</b>, <b>semester</b>, lalu <b>mapel</b>.',
      'Ketik nilai 0–100. Tekan <b>Enter</b> atau tombol panah untuk pindah kotak. Bisa tempel satu blok angka dari Excel.',
      'Klik <b>Simpan nilai</b> dan tunggu tulisan tersimpan. Bila muncul BELUM TERSIMPAN, klik Simpan lagi.',
      'Mapel bertanda <b>👁</b> diisi guru mapel; guru kelas hanya bisa melihat.',
      'Ke e-Rapor: <b>📋 Salin nilai untuk e-Rapor</b>, setelah TP masuk e-Rapor. Ikuti <b>📖 KLIK PETUNJUK</b>.'] },
    kok: { bab: '9', l: [
      '<b>Langkah 1</b>: isi kegiatan (tema, nama kegiatan, tujuan akhir) dan centang <b>profil lulusan</b>-nya, lalu <b>Simpan kegiatan</b>. Sudah punya program sendiri? Ketik langsung. Program kelas lain: <b>📥 Ambil dari Program Kokurikuler sekolah</b>.',
      '<b>Langkah 2</b>: klik <b>tombol kegiatan</b>. Tab <b>✏️ A. Isi nilai</b>: pilih <b>M</b>, <b>C</b>, atau <b>B</b> tiap siswa, lalu <b>Simpan</b>.',
      'Tab <b>📝 B. Lihat deskripsi</b>: deskripsi rapor otomatis yang siap cetak.',
      'Tab <b>📋 C. Salin ke e-Rapor</b>: salin → tempel di sel <b>F10</b> templat impor kegiatan yang sama → simpan → impor. Ulangi per kegiatan.',
      'Isian Tema, Kegiatan, dan Kelompok untuk Admin e-Rapor: <b>🗂️ Salin isian ini ke e-Rapor</b> di Langkah 1.'] },
    prog: { bab: '7', l: [
      'Pasang <b>Kunci AI</b> dulu (sekali di setiap perangkat).',
      'Klik <b>+ Program baru</b>, lalu isi 5 bagian. Bila ragu, buka contoh dan klik <b>📋 Salin contoh ke kotak</b>.',
      'Periksa hasil setiap tahap, ubah bila perlu, lalu lanjutkan.',
      'Klik <b>Pakai</b> agar program dipakai untuk kokurikuler kelas Anda. Untuk kelas lain: <b>📑 Salin program ini ke Kegiatan Kokurikuler kelas lain</b>.'] },
    wk: { bab: '10', l: [
      '<b>Ekstrakurikuler</b>: pilih dulu cara mengisi. <b>📂 Pakai berkas impor e-Rapor</b>: unggah berkas, peserta terbaca otomatis, klik predikat, Simpan, lalu Salin. <b>✍️ Isi langsung di sini</b>: pilih ekskul, centang siswa yang ikut, klik predikat, lalu Simpan. Bisa diganti lewat <b>🔄 Ganti cara mengisi</b>.',
      '<b>Ketidakhadiran &amp; Catatan</b>: isi hanya siswa yang pernah tidak hadir (kotak kosong = 0). <b>✨ Bantu tulis</b> mengusulkan catatan.',
      '<b>✨ Bantu tulis</b> juga ada di tab Ekstrakurikuler, dengan pilihan sikap khusus kegiatan ekskul. Pilih satu sikap per siswa, boleh dikosongkan.',
      'Mengisi e-Rapor: klik <b>📋 Lihat seperti e-Rapor</b>. Urutan abjad sama dengan layar e-Rapor; klik <b>Salin</b> per siswa.',
      '<b>Kenaikan</b> diisi di semester 2.'] },
    lengkap: { bab: '11', l: [
      'Hijau = lengkap, kuning = sebagian, merah = belum.',
      'Pilih semester bila perlu.',
      '<b>Isian wali kelas</b> (ketidakhadiran, catatan wali, ekstrakurikuler, kokurikuler) tampil di bawah mapel. Di Beranda Sekolah klik <b>📋 Cek isian wali kelas</b>.',
      'Klik tombol <b>pengingat WA</b>, lalu tempel di grup guru agar yang belum segera melengkapi.'] },
    cetak: { bab: '12', l: [
      '<b>Kelengkapan</b>: lengkapi dulu siswa yang belum lengkap, lalu Periksa ulang.',
      '<b>Leger</b>: rekap nilai satu kelas, bisa dicetak.',
      '<b>Cetak Rapor</b>: pilih siswa, cetak di kertas A4 skala 100%. Tersedia juga rapor dan sampul versi Word.',
      '<b>Unduh Excel</b> untuk e-Rapor dan cadangan. Setelah final, <b>Kunci rapor</b>.'] },
    lulus: { bab: '14.1', l: [
      'Isi <b>pengaturan surat</b> lebih dulu.',
      'Periksa <b>nilai per mapel</b>, lalu <b>ringkasan &amp; nomor ijazah</b>.',
      'Buka <b>Cetak &amp; unduh</b> untuk transkrip dan SKL.'] }
  };

  const css = document.createElement('style');
  css.textContent =
    '.cp-tombol{font:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:6px;background:#e7f6ef;color:#0f5a3a;border:2px solid #0f5a3a;border-radius:999px;padding:6px 14px;font-weight:800;font-size:14px;white-space:nowrap}' +
    '.cp-tombol:hover{background:#d4efe2}.cp-tombol[aria-expanded="true"]{background:#0f5a3a;color:#fff}' +
    '.cp-panel{background:#f2fbf6;border:2px solid #9fd6b9;border-radius:14px;padding:12px 16px 10px;margin:0 0 14px;font-size:14px;line-height:1.55;color:#173a2a}' +
    '.cp-panel b.cp-j{display:block;font-size:15px;margin-bottom:4px;color:#0f5a3a}.cp-panel ol{margin:4px 0 6px;padding-left:22px}.cp-panel li{margin:3px 0}' +
    '.cp-panel .cp-kaki{font-size:13px;color:#3b5a4b}.cp-panel .cp-kaki a{color:#0f5a3a;font-weight:700}' +
    '.cp-kanan{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
    '@media print{.cp-tombol,.cp-panel{display:none!important}}';
  document.head.appendChild(css);

  const TUTUP = '💡 Cara Pakai Halaman Ini', BUKA = '✖ Tutup Cara Pakai';
  Object.keys(ISI).forEach((v) => {
    const sec = document.getElementById('v-' + v); if (!sec) return;
    const tombol = document.createElement('button');
    tombol.type = 'button'; tombol.className = 'cp-tombol'; tombol.id = 'cp-' + v;
    tombol.setAttribute('aria-expanded', 'false'); tombol.textContent = TUTUP;
    const panel = document.createElement('div');
    panel.className = 'cp-panel hidden'; panel.id = 'cp-panel-' + v; panel.setAttribute('role', 'note');
    const bar = sec.querySelector(':scope > .bar');
    if (bar) {
      const keluar = bar.querySelector(':scope > #b-keluar');
      if (keluar) { // Beranda: tombol bersanding dengan Keluar, tinggi layar tidak bertambah
        const kanan = document.createElement('div'); kanan.className = 'cp-kanan';
        keluar.replaceWith(kanan); kanan.append(tombol, keluar);
      } else bar.appendChild(tombol);
      bar.insertAdjacentElement('afterend', panel);
    } else { // Meja Guru: pilih nama
      const h2 = sec.querySelector('h2'); if (!h2) return;
      h2.insertAdjacentElement('afterend', panel); h2.insertAdjacentElement('afterend', tombol);
      tombol.style.margin = '0 0 10px';
    }
    tombol.addEventListener('click', () => {
      const buka = panel.classList.contains('hidden');
      if (buka) {
        const d = typeof ISI[v] === 'function' ? ISI[v]() : ISI[v];
        panel.innerHTML = '<b class="cp-j">💡 Cara pakai halaman ini</b><ol>' + d.l.map((x) => '<li>' + x + '</li>').join('') + '</ol>' +
          '<div class="cp-kaki">📘 Langkah lengkap bergambar: <a href="' + PDF + '" target="_blank" rel="noopener">Buku Panduan (PDF)</a>, bab ' + d.bab + '.</div>';
      }
      panel.classList.toggle('hidden', !buka);
      tombol.setAttribute('aria-expanded', String(buka));
      tombol.textContent = buka ? BUKA : TUTUP;
    });
  });
})();
