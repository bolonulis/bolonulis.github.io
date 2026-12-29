/* Kerangka layar pembaca dan gambar tombol, dipakai bersama oleh semua rak (Bolo Nulis dan sekolah). */
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <symbol id="i-kiri" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></symbol>
  <symbol id="i-kanan" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></symbol>
  <symbol id="i-rak" viewBox="0 0 24 24"><path d="M4 20h16M6 20V5h4v15M10 20V8h4v12M14.6 8.6l3.6-1 3 11.6"/></symbol>
  <symbol id="i-daftar" viewBox="0 0 24 24"><path d="M4 4h6v7H4zM14 4h6v7h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></symbol>
  <symbol id="i-besar" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.8v5.4M7.8 10.5h5.4"/></symbol>
  <symbol id="i-layar" viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></symbol>
  <symbol id="i-suara" viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 010 6M18 6.5a7.8 7.8 0 010 11"/></symbol>
  <symbol id="i-bisu" viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/></symbol>
  <symbol id="i-tutup" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>
  <symbol id="i-cari" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></symbol>
</defs></svg>
<section id="baca" hidden aria-label="Pembaca buku">
  <header class="atas">
    <button id="b-rak" class="t"><svg><use href="#i-rak"/></svg><span>Rak</span></button>
    <h2 id="judul"></h2>
    <button id="b-suara" class="t" aria-pressed="true"><svg><use href="#i-suara"/></svg><span>Suara</span></button>
    <button id="b-layar" class="t"><svg><use href="#i-layar"/></svg><span>Layar penuh</span></button>
  </header>
  <div class="meja">
    <canvas id="kanvas" role="img" aria-label="Halaman buku"></canvas>
    <button id="p-kiri" class="panah" aria-label="Halaman sebelumnya"><svg><use href="#i-kiri"/></svg></button>
    <button id="p-kanan" class="panah" aria-label="Halaman berikutnya"><svg><use href="#i-kanan"/></svg></button>
    <p id="petunjuk" hidden></p>
    <a id="lengkap" class="btn-kuning" hidden>Buka buku lengkap</a>
    <button id="b-soal" class="btn-kuning" hidden></button>
  </div>
  <footer class="bawah">
    <div class="jalur"><input id="geser" type="range" min="0" step="1" aria-label="Pindah halaman"><output id="nomor" aria-live="polite"></output></div>
    <div class="alat">
      <button id="b-sebelum" class="t"><svg><use href="#i-kiri"/></svg><span>Sebelumnya</span></button>
      <button id="b-daftar" class="t"><svg><use href="#i-daftar"/></svg><span>Daftar</span></button>
      <button id="b-besar" class="t"><svg><use href="#i-besar"/></svg><span>Perbesar</span></button>
      <button id="b-sesudah" class="t"><svg><use href="#i-kanan"/></svg><span>Berikutnya</span></button>
    </div>
  </footer>

  <div id="daftar" class="lapis" role="dialog" aria-modal="true" aria-label="Daftar halaman" hidden>
    <header><h3>Daftar halaman</h3><button class="t tutup"><svg><use href="#i-tutup"/></svg><span>Tutup</span></button></header>
    <ol id="daftar-isi"></ol>
  </div>

  <div id="soal" class="lapis" role="dialog" aria-modal="true" aria-label="Soal tentang isi buku" hidden>
    <header><h3 id="soal-judul"></h3><button class="t tutup"><svg><use href="#i-tutup"/></svg><span>Tutup</span></button></header>
    <div id="soal-isi"></div>
  </div>

  <div id="besar" class="lapis" role="dialog" aria-modal="true" aria-label="Halaman diperbesar" hidden>
    <header>
      <button id="z-kurang" class="t bulat" aria-label="Perkecil">−</button><output id="z-angka"></output><button id="z-tambah" class="t bulat" aria-label="Perbesar">+</button>
      <span class="sela"></span>
      <button id="z-kiri" class="t bulat" aria-label="Halaman sebelumnya"><svg><use href="#i-kiri"/></svg></button><button id="z-kanan" class="t bulat" aria-label="Halaman berikutnya"><svg><use href="#i-kanan"/></svg></button>
      <button class="t tutup"><svg><use href="#i-tutup"/></svg><span>Tutup</span></button>
    </header>
    <div id="z-isi" tabindex="0"><div id="z-kertas"></div></div>
  </div>
</section>`);
