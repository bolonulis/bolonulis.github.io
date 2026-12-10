/* Kode versi Daftar Nilai Digital (aturan pemilik 10 Des 2026).
   Bentuk: <utama>.<minor dua angka>. Utama = nomor versi server resmi; minor = urutan penayangan halaman sejak server itu.
   SETIAP PENAYANGAN: naikkan VERSI_DND, tambahkan satu baris di paling atas CATATAN_VERSI, dan ganti ?v= di index.html
   (<script src="versi.js?v=…">) dengan nomor yang sama. Teks catatan memakai bahasa guru (tanpa alasan internal).
   Pemeriksaan "Ada versi baru": membaca berkas ini dari internet tanpa simpanan, lalu membandingkan nomornya.
   Berkas Offline tidak memeriksa (berkas berdiri sendiri). */
var VERSI_DND = '70.05';
var TANGGAL_VERSI_DND = '10 Desember 2026';
var CATATAN_VERSI = [
  ['70.05', '10 Des 2026', ['Nomor versi tampil di kaki halaman. Klik untuk melihat catatan "Apa yang baru".', 'Pemberitahuan "Ada versi baru" bila halaman di perangkat ini masih versi lama.']],
  ['70.04', '10 Des 2026', ['Ketidakhadiran: angka sakit, izin, dan tanpa keterangan dapat diambil dari aplikasi presensi sekolah (untuk sekolah yang sudah terhubung).']],
  ['70.03', '10 Des 2026', ['Salin nilai ke e-Rapor lewat berkas f_nilai kini bisa dipakai guru mata pelajaran.', 'Berkas untuk kelas atau agama lain langsung ditolak dengan pesan yang jelas.', 'Peringatan: urutan kolom TP di berkas e-Rapor bisa berbeda dengan urutan di aplikasi. Cara paling aman adalah memilih berkas f_nilai.']],
  ['70.02', '10 Des 2026', ['Program Kokurikuler: jendela "Berhenti sebentar". Yang sudah punya program langsung ke halaman nilai kokurikuler.']],
  ['70.01', '10 Des 2026', ['Guru Pendidikan Agama dapat dibatasi satu agama. Guru hanya melihat dan mengisi TP serta nilai agamanya.']],
  ['70.00', '10 Des 2026', ['Nama mapel agama di rapor mengikuti ejaan e-Rapor (Katholik, Konghuchu).', 'Persiapan pembagian tugas guru agama per agama.']]
];
(function () {
  const BERKAS = !!window.DND_OFFLINE_BERKAS;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const angka = v => String(v || '').split('.').map(Number);
  const lebihBaru = (a, b) => { const x = angka(a), y = angka(b); return (x[0] - y[0]) || ((x[1] || 0) - (y[1] || 0)); };

  function pasang() {
    const kaki = document.querySelector('footer');
    if (kaki && !document.getElementById('versi-kaki')) {
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'versi-kaki'; b.className = 'link';
      b.title = 'Lihat catatan "Apa yang baru"';
      b.textContent = 'Versi ' + VERSI_DND;
      b.addEventListener('click', bukaCatatan);
      const awal = kaki.firstChild;   // teks "Daftar Nilai Digital · "
      if (awal && awal.nodeType === 3) {
        // Nama aplikasi sudah ada di kepala halaman; di kaki diganti nomor versi agar Beranda tetap muat satu layar HP.
        b.title = 'Daftar Nilai Digital Versi ' + VERSI_DND + ': lihat catatan "Apa yang baru"';
        awal.textContent = ' · ';
        kaki.insertBefore(b, awal);
      } else kaki.appendChild(b);
    }
    const g = document.createElement('style');
    g.textContent = '#versi-kaki{font-weight:800}' +
      '#versi-dlg{max-width:560px;width:calc(100% - 24px);border:0;border-radius:16px;padding:0;box-shadow:0 12px 40px rgba(0,0,0,.25)}' +
      '#versi-dlg .vd-isi{padding:18px 20px;max-height:70vh;overflow:auto}#versi-dlg h3{margin:0 0 4px}' +
      '#versi-dlg .vd-v{border-left:4px solid #1565c0;padding:6px 10px;margin:10px 0;background:#f5f8ff;border-radius:6px}' +
      '#versi-dlg .vd-v.kini{border-color:#2e7d32;background:#f1f8f1}#versi-dlg ul{margin:4px 0 0;padding-left:20px}' +
      '#versi-dlg .vd-kaki{padding:10px 20px 16px;text-align:right}' +
      '#versi-pita{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;background:#123;color:#fff;border-radius:14px;' +
      'padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;max-width:calc(100% - 20px);box-shadow:0 8px 24px rgba(0,0,0,.3);font-size:15px}' +
      '#versi-pita button{border:0;border-radius:10px;padding:8px 12px;font-weight:800;cursor:pointer}' +
      '#versi-pita .vp-muat{background:#ffd54f;color:#123}#versi-pita .vp-tutup{background:transparent;color:#fff;text-decoration:underline}' +
      '@media print{#versi-pita,#versi-dlg{display:none!important}}';
    document.head.appendChild(g);
  }

  function bukaCatatan() {
    let d = document.getElementById('versi-dlg');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'versi-dlg';
      d.innerHTML = '<div class="vd-isi"><h3>📋 Apa yang baru</h3><p class="sub" style="margin:0">Daftar Nilai Digital Versi <b>' + esc(VERSI_DND) + '</b> · ' + esc(TANGGAL_VERSI_DND) + '</p>' +
        CATATAN_VERSI.map((c, i) => '<div class="vd-v' + (i === 0 ? ' kini' : '') + '"><b>Versi ' + esc(c[0]) + '</b> · ' + esc(c[1]) +
          '<ul>' + c[2].map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div>').join('') +
        '</div><div class="vd-kaki"><button class="btn" type="button" id="versi-tutup" style="width:auto">Tutup</button></div>';
      document.body.appendChild(d);
      d.querySelector('#versi-tutup').addEventListener('click', () => d.close());
      d.addEventListener('click', e => { if (e.target === d) d.close(); });
    }
    d.showModal();
  }

  let pitaDitutup = '';
  async function periksa() {
    if (BERKAS || document.hidden) return;
    let teks = '';
    try {
      const r = await fetch('versi.js?cek=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      teks = await r.text();
    } catch (e) { return; }
    const m = teks.match(/VERSI_DND\s*=\s*'(\d+\.\d+)'/);
    if (!m || lebihBaru(m[1], VERSI_DND) <= 0 || pitaDitutup === m[1]) return;
    tampilPita(m[1]);
  }
  function tampilPita(baru) {
    let p = document.getElementById('versi-pita');
    if (!p) { p = document.createElement('div'); p.id = 'versi-pita'; p.setAttribute('role', 'status'); document.body.appendChild(p); }
    p.innerHTML = '<span>🔄 <b>Ada versi baru (' + esc(baru) + ')</b>. Simpan dulu isian Anda, lalu tekan Muat ulang.</span>' +
      '<button type="button" class="vp-muat">Muat ulang</button><button type="button" class="vp-tutup">Nanti</button>';
    p.querySelector('.vp-muat').addEventListener('click', () => location.reload());
    p.querySelector('.vp-tutup').addEventListener('click', () => { pitaDitutup = baru; p.remove(); });
  }

  pasang();
  window.VERSI_PERIKSA = periksa;           // dipakai uji
  if (!BERKAS) {
    setTimeout(periksa, 4000);
    setInterval(periksa, 30 * 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) periksa(); });
  }
})();
