/* Gerbang Program Kokurikuler (permintaan pemilik 10 Des 2026).
 * Sebelum masuk Program Kokurikuler, guru ditanya dulu: sudah punya program atau belum.
 *  - Sudah punya  → langsung ke halaman Kokurikuler (isi kegiatan dan nilai).
 *  - Belum punya  → lanjut ke Program Kokurikuler (disusun bersama Gemini).
 * Klik #t-prog (dari Beranda maupun menu kiri Meja Guru) dicegat di sini sebelum sampai ke program.js. */
(function(){
  const t = document.getElementById('t-prog');
  if (!t || typeof bukaProgramKok !== 'function') return;

  const d = document.createElement('dialog');
  d.id = 'gerbang-kok'; d.className = 'profil gk';
  d.setAttribute('aria-labelledby', 'gk-judul');
  d.innerHTML =
    '<div class="kepala"><small>PROGRAM KOKURIKULER</small><h3 id="gk-judul">✋ Berhenti sebentar</h3>' +
      '<p>Apakah kelas Bapak/Ibu <b>sudah punya</b> Program Kokurikuler semester ini?</p></div>' +
    '<div class="gk-pilih">' +
      '<button type="button" class="gk-btn gk-sudah" id="gk-sudah"><b>✅ Sudah punya</b><span>Langsung isi Kegiatan dan Nilai Kokurikuler</span></button>' +
      '<button type="button" class="gk-btn gk-belum" id="gk-belum"><b>✨ Belum punya</b><span>Susun program bersama Gemini</span></button>' +
    '</div>' +
    '<p class="hint gk-cat">Program buatan sekolah sendiri juga termasuk <b>sudah punya</b>. Cukup salin tema, nama kegiatan, dan tujuan akhirnya di halaman Kokurikuler.</p>' +
    '<div class="tombol"><button type="button" class="link" id="gk-lama">Buka program yang pernah saya susun di aplikasi ini</button>' +
      '<button type="button" class="btn ghost" id="gk-tutup">Batal</button></div>';
  document.body.appendChild(d);

  const gaya = document.createElement('style');
  gaya.textContent =
    '#gerbang-kok .gk-pilih{display:grid;gap:12px;padding:16px 22px 4px}' +
    '#gerbang-kok .gk-btn{display:block;width:100%;text-align:left;border-radius:16px;padding:14px 16px;cursor:pointer;font:inherit;border:2px solid}' +
    '#gerbang-kok .gk-btn b{display:block;font-size:18px;margin-bottom:2px}' +
    '#gerbang-kok .gk-btn span{font-size:15px}' +
    '#gerbang-kok .gk-sudah{background:#e6f6ec;border-color:#7cc596;color:#14532d}' +
    '#gerbang-kok .gk-belum{background:#f1eafe;border-color:#b79ae8;color:#4b2a8c}' +
    '#gerbang-kok .gk-btn:hover,#gerbang-kok .gk-btn:focus-visible{filter:brightness(.96);outline:3px solid #1d4f91;outline-offset:2px}' +
    '#gerbang-kok .gk-cat{margin:10px 22px 0;font-size:14px}' +
    '#gerbang-kok .tombol{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;padding:14px 22px 18px}' +
    '#gerbang-kok .tombol .link{font-size:14px;text-align:left;color:#1d4f91;text-decoration:underline;font-weight:600}';
  document.head.appendChild(gaya);

  const tutup = () => { if (d.open) d.close(); };
  const keProgram = () => { tutup(); bukaProgramKok(); window.scrollTo(0, 0); };
  d.querySelector('#gk-sudah').addEventListener('click', () => {
    tutup();
    if (typeof bukaKok === 'function') bukaKok(); else document.getElementById('t-kok').click();
    window.scrollTo(0, 0);
  });
  d.querySelector('#gk-belum').addEventListener('click', keProgram);
  d.querySelector('#gk-lama').addEventListener('click', keProgram);
  d.querySelector('#gk-tutup').addEventListener('click', tutup);

  // Dicegat pada tahap capture di document: pendengar asli di program.js tidak berjalan.
  document.addEventListener('click', e => {
    if (!e.target.closest || !e.target.closest('#t-prog')) return;
    if (e.target.closest('.ofl-kunci-online')) return;   // Berkas Offline: biarkan pesan "hanya di aplikasi online" dari offline.js
    e.stopPropagation(); e.preventDefault();
    if (!d.open) d.showModal();
  }, true);
})();
